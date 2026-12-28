package com.stillness.detox.ui

import android.app.Application
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.stillness.detox.audio.CalmAudioEngine
import com.stillness.detox.auth.GoogleCloudManager
import com.stillness.detox.data.StillnessRepository
import com.stillness.detox.data.StillnessSeedData
import com.stillness.detox.model.AmbientSound
import com.stillness.detox.model.AppTeardown
import com.stillness.detox.model.BlockedDomain
import com.stillness.detox.model.BreathPhase
import com.stillness.detox.model.CloudSyncStatus
import com.stillness.detox.model.DetoxUiState
import com.stillness.detox.model.FocusSessionLog
import com.stillness.detox.model.FrictionMode
import com.stillness.detox.model.InterceptLog
import com.stillness.detox.model.ManagedApp
import com.stillness.detox.model.OverrideMethod
import com.stillness.detox.model.ScheduleRule
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.util.Calendar

class StillnessViewModel(application: Application) : AndroidViewModel(application) {

    private val repo = StillnessRepository(application)
    val audio = CalmAudioEngine()

    private val _uiState = MutableStateFlow(repo.loadState())
    val uiState: StateFlow<DetoxUiState> = _uiState.asStateFlow()

    private val _nowMillis = MutableStateFlow(System.currentTimeMillis())
    val nowMillis: StateFlow<Long> = _nowMillis.asStateFlow()

    private val _toastMessage = MutableStateFlow<String?>(null)
    val toastMessage: StateFlow<String?> = _toastMessage.asStateFlow()

    private var syncJob: Job? = null

    init {
        val currentAcc = GoogleCloudManager.currentAccount(application)
        if (currentAcc != null) {
            _uiState.update { it.copy(account = currentAcc, syncStatus = CloudSyncStatus.SYNCED) }
        }
        viewModelScope.launch {
            while (true) {
                val now = System.currentTimeMillis()
                _nowMillis.value = now
                val lock = _uiState.value.strictLock
                if (lock.active && lock.lockedUntilMillis != null && lock.lockedUntilMillis <= now) {
                    updateAndPersist {
                        it.copy(strictLock = it.strictLock.copy(active = false, lockedUntilMillis = null))
                    }
                    showToast("Strict lock window completed")
                }
                delay(1000L)
            }
        }
    }

    fun showToast(msg: String) {
        _toastMessage.value = msg
        viewModelScope.launch {
            delay(2600L)
            if (_toastMessage.value == msg) {
                _toastMessage.value = null
            }
        }
    }

    fun refreshFromDevice() {
        val loaded = repo.loadState()
        val usageMap = repo.queryTodayUsageMinutes()
        val mergedApps = loaded.apps.map { app ->
            val pkg = app.packageName.trim()
            val liveMins = if (pkg.isNotEmpty() && usageMap.containsKey(pkg)) {
                usageMap.getValue(pkg)
            } else {
                app.usedTodayMinutes
            }
            app.copy(usedTodayMinutes = liveMins)
        }
        val currentAcc = GoogleCloudManager.currentAccount(getApplication())
        val next = loaded.copy(
            apps = mergedApps,
            permissions = repo.getPermissionStatus(),
            account = currentAcc,
            syncStatus = if (currentAcc != null) _uiState.value.syncStatus else CloudSyncStatus.LOCAL
        )
        _uiState.value = next
        repo.saveState(next)
    }

    fun signInWithGoogle(activityContext: Context) {
        viewModelScope.launch {
            _uiState.update { it.copy(syncStatus = CloudSyncStatus.SYNCING) }
            val res = GoogleCloudManager.signInWithGoogle(activityContext)
            res.onSuccess { account ->
                val merged = runCatching {
                    GoogleCloudManager.loadWorkspace(getApplication(), account.uid, _uiState.value)
                }.getOrNull()
                if (merged != null) {
                    val finalState = merged.copy(
                        permissions = repo.getPermissionStatus(),
                        account = account,
                        syncStatus = CloudSyncStatus.SYNCED
                    )
                    _uiState.value = finalState
                    repo.saveState(finalState)
                } else {
                    val finalState = _uiState.value.copy(account = account, syncStatus = CloudSyncStatus.SYNCED)
                    _uiState.value = finalState
                    runCatching { GoogleCloudManager.saveWorkspace(getApplication(), account.uid, finalState) }
                }
                showToast("Signed in as ${account.displayName}")
            }.onFailure { err ->
                _uiState.update { it.copy(syncStatus = CloudSyncStatus.ERROR) }
                showToast(err.message ?: "Google Sign-In did not complete")
            }
        }
    }

