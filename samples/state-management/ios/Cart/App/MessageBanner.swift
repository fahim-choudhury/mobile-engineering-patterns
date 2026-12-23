import SwiftUI

extension View {
    func messageBanner(_ message: String?, onShown: @escaping () -> Void) -> some View {
        modifier(MessageBanner(message: message, onShown: onShown))
    }
}

// #region message-effect
private struct MessageBanner: ViewModifier {
    struct Banner: Equatable {
        let id = UUID() // showing the same text twice restarts the timer
        let text: String
    }

    let message: String?
    let onShown: () -> Void
    @State private var banner: Banner? // element state: only this view needs it

    func body(content: Content) -> some View {
        content
            .overlay(alignment: .top) {
                if let banner {
                    Text(banner.text)
                        .padding(.horizontal, 20)
                        .padding(.vertical, 12)
                        .background(.regularMaterial, in: .capsule)
                        .transition(.move(edge: .top).combined(with: .opacity))
                }
            }
            .animation(.snappy, value: banner)
            .onChange(of: message) { _, message in
                guard let message else { return }
                banner = Banner(text: message)
                AccessibilityNotification.Announcement(message).post()
                onShown() // clear it now, so a rebuilt screen can't show it again
            }
            .task(id: banner) {
                guard banner != nil else { return }
                try? await Task.sleep(for: .seconds(2.5))
                if !Task.isCancelled { banner = nil }
            }
    }
}
// #endregion
