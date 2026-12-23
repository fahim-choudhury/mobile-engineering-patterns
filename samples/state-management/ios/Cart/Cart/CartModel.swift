import Observation

// #region cart-holder
@MainActor @Observable
final class CartModel {
    private(set) var lines: [CartLine] = []
    private(set) var isPlacingOrder = false
    private(set) var message: String?

    // Derived on every read, so they can't disagree with the lines.
    var itemCount: Int { lines.reduce(0) { $0 + $1.quantity } }
    var totalCents: Int { lines.reduce(0) { $0 + $1.totalCents } }

    private let repository: any ShopRepository

    init(repository: any ShopRepository) {
        self.repository = repository
    }

    func addTapped(_ product: Product) {
        if let index = lines.firstIndex(where: { $0.id == product.id }) {
            lines[index].quantity += 1
        } else {
            lines.append(CartLine(product: product, quantity: 1))
        }
        message = "\(product.name) added"
    }

    // TODO(challenge): keep the removed line, and offer "Undo" in the message.
    func removeTapped(_ product: Product) {
        lines.removeAll { $0.id == product.id }
        message = "\(product.name) removed"
    }
    // #endregion

    // #region place-order
    func placeOrderTapped() async {
        guard !isPlacingOrder, !lines.isEmpty else { return } // a second tap ends here

        let ordered = lines
        isPlacingOrder = true
        defer { isPlacingOrder = false }
        do {
            let order = try await repository.placeOrder(ordered)
            removeOrdered(ordered)
            message = "Order #\(order.id) placed"
        } catch {
            message = "Order failed. Your cart is unchanged."
        }
    }
    // #endregion

    // #region message-shown
    func messageShown() {
        message = nil
    }
    // #endregion

    /// Keeps whatever the user added while the order was on its way.
    private func removeOrdered(_ ordered: [CartLine]) {
        lines = lines.compactMap { line in
            var line = line
            line.quantity -= ordered.first { $0.id == line.id }?.quantity ?? 0
            return line.quantity > 0 ? line : nil
        }
    }
}
