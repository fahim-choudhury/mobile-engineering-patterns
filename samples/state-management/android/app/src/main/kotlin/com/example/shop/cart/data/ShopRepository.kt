package com.example.shop.cart.data

import java.io.IOException
import java.util.UUID
import kotlinx.serialization.SerializationException
import retrofit2.HttpException

// #region repository
/** Both functions throw [IOException] when the server can't be reached or refuses. */
interface ShopRepository {
    suspend fun products(): List<Product>
    suspend fun placeOrder(lines: List<CartLine>): Order
}
// #endregion

class HttpShopRepository(private val api: ShopApi) : ShopRepository {

    override suspend fun products(): List<Product> = request { api.products() }

    override suspend fun placeOrder(lines: List<CartLine>): Order = request {
        api.placeOrder(
            idempotencyKey = UUID.randomUUID().toString(),
            order = OrderRequest(lines.map { OrderRequest.Line(it.product.id, it.quantity) }),
        )
    }

    private suspend fun <T> request(block: suspend () -> T): T =
        try {
            block()
        } catch (e: HttpException) {
            throw IOException("Server answered ${e.code()}", e)
        } catch (e: SerializationException) {
            throw IOException("Unreadable response", e)
        }
}
