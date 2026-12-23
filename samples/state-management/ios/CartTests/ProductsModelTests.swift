import Testing
@testable import Cart

@MainActor
struct ProductsModelTests {
    let repository = FakeShopRepository()

    @Test func loadsTheCatalogue() async {
        let model = ProductsModel(repository: repository)
        #expect(model.state == .loading)
        await model.load()
        #expect(model.state == .loaded([coffee, bread]))
    }

    @Test func reportsAFailure() async {
        repository.isOffline = true
        let model = ProductsModel(repository: repository)
        await model.load()
        guard case .failed = model.state else {
            Issue.record("expected .failed, got \(model.state)")
            return
        }
    }
}
