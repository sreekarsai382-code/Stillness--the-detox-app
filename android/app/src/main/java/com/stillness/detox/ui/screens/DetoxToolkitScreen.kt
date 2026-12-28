package com.stillness.detox.ui.screens

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.stillness.detox.audio.CalmAudioEngine
import com.stillness.detox.data.StillnessSeedData
import com.stillness.detox.model.AmbientSound
import com.stillness.detox.model.BreathPhase
import com.stillness.detox.model.DetoxTool
import com.stillness.detox.model.DetoxUiState
import com.stillness.detox.ui.theme.StillnessColors
import kotlinx.coroutines.delay
import kotlin.math.exp
import kotlin.math.pow

@Composable
fun DetoxToolkitScreen(
    state: DetoxUiState,
    activeTool: DetoxTool,
    onSelectTool: (DetoxTool) -> Unit,
    audio: CalmAudioEngine,
    onRecordIntercept: (String, String, String, Int, String?, String?, String?) -> Unit
) {
    DisposableEffect(activeTool) {
        onDispose {
            audio.setBreathSync(false, BreathPhase.IDLE, 1f)
            audio.stop(fadeOut = true)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        Text("Detox toolkit", fontSize = 26.sp, fontWeight = FontWeight.Bold)

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            DetoxTool.entries.forEach { tool ->
                val selected = tool == activeTool
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface,
                    modifier = Modifier
                        .height(44.dp)
                        .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(12.dp))
                        .clickable { onSelectTool(tool) }
                ) {
                    Box(modifier = Modifier.padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
                        Text(
                            text = tool.label,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }
        }

        when (activeTool) {
            DetoxTool.DELAY -> OpeningDelayCard(
                baseWait = state.friction.baseWaitSeconds,
                onDeflect = { secs ->
                    onRecordIntercept("Habit App", "Opening Delay", "dismissed", secs, "Habit", null, null)
                }
            )
            DetoxTool.BREATHING -> BreathingRitualCard(
                audio = audio,
                onComplete = { secs, swap ->
                    onRecordIntercept("Mindful Reset", "4-7-8 Breathing", "dismissed", secs, null, null, swap)
                }
            )
            DetoxTool.URGE -> UrgeSurfingCard(
                audio = audio,
                onLogWin = { secs, trigger, note, swap ->
                    onRecordIntercept("Craving Wave", "90s Urge Surfing", "dismissed", secs, trigger, note, swap)
                }
            )
            DetoxTool.INTENTION -> IntentionCheckCard(
                apps = state.apps.map { it.name },
                onLog = { app, reason, mins, deflected ->
                    onRecordIntercept(
                        app,
                        "Intention Check",
                        if (deflected) "dismissed" else "continued",
                        mins * 60,
                        reason,
                        null,
                        null
                    )
                }
            )
            DetoxTool.GRAYSCALE -> GrayscaleLabCard()
        }
    }
}

@Composable
private fun OpeningDelayCard(
    baseWait: Int,
    onDeflect: (Int) -> Unit
) {
    var running by remember { mutableStateOf(false) }
    var remaining by remember(baseWait) { mutableIntStateOf(baseWait) }

    LaunchedEffect(running) {
        if (running) {
            while (remaining > 0) {
                delay(1000L)
                remaining -= 1
            }
            running = false
        }
    }

    Surface(
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surface,
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
    ) {
        Column(
            modifier = Modifier.padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Text("Break the automatic tap", fontSize = 20.sp, fontWeight = FontWeight.Bold)
            Text(
                text = "Waiting $baseWait seconds before opening a habit app lets prefrontal intention catch up.",
                fontSize = 14.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center
            )
            Text(
                text = "${remaining}s",
                fontFamily = FontFamily.Monospace,
                fontSize = 44.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.primary
            )
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(
                    onClick = {
                        if (remaining == 0) remaining = baseWait
                        running = !running
                    },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text(if (running) "Pause" else "Start delay")
                }
                OutlinedButton(
                    onClick = {
                        running = false
                        onDeflect(baseWait - remaining)
                        remaining = baseWait
                    },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Put phone down")
                }
            }
        }
    }
}

