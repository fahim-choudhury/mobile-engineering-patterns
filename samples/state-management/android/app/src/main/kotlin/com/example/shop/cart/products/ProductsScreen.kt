package com.example.shop.cart.products

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.example.shop.cart.data.Product
import com.example.shop.cart.data.asPrice

// #region products-screen
@Composable
fun ProductsScreen(
    state: ProductsState,
    onAdd: (Product) -> Unit,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier,
) {
    when (state) {
        ProductsState.Loading -> Centered(modifier) { CircularProgressIndicator() }

        is ProductsState.Failed -> Centered(modifier) {
            Text(state.reason, textAlign = TextAlign.Center)
            Button(onClick = onRetry) { Text("Try again") }
        }

        is ProductsState.Loaded -> LazyColumn(modifier.fillMaxSize()) {
            items(state.products, key = { it.id }) { product ->
                ProductRow(product, onAdd = { onAdd(product) })
                HorizontalDivider()
            }
        }
    }
}
// #endregion

@Composable
private fun ProductRow(product: Product, onAdd: () -> Unit) {
    ListItem(
        leadingContent = { Text(product.emoji, style = MaterialTheme.typography.headlineMedium) },
        headlineContent = { Text(product.name) },
        supportingContent = { Text(product.priceCents.asPrice()) },
        trailingContent = { FilledTonalButton(onClick = onAdd) { Text("Add") } },
    )
}

@Composable
private fun Centered(modifier: Modifier, content: @Composable () -> Unit) {
    Box(modifier.fillMaxSize().padding(32.dp), contentAlignment = Alignment.Center) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) { content() }
    }
}

@Preview(showBackground = true)
@Composable
private fun FailedPreview() {
    ProductsScreen(ProductsState.Failed("Can't load products."), onAdd = {}, onRetry = {})
}
