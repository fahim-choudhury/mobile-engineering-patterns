package com.example.shop.cart.cart

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.shop.cart.data.CartLine
import com.example.shop.cart.data.Product
import com.example.shop.cart.data.ShopRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.io.IOException

// #region cart-state
data class CartUiState(
    val lines: List<CartLine> = emptyList(),
    val isPlacingOrder: Boolean = false,
    val message: String? = null,
) {
    // Derived on every read, so they can't disagree with the lines.
    val itemCount: Int get() = lines.sumOf { it.quantity }
    val totalCents: Int get() = lines.sumOf { it.totalCents }
}
// #endregion

// #region cart-holder
class CartViewModel(private val repository: ShopRepository) : ViewModel() {
    private val _state = MutableStateFlow(CartUiState())
    val state: StateFlow<CartUiState> = _state.asStateFlow()

    fun onAddTapped(product: Product) {
        _state.update {
            it.copy(lines = it.lines.adding(product), message = "${product.name} added")
        }
    }

    // TODO(challenge): keep the removed line, and offer "Undo" in the message.
    fun onRemoveTapped(product: Product) {
        _state.update {
            it.copy(
                lines = it.lines.filterNot { line -> line.product.id == product.id },
                message = "${product.name} removed",
            )
        }
    }
    // #endregion

    // #region place-order
    fun onPlaceOrderTapped() {
        val ordered = _state.value.lines
        if (_state.value.isPlacingOrder || ordered.isEmpty()) return // a second tap ends here

        _state.update { it.copy(isPlacingOrder = true) }
        viewModelScope.launch {
            try {
                val order = repository.placeOrder(ordered)
                _state.update {
                    it.copy(
                        lines = it.lines.removing(ordered),
                        isPlacingOrder = false,
                        message = "Order #${order.id} placed",
                    )
                }
            } catch (e: IOException) {
                _state.update {
                    it.copy(isPlacingOrder = false, message = "Order failed. Your cart is unchanged.")
                }
            }
        }
    }
    // #endregion

    // #region message-shown
    fun onMessageShown() {
        _state.update { it.copy(message = null) }
    }
    // #endregion
}

private fun List<CartLine>.adding(product: Product): List<CartLine> =
    if (any { it.product.id == product.id }) {
        map { if (it.product.id == product.id) it.copy(quantity = it.quantity + 1) else it }
    } else {
        this + CartLine(product, quantity = 1)
    }

/** Keeps whatever the user added while the order was on its way. */
private fun List<CartLine>.removing(ordered: List<CartLine>): List<CartLine> = mapNotNull { line ->
    val sold = ordered.find { it.product.id == line.product.id }?.quantity ?: 0
    line.copy(quantity = line.quantity - sold).takeIf { it.quantity > 0 }
}
