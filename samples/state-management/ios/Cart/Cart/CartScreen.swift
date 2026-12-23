import SwiftUI

// #region cart-screen
struct CartScreen: View {
    let cart: CartModel

    var body: some View {
        if cart.lines.isEmpty {
            ContentUnavailableView("Your cart is empty", systemImage: "cart")
        } else {
            List(cart.lines) { line in
                CartRow(line: line) { cart.removeTapped(line.product) }
                    .disabled(cart.isPlacingOrder)
            }
            .listStyle(.plain)
            .safeAreaInset(edge: .bottom) {
                HStack {
                    Text("Total \(cart.totalCents.asPrice)").font(.headline)
                    Spacer()
                    Button(cart.isPlacingOrder ? "Placing order..." : "Place order") {
                        Task { await cart.placeOrderTapped() }
                    }
                    .buttonStyle(.borderedProminent)
                    .disabled(cart.isPlacingOrder)
                }
                .padding()
                .background(.bar)
            }
        }
    }
}
// #endregion

private struct CartRow: View {
    let line: CartLine
    let onRemove: () -> Void

    var body: some View {
        HStack(spacing: 16) {
            Text(line.product.emoji).font(.largeTitle).accessibilityHidden(true)
            VStack(alignment: .leading) {
                Text(line.product.name)
                Text("\(line.quantity) x \(line.product.priceCents.asPrice)").foregroundStyle(.secondary)
            }
            Spacer()
            Button("Remove", action: onRemove)
                .buttonStyle(.borderless)
                .accessibilityLabel("Remove \(line.product.name)")
        }
    }
}
