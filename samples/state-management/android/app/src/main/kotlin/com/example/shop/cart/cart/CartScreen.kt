package com.example.shop.cart.cart

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.example.shop.cart.data.CartLine
import com.example.shop.cart.data.Product
import com.example.shop.cart.data.asPrice

// #region cart-screen
@Composable
fun CartScreen(
    state: CartUiState,
    onRemove: (Product) -> Unit,
    onPlaceOrder: () -> Unit,
    modifier: Modifier = Modifier,
) {
    if (state.lines.isEmpty()) {
        Box(modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text("Your cart is empty")
        }
        return
    }
    Column(modifier.fillMaxSize()) {
        Row(
            Modifier.fillMaxWidth().padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text("Total ${state.totalCents.asPrice()}", style = MaterialTheme.typography.titleMedium)
            Button(onClick = onPlaceOrder, enabled = !state.isPlacingOrder) {
                Text(if (state.isPlacingOrder) "Placing order..." else "Place order")
            }
        }
        HorizontalDivider()
        LazyColumn {
            items(state.lines, key = { it.product.id }) { line ->
                CartRow(line, enabled = !state.isPlacingOrder, onRemove = { onRemove(line.product) })
                HorizontalDivider()
            }
        }
    }
}
// #endregion

@Composable
private fun CartRow(line: CartLine, enabled: Boolean, onRemove: () -> Unit) {
    ListItem(
        leadingContent = { Text(line.product.emoji, style = MaterialTheme.typography.headlineMedium) },
        headlineContent = { Text(line.product.name) },
        supportingContent = { Text("${line.quantity} x ${line.product.priceCents.asPrice()}") },
        trailingContent = {
            TextButton(onClick = onRemove, enabled = enabled) { Text("Remove") }
        },
    )
}

@Preview(showBackground = true)
@Composable
private fun CartPreview() {
    val coffee = Product(1, "Coffee beans", 1250, "☕")
    CartScreen(CartUiState(listOf(CartLine(coffee, 2))), onRemove = {}, onPlaceOrder = {})
}
