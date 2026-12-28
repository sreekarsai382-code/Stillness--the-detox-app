package com.stillness.detox

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.stillness.detox.data.StillnessRepository
import com.stillness.detox.ui.theme.StillnessColors
import com.stillness.detox.ui.theme.StillnessTheme
import kotlinx.coroutines.delay

class InterceptActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val appId = intent.getStringExtra("appId")
        val appName = intent.getStringExtra("appName").orEmpty().ifBlank { "this app" }
        val packageName = intent.getStringExtra("packageName").orEmpty()
        val hardBlocked = intent.getBooleanExtra("hardBlocked", false)
        val waitSeconds = intent.getIntExtra("waitSeconds", 6).coerceAtLeast(3)
        val maxMinutesPerOpen = intent.getIntExtra("maxMinutesPerOpen", 7).coerceAtLeast(1)
        val promptMessage = intent.getStringExtra("promptMessage").orEmpty().ifBlank {
            "Take one slow breath. Did you actually mean to open this right now?"
        }

        val repo = StillnessRepository(this)

        setContent {
            StillnessTheme(darkTheme = true) {
                BackHandler {
                    deflectAndGoHome(repo, appId, appName, hardBlocked, waitSeconds)
                }
                InterceptScreen(
                    appName = appName,
                    hardBlocked = hardBlocked,
                    waitSeconds = waitSeconds,
                    maxMinutesPerOpen = maxMinutesPerOpen,
                    promptMessage = promptMessage,
                    onReturnHome = {
                        deflectAndGoHome(repo, appId, appName, hardBlocked, waitSeconds)
                    },
                    onContinue = {
                        if (packageName.isNotBlank()) {
                            repo.grantTemporaryAccess(packageName, maxMinutesPerOpen)
                        }
                        repo.appendNativeIntercept(
                            appId = appId,
                            appName = appName,
                            technique = "Kotlin Mindful Pause",
                            outcome = "continued",
                            waitSeconds = waitSeconds
                        )
                        finish()
                    }
                )
            }
        }
    }

    private fun deflectAndGoHome(
        repo: StillnessRepository,
        appId: String?,
        appName: String,
        hardBlocked: Boolean,
        waitSeconds: Int
    ) {
        repo.appendNativeIntercept(
            appId = appId,
            appName = appName,
            technique = if (hardBlocked) "Kotlin Hard Shield" else "Kotlin Mindful Pause",
            outcome = "dismissed",
            waitSeconds = if (hardBlocked) 0 else waitSeconds
        )
        val homeIntent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_HOME)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        startActivity(homeIntent)
        finish()
    }
}

@Composable
private fun InterceptScreen(
    appName: String,
    hardBlocked: Boolean,
    waitSeconds: Int,
    maxMinutesPerOpen: Int,
    promptMessage: String,
    onReturnHome: () -> Unit,
    onContinue: () -> Unit
) {
    var remaining by remember { mutableIntStateOf(waitSeconds) }

    LaunchedEffect(hardBlocked, waitSeconds) {
        if (!hardBlocked) {
            while (remaining > 0) {
                delay(1000L)
                remaining -= 1
            }
        }
    }

    val pulse = rememberInfiniteTransition(label = "interceptBreath")
    val ringScale by pulse.animateFloat(
        initialValue = 0.88f,
        targetValue = 1.08f,
        animationSpec = infiniteRepeatable(
            animation = tween(4000),
            repeatMode = RepeatMode.Reverse
        ),
        label = "ringScale"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(StillnessColors.CanvasOled)
            .padding(28.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            text = if (hardBlocked) "STILLNESS · SHIELD LOCKED" else "STILLNESS · MINDFUL PAUSE",
            color = StillnessColors.BreathGlow,
            fontFamily = FontFamily.Monospace,
            fontSize = 12.sp,
            fontWeight = FontWeight.SemiBold,
            letterSpacing = 0.8.sp
        )

        Spacer(modifier = Modifier.height(14.dp))

        Text(
            text = if (hardBlocked) "$appName is resting right now" else "Pause before opening $appName",
            color = StillnessColors.InkOled,
            fontSize = 26.sp,
            fontWeight = FontWeight.Bold,
            lineHeight = 32.sp,
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(14.dp))

        Text(
            text = promptMessage,
            color = StillnessColors.MutedOled,
            fontSize = 15.sp,
            lineHeight = 22.sp,
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(32.dp))

        if (!hardBlocked) {
            Box(
                modifier = Modifier
                    .size(136.dp)
                    .scale(ringScale)
                    .background(StillnessColors.SageTintDark, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = if (remaining > 0) "${remaining}s" else "Ready",
                    color = StillnessColors.BreathGlow,
                    fontFamily = FontFamily.Monospace,
                    fontSize = 32.sp,
                    fontWeight = FontWeight.Bold
                )
            }
            Spacer(modifier = Modifier.height(32.dp))
        }

        Button(
            onClick = onReturnHome,
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = StillnessColors.BreathGlow,
                contentColor = StillnessColors.CanvasOled
            )
        ) {
            Text(
                text = "Return to Stillness",
                fontWeight = FontWeight.SemiBold,
                fontSize = 15.sp
            )
        }

        if (!hardBlocked) {
            Spacer(modifier = Modifier.height(12.dp))
            OutlinedButton(
                onClick = onContinue,
                enabled = remaining == 0,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, Color(0xFF253B34))
            ) {
                Text(
                    text = if (remaining > 0) {
                        "Breathe first (${remaining}s)"
                    } else {
                        "Continue for $maxMinutesPerOpen min"
                    },
                    color = if (remaining == 0) StillnessColors.InkOled else StillnessColors.MutedOled,
                    fontSize = 14.sp
                )
            }
        }
    }
}
