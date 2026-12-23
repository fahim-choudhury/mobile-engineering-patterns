import Foundation

// #region models
struct Product: Decodable, Identifiable, Equatable {
    let id: Int
    let name: String
    let priceCents: Int
    let emoji: String
}

struct CartLine: Identifiable, Equatable {
    let product: Product
    var quantity: Int

    var id: Int { product.id }
    var totalCents: Int { product.priceCents * quantity }
}

struct Order: Decodable {
    let id: Int
}
// #endregion

extension Int {
    var asPrice: String {
        (Decimal(self) / 100).formatted(.currency(code: "USD").locale(Locale(identifier: "en_US")))
    }
}
