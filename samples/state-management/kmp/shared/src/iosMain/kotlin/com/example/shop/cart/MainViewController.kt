package com.example.shop.cart

import androidx.compose.ui.window.ComposeUIViewController
import com.example.shop.cart.data.HttpShopRepository
import com.example.shop.cart.ui.ShopApp
import com.example.shop.cart.ui.ShopTheme

private val repository by lazy { HttpShopRepository() }

fun MainViewController() = ComposeUIViewController {
    ShopTheme { ShopApp(repository) }
}