@Composable
private fun BreathingRitualCard(
    audio: CalmAudioEngine,
    onComplete: (Int, String) -> Unit
) {
    var cycleLimit by remember { mutableIntStateOf(4) }
    var gentleTempo by remember { mutableStateOf(false) }
    var selectedSound by remember { mutableStateOf(AmbientSound.SILENCE) }
    var phase by remember { mutableStateOf(BreathPhase.IDLE) }
    var cycleIndex by remember { mutableIntStateOf(1) }
    var breathFill by remember { mutableFloatStateOf(0.25f) }
    var paused by remember { mutableStateOf(false) }
    var swapIdx by remember { mutableIntStateOf(0) }

    val inhaleMs = if (gentleTempo) 3000 else 4000
    val holdMs = if (gentleTempo) 5000 else 7000
    val exhaleMs = if (gentleTempo) 6000 else 8000

    LaunchedEffect(phase, paused, selectedSound, breathFill) {
        val active = phase == BreathPhase.PREPARE || phase == BreathPhase.INHALE || phase == BreathPhase.HOLD || phase == BreathPhase.EXHALE
        if (selectedSound != AmbientSound.SILENCE && active && !paused) {
            audio.setBreathSync(true, phase, breathFill)
            audio.play(selectedSound)
        } else if (selectedSound != AmbientSound.SILENCE && phase == BreathPhase.IDLE && !paused) {
            audio.setBreathSync(false, BreathPhase.IDLE, 0.55f)
            audio.play(selectedSound)
        } else {
            audio.stop(fadeOut = true)
        }
    }

    LaunchedEffect(phase, paused, cycleIndex, cycleLimit, gentleTempo) {
        if (paused) return@LaunchedEffect
        when (phase) {
            BreathPhase.PREPARE -> {
                delay(2200L)
                phase = BreathPhase.INHALE
            }
            BreathPhase.INHALE -> {
                val steps = inhaleMs / 40
                for (i in 0..steps) {
                    while (paused) delay(50L)
                    breathFill = 0.25f + 0.75f * (i.toFloat() / steps)
                    delay(40L)
                }
                phase = BreathPhase.HOLD
            }
            BreathPhase.HOLD -> {
                breathFill = 1.0f
                delay(holdMs.toLong())
                phase = BreathPhase.EXHALE
            }
            BreathPhase.EXHALE -> {
                val steps = exhaleMs / 40
                for (i in 0..steps) {
                    while (paused) delay(50L)
                    breathFill = 1.0f - 0.75f * (i.toFloat() / steps)
                    delay(40L)
                }
                if (cycleIndex < cycleLimit) {
                    cycleIndex += 1
                    phase = BreathPhase.INHALE
                } else {
                    phase = BreathPhase.COMPLETE
                    val totalSecs = cycleLimit * ((inhaleMs + holdMs + exhaleMs) / 1000)
                    onComplete(totalSecs, StillnessSeedData.offlineSwaps[swapIdx])
                }
            }
            else -> Unit
        }
    }

    val animatedScale by animateFloatAsState(
        targetValue = 0.65f + 0.35f * breathFill,
        animationSpec = tween(120),
        label = "breathScale"
    )

    Surface(
        shape = RoundedCornerShape(24.dp),
        color = StillnessColors.CanvasOled,
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, StillnessColors.BorderOled, RoundedCornerShape(24.dp))
    ) {
        Column(
            modifier = Modifier.padding(22.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Text(
                text = "CYCLE $cycleIndex OF $cycleLimit · ${if (gentleTempo) "3-5-6s GENTLE" else "4-7-8s STANDARD"}",
                fontFamily = FontFamily.Monospace,
                fontSize = 11.5.sp,
                color = StillnessColors.BreathGlow
            )

            Text(
                text = when (phase) {
                    BreathPhase.IDLE -> "Ready for synchronized breath"
                    BreathPhase.PREPARE -> "Empty your lungs & soften shoulders"
                    BreathPhase.INHALE -> "Inhale slowly through nose"
                    BreathPhase.HOLD -> "Hold gently at full breath"
                    BreathPhase.EXHALE -> "Exhale smoothly through mouth"
                    BreathPhase.COMPLETE -> "Rest & Grounding"
                },
                color = StillnessColors.InkOled,
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center
            )

            Box(modifier = Modifier.size(180.dp), contentAlignment = Alignment.Center) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val maxR = size.minDimension / 2f
                    drawCircle(
                        color = Color(0x3889C2AE),
                        radius = maxR * 0.92f,
                        style = Stroke(width = 3.dp.toPx())
                    )
                    drawCircle(
                        color = Color(0x451E5E4B),
                        radius = maxR * 0.85f * animatedScale
                    )
                    drawCircle(
                        color = StillnessColors.BreathGlow,
                        radius = maxR * 0.54f * animatedScale,
                        style = Stroke(width = 3.dp.toPx())
                    )
                }
                Text(
                    text = when (phase) {
                        BreathPhase.INHALE -> "Inhale"
                        BreathPhase.HOLD -> "Hold"
                        BreathPhase.EXHALE -> "Exhale"
                        BreathPhase.COMPLETE -> "Calm"
                        else -> "4 · 7 · 8"
                    },
                    color = StillnessColors.InkOled,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 18.sp
                )
            }

            // Breath-synchronized Audio Selector
            Text(
                text = if (selectedSound == AmbientSound.SILENCE) {
                    "Optional breath-synced soundscape"
                } else {
                    "Synced to breath · swells on inhale, steady on hold"
                },
                color = StillnessColors.MutedOled,
                fontSize = 12.sp
            )
            SoundSelectorRow(selectedSound = selectedSound, onSelect = { selectedSound = it })

            if (phase == BreathPhase.COMPLETE) {
                Text(
                    text = "Offline next: ${StillnessSeedData.offlineSwaps[swapIdx]}",
                    color = StillnessColors.BreathGlow,
                    fontSize = 13.sp,
                    textAlign = TextAlign.Center
                )
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedButton(onClick = { swapIdx = (swapIdx + 1) % StillnessSeedData.offlineSwaps.size }) {
                        Text("Shuffle idea", color = StillnessColors.InkOled)
                    }
                    Button(
                        onClick = {
                            cycleIndex = 1
                            paused = false
                            phase = BreathPhase.PREPARE
                        }
                    ) {
                        Text("Repeat")
                    }
                }
            } else {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(3, 4, 5).forEach { c ->
                        OutlinedButton(
                            onClick = { cycleLimit = c },
                            modifier = Modifier.height(40.dp)
                        ) {
                            Text(
                                "${c}x",
                                color = if (cycleLimit == c) StillnessColors.BreathGlow else StillnessColors.MutedOled
                            )
                        }
                    }
                    OutlinedButton(
                        onClick = { gentleTempo = !gentleTempo },
                        modifier = Modifier.height(40.dp)
                    ) {
                        Text(if (gentleTempo) "Gentle" else "Standard", color = StillnessColors.InkOled)
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = {
                            if (phase == BreathPhase.IDLE) {
                                cycleIndex = 1
                                paused = false
                                phase = BreathPhase.PREPARE
                            } else {
                                paused = !paused
                            }
                        },
                        modifier = Modifier.height(48.dp)
                    ) {
                        Text(
                            when {
                                phase == BreathPhase.IDLE -> "Start breathing"
                                paused -> "Resume breathing"
                                else -> "Pause pacer"
                            }
                        )
                    }
                    if (phase != BreathPhase.IDLE) {
                        OutlinedButton(
                            onClick = {
                                paused = false
                                phase = BreathPhase.IDLE
                                cycleIndex = 1
                                breathFill = 0.25f
                            },
                            modifier = Modifier.height(48.dp)
                        ) {
                            Text("Reset", color = StillnessColors.InkOled)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun UrgeSurfingCard(
    audio: CalmAudioEngine,
    onLogWin: (Int, String, String, String) -> Unit
) {
    var running by remember { mutableStateOf(false) }
    var elapsedSec by remember { mutableFloatStateOf(0f) }
    var completed by remember { mutableStateOf(false) }
    var selectedSound by remember { mutableStateOf(AmbientSound.RAIN) }
    var selectedTrigger by remember { mutableStateOf("Boredom") }
    var note by remember { mutableStateOf("") }
    var swapIdx by remember { mutableIntStateOf(0) }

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
            while (elapsedSec < 90f) {
                delay(50L)
                elapsedSec = (elapsedSec + 0.05f).coerceAtMost(90f)
            }
            running = false
            completed = true
        }
    }

    Surface(
        shape = RoundedCornerShape(24.dp),
        color = StillnessColors.CanvasOled,
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, StillnessColors.BorderOled, RoundedCornerShape(24.dp))
    ) {
        Column(modifier = Modifier.padding(22.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text("CLINICAL URGE SURFING · 90s", fontFamily = FontFamily.Monospace, fontSize = 11.5.sp, color = StillnessColors.BreathGlow)
            Text("Notice the wave without riding it", color = StillnessColors.InkOled, fontSize = 20.sp, fontWeight = FontWeight.Bold)

            // Smooth Urge Wave Curve Canvas
            Canvas(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(110.dp)
            ) {
                val path = Path()
                val steps = 60
                for (i in 0..steps) {
                    val t = i.toFloat() / steps
                    val x = t * size.width
                    val bell = exp(-((t - 0.34f).pow(2)) / 0.045f)
                    val y = size.height * (0.85f - 0.65f * bell)
                    if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
                }
                drawPath(path, color = Color(0x4589C2AE), style = Stroke(width = 3.dp.toPx(), cap = StrokeCap.Round))

                val p = (elapsedSec / 90f).coerceIn(0f, 1f)
                val px = p * size.width
                val pBell = exp(-((p - 0.34f).pow(2)) / 0.045f)
                val py = size.height * (0.85f - 0.65f * pBell)
                drawCircle(color = StillnessColors.BreathGlow, radius = 7.dp.toPx(), center = Offset(px, py))
            }

            Text(
                text = "${(90f - elapsedSec).toInt().coerceAtLeast(0)}s remaining",
                fontFamily = FontFamily.Monospace,
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                color = StillnessColors.InkOled
            )

            SoundSelectorRow(selectedSound = selectedSound, onSelect = { selectedSound = it })

            if (completed) {
                Text("Urge steadied — log what sparked it", color = StillnessColors.BreathGlow, fontWeight = FontWeight.SemiBold)
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    StillnessSeedData.urgeTriggers.forEach { trig ->
                        val active = trig == selectedTrigger
                        OutlinedButton(onClick = { selectedTrigger = trig }, modifier = Modifier.height(38.dp)) {
                            Text(trig, color = if (active) StillnessColors.BreathGlow else StillnessColors.MutedOled, fontSize = 12.sp)
                        }
                    }
                }
                OutlinedTextField(
                    value = note,
                    onValueChange = { note = it },
                    placeholder = { Text("Optional reflection note...") },
                    modifier = Modifier.fillMaxWidth()
                )
                Text(
                    text = "Offline swap: ${StillnessSeedData.offlineSwaps[swapIdx]}",
                    color = StillnessColors.MutedOled,
                    fontSize = 13.sp
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = { swapIdx = (swapIdx + 1) % StillnessSeedData.offlineSwaps.size }) {
                        Text("Next idea", color = StillnessColors.InkOled)
                    }
                    Button(
                        onClick = {
                            onLogWin(elapsedSec.toInt().coerceAtLeast(10), selectedTrigger, note, StillnessSeedData.offlineSwaps[swapIdx])
                            completed = false
                            elapsedSec = 0f
                            note = ""
                        }
                    ) {
                        Text("Save reflection & log win")
                    }
                }
            } else {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(onClick = { running = !running }, modifier = Modifier.height(48.dp)) {
                        Text(if (running) "Pause wave" else "Start 90s wave")
                    }
                    if (elapsedSec > 5f) {
                        OutlinedButton(
                            onClick = {
                                running = false
                                completed = true
                            },
                            modifier = Modifier.height(48.dp)
                        ) {
                            Text("Urge steadied", color = StillnessColors.InkOled)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun IntentionCheckCard(
    apps: List<String>,
    onLog: (String, String, Int, Boolean) -> Unit
) {
    var selectedApp by remember { mutableStateOf(apps.firstOrNull() ?: "Instagram") }
    var reason by remember { mutableStateOf("Reply to a specific person") }
    var mins by remember { mutableIntStateOf(5) }

    Surface(
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surface,
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
    ) {
        Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("If-then intention check", fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                apps.take(5).forEach { app ->
                    OutlinedButton(onClick = { selectedApp = app }, modifier = Modifier.height(38.dp)) {
                        Text(app, fontWeight = if (selectedApp == app) FontWeight.Bold else FontWeight.Normal, fontSize = 12.sp)
                    }
                }
            }
            OutlinedTextField(
                value = reason,
                onValueChange = { reason = it },
                label = { Text("Exact reason for opening") },
                modifier = Modifier.fillMaxWidth()
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(3, 5, 10).forEach { m ->
                    OutlinedButton(onClick = { mins = m }, modifier = Modifier.height(38.dp)) {
                        Text("${m}m cap", fontWeight = if (mins == m) FontWeight.Bold else FontWeight.Normal, fontSize = 12.sp)
                    }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(onClick = { onLog(selectedApp, reason, mins, true) }, modifier = Modifier.weight(1f).height(48.dp)) {
                    Text("Skip app")
                }
                OutlinedButton(onClick = { onLog(selectedApp, reason, mins, false) }, modifier = Modifier.weight(1f).height(48.dp)) {
                    Text("Visit ${mins}m")
                }
            }
        }
    }
}

@Composable
private fun GrayscaleLabCard() {
    var mono by remember { mutableStateOf(true) }
    Surface(
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surface,
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
    ) {
        Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text("Grayscale reward drain", fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Text(
                text = "Candy-red badges hijack visual salience. Stripping color makes feeds noticeably calmer.",
                fontSize = 13.5.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                val badgeColors = if (mono) listOf(Color(0xFF666666), Color(0xFF888888), Color(0xFF4D4D4D))
                else listOf(Color(0xFFE1306C), Color(0xFFFF0000), Color(0xFF1DA1F2))
                badgeColors.forEach { c ->
                    Surface(color = c, shape = RoundedCornerShape(14.dp), modifier = Modifier.size(56.dp)) {}
                }
            }
            Button(onClick = { mono = !mono }, modifier = Modifier.height(46.dp)) {
                Text(if (mono) "Show full color" else "Enable grayscale")
            }
        }
    }
}

@Composable
private fun SoundSelectorRow(
    selectedSound: AmbientSound,
    onSelect: (AmbientSound) -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        AmbientSound.entries.forEach { s ->
            val active = s == selectedSound
            Surface(
                shape = RoundedCornerShape(10.dp),
                color = if (active) StillnessColors.BreathGlow else Color(0xFF182220),
                modifier = Modifier
                    .height(38.dp)
                    .clickable { onSelect(s) }
            ) {
                Box(modifier = Modifier.padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
                    Text(
                        text = s.label,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium,
                        color = if (active) StillnessColors.CanvasOled else StillnessColors.MutedOled
                    )
                }
            }
        }
    }
}
