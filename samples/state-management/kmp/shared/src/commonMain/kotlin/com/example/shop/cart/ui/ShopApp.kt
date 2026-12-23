package com.example.shop.cart.ui

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.shop.cart.cart.CartScreen
import com.example.shop.cart.cart.CartViewModel
import com.example.shop.cart.data.ShopRepository
import com.example.shop.cart.products.ProductsScreen
import com.example.shop.cart.products.ProductsViewModel
import kotlinx.coroutines.launch

private enum class Tab(val title: String, val icon: String) {
    Products("Products", "🏪"),
    Cart("Cart", "🛒"),
}

@OptIn(ExperimentalMaterial3Api::class)
// #region app
@Composable
fun ShopApp(repository: ShopRepository) {
    // Created above both tabs, so the badge and the cart screen read the same cart.
    val cart = viewModel { CartViewModel(repository) }
    val cartState by cart.state.collectAsStateWithLifecycle()

    val products = viewModel { ProductsViewModel(repository) }
    val productsState by products.state.collectAsStateWithLifecycle()

    var tab by rememberSaveable { mutableStateOf(Tab.Products) }
    val snackbar = remember { SnackbarHostState() }

    MessageEffect(cartState.message, snackbar, onShown = cart::onMessageShown)

    Scaffold(
        topBar = { TopAppBar(title = { Text(tab.title) }) },
        bottomBar = { ShopTabs(tab, cartState.itemCount, onSelect = { tab = it }) },
        snackbarHost = { SnackbarHost(snackbar) },
    ) { padding ->
        val modifier = Modifier.padding(padding)
        when (tab) {
            Tab.Products -> ProductsScreen(productsState, cart::onAddTapped, products::load, modifier)
            Tab.Cart -> CartScreen(cartState, cart::onRemoveTapped, cart::onPlaceOrderTapped, modifier)
        }
    }
}
// #endregion

// #region message-effect
@Composable
private fun MessageEffect(message: String?, snackbar: SnackbarHostState, onShown: () -> Unit) {
    val scope = rememberCoroutineScope()
    LaunchedEffect(message) {
        if (message == null) return@LaunchedEffect
        snackbar.currentSnackbarData?.dismiss() // the newest message wins
        scope.launch { snackbar.showSnackbar(message) }
        onShown() // clear it now, so a rotation can't show it again
    }
}
// #endregion

// #region tabs
@Composable
private fun ShopTabs(selected: Tab, itemCount: Int, onSelect: (Tab) -> Unit) {
    NavigationBar {
        Tab.entries.forEach { tab ->
            val badge = itemCount.takeIf { tab == Tab.Cart && it > 0 }
            NavigationBarItem(
                selected = tab == selected,
                onClick = { onSelect(tab) },
                icon = {
                    BadgedBox(badge = { if (badge != null) Badge { Text("$badge") } }) {
                        Text(tab.icon, style = MaterialTheme.typography.titleLarge)
                    }
                },
                label = {
                    // Screen readers skip the icon, so the label has to include the count.
                    val spoken = if (badge != null) "${tab.title}, $badge items" else tab.title
                    Text(tab.title, Modifier.semantics { contentDescription = spoken })
                },
            )
        }
    }
}
// #endregion
