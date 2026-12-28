package com.stillness.detox.data

import com.stillness.detox.model.AppTeardown
import com.stillness.detox.model.AtlasScreenSpec
import com.stillness.detox.model.BlockedDomain
import com.stillness.detox.model.DailyMetricPoint
import com.stillness.detox.model.DetoxUiState
import com.stillness.detox.model.FocusSessionLog
import com.stillness.detox.model.FrictionMode
import com.stillness.detox.model.InterceptLog
import com.stillness.detox.model.ManagedApp
import com.stillness.detox.model.ScheduleRule
import com.stillness.detox.model.AmbientSound

object StillnessSeedData {

    val knownPackages: Map<String, String> = mapOf(
        "instagram" to "com.instagram.android",
        "tiktok" to "com.zhiliaoapp.musically",
        "youtube" to "com.google.android.youtube",
        "twitter" to "com.twitter.android",
        "x" to "com.twitter.android",
        "reddit" to "com.reddit.frontpage",
        "facebook" to "com.facebook.katana",
        "snapchat" to "com.snapchat.android",
        "threads" to "com.instagram.barcelona",
        "discord" to "com.discord",
        "netflix" to "com.netflix.mediaclient",
        "twitch" to "tv.twitch.android.app"
    )

    fun inferPackage(name: String): String {
        val norm = name.lowercase().replace(Regex("[^a-z0-9]"), "")
        return knownPackages.entries.firstOrNull { norm.contains(it.key) }?.value.orEmpty()
    }

    fun initialUiState(): DetoxUiState {
        val now = System.currentTimeMillis()
        return DetoxUiState(
            darkTheme = true,
            dailyGoalMinutes = 150,
            streakDays = 12,
            graceDaysRemaining = 2,
            apps = listOf(
                ManagedApp("app-ig", "Instagram", "Social", "com.instagram.android", 25, 4, 2, 14, true, FrictionMode.TIMED),
                ManagedApp("app-tt", "TikTok", "Short Video", "com.zhiliaoapp.musically", 15, 3, 1, 6, true, FrictionMode.HARD),
                ManagedApp("app-yt", "YouTube", "Short Video", "com.google.android.youtube", 35, 5, 2, 18, true, FrictionMode.GENTLE),
                ManagedApp("app-x", "X / Twitter", "News", "com.twitter.android", 20, 4, 3, 15, true, FrictionMode.TIMED),
                ManagedApp("app-reddit", "Reddit", "News", "com.reddit.frontpage", 20, 3, 1, 8, true, FrictionMode.GENTLE),
                ManagedApp("app-shop", "Shopping Apps", "Shopping", "", 15, 2, 0, 0, false, FrictionMode.GENTLE),
                ManagedApp("app-games", "Casual Games", "Games", "", 20, 2, 0, 0, true, FrictionMode.TIMED)
            ),
            domains = listOf(
                BlockedDomain("dom-1", "instagram.com", "Web feed loophole", true),
                BlockedDomain("dom-2", "youtube.com/shorts", "Short-form embed strip", true),
                BlockedDomain("dom-3", "reddit.com", "Late-night threads", true),
                BlockedDomain("dom-4", "x.com", "Breaking news loop", true)
            ),
            schedules = listOf(
                ScheduleRule("sch-morning", "Morning Quiet", "06:30", "08:30", listOf(0, 1, 2, 3, 4, 5, 6), FrictionMode.HARD, true, "Keeps feeds silent during waking hours."),
                ScheduleRule("sch-work", "Deep Work Hours", "09:30", "12:30", listOf(0, 1, 2, 3, 4), FrictionMode.HARD, true, "Weekday morning sanctuary for uninterrupted focus."),
                ScheduleRule("sch-evening", "Evening Unwind", "20:00", "22:00", listOf(0, 1, 2, 3, 4), FrictionMode.TIMED, true, "Softens loops before digital sunset begins.")
            ),
            sessions = listOf(
                FocusSessionLog("ses-1", "Morning writing sprint", 45, now - 8_400_000L, 4, AmbientSound.RAIN),
                FocusSessionLog("ses-2", "Architecture review", 60, now - 86_400_000L, 6, AmbientSound.FOREST)
            ),
            intercepts = listOf(
                InterceptLog("int-1", "Instagram", "Breathing Pause", "dismissed", 6, now - 2_880_000L, "Habit", null, "Drink cold water"),
                InterceptLog("int-2", "TikTok", "Hard Shield", "dismissed", 10, now - 7_500_000L, "Boredom", null, null),
                InterceptLog("int-3", "YouTube", "Urge Surfing", "dismissed", 90, now - 64_800_000L, "Stress", "Waited 90s until craving dropped.", "Look 20ft out window")
            ),
            dailySeries = listOf(
                DailyMetricPoint("Mon", 198, 110),
                DailyMetricPoint("Tue", 164, 135),
                DailyMetricPoint("Wed", 148, 150),
                DailyMetricPoint("Thu", 112, 210),
                DailyMetricPoint("Fri", 136, 165),
                DailyMetricPoint("Sat", 175, 90),
                DailyMetricPoint("Sun", 89, 185)
            )
        )
    }

