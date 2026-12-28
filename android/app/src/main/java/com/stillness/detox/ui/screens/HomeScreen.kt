package com.stillness.detox.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AccountCircle
import androidx.compose.material.icons.rounded.Bedtime
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material.icons.rounded.Waves
import androidx.compose.material.icons.rounded.Air
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.stillness.detox.model.DetoxTool
import com.stillness.detox.model.DetoxUiState
import com.stillness.detox.model.NavTab
import com.stillness.detox.ui.theme.StillnessColors

@Composable
fun HomeScreen(
    state: DetoxUiState,
    isLockEnforced: Boolean,
    onOpenFocus: () -> Unit,
    onOpenTool: (DetoxTool) -> Unit,
    onNavigate: (NavTab) -> Unit,
    onToggleSunset: () -> Unit,
    onToggleSunsetPreview: () -> Unit,
    onGoogleSignIn: () -> Unit,
    onSyncNow: () -> Unit,
    onGoogleSignOut: () -> Unit
) {
    val usedTotal = state.apps.sumOf { it.usedTodayMinutes }
    val shieldedCount = state.apps.count { it.shielded }
    val deflectedCount = state.intercepts.count { it.outcome == "dismissed" }
    val progress = (usedTotal.toFloat() / state.dailyGoalMinutes.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)
    val usedH = usedTotal / 60
    val usedM = usedTotal % 60
    val ringTrack = MaterialTheme.colorScheme.outline
    val ringFill = MaterialTheme.colorScheme.primary

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        // Calm Hero Budget Anchor
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(28.dp))
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp, vertical = 28.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = if (isLockEnforced) "Native Kotlin Android · Strict lock active" else "Native Kotlin Android · Local-first",
                    color = MaterialTheme.colorScheme.primary,
                    fontFamily = FontFamily.Monospace,
                    fontSize = 11.5.sp
                )
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = "Room to breathe, away from the feed.",
                    fontSize = 24.sp,
                    lineHeight = 30.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(24.dp))

                Box(
                    modifier = Modifier.size(188.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val strokePx = 7.dp.toPx()
                        drawArc(
                            color = ringTrack,
                            startAngle = 0f,
                            sweepAngle = 360f,
                            useCenter = false,
                            style = Stroke(width = strokePx)
                        )
                        drawArc(
                            color = ringFill,
                            startAngle = -90f,
                            sweepAngle = 360f * progress,
                            useCenter = false,
                            style = Stroke(width = strokePx, cap = StrokeCap.Round)
                        )
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = if (usedH > 0) "${usedH}h ${usedM.toString().padStart(2, '0')}m" else "${usedM}m",
                            fontFamily = FontFamily.Monospace,
                            fontSize = 30.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "of ${state.dailyGoalMinutes / 60}h ${(state.dailyGoalMinutes % 60).let { if (it > 0) "${it}m " else "" }}goal",
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            fontSize = 12.sp
                        )
                    }
                }

                Spacer(modifier = Modifier.height(24.dp))

                Button(
                    onClick = onOpenFocus,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MaterialTheme.colorScheme.primary,
                        contentColor = MaterialTheme.colorScheme.onPrimary
                    )
                ) {
                    Icon(Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Start focus session", fontWeight = FontWeight.SemiBold, fontSize = 14.5.sp)
                }
            }
        }

        // Quiet 3-Metric Row
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            MetricSummaryCard(
                label = "Shielded",
                value = "$shieldedCount apps",
                action = "Rules",
                onClick = { onNavigate(NavTab.BLOCK) },
                modifier = Modifier.weight(1f)
            )
            MetricSummaryCard(
                label = "Deflected",
                value = "$deflectedCount",
                action = "Trends",
                onClick = { onNavigate(NavTab.STATS) },
                modifier = Modifier.weight(1f)
            )
            MetricSummaryCard(
                label = "Streak",
                value = "${state.streakDays}d",
                action = "${state.graceDaysRemaining} grace",
                onClick = { onNavigate(NavTab.STATS) },
                modifier = Modifier.weight(1f)
            )
        }

        // Detox Ritual Quick Launchers
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Pause the loop gently", fontSize = 19.sp, fontWeight = FontWeight.Bold)
                Text(
                    text = "All tools →",
                    color = MaterialTheme.colorScheme.primary,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.clickable { onNavigate(NavTab.DETOX) }
                )
            }

            RitualLaunchRow(
                icon = Icons.Rounded.Timer,
                title = "Opening delay",
                subtitle = "Wait ${state.friction.baseWaitSeconds}s before habit apps so autopilot fades.",
                onClick = { onOpenTool(DetoxTool.DELAY) }
            )
            RitualLaunchRow(
                icon = Icons.Rounded.Air,
                title = "4-7-8 Breathing ritual",
                subtitle = "Breath-locked audio swells on inhale and steadies during 7s hold.",
                onClick = { onOpenTool(DetoxTool.BREATHING) }
            )
            RitualLaunchRow(
                icon = Icons.Rounded.Waves,
                title = "90-second urge wave",
                subtitle = "Surf an impulse with calm rain audio and reflection notes.",
                onClick = { onOpenTool(DetoxTool.URGE) }
            )
        }

        // Digital Sunset Card
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Rounded.Bedtime, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(16.dp))
                    Text(
                        text = "Digital sunset · ${state.bedtime.sunsetStart}",
                        fontFamily = FontFamily.Monospace,
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
                Text(
                    text = "Rest comes easier without bright feeds in bed.",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Dims screen contrast and locks shielded apps until ${state.bedtime.morningRelease}.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontSize = 13.5.sp,
                    lineHeight = 19.sp
                )
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = onToggleSunset,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.height(44.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (state.bedtime.enabled) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                            contentColor = if (state.bedtime.enabled) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface
                        )
                    ) {
                        Text(if (state.bedtime.enabled) "Sunset enabled" else "Enable sunset", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                    OutlinedButton(
                        onClick = onToggleSunsetPreview,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.height(44.dp)
                    ) {
                        Text(
                            if (state.bedtime.previewSunsetNow) "Exit dusk" else "Preview dusk",
                            fontSize = 13.sp
                        )
                    }
                }
            }
        }

        // Google Sign-In & Cross-Device Backup Card
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Rounded.AccountCircle, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
                    Text(
                        text = if (state.account == null) "GOOGLE ACCOUNT" else state.syncStatus.label.uppercase(),
                        fontFamily = FontFamily.Monospace,
                        fontSize = 11.5.sp,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
                if (state.account == null) {
                    Text("Back up rules with Google", fontSize = 17.sp, fontWeight = FontWeight.Bold)
                    Text(
                        text = "Optional sign-in syncs your app limits, schedules, and focus streaks between Android and web.",
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        lineHeight = 18.sp
                    )
                    Button(
                        onClick = onGoogleSignIn,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().height(46.dp)
                    ) {
                        Text("Sign in with Google", fontWeight = FontWeight.SemiBold)
                    }
                } else {
                    Text(state.account.displayName, fontSize = 17.sp, fontWeight = FontWeight.Bold)
                    if (state.account.email.isNotBlank()) {
                        Text(
                            text = state.account.email,
                            fontSize = 12.5.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(
                            onClick = onSyncNow,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.height(44.dp)
                        ) {
                            Text("Sync now", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                        }
                        OutlinedButton(
                            onClick = onGoogleSignOut,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.height(44.dp)
                        ) {
                            Text("Sign out", fontSize = 13.sp)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun MetricSummaryCard(
    label: String,
    value: String,
    action: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        modifier = modifier
            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(20.dp))
            .clickable(onClick = onClick)
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(label, fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, fontFamily = FontFamily.Monospace, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Text(action, fontSize = 11.5.sp, color = StillnessColors.SoftSage, fontWeight = FontWeight.Medium)
        }
    }
}

@Composable
private fun RitualLaunchRow(
    icon: ImageVector,
    title: String,
    subtitle: String,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(20.dp))
            .clickable(onClick = onClick)
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.primaryContainer,
                modifier = Modifier.size(44.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.onPrimaryContainer, modifier = Modifier.size(20.dp))
                }
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(title, fontSize = 15.5.sp, fontWeight = FontWeight.SemiBold)
                Spacer(modifier = Modifier.height(2.dp))
                Text(subtitle, fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, lineHeight = 18.sp)
            }
        }
    }
}
