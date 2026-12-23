package com.example.shop.cart.data

import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.plugins.ResponseException
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.plugins.defaultRequest
import io.ktor.client.request.get
import io.ktor.client.request.header
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.http.ContentType
import io.ktor.http.contentType
import io.ktor.serialization.ContentConvertException
import io.ktor.serialization.kotlinx.json.json
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid
import kotlinx.io.IOException
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

// #region repository
/** Both functions throw [IOException] when the server can't be reached or refuses. */
interface ShopRepository {
    suspend fun products(): List<Product>
    suspend fun placeOrder(lines: List<CartLine>): Order
}
// #endregion

/** Ktor picks the engine from the platform's dependencies: OkHttp on Android, Darwin on iOS. */
class HttpShopRepository(
    private val client: HttpClient = shopClient("http://localhost:8787/"),
) : ShopRepository {

    override suspend fun products(): List<Product> = request { client.get("products").body() }

    @OptIn(ExperimentalUuidApi::class)
    override suspend fun placeOrder(lines: List<CartLine>): Order = request {
        client.post("orders") {
            contentType(ContentType.Application.Json)
            header("Idempotency-Key", Uuid.random().toString())
            setBody(OrderRequest(lines.map { OrderRequest.Line(it.product.id, it.quantity) }))
        }.body()
    }

    private suspend fun <T> request(block: suspend () -> T): T =
        try {
            block()
        } catch (e: ResponseException) {
            throw IOException("Server answered ${e.response.status.value}", e)
        } catch (e: ContentConvertException) {
            throw IOException("Unreadable response", e)
        }
}

private fun shopClient(baseUrl: String) = HttpClient {
    expectSuccess = true // a 4xx or 5xx response throws ResponseException
    install(ContentNegotiation) { json(Json { ignoreUnknownKeys = true }) }
    defaultRequest { url(baseUrl) }
}

@Serializable
private data class OrderRequest(val lines: List<Line>) {
    @Serializable
    data class Line(val productId: Long, val quantity: Int)
}
