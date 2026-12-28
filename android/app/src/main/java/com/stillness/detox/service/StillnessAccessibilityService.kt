package com.stillness.detox.service

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.view.accessibility.AccessibilityEvent
import com.stillness.detox.InterceptActivity
import com.stillness.detox.data.StillnessRepository
import com.stillness.detox.model.FrictionMode
import com.stillness.detox.model.ScheduleRule
import java.util.Calendar

class StillnessAccessibilityService : AccessibilityService() {

    private var lastPackage: String = ""
    private var lastTriggerMs: Long = 0L

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null || event.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return
        val pkg = event.packageName?.toString().orEmpty()
        if (pkg.isEmpty() || pkg == packageName || pkg == "com.android.systemui") return

        val now = System.currentTimeMillis()
        if (pkg == lastPackage && (now - lastTriggerMs) < 900L) return

        val repo = StillnessRepository(this)
        val state = repo.loadState()

        val matchedApp = state.apps.firstOrNull {
            it.shielded && it.packageName.trim() == pkg
        } ?: return

        if (repo.hasTemporaryAccess(pkg)) return

        lastPackage = pkg
        lastTriggerMs = now

        var effectiveMode = matchedApp.mode
        val scheduleMode = strongestActiveScheduleMode(state.schedules)
        if (scheduleMode == FrictionMode.HARD) {
            effectiveMode = FrictionMode.HARD
        } else if (scheduleMode == FrictionMode.TIMED && effectiveMode == FrictionMode.GENTLE) {
            effectiveMode = FrictionMode.TIMED
        }

        val lockActive = state.strictLock.active &&
            (state.strictLock.lockedUntilMillis ?: 0L) > now

        if (state.bedtime.enabled && isNowInWindow(state.bedtime.sunsetStart, state.bedtime.morningRelease)) {
            effectiveMode = FrictionMode.HARD
        }

        val usageMap = repo.queryTodayUsageMinutes()
        val usedToday = usageMap[pkg] ?: matchedApp.usedTodayMinutes
        val capExceeded = usedToday >= matchedApp.dailyCapMinutes ||
            matchedApp.opensToday >= matchedApp.openCap

        val hardBlocked = effectiveMode == FrictionMode.HARD ||
            capExceeded ||
            (lockActive && effectiveMode != FrictionMode.GENTLE)

        val waitSeconds = (state.friction.baseWaitSeconds +
            matchedApp.opensToday * state.friction.incrementPerOpenSeconds).coerceIn(3, 45)

        val intent = Intent(this, InterceptActivity::class.java).apply {
            addFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK or
                    Intent.FLAG_ACTIVITY_CLEAR_TOP or
                    Intent.FLAG_ACTIVITY_SINGLE_TOP
            )
            putExtra("appId", matchedApp.id)
            putExtra("appName", matchedApp.name)
            putExtra("packageName", pkg)
            putExtra("hardBlocked", hardBlocked)
            putExtra("waitSeconds", waitSeconds)
            putExtra("maxMinutesPerOpen", state.friction.maxMinutesPerOpen)
            putExtra("promptMessage", state.friction.customPromptMessage)
        }
        startActivity(intent)
    }

    override fun onInterrupt() = Unit

    private fun strongestActiveScheduleMode(schedules: List<ScheduleRule>): FrictionMode? {
        val cal = Calendar.getInstance()
        val dayIdx = (cal.get(Calendar.DAY_OF_WEEK) + 5) % 7 // 0=Mon .. 6=Sun
        var strongest: FrictionMode? = null
        for (rule in schedules) {
            if (!rule.active || !rule.days.contains(dayIdx)) continue
            if (!isNowInWindow(rule.startTime, rule.endTime)) continue
            if (rule.mode == FrictionMode.HARD) return FrictionMode.HARD
            if (rule.mode == FrictionMode.TIMED) strongest = FrictionMode.TIMED
            else if (strongest == null) strongest = rule.mode
        }
        return strongest
    }

    private fun isNowInWindow(startStr: String, endStr: String): Boolean {
        val cal = Calendar.getInstance()
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
        val start = parseMinutes(startStr)
        val end = parseMinutes(endStr)
        if (start == end) return false
        return if (start < end) {
            nowMin in start until end
        } else {
            nowMin >= start || nowMin < end
        }
    }

    private fun parseMinutes(hhmm: String): Int {
        val parts = hhmm.split(":")
        if (parts.size != 2) return 0
        val h = parts[0].toIntOrNull() ?: return 0
        val m = parts[1].toIntOrNull() ?: return 0
        return h * 60 + m
    }
}
