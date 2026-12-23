package com.example.shop.cart

import com.example.shop.cart.products.ProductsState
import com.example.shop.cart.products.ProductsViewModel
import kotlin.test.AfterTest
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain

@OptIn(ExperimentalCoroutinesApi::class)
class ProductsViewModelTest {
    @BeforeTest fun setUp() = Dispatchers.setMain(UnconfinedTestDispatcher())
    @AfterTest fun tearDown() = Dispatchers.resetMain()

    @Test
    fun `loads the catalogue`() {
        val viewModel = ProductsViewModel(FakeShopRepository())
        assertEquals(ProductsState.Loaded(listOf(coffee, bread)), viewModel.state.value)
    }

    @Test
    fun `reports a failure`() {
        val viewModel = ProductsViewModel(FakeShopRepository(offline = true))
        assertTrue(viewModel.state.value is ProductsState.Failed)
    }
}
