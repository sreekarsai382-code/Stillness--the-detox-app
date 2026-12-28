package com.stillness.detox.data

import android.app.AppOpsManager
import android.app.usage.UsageStatsManager
import android.content.ComponentName
import android.content.Context
import android.content.SharedPreferences
import android.os.Build
import android.os.Process
import android.provider.Settings
import android.text.TextUtils
import com.stillness.detox.model.AmbientSound
import com.stillness.detox.model.AndroidPermissionStatus
import com.stillness.detox.model.BedtimeConfig
import com.stillness.detox.model.BlockedDomain
import com.stillness.detox.model.DetoxUiState
import com.stillness.detox.model.FocusSessionLog
import com.stillness.detox.model.FrictionConfig
import com.stillness.detox.model.FrictionMode
import com.stillness.detox.model.InterceptLog
import com.stillness.detox.model.ManagedApp
import com.stillness.detox.model.OverrideMethod
import com.stillness.detox.model.ScheduleRule
import com.stillness.detox.model.StrictLockState
import com.stillness.detox.service.StillnessAccessibilityService
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

class StillnessRepository(context: Context) {

    private val appContext = context.applicationContext
    private val prefs: SharedPreferences =
        appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun loadState(): DetoxUiState {
        val raw = prefs.getString(KEY_STATE_JSON, null)
        val seed = StillnessSeedData.initialUiState()
        if (raw.isNullOrBlank()) {
            saveState(seed)
            return seed.copy(permissions = getPermissionStatus())
        }
        return runCatching {
            val json = JSONObject(raw)
            val appsArr = json.optJSONArray("apps")
            val apps = if (appsArr != null) {
                List(appsArr.length()) { idx ->
                    val o = appsArr.getJSONObject(idx)
                    val name = o.optString("name", "App")
                    ManagedApp(
                        id = o.optString("id", "app-$idx"),
                        name = name,
                        category = o.optString("category", "Social"),
                        packageName = o.optString("packageName", StillnessSeedData.inferPackage(name)),
                        dailyCapMinutes = o.optInt("dailyCapMinutes", 20),
                        openCap = o.optInt("openCap", 4),
                        opensToday = o.optInt("opensToday", 0),
                        usedTodayMinutes = o.optInt("usedTodayMinutes", 0),
                        shielded = o.optBoolean("shielded", true),
                        mode = runCatching {
                            FrictionMode.valueOf(o.optString("mode", "TIMED"))
                        }.getOrDefault(FrictionMode.TIMED)
                    )
                }
            } else seed.apps

            val domArr = json.optJSONArray("domains")
            val domains = if (domArr != null) {
                List(domArr.length()) { idx ->
                    val o = domArr.getJSONObject(idx)
                    BlockedDomain(
                        id = o.optString("id", "dom-$idx"),
                        host = o.optString("host", ""),
                        note = o.optString("note", "Custom rule"),
                        active = o.optBoolean("active", true)
                    )
                }
            } else seed.domains

            val schArr = json.optJSONArray("schedules")
            val schedules = if (schArr != null) {
                List(schArr.length()) { idx ->
                    val o = schArr.getJSONObject(idx)
                    val daysArr = o.optJSONArray("days")
                    val days = if (daysArr != null) {
                        List(daysArr.length()) { d -> daysArr.getInt(d) }
                    } else listOf(0, 1, 2, 3, 4)
                    ScheduleRule(
                        id = o.optString("id", "sch-$idx"),
                        name = o.optString("name", "Schedule"),
                        startTime = o.optString("startTime", "09:00"),
                        endTime = o.optString("endTime", "12:00"),
                        days = days,
                        mode = runCatching {
                            FrictionMode.valueOf(o.optString("mode", "HARD"))
                        }.getOrDefault(FrictionMode.HARD),
                        active = o.optBoolean("active", true),
                        description = o.optString("description", "")
                    )
                }
            } else seed.schedules

            val fricObj = json.optJSONObject("friction")
            val friction = if (fricObj != null) {
                FrictionConfig(
                    baseWaitSeconds = fricObj.optInt("baseWaitSeconds", 6),
                    incrementPerOpenSeconds = fricObj.optInt("incrementPerOpenSeconds", 4),
                    cooldownMinutes = fricObj.optInt("cooldownMinutes", 15),
                    maxMinutesPerOpen = fricObj.optInt("maxMinutesPerOpen", 7),
                    customPromptMessage = fricObj.optString("customPromptMessage", seed.friction.customPromptMessage),
                    activePresetName = fricObj.optString("activePresetName", seed.friction.activePresetName)
                )
            } else seed.friction

            val bedObj = json.optJSONObject("bedtime")
            val bedtime = if (bedObj != null) {
                BedtimeConfig(
                    enabled = bedObj.optBoolean("enabled", true),
                    sunsetStart = bedObj.optString("sunsetStart", "22:00"),
                    morningRelease = bedObj.optString("morningRelease", "06:30"),
                    sunsetDimming = bedObj.optBoolean("sunsetDimming", true),
                    sunsetMonochrome = bedObj.optBoolean("sunsetMonochrome", false),
                    previewSunsetNow = bedObj.optBoolean("previewSunsetNow", false),
                    eveningSound = runCatching {
                        AmbientSound.valueOf(bedObj.optString("eveningSound", "SILENCE"))
                    }.getOrDefault(AmbientSound.SILENCE)
                )
            } else seed.bedtime

            val lockObj = json.optJSONObject("strictLock")
            val strictLock = if (lockObj != null) {
                val until = if (lockObj.has("lockedUntilMillis") && !lockObj.isNull("lockedUntilMillis")) {
                    lockObj.optLong("lockedUntilMillis")
                } else null
                StrictLockState(
                    active = lockObj.optBoolean("active", false),
                    lockedUntilMillis = until,
                    overrideMethod = runCatching {
                        OverrideMethod.valueOf(lockObj.optString("overrideMethod", "PHRASE"))
                    }.getOrDefault(OverrideMethod.PHRASE),
                    pin = lockObj.optString("pin", "2468"),
                    phrase = lockObj.optString("phrase", seed.strictLock.phrase),
                    delaySeconds = lockObj.optInt("delaySeconds", 15)
                )
            } else seed.strictLock

            val sesArr = json.optJSONArray("sessions")
            val sessions = if (sesArr != null) {
                List(sesArr.length()) { idx ->
                    val o = sesArr.getJSONObject(idx)
                    FocusSessionLog(
                        id = o.optString("id", "ses-$idx"),
                        label = o.optString("label", "Focus block"),
                        durationMinutes = o.optInt("durationMinutes", 25),
                        completedAtMillis = o.optLong("completedAtMillis", System.currentTimeMillis()),
                        blocksDeflected = o.optInt("blocksDeflected", 0),
                        ambient = runCatching {
                            AmbientSound.valueOf(o.optString("ambient", "SILENCE"))
                        }.getOrDefault(AmbientSound.SILENCE)
                    )
                }
            } else seed.sessions

            val intArr = json.optJSONArray("intercepts")
            val intercepts = if (intArr != null) {
                List(intArr.length()) { idx ->
                    val o = intArr.getJSONObject(idx)
                    InterceptLog(
                        id = o.optString("id", "int-$idx"),
                        appName = o.optString("appName", "App"),
                        technique = o.optString("technique", "Pause"),
                        outcome = o.optString("outcome", "dismissed"),
                        waitSeconds = o.optInt("waitSeconds", 6),
                        timestampMillis = o.optLong("timestampMillis", System.currentTimeMillis()),
                        trigger = o.optString("trigger").takeIf { it.isNotBlank() },
                        note = o.optString("note").takeIf { it.isNotBlank() },
                        offlineSwap = o.optString("offlineSwap").takeIf { it.isNotBlank() }
                    )
                }
            } else seed.intercepts

            DetoxUiState(
                darkTheme = json.optBoolean("darkTheme", true),
                dailyGoalMinutes = json.optInt("dailyGoalMinutes", 150),
                streakDays = json.optInt("streakDays", 12),
                graceDaysRemaining = json.optInt("graceDaysRemaining", 2),
                apps = apps,
                domains = domains,
                schedules = schedules,
                friction = friction,
                bedtime = bedtime,
                strictLock = strictLock,
                sessions = sessions,
                intercepts = intercepts,
                dailySeries = seed.dailySeries,
                permissions = getPermissionStatus()
            )
        }.getOrElse {
            seed.copy(permissions = getPermissionStatus())
        }
    }

