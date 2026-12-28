package com.stillness.detox.ui.screens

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
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.LockOpen
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.stillness.detox.model.DetoxUiState
import com.stillness.detox.model.FrictionMode
import com.stillness.detox.model.OverrideMethod
import com.stillness.detox.model.ScheduleRule
import com.stillness.detox.ui.theme.StillnessColors
import kotlinx.coroutines.delay

private val DAY_LABELS = listOf("M", "T", "W", "T", "F", "S", "S")

fun formatCountdown(totalSec: Int): String {
    val h = totalSec / 3600
    val m = (totalSec % 3600) / 60
    val s = totalSec % 60
    return if (h > 0) {
        "$h:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}"
    } else {
        "${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}"
    }
}

@Composable
fun BlockingAdminScreen(
    state: DetoxUiState,
    isLockEnforced: Boolean,
    strictLockRemainingSeconds: Int,
    activeSchedulesNow: List<ScheduleRule>,
    onRefreshPermissions: () -> Unit,
    onOpenPermission: (String) -> Unit,
    onArmLock: (Int, OverrideMethod) -> Unit,
    onReleaseLock: () -> Unit,
    onUpdateFriction: (Int?, Int?) -> Unit,
    onToggleApp: (String) -> Unit,
    onCycleAppMode: (String, FrictionMode) -> Unit,
    onUpdatePackage: (String, String) -> Unit,
    onAddApp: (String, String, String) -> Unit,
    onRemoveApp: (String) -> Unit,
    onAddDomain: (String, String) -> Unit,
    onToggleDomain: (String) -> Unit,
    onAddSchedule: (String, String, String, List<Int>, FrictionMode) -> Unit,
    onToggleSchedule: (String) -> Unit,
    onToggleScheduleDay: (String, Int) -> Unit
) {
    var showUnlockDialog by remember { mutableStateOf(false) }
    var lockMinutes by remember { mutableIntStateOf(60) }
    var lockMethod by remember { mutableStateOf(state.strictLock.overrideMethod) }

    var newAppName by remember { mutableStateOf("") }
    var newAppPkg by remember { mutableStateOf("") }
    var newDomainHost by remember { mutableStateOf("") }
    var newSchedName by remember { mutableStateOf("") }
    var newSchedStart by remember { mutableStateOf("14:00") }
    var newSchedEnd by remember { mutableStateOf("16:00") }
    var newSchedDays by remember { mutableStateOf(listOf(0, 1, 2, 3, 4)) }

    val activeSchedIds = activeSchedulesNow.map { it.id }.toSet()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        Text("App blocking & strict lock", fontSize = 26.sp, fontWeight = FontWeight.Bold)

        // Android Device Shield Permissions
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Android Device Shield", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                        Text(
                            text = "Grant these three Android permissions so Stillness intercepts blocked apps automatically.",
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    IconButton(onClick = onRefreshPermissions) {
                        Icon(Icons.Rounded.Refresh, contentDescription = "Refresh status")
                    }
                }

                PermissionRow(
                    title = "Usage Access",
                    detail = "Reads today's foreground minutes per app",
                    granted = state.permissions.usageAccess,
                    onClick = { onOpenPermission("usage") }
                )
                PermissionRow(
                    title = "Accessibility Shield",
                    detail = "Detects shielded app launches without reading screen text",
                    granted = state.permissions.accessibility,
                    onClick = { onOpenPermission("accessibility") }
                )
                PermissionRow(
                    title = "Display Over Apps",
                    detail = "Shows the calm breathing pause screen over apps",
                    granted = state.permissions.overlay,
                    onClick = { onOpenPermission("overlay") }
                )
            }
        }

        // Strict Lock Card
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = if (isLockEnforced) StillnessColors.SageTintDark else MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(
                        if (isLockEnforced) Icons.Rounded.Lock else Icons.Rounded.LockOpen,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = if (isLockEnforced) {
                            "Strict lock active · ${formatCountdown(strictLockRemainingSeconds)} remaining"
                        } else {
                            "Strict lock unlocked"
                        },
                        fontFamily = FontFamily.Monospace,
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.primary
                    )
                }

                Text(
                    text = if (isLockEnforced) "Rule edits are locked" else "Prevent impulsive rule edits",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold
                )

                if (isLockEnforced) {
                    Button(
                        onClick = { showUnlockDialog = true },
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Request emergency unlock")
                    }
                } else {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(15 to "15m", 60 to "1h", 240 to "4h").forEach { (mins, label) ->
                            val selected = lockMinutes == mins
                            OutlinedButton(
                                onClick = { lockMinutes = mins },
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.height(44.dp)
                            ) {
                                Text(
                                    label,
                                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Normal,
                                    color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
                                )
                            }
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OverrideMethod.entries.forEach { method ->
                            val selected = lockMethod == method
                            OutlinedButton(
                                onClick = { lockMethod = method },
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.height(44.dp)
                            ) {
                                Text(
                                    when (method) {
                                        OverrideMethod.PHRASE -> "Phrase"
                                        OverrideMethod.PIN -> "PIN"
                                        OverrideMethod.DELAY -> "15s"
                                    },
                                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Normal,
                                    color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
                                )
                            }
                        }
                    }
                    Button(
                        onClick = { onArmLock(lockMinutes, lockMethod) },
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Arm strict lock", fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        // Friction Parameters
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Friction parameters", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Text(
                    text = "Base pause delay: ${state.friction.baseWaitSeconds}s",
                    fontFamily = FontFamily.Monospace,
                    fontSize = 12.5.sp
                )
                Slider(
                    value = state.friction.baseWaitSeconds.toFloat(),
                    onValueChange = { onUpdateFriction(it.toInt(), null) },
                    valueRange = 3f..30f
                )
                Text(
                    text = "Add per open today: +${state.friction.incrementPerOpenSeconds}s",
                    fontFamily = FontFamily.Monospace,
                    fontSize = 12.5.sp
                )
                Slider(
                    value = state.friction.incrementPerOpenSeconds.toFloat(),
                    onValueChange = { onUpdateFriction(null, it.toInt()) },
                    valueRange = 0f..15f
                )
            }
        }

        // Managed Apps + Package Mapping
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("Managed Android apps", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                OutlinedTextField(
                    value = newAppName,
                    onValueChange = { newAppName = it },
                    placeholder = { Text("App name (e.g. Instagram)") },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = newAppPkg,
                        onValueChange = { newAppPkg = it },
                        placeholder = { Text("Package ID (auto if known)") },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.weight(1f)
                    )
                    Button(
                        onClick = {
                            onAddApp(newAppName, "Social", newAppPkg)
                            newAppName = ""
                            newAppPkg = ""
                        },
                        modifier = Modifier.height(52.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Add")
                    }
                }

                state.apps.forEach { app ->
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(app.name, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                                Text(
                                    text = "${app.opensToday}/${app.openCap} opens · ${app.usedTodayMinutes}/${app.dailyCapMinutes}m",
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.5.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                OutlinedButton(
                                    onClick = {
                                        val nextMode = when (app.mode) {
                                            FrictionMode.GENTLE -> FrictionMode.TIMED
                                            FrictionMode.TIMED -> FrictionMode.HARD
                                            FrictionMode.HARD -> FrictionMode.GENTLE
                                        }
                                        onCycleAppMode(app.id, nextMode)
                                    },
                                    modifier = Modifier.height(40.dp),
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Text(
                                        when (app.mode) {
                                            FrictionMode.GENTLE -> "Gentle"
                                            FrictionMode.TIMED -> "Timed"
                                            FrictionMode.HARD -> "Hard"
                                        },
                                        fontSize = 12.sp
                                    )
                                }
                                Button(
                                    onClick = { onToggleApp(app.id) },
                                    modifier = Modifier.height(40.dp),
                                    shape = RoundedCornerShape(10.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = if (app.shielded) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
                                        contentColor = if (app.shielded) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                ) {
                                    Text(if (app.shielded) "On" else "Off", fontSize = 12.sp)
                                }
                                IconButton(onClick = { onRemoveApp(app.id) }) {
                                    Icon(Icons.Rounded.Delete, contentDescription = "Remove ${app.name}", modifier = Modifier.size(18.dp))
                                }
                            }
                        }

                        OutlinedTextField(
                            value = app.packageName,
                            onValueChange = { onUpdatePackage(app.id, it) },
                            placeholder = { Text("com.example.app") },
                            singleLine = true,
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }
        }

        // Recurring Schedules
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("Recurring schedules", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                OutlinedTextField(
                    value = newSchedName,
                    onValueChange = { newSchedName = it },
                    placeholder = { Text("New schedule window name") },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = newSchedStart,
                        onValueChange = { newSchedStart = it },
                        label = { Text("Start") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = newSchedEnd,
                        onValueChange = { newSchedEnd = it },
                        label = { Text("End") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        DAY_LABELS.forEachIndexed { idx, d ->
                            val selected = newSchedDays.contains(idx)
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier
                                    .size(34.dp)
                                    .clickable {
                                        newSchedDays = if (selected && newSchedDays.size > 1) newSchedDays - idx else (newSchedDays + idx).distinct().sorted()
                                    }
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Text(
                                        d,
                                        fontFamily = FontFamily.Monospace,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    }
                    Button(
                        onClick = {
                            onAddSchedule(newSchedName, newSchedStart, newSchedEnd, newSchedDays, FrictionMode.HARD)
                            newSchedName = ""
                        },
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.height(40.dp)
                    ) {
                        Text("Add")
                    }
                }

                state.schedules.forEach { sched ->
                    val liveNow = activeSchedIds.contains(sched.id)
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = if (liveNow) "${sched.name} · Active now" else sched.name,
                                    fontWeight = FontWeight.SemiBold,
                                    fontSize = 14.5.sp
                                )
                                Text(
                                    text = "${sched.startTime} – ${sched.endTime} · ${sched.mode.label}",
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.5.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Button(
                                onClick = { onToggleSchedule(sched.id) },
                                modifier = Modifier.height(38.dp),
                                shape = RoundedCornerShape(10.dp)
                            ) {
                                Text(if (sched.active) "On" else "Off", fontSize = 12.sp)
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            DAY_LABELS.forEachIndexed { idx, d ->
                                val on = sched.days.contains(idx)
                                Surface(
                                    shape = RoundedCornerShape(6.dp),
                                    color = if (on) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
                                    modifier = Modifier
                                        .size(30.dp)
                                        .clickable { onToggleScheduleDay(sched.id, idx) }
                                ) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Text(
                                            d,
                                            fontFamily = FontFamily.Monospace,
                                            fontSize = 10.5.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = if (on) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Domains
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Website & domain blocker", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = newDomainHost,
                        onValueChange = { newDomainHost = it },
                        placeholder = { Text("domain.com/path") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    Button(
                        onClick = {
                            onAddDomain(newDomainHost, "Custom distraction rule")
                            newDomainHost = ""
                        },
                        modifier = Modifier.height(52.dp)
                    ) {
                        Text("Block")
                    }
                }
                state.domains.forEach { dom ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(dom.host, fontFamily = FontFamily.Monospace, fontSize = 13.sp)
                            Text(dom.note, fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        OutlinedButton(onClick = { onToggleDomain(dom.id) }) {
                            Text(if (dom.active) "Blocked" else "Paused", fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }

    if (showUnlockDialog) {
        StrictLockUnlockDialog(
            method = state.strictLock.overrideMethod,
            expectedPin = state.strictLock.pin,
            expectedPhrase = state.strictLock.phrase,
            delaySeconds = state.strictLock.delaySeconds,
            onDismiss = { showUnlockDialog = false },
            onUnlocked = {
                showUnlockDialog = false
                onReleaseLock()
            }
        )
    }
}

@Composable
private fun PermissionRow(
    title: String,
    detail: String,
    granted: Boolean,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
            .padding(14.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(title, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                if (granted) {
                    Icon(Icons.Rounded.CheckCircle, contentDescription = "Granted", tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(16.dp))
                }
            }
            Text(detail, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        Spacer(modifier = Modifier.width(8.dp))
        Button(
            onClick = onClick,
            modifier = Modifier.height(44.dp),
            shape = RoundedCornerShape(10.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = if (granted) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.primary,
                contentColor = if (granted) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onPrimary
            )
        ) {
            Text(if (granted) "Enabled" else "Enable", fontSize = 12.sp)
        }
    }
}

@Composable
private fun StrictLockUnlockDialog(
    method: OverrideMethod,
    expectedPin: String,
    expectedPhrase: String,
    delaySeconds: Int,
    onDismiss: () -> Unit,
    onUnlocked: () -> Unit
) {
    var input by remember { mutableStateOf("") }
    var waitLeft by remember { mutableIntStateOf(delaySeconds) }

    LaunchedEffect(method) {
        if (method == OverrideMethod.DELAY) {
            while (waitLeft > 0) {
                delay(1000L)
                waitLeft -= 1
            }
        }
    }

    val canUnlock = when (method) {
        OverrideMethod.PIN -> input.trim() == expectedPin
        OverrideMethod.PHRASE -> input.trim().equals(expectedPhrase, ignoreCase = true)
        OverrideMethod.DELAY -> waitLeft == 0
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Emergency override") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                when (method) {
                    OverrideMethod.PIN -> {
                        Text("Enter your 4-digit PIN (default: $expectedPin):")
                        OutlinedTextField(value = input, onValueChange = { input = it }, singleLine = true)
                    }
                    OverrideMethod.PHRASE -> {
                        Text("Type exactly:\n\"$expectedPhrase\"")
                        OutlinedTextField(value = input, onValueChange = { input = it })
                    }
                    OverrideMethod.DELAY -> {
                        Text(
                            if (waitLeft > 0) "Cooling-off pause: ${waitLeft}s remaining..."
                            else "Cooling-off complete. You may release the lock."
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(onClick = onUnlocked, enabled = canUnlock) {
                Text("Release lock")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Stay locked")
            }
        }
    )
}