    fun syncNow() {
        val acc = _uiState.value.account ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(syncStatus = CloudSyncStatus.SYNCING) }
            val ok = runCatching {
                GoogleCloudManager.saveWorkspace(getApplication(), acc.uid, _uiState.value)
            }.isSuccess
            _uiState.update {
                it.copy(syncStatus = if (ok) CloudSyncStatus.SYNCED else CloudSyncStatus.ERROR)
            }
            showToast(if (ok) "Synced to Google account" else "Cloud sync paused — local rules saved")
        }
    }

    fun signOutGoogle() {
        viewModelScope.launch {
            GoogleCloudManager.signOut(getApplication())
            _uiState.update { it.copy(account = null, syncStatus = CloudSyncStatus.LOCAL) }
            showToast("Signed out — local rules stay on device")
        }
    }

    fun isLockEnforced(): Boolean {
        val lock = _uiState.value.strictLock
        val until = lock.lockedUntilMillis ?: return false
        return lock.active && until > _nowMillis.value
    }

    fun strictLockRemainingSeconds(): Int {
        val lock = _uiState.value.strictLock
        val until = lock.lockedUntilMillis ?: return 0
        if (!lock.active) return 0
        return ((until - _nowMillis.value) / 1000L).toInt().coerceAtLeast(0)
    }

    fun isDigitalSunsetActive(): Boolean {
        val bed = _uiState.value.bedtime
        if (bed.previewSunsetNow) return true
        return bed.enabled && isNowInWindow(bed.sunsetStart, bed.morningRelease)
    }

    fun activeSchedulesNow(): List<ScheduleRule> {
        val cal = Calendar.getInstance()
        val dayIdx = (cal.get(Calendar.DAY_OF_WEEK) + 5) % 7
        return _uiState.value.schedules.filter {
            it.active && it.days.contains(dayIdx) && isNowInWindow(it.startTime, it.endTime)
        }
    }

    fun toggleTheme() = updateAndPersist { it.copy(darkTheme = !it.darkTheme) }

    fun armStrictLock(minutes: Int, method: OverrideMethod) {
        val until = System.currentTimeMillis() + minutes * 60_000L
        updateAndPersist {
            it.copy(
                strictLock = it.strictLock.copy(
                    active = true,
                    lockedUntilMillis = until,
                    overrideMethod = method
                )
            )
        }
        showToast("Strict lock armed for ${if (minutes >= 60) "${minutes / 60}h" else "${minutes}m"}")
    }

    fun releaseStrictLock() {
        updateAndPersist {
            it.copy(strictLock = it.strictLock.copy(active = false, lockedUntilMillis = null))
        }
        showToast("Strict lock released")
    }

    fun toggleAppShield(appId: String) {
        if (guardLock()) return
        updateAndPersist {
            it.copy(apps = it.apps.map { a -> if (a.id == appId) a.copy(shielded = !a.shielded) else a })
        }
    }

    fun updateAppMode(appId: String, mode: FrictionMode) {
        if (guardLock()) return
        updateAndPersist {
            it.copy(apps = it.apps.map { a -> if (a.id == appId) a.copy(mode = mode) else a })
        }
    }

    fun updateAppPackage(appId: String, packageName: String) {
        if (guardLock()) return
        updateAndPersist {
            it.copy(apps = it.apps.map { a -> if (a.id == appId) a.copy(packageName = packageName.trim()) else a })
        }
    }

    fun addApp(name: String, category: String, packageName: String) {
        if (guardLock()) return
        val clean = name.trim()
        if (clean.isEmpty()) return
        val pkg = packageName.trim().ifEmpty { StillnessSeedData.inferPackage(clean) }
        val newApp = ManagedApp(
            id = "app-${System.currentTimeMillis()}",
            name = clean,
            category = category,
            packageName = pkg,
            dailyCapMinutes = 20,
            openCap = 4,
            opensToday = 0,
            usedTodayMinutes = 0,
            shielded = true,
            mode = FrictionMode.TIMED
        )
        updateAndPersist { it.copy(apps = listOf(newApp) + it.apps) }
        showToast("Added $clean to App Shield")
    }

    fun removeApp(appId: String) {
        if (guardLock()) return
        updateAndPersist { it.copy(apps = it.apps.filterNot { a -> a.id == appId }) }
    }

    fun addDomain(host: String, note: String) {
        if (guardLock()) return
        val clean = host.trim().lowercase().removePrefix("https://").removePrefix("http://").trimEnd('/')
        if (clean.isEmpty()) return
        val item = BlockedDomain("dom-${System.currentTimeMillis()}", clean, note.ifBlank { "Custom rule" }, true)
        updateAndPersist { it.copy(domains = listOf(item) + it.domains) }
        showToast("Blocked $clean")
    }

    fun toggleDomain(domainId: String) {
        if (guardLock()) return
        updateAndPersist {
            it.copy(domains = it.domains.map { d -> if (d.id == domainId) d.copy(active = !d.active) else d })
        }
    }

    fun addSchedule(name: String, start: String, end: String, days: List<Int>, mode: FrictionMode) {
        if (guardLock()) return
        val clean = name.trim()
        if (clean.isEmpty()) return
        val rule = ScheduleRule(
            id = "sch-${System.currentTimeMillis()}",
            name = clean,
            startTime = start,
            endTime = end,
            days = days.sorted(),
            mode = mode,
            active = true,
            description = "Custom Android blocking window"
        )
        updateAndPersist { it.copy(schedules = listOf(rule) + it.schedules) }
        showToast("Added schedule \"$clean\"")
    }

    fun toggleSchedule(id: String) {
        if (guardLock()) return
        updateAndPersist {
            it.copy(schedules = it.schedules.map { s -> if (s.id == id) s.copy(active = !s.active) else s })
        }
    }

    fun toggleScheduleDay(id: String, dayIdx: Int) {
        if (guardLock()) return
        updateAndPersist {
            it.copy(
                schedules = it.schedules.map { s ->
                    if (s.id != id) s
                    else {
                        val nextDays = if (s.days.contains(dayIdx)) {
                            if (s.days.size > 1) s.days - dayIdx else s.days
                        } else {
                            (s.days + dayIdx).sorted()
                        }
                        s.copy(days = nextDays)
                    }
                }
            )
        }
    }

    fun updateFriction(baseWait: Int? = null, increment: Int? = null) {
        if (guardLock()) return
        updateAndPersist {
            it.copy(
                friction = it.friction.copy(
                    baseWaitSeconds = baseWait ?: it.friction.baseWaitSeconds,
                    incrementPerOpenSeconds = increment ?: it.friction.incrementPerOpenSeconds
                )
            )
        }
    }

    fun applyTeardownPreset(teardown: AppTeardown) {
        if (guardLock()) return
        updateAndPersist {
            it.copy(
                friction = it.friction.copy(
                    baseWaitSeconds = teardown.presetBaseWait,
                    incrementPerOpenSeconds = teardown.presetIncrement,
                    activePresetName = "${teardown.name} — ${teardown.signatureMechanic}"
                ),
                apps = it.apps.map { a -> if (a.shielded) a.copy(mode = teardown.presetMode) else a }
            )
        }
        showToast("Applied ${teardown.name} pattern")
    }

    fun updateBedtime(
        enabled: Boolean? = null,
        dimming: Boolean? = null,
        monochrome: Boolean? = null,
        previewNow: Boolean? = null,
        eveningSound: AmbientSound? = null
    ) {
        updateAndPersist {
            val nextBed = it.bedtime.copy(
                enabled = enabled ?: it.bedtime.enabled,
                sunsetDimming = dimming ?: it.bedtime.sunsetDimming,
                sunsetMonochrome = monochrome ?: it.bedtime.sunsetMonochrome,
                previewSunsetNow = previewNow ?: it.bedtime.previewSunsetNow,
                eveningSound = eveningSound ?: it.bedtime.eveningSound
            )
            it.copy(bedtime = nextBed)
        }
        if (eveningSound != null) {
            audio.setBreathSync(false, BreathPhase.IDLE, 1f)
            audio.play(eveningSound)
        }
    }

    fun recordIntercept(
        appName: String,
        technique: String,
        outcome: String,
        waitSeconds: Int,
        trigger: String? = null,
        note: String? = null,
        offlineSwap: String? = null
    ) {
        val log = InterceptLog(
            id = "int-${System.currentTimeMillis()}",
            appName = appName,
            technique = technique,
            outcome = outcome,
            waitSeconds = waitSeconds,
            timestampMillis = System.currentTimeMillis(),
            trigger = trigger,
            note = note?.trim()?.takeIf { it.isNotEmpty() },
            offlineSwap = offlineSwap
        )
        updateAndPersist {
            it.copy(intercepts = (listOf(log) + it.intercepts).take(60))
        }
        showToast(if (outcome == "dismissed") "Deflected $appName via $technique" else "Logged visit to $appName")
    }

    fun recordFocusSession(label: String, minutes: Int, blocksDeflected: Int, ambient: AmbientSound) {
        val ses = FocusSessionLog(
            id = "ses-${System.currentTimeMillis()}",
            label = label.ifBlank { "Quiet focus block" },
            durationMinutes = minutes,
            completedAtMillis = System.currentTimeMillis(),
            blocksDeflected = blocksDeflected,
            ambient = ambient
        )
        updateAndPersist { state ->
            val updatedSeries = state.dailySeries.toMutableList()
            if (updatedSeries.isNotEmpty()) {
                val last = updatedSeries.last()
                updatedSeries[updatedSeries.lastIndex] = last.copy(focusMinutes = last.focusMinutes + minutes)
            }
            state.copy(
                sessions = listOf(ses) + state.sessions,
                dailySeries = updatedSeries
            )
        }
        showToast("Saved ${minutes}m focus session")
    }

    fun openPermissionSettings(kind: String) {
        val ctx = getApplication<Application>()
        val intent = when (kind) {
            "usage" -> Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)
            "accessibility" -> Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
            else -> Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:${ctx.packageName}")
            )
        }.apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        ctx.startActivity(intent)
    }

    private fun guardLock(): Boolean {
        if (isLockEnforced()) {
            showToast("Strict lock active — release override to edit rules")
            return true
        }
        return false
    }

    private fun updateAndPersist(transform: (DetoxUiState) -> DetoxUiState) {
        _uiState.update { prev ->
            val next = transform(prev)
            repo.saveState(next)
            next
        }
        val uid = _uiState.value.account?.uid ?: return
        syncJob?.cancel()
        syncJob = viewModelScope.launch {
            delay(1800L)
            _uiState.update { it.copy(syncStatus = CloudSyncStatus.SYNCING) }
            val ok = runCatching {
                GoogleCloudManager.saveWorkspace(getApplication(), uid, _uiState.value)
            }.isSuccess
            _uiState.update {
                it.copy(syncStatus = if (ok) CloudSyncStatus.SYNCED else CloudSyncStatus.ERROR)
            }
        }
    }

    private fun isNowInWindow(startStr: String, endStr: String): Boolean {
        val cal = Calendar.getInstance()
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
        val startParts = startStr.split(":")
        val endParts = endStr.split(":")
        val start = (startParts.getOrNull(0)?.toIntOrNull() ?: 0) * 60 + (startParts.getOrNull(1)?.toIntOrNull() ?: 0)
        val end = (endParts.getOrNull(0)?.toIntOrNull() ?: 0) * 60 + (endParts.getOrNull(1)?.toIntOrNull() ?: 0)
        if (start == end) return false
        return if (start < end) nowMin in start until end else nowMin >= start || nowMin < end
    }

    override fun onCleared() {
        audio.stop(fadeOut = false)
        super.onCleared()
    }
}