    fun saveState(state: DetoxUiState) {
        val root = JSONObject().apply {
            put("darkTheme", state.darkTheme)
            put("dailyGoalMinutes", state.dailyGoalMinutes)
            put("streakDays", state.streakDays)
            put("graceDaysRemaining", state.graceDaysRemaining)

            put("apps", JSONArray().apply {
                state.apps.forEach { a ->
                    put(JSONObject().apply {
                        put("id", a.id)
                        put("name", a.name)
                        put("category", a.category)
                        put("packageName", a.packageName)
                        put("dailyCapMinutes", a.dailyCapMinutes)
                        put("openCap", a.openCap)
                        put("opensToday", a.opensToday)
                        put("usedTodayMinutes", a.usedTodayMinutes)
                        put("shielded", a.shielded)
                        put("mode", a.mode.name)
                    })
                }
            })

            put("domains", JSONArray().apply {
                state.domains.forEach { d ->
                    put(JSONObject().apply {
                        put("id", d.id)
                        put("host", d.host)
                        put("note", d.note)
                        put("active", d.active)
                    })
                }
            })

            put("schedules", JSONArray().apply {
                state.schedules.forEach { s ->
                    put(JSONObject().apply {
                        put("id", s.id)
                        put("name", s.name)
                        put("startTime", s.startTime)
                        put("endTime", s.endTime)
                        put("days", JSONArray(s.days))
                        put("mode", s.mode.name)
                        put("active", s.active)
                        put("description", s.description)
                    })
                }
            })

            put("friction", JSONObject().apply {
                put("baseWaitSeconds", state.friction.baseWaitSeconds)
                put("incrementPerOpenSeconds", state.friction.incrementPerOpenSeconds)
                put("cooldownMinutes", state.friction.cooldownMinutes)
                put("maxMinutesPerOpen", state.friction.maxMinutesPerOpen)
                put("customPromptMessage", state.friction.customPromptMessage)
                put("activePresetName", state.friction.activePresetName)
            })

            put("bedtime", JSONObject().apply {
                put("enabled", state.bedtime.enabled)
                put("sunsetStart", state.bedtime.sunsetStart)
                put("morningRelease", state.bedtime.morningRelease)
                put("sunsetDimming", state.bedtime.sunsetDimming)
                put("sunsetMonochrome", state.bedtime.sunsetMonochrome)
                put("previewSunsetNow", state.bedtime.previewSunsetNow)
                put("eveningSound", state.bedtime.eveningSound.name)
            })

            put("strictLock", JSONObject().apply {
                put("active", state.strictLock.active)
                put("lockedUntilMillis", state.strictLock.lockedUntilMillis ?: JSONObject.NULL)
                put("overrideMethod", state.strictLock.overrideMethod.name)
                put("pin", state.strictLock.pin)
                put("phrase", state.strictLock.phrase)
                put("delaySeconds", state.strictLock.delaySeconds)
            })

            put("sessions", JSONArray().apply {
                state.sessions.take(30).forEach { ses ->
                    put(JSONObject().apply {
                        put("id", ses.id)
                        put("label", ses.label)
                        put("durationMinutes", ses.durationMinutes)
                        put("completedAtMillis", ses.completedAtMillis)
                        put("blocksDeflected", ses.blocksDeflected)
                        put("ambient", ses.ambient.name)
                    })
                }
            })

            put("intercepts", JSONArray().apply {
                state.intercepts.take(60).forEach { ev ->
                    put(JSONObject().apply {
                        put("id", ev.id)
                        put("appName", ev.appName)
                        put("technique", ev.technique)
                        put("outcome", ev.outcome)
                        put("waitSeconds", ev.waitSeconds)
                        put("timestampMillis", ev.timestampMillis)
                        if (!ev.trigger.isNullOrBlank()) put("trigger", ev.trigger)
                        if (!ev.note.isNullOrBlank()) put("note", ev.note)
                        if (!ev.offlineSwap.isNullOrBlank()) put("offlineSwap", ev.offlineSwap)
                    })
                }
            })
        }
        prefs.edit().putString(KEY_STATE_JSON, root.toString()).apply()
    }

