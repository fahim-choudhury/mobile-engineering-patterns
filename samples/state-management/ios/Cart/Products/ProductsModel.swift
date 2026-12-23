import Observation

// #region products-state
enum ProductsState: Equatable {
    case loading
    case loaded([Product])
    case failed(reason: String)
}
// #endregion

@MainActor @Observable
final class ProductsModel {
    private(set) var state: ProductsState = .loading
    private let repository: any ShopRepository

    init(repository: any ShopRepository) {
        self.repository = repository
    }

    // #region products-load
    func load() async {
        state = .loading
        do {
            state = .loaded(try await repository.products())
        } catch {
            state = .failed(reason: "Can't load products. Is the sample server running?")
        }
    }
    // #endregion
}
