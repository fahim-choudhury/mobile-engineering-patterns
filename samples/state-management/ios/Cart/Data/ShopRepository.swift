import Foundation

// #region repository
protocol ShopRepository {
    func products() async throws -> [Product]
    func placeOrder(_ lines: [CartLine]) async throws -> Order
}
// #endregion

struct HTTPShopRepository: ShopRepository {
    var baseURL = URL(string: "http://localhost:8787")!

    func products() async throws -> [Product] {
        try await send(URLRequest(url: baseURL.appending(path: "products")))
    }

    func placeOrder(_ lines: [CartLine]) async throws -> Order {
        var request = URLRequest(url: baseURL.appending(path: "orders"))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(UUID().uuidString, forHTTPHeaderField: "Idempotency-Key")
        request.httpBody = try JSONEncoder().encode(
            OrderRequest(lines: lines.map { .init(productId: $0.product.id, quantity: $0.quantity) })
        )
        return try await send(request)
    }

    private func send<T: Decodable>(_ request: URLRequest) async throws -> T {
        let (data, response) = try await URLSession.shared.data(for: request)
        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        guard (200..<300).contains(status) else { throw ServerError(status: status) }
        return try JSONDecoder().decode(T.self, from: data)
    }
}

struct ServerError: Error {
    let status: Int
}

private struct OrderRequest: Encodable {
    struct Line: Encodable {
        let productId: Int
        let quantity: Int
    }
    let lines: [Line]
}
