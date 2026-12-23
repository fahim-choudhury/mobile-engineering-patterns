package com.example.shop.cart

import com.example.shop.cart.data.CartLine
import com.example.shop.cart.data.Order
import com.example.shop.cart.data.Product
import com.example.shop.cart.data.ShopRepository
import kotlinx.coroutines.CompletableDeferred
import kotlinx.io.IOException

val coffee = Product(1, "Coffee beans", 1250, "☕")
val bread = Product(2, "Sourdough loaf", 580, "🍞")

// #region fake
/** Orders stay in flight until the test finishes them. */
class FakeShopRepository(private val offline: Boolean = false) : ShopRepository {
    val placedOrders = mutableListOf<List<CartLine>>()
    private var response = CompletableDeferred<Order>()

    fun orderSucceeds() = response.complete(Order(id = 7))
    fun orderFails() = response.completeExceptionally(IOException("no connection"))

    override suspend fun placeOrder(lines: List<CartLine>): Order {
        placedOrders += lines
        return response.await()
    }

    override suspend fun products(): List<Product> =
        if (offline) throw IOException("no connection") else listOf(coffee, bread)
}
// #endregion
