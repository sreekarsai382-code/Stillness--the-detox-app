package com.stillness.detox

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Air
import androidx.compose.material.icons.rounded.BarChart
import androidx.compose.material.icons.rounded.Book
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.GridView
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.stillness.detox.audio.CalmAudioEngine
import com.stillness.detox.model.AmbientSound
import com.stillness.detox.model.BreathPhase
import com.stillness.detox.model.DetoxTool
import com.stillness.detox.model.NavTab
import com.stillness.detox.ui.StillnessViewModel
import com.stillness.detox.ui.screens.AtlasScreen
import com.stillness.detox.ui.screens.BlockingAdminScreen
import com.stillness.detox.ui.screens.DetoxToolkitScreen
import com.stillness.detox.ui.screens.HomeScreen
import com.stillness.detox.ui.screens.ResearchScreen
import com.stillness.detox.ui.screens.StatsScreen
import com.stillness.detox.ui.screens.formatCountdown
import com.stillness.detox.ui.theme.StillnessColors
import com.stillness.detox.ui.theme.StillnessTheme
import kotlinx.coroutines.delay

class MainActivity : ComponentActivity() {

    private val viewModel: StillnessViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)

        val launchAction = intent?.getStringExtra("launch_action")
        val startTab = when (launchAction) {
            "breathing", "urge" -> NavTab.DETOX
            else -> NavTab.HOME
        }
        val startTool = when (launchAction) {
            "breathing" -> DetoxTool.BREATHING
            "urge" -> DetoxTool.URGE
            else -> DetoxTool.DELAY
        }
        val startFocusOpen = launchAction == "focus"

        setContent {
            val state by viewModel.uiState.collectAsState()
            val nowMillis by viewModel.nowMillis.collectAsState()
            val toast by viewModel.toastMessage.collectAsState()

            val lifecycleOwner = LocalLifecycleOwner.current
            DisposableEffect(lifecycleOwner) {
                val observer = LifecycleEventObserver { _, event ->
                    if (event == Lifecycle.Event.ON_RESUME) {
                        viewModel.refreshFromDevice()
                    }
                }
                lifecycleOwner.lifecycle.addObserver(observer)
                onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
            }

            StillnessTheme(darkTheme = state.darkTheme) {
                StillnessAppShell(
                    viewModel = viewModel,
                    nowMillis = nowMillis,
                    toast = toast,
                    initialTab = startTab,
                    initialTool = startTool,
                    initialFocusOpen = startFocusOpen
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun StillnessAppShell(
    viewModel: StillnessViewModel,
    nowMillis: Long,
    toast: String?,
    initialTab: NavTab,
    initialTool: DetoxTool,
    initialFocusOpen: Boolean
) {
    val state by viewModel.uiState.collectAsState()
    val context = LocalContext.current
    var activeTab by remember { mutableStateOf(initialTab) }
    var activeTool by remember { mutableStateOf(initialTool) }
    var focusOpen by remember { mutableStateOf(initialFocusOpen) }

    // Trigger reactive re-evaluation on 1s tick
    @Suppress("UNUSED_VARIABLE")
    val tick = nowMillis
    val lockEnforced = viewModel.isLockEnforced()
    val lockRemaining = viewModel.strictLockRemainingSeconds()
    val activeSchedules = viewModel.activeSchedulesNow()
    val sunsetActive = viewModel.isDigitalSunsetActive()

    BackHandler(enabled = focusOpen || activeTab != NavTab.HOME) {
        if (focusOpen) {
            focusOpen = false
        } else if (activeTab != NavTab.HOME) {
            activeTab = NavTab.HOME
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = {
                        Column {
                            Text("Stillness", fontWeight = FontWeight.Bold, fontSize = 18.sp)
                            if (lockEnforced) {
                                Text(
                                    text = "Strict lock · ${formatCountdown(lockRemaining)}",
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            } else if (activeSchedules.isNotEmpty()) {
                                Text(
                                    text = "Shield: ${activeSchedules.first().name}",
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                        }
                    },
                    actions = {
                        IconButton(onClick = { viewModel.toggleTheme() }) {
                            Icon(
                                if (state.darkTheme) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                                contentDescription = "Toggle theme"
                            )
                        }
                        Button(
                            onClick = { focusOpen = true },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .padding(end = 12.dp)
                                .height(38.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = MaterialTheme.colorScheme.primary,
                                contentColor = MaterialTheme.colorScheme.onPrimary
                            )
                        ) {
                            Icon(Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(16.dp))
                            Text("Focus", fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = MaterialTheme.colorScheme.background
                    )
                )
            },
            bottomBar = {
                NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                    val items = listOf(
                        NavTab.HOME to Icons.Rounded.Home,
                        NavTab.RESEARCH to Icons.Rounded.Book,
                        NavTab.BLOCK to Icons.Rounded.Shield,
                        NavTab.DETOX to Icons.Rounded.Air,
                        NavTab.STATS to Icons.Rounded.BarChart,
                        NavTab.ATLAS to Icons.Rounded.GridView
                    )
                    items.forEach { (tab, icon) ->
                        NavigationBarItem(
                            selected = activeTab == tab,
                            onClick = { activeTab = tab },
                            icon = { Icon(icon, contentDescription = tab.label) },
                            label = { Text(tab.label, fontSize = 10.sp) }
                        )
                    }
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                when (activeTab) {
                    NavTab.HOME -> HomeScreen(
                        state = state,
                        isLockEnforced = lockEnforced,
                        onOpenFocus = { focusOpen = true },
                        onOpenTool = { tool ->
                            activeTool = tool
                            activeTab = NavTab.DETOX
                        },
                        onNavigate = { activeTab = it },
                        onToggleSunset = { viewModel.updateBedtime(enabled = !state.bedtime.enabled) },
                        onToggleSunsetPreview = { viewModel.updateBedtime(previewNow = !state.bedtime.previewSunsetNow) },
                        onGoogleSignIn = { viewModel.signInWithGoogle(context) },
                        onSyncNow = { viewModel.syncNow() },
                        onGoogleSignOut = { viewModel.signOutGoogle() }
                    )
                    NavTab.RESEARCH -> ResearchScreen(
                        activePresetName = state.friction.activePresetName,
                        onApplyPreset = { viewModel.applyTeardownPreset(it) }
                    )
                    NavTab.BLOCK -> BlockingAdminScreen(
                        state = state,
                        isLockEnforced = lockEnforced,
                        strictLockRemainingSeconds = lockRemaining,
                        activeSchedulesNow = activeSchedules,
                        onRefreshPermissions = { viewModel.refreshFromDevice() },
                        onOpenPermission = { viewModel.openPermissionSettings(it) },
                        onArmLock = { mins, method -> viewModel.armStrictLock(mins, method) },
                        onReleaseLock = { viewModel.releaseStrictLock() },
                        onUpdateFriction = { base, inc -> viewModel.updateFriction(base, inc) },
                        onToggleApp = { viewModel.toggleAppShield(it) },
                        onCycleAppMode = { id, mode -> viewModel.updateAppMode(id, mode) },
                        onUpdatePackage = { id, pkg -> viewModel.updateAppPackage(id, pkg) },
                        onAddApp = { n, c, p -> viewModel.addApp(n, c, p) },
                        onRemoveApp = { viewModel.removeApp(it) },
                        onAddDomain = { h, n -> viewModel.addDomain(h, n) },
                        onToggleDomain = { viewModel.toggleDomain(it) },
                        onAddSchedule = { n, s, e, d, m -> viewModel.addSchedule(n, s, e, d, m) },
                        onToggleSchedule = { viewModel.toggleSchedule(it) },
                        onToggleScheduleDay = { id, day -> viewModel.toggleScheduleDay(id, day) }
                    )
                    NavTab.DETOX -> DetoxToolkitScreen(
                        state = state,
                        activeTool = activeTool,
                        onSelectTool = { activeTool = it },
                        audio = viewModel.audio,
                        onRecordIntercept = { app, tech, out, wait, trig, note, swap ->
                            viewModel.recordIntercept(app, tech, out, wait, trig, note, swap)
                        }
                    )
                    NavTab.STATS -> StatsScreen(
                        state = state,
                        onUpdateBedtime = { en, dim, mono, prev, snd ->
                            viewModel.updateBedtime(en, dim, mono, prev, snd)
                        }
                    )
                    NavTab.ATLAS -> AtlasScreen()
                }
            }
        }

        // Dusk / Monochrome Evening Scrim
        if (sunsetActive && (state.bedtime.sunsetDimming || state.bedtime.sunsetMonochrome)) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        if (state.bedtime.sunsetMonochrome) Color(0x380E0E0E) else Color(0x1E1A140C)
                    )
            )
        }

        if (focusOpen) {
            FocusSanctuaryOverlay(
                audio = viewModel.audio,
                onClose = { focusOpen = false },
                onComplete = { label, mins, sound ->
                    viewModel.recordFocusSession(label, mins, 2, sound)
                    focusOpen = false
                }
            )
        }

        if (toast != null) {
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = MaterialTheme.colorScheme.onBackground,
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 92.dp, start = 20.dp, end = 20.dp)
            ) {
                Text(
                    text = toast,
                    color = MaterialTheme.colorScheme.background,
                    fontSize = 13.sp,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp)
                )
            }
        }
    }
}

