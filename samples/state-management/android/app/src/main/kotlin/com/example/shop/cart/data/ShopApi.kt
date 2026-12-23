package com.example.shop.cart.data

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import retrofit2.create
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST

interface ShopApi {
    @GET("products")
    suspend fun products(): List<Product>

    @POST("orders")
    suspend fun placeOrder(
        @Header("Idempotency-Key") idempotencyKey: String,
        @Body order: OrderRequest,
    ): Order
}

@Serializable
data class OrderRequest(val lines: List<Line>) {
    @Serializable
    data class Line(val productId: Long, val quantity: Int)
}

fun createShopApi(baseUrl: String): ShopApi {
    val json = Json { ignoreUnknownKeys = true }
    return Retrofit.Builder()
        .baseUrl(baseUrl)
        .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
        .build()
        .create()
}
