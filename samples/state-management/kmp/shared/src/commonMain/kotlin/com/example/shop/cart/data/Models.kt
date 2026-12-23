package com.example.shop.cart.data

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

fun Int.asPrice(): String = "$" + this / 100 + "." + (this % 100).toString().padStart(2, '0')
