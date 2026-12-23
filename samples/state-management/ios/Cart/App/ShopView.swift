import SwiftUI

// #region app
struct ShopView: View {
    // Owned above both tabs, so the badge and the cart screen read the same cart.
    @State private var cart: CartModel
    @State private var products: ProductsModel

    init(repository: any ShopRepository) {
        _cart = State(initialValue: CartModel(repository: repository))
        _products = State(initialValue: ProductsModel(repository: repository))
    }

    var body: some View {
        TabView {
            Tab("Products", systemImage: "storefront") {
                NavigationStack {
                    ProductsScreen(state: products.state, onAdd: cart.addTapped) {
                        Task { await products.load() }
                    }
                    .navigationTitle("Products")
                }
            }
            Tab("Cart", systemImage: "cart") {
                NavigationStack {
                    CartScreen(cart: cart)
                        .navigationTitle("Cart")
                }
            }
            .badge(cart.itemCount)
        }
        .task { await products.load() }
        .messageBanner(cart.message, onShown: cart.messageShown)
    }
}
// #endregion