    val teardowns: List<AppTeardown> = listOf(
        AppTeardown("opal", "Opal", "Deep focus & strict anti-bypass lock", "Focus Score + Hard Lock", "Pair strict lock with scheduled focus windows.", 8, 5, FrictionMode.HARD),
        AppTeardown("onesec", "one sec", "Breathing pause before habit launches", "4-second exhale delay", "Interrupting dopamine before the feed loads cuts opens by 57%.", 6, 4, FrictionMode.TIMED),
        AppTeardown("screenzen", "ScreenZen", "Open caps & timed allowances", "Strict open quota + cooldown", "Cap opens per day and short 5–7 minute visit timers.", 5, 3, FrictionMode.TIMED),
        AppTeardown("jomo", "Jomo", "Warm mindful rules & intention check", "Intention + commitment phrase", "Ask why you are opening an app before lifting the shield.", 6, 4, FrictionMode.GENTLE),
        AppTeardown("freedom", "Freedom", "Cross-session recurring schedules", "Locked recurring schedules", "Automated morning and bedtime schedules beat willpower.", 7, 5, FrictionMode.HARD),
        AppTeardown("forest", "Forest", "Visual focus sanctuary & gentle ambient audio", "Single-tap deep work timer", "Turn 25–50 minute sessions into calm, uninterrupted anchors.", 5, 2, FrictionMode.GENTLE),
        AppTeardown("clearspace", "Clearspace", "Clean breath-budget check-ins", "Minimalist monochrome pause", "Reduce visual contrast and reward loops at dusk.", 7, 4, FrictionMode.TIMED)
    )

    val urgeTriggers = listOf("Boredom", "Stress", "FOMO", "Tired", "Habit")

    val offlineSwaps = listOf(
        "Drink a glass of cold water",
        "Look 20 feet out a window for 2 minutes",
        "Take an 8-minute walk without your phone",
        "Stretch neck and shoulders slowly",
        "Read four pages of a real book"
    )