@Composable
private fun FocusSanctuaryOverlay(
    audio: CalmAudioEngine,
    onClose: () -> Unit,
    onComplete: (String, Int, AmbientSound) -> Unit
) {
    var minutes by remember { mutableIntStateOf(25) }
    var remainingSec by remember { mutableIntStateOf(25 * 60) }
    var running by remember { mutableStateOf(false) }
    var label by remember { mutableStateOf("Deep focus session") }
    var selectedSound by remember { mutableStateOf(AmbientSound.RAIN) }

    DisposableEffect(Unit) {
        onDispose {
            audio.stop(fadeOut = true)
        }
    }

    LaunchedEffect(running, selectedSound) {
        if (running && selectedSound != AmbientSound.SILENCE) {
            audio.setBreathSync(false, BreathPhase.IDLE, 1f)
            audio.play(selectedSound)
        } else {
            audio.stop(fadeOut = true)
        }
    }

    LaunchedEffect(running) {
        if (running) {
            while (remainingSec > 0) {
                delay(1000L)
                remainingSec -= 1
            }
            running = false
            onComplete(label, minutes, selectedSound)
        }
    }

    Dialog(
        onDismissRequest = onClose,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(StillnessColors.CanvasOled)
                .padding(28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(
                text = "FOCUS SANCTUARY · OLED",
                fontFamily = FontFamily.Monospace,
                fontSize = 12.sp,
                color = StillnessColors.BreathGlow
            )
            Spacer(modifier = Modifier.height(16.dp))
            OutlinedTextField(
                value = label,
                onValueChange = { label = it },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(24.dp))
            Text(
                text = formatCountdown(remainingSec),
                fontFamily = FontFamily.Monospace,
                fontSize = 52.sp,
                fontWeight = FontWeight.Bold,
                color = StillnessColors.InkOled
            )
            Spacer(modifier = Modifier.height(20.dp))

            if (!running) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(25, 45, 60).forEach { m ->
                        OutlinedButton(
                            onClick = {
                                minutes = m
                                remainingSec = m * 60
                            }
                        ) {
                            Text("${m}m", color = if (minutes == m) StillnessColors.BreathGlow else StillnessColors.MutedOled)
                        }
                    }
                }
                Spacer(modifier = Modifier.height(12.dp))
            }

            Row(
                modifier = Modifier.horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                AmbientSound.entries.forEach { s ->
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = if (selectedSound == s) StillnessColors.BreathGlow else Color(0xFF182220),
                        modifier = Modifier
                            .height(38.dp)
                            .clickable { selectedSound = s }
                    ) {
                        Box(modifier = Modifier.padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
                            Text(
                                s.label,
                                fontSize = 12.sp,
                                color = if (selectedSound == s) StillnessColors.CanvasOled else StillnessColors.MutedOled
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(28.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                Button(
                    onClick = { running = !running },
                    modifier = Modifier.weight(1f).height(50.dp),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Text(if (running) "Pause" else "Start timer", fontWeight = FontWeight.SemiBold)
                }
                OutlinedButton(
                    onClick = {
                        running = false
                        onClose()
                    },
                    modifier = Modifier.weight(1f).height(50.dp),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Text("Exit", color = StillnessColors.InkOled)
                }
            }
        }
    }
}
