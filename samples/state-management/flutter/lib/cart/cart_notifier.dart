import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/models.dart';
import '../data/shop_repository.dart';

// #region cart-state
@immutable
class CartState {
  const CartState({this.lines = const [], this.isPlacingOrder = false, this.message});

  final List<CartLine> lines;
  final bool isPlacingOrder;
  final String? message;

  // Derived on every read, so they can't disagree with the lines.
  int get itemCount => lines.fold(0, (sum, line) => sum + line.quantity);
  int get totalCents => lines.fold(0, (sum, line) => sum + line.totalCents);
}
// #endregion

// #region cart-holder
final cartProvider = NotifierProvider<CartNotifier, CartState>(CartNotifier.new);

class CartNotifier extends Notifier<CartState> {
  @override
  CartState build() => const CartState();

  void addTapped(Product product) {
    state = CartState(
      lines: _adding(state.lines, product),
      isPlacingOrder: state.isPlacingOrder,
      message: '${product.name} added',
    );
  }

  // TODO(challenge): keep the removed line, and offer "Undo" in the message.
  void removeTapped(Product product) {
    state = CartState(
      lines: [
        for (final line in state.lines)
          if (line.product.id != product.id) line,
      ],
      isPlacingOrder: state.isPlacingOrder,
      message: '${product.name} removed',
    );
  }
  // #endregion

  // #region place-order
  Future<void> placeOrderTapped() async {
    final ordered = state.lines;
    if (state.isPlacingOrder || ordered.isEmpty) return; // a second tap ends here

    state = CartState(lines: ordered, isPlacingOrder: true, message: state.message);
    try {
      final orderId = await ref.read(shopRepositoryProvider).placeOrder(ordered);
      state = CartState(lines: _removing(state.lines, ordered), message: 'Order #$orderId placed');
    } on Exception {
      state = CartState(lines: state.lines, message: 'Order failed. Your cart is unchanged.');
    }
  }
  // #endregion

  // #region message-shown
  void messageShown() {
    state = CartState(lines: state.lines, isPlacingOrder: state.isPlacingOrder);
  }
  // #endregion
}

List<CartLine> _adding(List<CartLine> lines, Product product) {
  if (!lines.any((line) => line.product.id == product.id)) {
    return [...lines, CartLine(product, 1)];
  }
  return [
    for (final line in lines)
      line.product.id == product.id ? CartLine(line.product, line.quantity + 1) : line,
  ];
}

/// Keeps whatever the user added while the order was on its way.
List<CartLine> _removing(List<CartLine> lines, List<CartLine> ordered) {
  final sold = {for (final line in ordered) line.product.id: line.quantity};
  return [
    for (final line in lines)
      if (line.quantity > (sold[line.product.id] ?? 0))
        CartLine(line.product, line.quantity - (sold[line.product.id] ?? 0)),
  ];
}
