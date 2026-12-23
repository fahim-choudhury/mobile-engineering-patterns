package com.example.shop.cart.data

import java.text.NumberFormat
import java.util.Currency
import java.util.Locale
import kotlinx.serialization.Serializable

// #region models
@Serializable
data class Product(
    val id: Long,
    val name: String,
    val priceCents: Int,
    val emoji: String,
)

data class CartLine(val product: Product, val quantity: Int) {
    val totalCents: Int get() = product.priceCents * quantity
}

@Serializable
data class Order(val id: Long)
// #endregion

fun Int.asPrice(): String =
    NumberFormat.getCurrencyInstance(Locale.US)
        .apply { currency = Currency.getInstance("USD") }
        .format(this / 100.0)
