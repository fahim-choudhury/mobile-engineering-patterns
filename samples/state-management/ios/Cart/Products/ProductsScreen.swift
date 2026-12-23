import SwiftUI

// #region products-screen
struct ProductsScreen: View {
    let state: ProductsState
    let onAdd: (Product) -> Void
    let onRetry: () -> Void

    var body: some View {
        switch state {
        case .loading:
            ProgressView()

        case .failed(let reason):
            ContentUnavailableView {
                Label("No products", systemImage: "wifi.slash")
            } description: {
                Text(reason)
            } actions: {
                Button("Try again", action: onRetry)
            }

        case .loaded(let products):
            List(products) { product in
                ProductRow(product: product) { onAdd(product) }
            }
            .listStyle(.plain)
        }
    }
}
// #endregion

private struct ProductRow: View {
    let product: Product
    let onAdd: () -> Void

    var body: some View {
        HStack(spacing: 16) {
            Text(product.emoji).font(.largeTitle).accessibilityHidden(true)
            VStack(alignment: .leading) {
                Text(product.name)
                Text(product.priceCents.asPrice).foregroundStyle(.secondary)
            }
            Spacer()
            Button("Add", action: onAdd)
                .buttonStyle(.bordered)
                .accessibilityLabel("Add \(product.name)")
        }
    }
}

#Preview("Failed") {
    ProductsScreen(state: .failed(reason: "Can't load products."), onAdd: { _ in }, onRetry: {})
}
