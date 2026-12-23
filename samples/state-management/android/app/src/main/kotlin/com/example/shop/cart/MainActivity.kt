package com.example.shop.cart

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.example.shop.cart.ui.ShopApp
import com.example.shop.cart.ui.ShopTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val repository = (application as ShopApplication).repository
        setContent {
            ShopTheme { ShopApp(repository) }
        }
    }
}
