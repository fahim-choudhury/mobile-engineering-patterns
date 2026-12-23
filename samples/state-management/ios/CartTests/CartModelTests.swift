import Testing
@testable import Cart

@MainActor
struct CartModelTests {
    let repository = FakeShopRepository()
    let cart: CartModel

    init() {
        cart = CartModel(repository: repository)
    }

    /// Taps "Place order" and returns once the request is in flight.
    private func startOrder() async -> Task<Void, Never> {
        let order = Task { await cart.placeOrderTapped() }
        while repository.placedOrders.isEmpty { await Task.yield() }
        return order
    }

    @Test func countAndTotalAreDerivedFromTheLines() {
        cart.addTapped(coffee)
        cart.addTapped(coffee)
        cart.addTapped(bread)

        #expect(cart.lines == [CartLine(product: coffee, quantity: 2), CartLine(product: bread, quantity: 1)])
        #expect(cart.itemCount == 3)
        #expect(cart.totalCents == 3080)
    }

    @Test func removingALineUpdatesTheCount() {
        cart.addTapped(coffee)
        cart.addTapped(bread)
        cart.removeTapped(coffee)

        #expect(cart.lines == [CartLine(product: bread, quantity: 1)])
        #expect(cart.itemCount == 1)
    }

    // #region double-tap-test
    @Test func aDoubleTapPlacesOneOrder() async {
        cart.addTapped(coffee)

        let firstTap = await startOrder()
        await cart.placeOrderTapped() // returns at once

        #expect(cart.isPlacingOrder)
        #expect(repository.placedOrders.count == 1)

        repository.orderSucceeds()
        await firstTap.value

        #expect(!cart.isPlacingOrder)
        #expect(cart.lines.isEmpty)
        #expect(cart.message == "Order #7 placed")
    }
    // #endregion

    @Test func aFailedOrderKeepsTheCartAndSaysSo() async {
        cart.addTapped(coffee)
        let order = await startOrder()
        repository.orderFails()
        await order.value

        #expect(!cart.isPlacingOrder)
        #expect(cart.itemCount == 1)
        #expect(cart.message == "Order failed. Your cart is unchanged.")
    }

    @Test func productsAddedDuringAnOrderStayInTheCart() async {
        cart.addTapped(coffee)
        let order = await startOrder()
        cart.addTapped(coffee)
        cart.addTapped(bread)
        repository.orderSucceeds()
        await order.value

        #expect(cart.lines == [CartLine(product: coffee, quantity: 1), CartLine(product: bread, quantity: 1)])
    }

    @Test func anEmptyCartCannotBeOrdered() async {
        await cart.placeOrderTapped()
        #expect(repository.placedOrders.isEmpty)
    }

    @Test func aShownMessageIsCleared() {
        cart.addTapped(coffee)
        #expect(cart.message == "Coffee beans added")

        cart.messageShown()
        #expect(cart.message == nil)
    }
}