    val atlasScreens: List<AtlasScreenSpec> = listOf(
        AtlasScreenSpec(1, "01", "Calm Splash Horizon", "Onboarding", "Atmospheric Brand", "Tranquil sage horizon introducing local-first detox."),
        AtlasScreenSpec(2, "02", "Baseline Screen Diagnosis", "Onboarding", "Slider Input", "Calibrate current daily screen-time baseline."),
        AtlasScreenSpec(3, "03", "Reclaimed Life Projection", "Onboarding", "Impact Math", "Shows reclaimed weeks per year away from feeds."),
        AtlasScreenSpec(4, "04", "Usage Access Consent", "Onboarding", "Transparent Prompt", "Explains Android UsageStats privacy clearly."),
        AtlasScreenSpec(5, "05", "Accessibility Shield Setup", "Onboarding", "Guided Toggle", "Privacy-safe foreground package detection setup."),
        AtlasScreenSpec(6, "06", "Starter Shield Bundle", "Onboarding", "Multi-Select", "Pick Social, Short Video, and News defaults."),
        AtlasScreenSpec(7, "07", "First Focus Commitment", "Onboarding", "Goal Ring", "Sets initial daily screen budget."),
        AtlasScreenSpec(8, "08", "Daylight Home Sanctuary", "Focus", "Budget Ring", "Quiet daily budget ring and quick tools."),
        AtlasScreenSpec(9, "09", "Evening Dusk Home", "Focus", "Dusk Theme", "Warm evening dimming ahead of digital sunset."),
        AtlasScreenSpec(10, "10", "Session Launcher Sheet", "Focus", "Bottom Sheet", "25m, 45m, and 60m duration presets."),
        AtlasScreenSpec(11, "11", "OLED Focus Timer", "Focus", "Pure Black", "Distraction-free countdown with ambient audio."),
        AtlasScreenSpec(12, "12", "Gentle Pause Friction", "Focus", "Friction Modal", "Requires brief breath before abandoning focus."),
        AtlasScreenSpec(13, "13", "Session Grounding Summary", "Focus", "Completion", "Logs deflected urges and calm mood rating."),
        AtlasScreenSpec(14, "14", "Focus Ambient Mixer", "Focus", "Audio Drawer", "Offline Rain, Forest wind, and Delta waves."),
        AtlasScreenSpec(15, "15", "App Shield Directory", "App Shield", "Rule List", "Per-app daily caps, open caps, and Android package IDs."),
        AtlasScreenSpec(16, "16", "Strict Lock Arming", "App Shield", "Anti-Bypass", "Gates rule edits behind phrase, PIN, or delay."),
        AtlasScreenSpec(17, "17", "Emergency Override Check", "App Shield", "Friction Gate", "Typed commitment phrase check during strict lock."),
        AtlasScreenSpec(18, "18", "Domain Loophole Blocker", "App Shield", "URL Rules", "Blocks mobile web feeds like youtube.com/shorts."),
        AtlasScreenSpec(19, "19", "Breathing Intercept Overlay", "App Shield", "Android Overlay", "Full-screen breathing pause over shielded apps."),
        AtlasScreenSpec(20, "20", "Timed Allowance Countdown", "App Shield", "Grace Window", "5–7 minute mindful visit timer before re-lock."),
        AtlasScreenSpec(21, "21", "Opening Delay Pacer", "Mindful", "Autopilot Break", "Escalating wait before opening habit apps."),
        AtlasScreenSpec(22, "22", "4-7-8 Breath Pacer", "Mindful", "Audio-Locked", "Swells sound on inhale, steady 7s hold, soft exhale."),
        AtlasScreenSpec(23, "23", "Rest & Grounding Cue", "Mindful", "Post-Breath", "Calm finish screen with offline activity prompt."),
        AtlasScreenSpec(24, "24", "90s Clinical Urge Wave", "Mindful", "Urge Surfing", "Animated craving crest curve with rain audio."),
        AtlasScreenSpec(25, "25", "Post-Urge Trigger Log", "Mindful", "Reflection", "Tag trigger (Boredom, Stress, FOMO) & note."),
        AtlasScreenSpec(26, "26", "If-Then Intention Check", "Mindful", "Clarifier", "Defines specific reason and minute cap."),
        AtlasScreenSpec(27, "27", "Grayscale Lab Preview", "Mindful", "Desaturation", "Demonstrates stripping candy color dopamine."),
        AtlasScreenSpec(28, "28", "Morning Quiet Schedule", "Schedules", "Time Window", "Keeps early hours feed-free."),
        AtlasScreenSpec(29, "29", "Deep Work Schedule", "Schedules", "Weekday Rule", "Mon–Fri automated hard lock window."),
        AtlasScreenSpec(30, "30", "Evening Unwind Rule", "Schedules", "Ramp Down", "Timed friction before sleep window."),
        AtlasScreenSpec(31, "31", "Bedtime Digital Sunset", "Schedules", "Sleep Hygiene", "Dims brightness and locks feeds overnight."),
        AtlasScreenSpec(32, "32", "Custom Schedule Builder", "Schedules", "Day Chips", "Interactive M–S chip and mode selector."),
        AtlasScreenSpec(33, "33", "Weekly Screen vs Focus", "Analytics", "Bar Chart", "Compares reclaimed focus against screen time."),
        AtlasScreenSpec(34, "34", "Urge Trigger Breakdown", "Analytics", "Pattern Insights", "Surfaces top emotional triggers cleanly."),
        AtlasScreenSpec(35, "35", "Deflection History Feed", "Analytics", "Event Log", "Chronological record of wins and notes."),
        AtlasScreenSpec(36, "36", "Pickup Impulse Heatmap", "Analytics", "Time Grid", "Reveals peak vulnerability hours."),
        AtlasScreenSpec(37, "37", "Quiet Streak & Grace Days", "Analytics", "Compassionate", "Protects streaks without guilt spirals."),
        AtlasScreenSpec(38, "38", "Focus Accountability Card", "Social", "Quiet Check-In", "Optional milestone reflection without feeds."),
        AtlasScreenSpec(39, "39", "Shared Quiet Session", "Social", "Co-Focus", "Silent parallel focus commitment."),
        AtlasScreenSpec(40, "40", "Offline Swap Library", "Social", "Real World", "Curated physical alternatives when urges hit."),
        AtlasScreenSpec(41, "41", "Android Permission Hub", "Settings", "OS Setup", "Live UsageStats, Accessibility, Overlay status."),
        AtlasScreenSpec(42, "42", "Package ID Mapper", "Settings", "Android App ID", "Maps custom Android package names to rules."),
        AtlasScreenSpec(43, "43", "Theme & OLED Contrast", "Settings", "Display", "Switch daylight canvas and pure OLED dark."),
        AtlasScreenSpec(44, "44", "PIN & Phrase Vault", "Settings", "Override Setup", "Customize strict lock commitment phrase."),
        AtlasScreenSpec(45, "45", "Local JSON & CSV Backup", "Settings", "Portability", "Export rules locally with zero cloud account."),
        AtlasScreenSpec(46, "46", "Emergency Bypass Cooldown", "App Shield", "Delay Lock", "15-second pause before unlocking strict lock."),
        AtlasScreenSpec(47, "47", "Android Launcher Shortcuts", "Settings", "Quick Launch", "Long-press icon for Focus, Breath, Urge Wave."),
        AtlasScreenSpec(48, "48", "Evening Soundscape Sleep", "Schedules", "Audio Fade", "Rain, Forest wind, or Delta waves at sunset."),
        AtlasScreenSpec(49, "49", "App Cap Reached Wall", "App Shield", "Daily Quota", "Hard lock automatically triggers past daily limit."),
        AtlasScreenSpec(50, "50", "Stillness Mindful Summary", "Analytics", "Weekly Digest", "Calm recap of hours reclaimed this week.")
    )
}
