package com.example.shop.cart.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val light = lightColorScheme(
    primary = Color(0xFF1D6B4F),
    secondaryContainer = Color(0xFFD3E8DC),
    onSecondaryContainer = Color(0xFF0F3D2C),
    background = Color.White,
    surface = Color.White,
    surfaceContainer = Color(0xFFEFF3F0),
)
private val dark = darkColorScheme(
    primary = Color(0xFF8AD6B4),
    onPrimary = Color(0xFF00382A),
    secondaryContainer = Color(0xFF274D3D),
    onSecondaryContainer = Color(0xFFD3E8DC),
    background = Color(0xFF111512),
    surface = Color(0xFF111512),
    surfaceContainer = Color(0xFF1D2320),
)

@Composable
fun ShopTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = if (isSystemInDarkTheme()) dark else light, content = content)
}