    fun grantTemporaryAccess(packageName: String, minutes: Int) {
        val until = System.currentTimeMillis() + minutes.coerceAtLeast(1) * 60_000L
        prefs.edit().putLong("$KEY_ALLOW_PREFIX$packageName", until).apply()
    }

    fun hasTemporaryAccess(packageName: String): Boolean {
        val until = prefs.getLong("$KEY_ALLOW_PREFIX$packageName", 0L)
        return System.currentTimeMillis() < until
    }

    fun appendNativeIntercept(appId: String?, appName: String, technique: String, outcome: String, waitSeconds: Int) {
        val current = loadState()
        val now = System.currentTimeMillis()
        val updatedApps = if (!appId.isNullOrBlank()) {
            current.apps.map {
                if (it.id == appId) {
                    it.copy(
                        opensToday = it.opensToday + 1,
                        usedTodayMinutes = if (outcome == "continued") it.usedTodayMinutes + 5 else it.usedTodayMinutes
                    )
                } else it
            }
        } else current.apps

        val entry = InterceptLog(
            id = "int-native-$now",
            appName = appName,
            technique = technique,
            outcome = outcome,
            waitSeconds = waitSeconds,
            timestampMillis = now
        )
        saveState(current.copy(apps = updatedApps, intercepts = (listOf(entry) + current.intercepts).take(60)))
    }

