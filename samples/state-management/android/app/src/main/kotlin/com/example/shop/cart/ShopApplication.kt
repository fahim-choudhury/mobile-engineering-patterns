package com.example.shop.cart

import android.app.Application
import com.example.shop.cart.data.HttpShopRepository
import com.example.shop.cart.data.ShopRepository
import com.example.shop.cart.data.createShopApi

class ShopApplication : Application() {
    // `adb reverse tcp:8787 tcp:8787` points the device's localhost at your computer.
    val repository: ShopRepository by lazy {
        HttpShopRepository(createShopApi("http://localhost:8787/"))
    }
}
