package com.example.shop.cart

import com.example.shop.cart.cart.CartViewModel
import com.example.shop.cart.data.CartLine
import kotlin.test.AfterTest
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain

@OptIn(ExperimentalCoroutinesApi::class)
class CartViewModelTest {
    private val repository = FakeShopRepository()
    private val cart by lazy { CartViewModel(repository) }
    private val state get() = cart.state.value

    @BeforeTest fun setUp() = Dispatchers.setMain(UnconfinedTestDispatcher())
    @AfterTest fun tearDown() = Dispatchers.resetMain()

    @Test
    fun `count and total are derived from the lines`() {
        cart.onAddTapped(coffee)
        cart.onAddTapped(coffee)
        cart.onAddTapped(bread)

        assertEquals(listOf(CartLine(coffee, 2), CartLine(bread, 1)), state.lines)
        assertEquals(3, state.itemCount)
        assertEquals(3080, state.totalCents)
    }

    @Test
    fun `removing a line updates the count`() {
        cart.onAddTapped(coffee)
        cart.onAddTapped(bread)
        cart.onRemoveTapped(coffee)

        assertEquals(listOf(CartLine(bread, 1)), state.lines)
        assertEquals(1, state.itemCount)
    }

    // #region double-tap-test
    @Test
    fun `a double tap places one order`() {
        cart.onAddTapped(coffee)

        cart.onPlaceOrderTapped()
        cart.onPlaceOrderTapped()

        assertTrue(state.isPlacingOrder)
        assertEquals(1, repository.placedOrders.size)

        repository.orderSucceeds()

        assertFalse(state.isPlacingOrder)
        assertTrue(state.lines.isEmpty())
        assertEquals("Order #7 placed", state.message)
    }
    // #endregion

    @Test
    fun `a failed order keeps the cart and says so`() {
        cart.onAddTapped(coffee)
        cart.onPlaceOrderTapped()
        repository.orderFails()

        assertFalse(state.isPlacingOrder)
        assertEquals(1, state.itemCount)
        assertEquals("Order failed. Your cart is unchanged.", state.message)
    }

    @Test
    fun `products added during an order stay in the cart`() {
        cart.onAddTapped(coffee)
        cart.onPlaceOrderTapped()
        cart.onAddTapped(coffee)
        cart.onAddTapped(bread)
        repository.orderSucceeds()

        assertEquals(listOf(CartLine(coffee, 1), CartLine(bread, 1)), state.lines)
    }

    @Test
    fun `an empty cart cannot be ordered`() {
        cart.onPlaceOrderTapped()

        assertTrue(repository.placedOrders.isEmpty())
    }

    @Test
    fun `a shown message is cleared`() {
        cart.onAddTapped(coffee)
        assertEquals("Coffee beans added", state.message)

        cart.onMessageShown()
        assertNull(state.message)
    }
}
