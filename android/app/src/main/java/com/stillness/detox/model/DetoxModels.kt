package com.stillness.detox.model

enum class NavTab(val label: String) {
    HOME("Home"),
    RESEARCH("Research"),
    BLOCK("Block"),
    DETOX("Detox"),
    STATS("Stats"),
    ATLAS("Atlas")
}

enum class DetoxTool(val label: String, val subtitle: String) {
    DELAY("Opening delay", "Interrupt autopilot"),
    BREATHING("4-7-8 Breath", "Breath-synced audio"),
    URGE("Urge wave", "90s clinical surfing"),
    INTENTION("Intention check", "If-then clarity"),
    GRAYSCALE("Grayscale lab", "Visual reward drain")
}

enum class FrictionMode(val label: String) {
    GENTLE("Gentle delay"),
    TIMED("Timed cap"),
    HARD("Hard lock")
}

enum class OverrideMethod(val label: String) {
    PHRASE("Typed phrase"),
    PIN("4-digit PIN"),
    DELAY("15s cooling-off")
}

enum class AmbientSound(val label: String) {
    SILENCE("Silence"),
    RAIN("Rain"),
    FOREST("Forest wind"),
    DELTA("Delta waves")
}

enum class BreathPhase {
    IDLE,
    PREPARE,
    INHALE,
    HOLD,
    EXHALE,
    COMPLETE
}

data class ManagedApp(
    val id: String,
    val name: String,
    val category: String,
    val packageName: String,
    val dailyCapMinutes: Int,
    val openCap: Int,
    val opensToday: Int,
    val usedTodayMinutes: Int,
    val shielded: Boolean,
    val mode: FrictionMode
)

data class BlockedDomain(
    val id: String,
    val host: String,
    val note: String,
    val active: Boolean
)

data class ScheduleRule(
    val id: String,
    val name: String,
    val startTime: String,
    val endTime: String,
    val days: List<Int>, // 0=Mon .. 6=Sun
    val mode: FrictionMode,
    val active: Boolean,
    val description: String
)

data class FrictionConfig(
    val baseWaitSeconds: Int = 6,
    val incrementPerOpenSeconds: Int = 4,
    val cooldownMinutes: Int = 15,
    val maxMinutesPerOpen: Int = 7,
    val customPromptMessage: String = "Take one slow breath. Did you actually mean to open this right now?",
    val activePresetName: String = "one sec — Breathing Pause"
)

data class BedtimeConfig(
    val enabled: Boolean = true,
    val sunsetStart: String = "22:00",
    val morningRelease: String = "06:30",
    val sunsetDimming: Boolean = true,
    val sunsetMonochrome: Boolean = false,
    val previewSunsetNow: Boolean = false,
    val eveningSound: AmbientSound = AmbientSound.SILENCE
)

data class StrictLockState(
    val active: Boolean = false,
    val lockedUntilMillis: Long? = null,
    val overrideMethod: OverrideMethod = OverrideMethod.PHRASE,
    val pin: String = "2468",
    val phrase: String = "I am choosing distraction over focus",
    val delaySeconds: Int = 15
)

data class FocusSessionLog(
    val id: String,
    val label: String,
    val durationMinutes: Int,
    val completedAtMillis: Long,
    val blocksDeflected: Int,
    val ambient: AmbientSound
)

data class InterceptLog(
    val id: String,
    val appName: String,
    val technique: String,
    val outcome: String, // "dismissed" | "continued"
    val waitSeconds: Int,
    val timestampMillis: Long,
    val trigger: String? = null,
    val note: String? = null,
    val offlineSwap: String? = null
)

data class DailyMetricPoint(
    val label: String,
    val screenMinutes: Int,
    val focusMinutes: Int
)

data class AppTeardown(
    val id: String,
    val name: String,
    val tagline: String,
    val signatureMechanic: String,
    val takeaway: String,
    val presetBaseWait: Int,
    val presetIncrement: Int,
    val presetMode: FrictionMode
)

data class AtlasScreenSpec(
    val id: Int,
    val code: String,
    val title: String,
    val flow: String,
    val pattern: String,
    val summary: String
)

data class AndroidPermissionStatus(
    val usageAccess: Boolean = false,
    val accessibility: Boolean = false,
    val overlay: Boolean = false
)

enum class CloudSyncStatus(val label: String) {
    LOCAL("Local only"),
    SYNCING("Syncing..."),
    SYNCED("Cloud synced"),
    ERROR("Sync paused")
}

data class SignedInAccount(
    val uid: String,
    val displayName: String,
    val email: String,
    val photoUrl: String? = null
)

data class DetoxUiState(
    val darkTheme: Boolean = true,
    val dailyGoalMinutes: Int = 150,
    val streakDays: Int = 12,
    val graceDaysRemaining: Int = 2,
    val apps: List<ManagedApp> = emptyList(),
    val domains: List<BlockedDomain> = emptyList(),
    val schedules: List<ScheduleRule> = emptyList(),
    val friction: FrictionConfig = FrictionConfig(),
    val bedtime: BedtimeConfig = BedtimeConfig(),
    val strictLock: StrictLockState = StrictLockState(),
    val sessions: List<FocusSessionLog> = emptyList(),
    val intercepts: List<InterceptLog> = emptyList(),
    val dailySeries: List<DailyMetricPoint> = emptyList(),
    val permissions: AndroidPermissionStatus = AndroidPermissionStatus(),
    val account: SignedInAccount? = null,
    val syncStatus: CloudSyncStatus = CloudSyncStatus.LOCAL
)
