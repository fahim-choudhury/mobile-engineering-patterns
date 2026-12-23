import Foundation
@testable import Cart

let coffee = Product(id: 1, name: "Coffee beans", priceCents: 1250, emoji: "☕")
let bread = Product(id: 2, name: "Sourdough loaf", priceCents: 580, emoji: "🍞")

// #region fake
/// Orders stay in flight until the test finishes them.
@MainActor
final class FakeShopRepository: ShopRepository {
    private(set) var placedOrders: [[CartLine]] = []
    private var response: CheckedContinuation<Order, any Error>?
    var isOffline = false

    func orderSucceeds() { response?.resume(returning: Order(id: 7)) }
    func orderFails() { response?.resume(throwing: URLError(.notConnectedToInternet)) }

    func placeOrder(_ lines: [CartLine]) async throws -> Order {
        placedOrders.append(lines)
        return try await withCheckedThrowingContinuation { response = $0 }
    }

    func products() async throws -> [Product] {
        if isOffline { throw URLError(.notConnectedToInternet) }
        return [coffee, bread]
    }
}
// #endregion
