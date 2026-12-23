package com.example.shop.cart

import com.example.shop.cart.products.ProductsState
import com.example.shop.cart.products.ProductsViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class ProductsViewModelTest {
    @Before fun setUp() = Dispatchers.setMain(UnconfinedTestDispatcher())
    @After fun tearDown() = Dispatchers.resetMain()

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