    fun getPermissionStatus(): AndroidPermissionStatus {
        return AndroidPermissionStatus(
            usageAccess = hasUsageStatsPermission(),
            accessibility = isAccessibilityServiceEnabled(),
            overlay = hasOverlayPermission()
        )
    }

    fun hasUsageStatsPermission(): Boolean {
        val appOps = appContext.getSystemService(Context.APP_OPS_SERVICE) as? AppOpsManager ?: return false
        val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            appOps.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), appContext.packageName)
        } else {
            @Suppress("DEPRECATION")
            appOps.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), appContext.packageName)
        }
        return mode == AppOpsManager.MODE_ALLOWED
    }

    fun isAccessibilityServiceEnabled(): Boolean {
        val expected = ComponentName(appContext, StillnessAccessibilityService::class.java)
        val enabled = Settings.Secure.getString(
            appContext.contentResolver,
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        ) ?: return false
        val splitter = TextUtils.SimpleStringSplitter(':')
        splitter.setString(enabled)
        while (splitter.hasNext()) {
            val next = ComponentName.unflattenFromString(splitter.next())
            if (next != null && next == expected) return true
        }
        return false
    }

    fun hasOverlayPermission(): Boolean {
        return Settings.canDrawOverlays(appContext)
    }

    fun queryTodayUsageMinutes(): Map<String, Int> {
        if (!hasUsageStatsPermission()) return emptyMap()
        val usm = appContext.getSystemService(Context.USAGE_STATS_SERVICE) as? UsageStatsManager ?: return emptyMap()
        val cal = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, cal.timeInMillis, System.currentTimeMillis())
            ?: return emptyMap()
        val result = mutableMapOf<String, Int>()
        for (item in stats) {
            if (item.totalTimeInForeground > 0L) {
                result[item.packageName] = (item.totalTimeInForeground / 60_000L).toInt()
            }
        }
        return result
    }

    companion object {
        private const val PREFS_NAME = "stillness_kotlin_store"
        private const val KEY_STATE_JSON = "detox_state_json_v2"
        private const val KEY_ALLOW_PREFIX = "allow_until_"
    }
}
