package com.example.shop.cart.products

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.shop.cart.data.Product
import com.example.shop.cart.data.ShopRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.io.IOException

// #region products-state
sealed interface ProductsState {
    data object Loading : ProductsState
    data class Loaded(val products: List<Product>) : ProductsState
    data class Failed(val reason: String) : ProductsState
}
// #endregion

class ProductsViewModel(private val repository: ShopRepository) : ViewModel() {
    private val _state = MutableStateFlow<ProductsState>(ProductsState.Loading)
    val state: StateFlow<ProductsState> = _state.asStateFlow()

    init {
        load()
    }

    // #region products-load
    fun load() {
        _state.value = ProductsState.Loading
        viewModelScope.launch {
            _state.value = try {
                ProductsState.Loaded(repository.products())
            } catch (e: IOException) {
                ProductsState.Failed("Can't load products. Is the sample server running?")
            }
        }
    }
    // #endregion
}
