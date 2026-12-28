package com.stillness.detox.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.border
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.stillness.detox.model.AmbientSound
import com.stillness.detox.model.DetoxUiState
import com.stillness.detox.ui.theme.StillnessColors

@Composable
fun StatsScreen(
    state: DetoxUiState,
    onUpdateBedtime: (Boolean?, Boolean?, Boolean?, Boolean?, AmbientSound?) -> Unit
) {
    val totalFocusMins = state.sessions.sumOf { it.durationMinutes }
    val deflected = state.intercepts.count { it.outcome == "dismissed" }
    val topTriggers = state.intercepts
        .mapNotNull { it.trigger }
        .groupingBy { it }
        .eachCount()
        .entries
        .sortedByDescending { it.value }
        .take(3)

    val focusBarColor = MaterialTheme.colorScheme.primary
    val screenBarColor = MaterialTheme.colorScheme.outline

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        Text("Analytics & digital sunset", fontSize = 26.sp, fontWeight = FontWeight.Bold)

        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                modifier = Modifier
                    .weight(1f)
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(20.dp))
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Focus banked", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text("${totalFocusMins}m", fontFamily = FontFamily.Monospace, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                }
            }
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                modifier = Modifier
                    .weight(1f)
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(20.dp))
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Urges deflected", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text("$deflected", fontFamily = FontFamily.Monospace, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        // Weekly Bar Chart
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Weekly screen vs focus", fontSize = 17.sp, fontWeight = FontWeight.Bold)
                Canvas(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(120.dp)
                ) {
                    val maxVal = 220f
                    val count = state.dailySeries.size.coerceAtLeast(1)
                    val groupW = size.width / count
                    val barW = groupW * 0.28f
                    state.dailySeries.forEachIndexed { idx, pt ->
                        val cx = idx * groupW + groupW * 0.2f
                        val scrH = (pt.screenMinutes / maxVal).coerceIn(0.05f, 1f) * size.height
                        val focH = (pt.focusMinutes / maxVal).coerceIn(0.05f, 1f) * size.height
                        drawRoundRect(
                            color = screenBarColor,
                            topLeft = Offset(cx, size.height - scrH),
                            size = Size(barW, scrH),
                            cornerRadius = CornerRadius(6f, 6f)
                        )
                        drawRoundRect(
                            color = focusBarColor,
                            topLeft = Offset(cx + barW + 6f, size.height - focH),
                            size = Size(barW, focH),
                            cornerRadius = CornerRadius(6f, 6f)
                        )
                    }
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
                    state.dailySeries.forEach {
                        Text(it.label, fontFamily = FontFamily.Monospace, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }

        // Digital Sunset + Evening Soundscape
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Digital sunset · ${state.bedtime.sunsetStart} – ${state.bedtime.morningRelease}", fontSize = 17.sp, fontWeight = FontWeight.Bold)
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Evening dusk dimming", fontSize = 14.sp)
                    Switch(checked = state.bedtime.sunsetDimming, onCheckedChange = { onUpdateBedtime(null, it, null, null, null) })
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Monochrome filter", fontSize = 14.sp)
                    Switch(checked = state.bedtime.sunsetMonochrome, onCheckedChange = { onUpdateBedtime(null, null, it, null, null) })
                }
                OutlinedButton(
                    onClick = { onUpdateBedtime(null, null, null, !state.bedtime.previewSunsetNow, null) },
                    modifier = Modifier.fillMaxWidth().height(44.dp)
                ) {
                    Text(if (state.bedtime.previewSunsetNow) "Exit dusk preview" else "Preview dusk filter now")
                }

                Spacer(modifier = Modifier.height(4.dp))
                Text("Evening soundscape", fontSize = 13.5.sp, fontWeight = FontWeight.SemiBold)
                Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    AmbientSound.entries.forEach { sound ->
                        val active = state.bedtime.eveningSound == sound
                        Button(
                            onClick = { onUpdateBedtime(null, null, null, null, sound) },
                            modifier = Modifier.height(40.dp),
                            shape = RoundedCornerShape(10.dp),
                            colors = androidx.compose.material3.ButtonDefaults.buttonColors(
                                containerColor = if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                                contentColor = if (active) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface
                            )
                        ) {
                            Text(sound.label, fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        // Intercept History & Trigger Summary
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Recent intercept log", fontSize = 17.sp, fontWeight = FontWeight.Bold)
                if (topTriggers.isNotEmpty()) {
                    Text(
                        text = "Top triggers: " + topTriggers.joinToString(" · ") { "${it.key} (${it.value})" },
                        fontFamily = FontFamily.Monospace,
                        fontSize = 11.5.sp,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
                state.intercepts.take(12).forEach { ev ->
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(3.dp)
                    ) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(ev.appName, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                            Text(
                                text = if (ev.outcome == "dismissed") "Deflected" else "Visited",
                                fontFamily = FontFamily.Monospace,
                                fontSize = 11.5.sp,
                                color = if (ev.outcome == "dismissed") StillnessColors.SoftSage else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Text("${ev.technique} · ${ev.waitSeconds}s", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        if (!ev.trigger.isNullOrBlank()) {
                            Text("Trigger: ${ev.trigger}", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                        }
                        if (!ev.note.isNullOrBlank()) {
                            Text("\"${ev.note}\"", fontSize = 12.sp)
                        }
                        if (!ev.offlineSwap.isNullOrBlank()) {
                            Text("Next offline: ${ev.offlineSwap}", fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }
    }
}
