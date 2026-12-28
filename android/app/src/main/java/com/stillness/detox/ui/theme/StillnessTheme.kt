package com.stillness.detox.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

object StillnessColors {
    val ForestSage = Color(0xFF1E5E4B)
    val ForestSageDark = Color(0xFF154336)
    val SoftSage = Color(0xFF7EC0AA)
    val BreathGlow = Color(0xFF89C2AE)
    val SageTintLight = Color(0xFFE8F1ED)
    val SageTintDark = Color(0xFF182A24)

    val CanvasLight = Color(0xFFF4F5F6)
    val SurfaceLight = Color(0xFFFFFFFF)
    val BorderLight = Color(0xFFE2E5E8)
    val InkLight = Color(0xFF111417)
    val MutedLight = Color(0xFF555D66)

    val CanvasOled = Color(0xFF0B0F0E)
    val SurfaceOled = Color(0xFF131918)
    val BorderOled = Color(0xFF232D2B)
    val InkOled = Color(0xFFF1F5F3)
    val MutedOled = Color(0xFF98A6A2)

    val WarningRed = Color(0xFF8B3A35)
}

private val LightPalette = lightColorScheme(
    primary = StillnessColors.ForestSage,
    onPrimary = Color.White,
    primaryContainer = StillnessColors.SageTintLight,
    onPrimaryContainer = StillnessColors.ForestSageDark,
    secondary = StillnessColors.ForestSageDark,
    background = StillnessColors.CanvasLight,
    onBackground = StillnessColors.InkLight,
    surface = StillnessColors.SurfaceLight,
    onSurface = StillnessColors.InkLight,
    surfaceVariant = Color(0xFFECEEF0),
    onSurfaceVariant = StillnessColors.MutedLight,
    outline = StillnessColors.BorderLight
)

private val DarkPalette = darkColorScheme(
    primary = StillnessColors.SoftSage,
    onPrimary = StillnessColors.CanvasOled,
    primaryContainer = StillnessColors.SageTintDark,
    onPrimaryContainer = StillnessColors.BreathGlow,
    secondary = StillnessColors.BreathGlow,
    background = StillnessColors.CanvasOled,
    onBackground = StillnessColors.InkOled,
    surface = StillnessColors.SurfaceOled,
    onSurface = StillnessColors.InkOled,
    surfaceVariant = Color(0xFF1E2725),
    onSurfaceVariant = StillnessColors.MutedOled,
    outline = StillnessColors.BorderOled
)

@Composable
fun StillnessTheme(
    darkTheme: Boolean = true,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkPalette else LightPalette,
        content = content
    )
}
