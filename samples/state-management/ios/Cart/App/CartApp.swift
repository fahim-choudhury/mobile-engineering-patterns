import SwiftUI

@main
struct CartApp: App {
    private let repository = HTTPShopRepository()

    var body: some Scene {
        WindowGroup {
            ShopView(repository: repository)
                .tint(Color(red: 0.11, green: 0.42, blue: 0.31))
        }
    }
}
