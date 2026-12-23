package com.example.shop.cart

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.example.shop.cart.data.HttpShopRepository
import com.example.shop.cart.ui.ShopApp
import com.example.shop.cart.ui.ShopTheme

// One for the whole process, because the ViewModels that use it outlive the activity.
private val repository by lazy { HttpShopRepository() }

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            ShopTheme { ShopApp(repository) }
        }
    }
}
