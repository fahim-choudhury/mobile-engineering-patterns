import 'package:cart/cart/cart_notifier.dart';
import 'package:cart/data/shop_repository.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

import 'fake_shop_repository.dart';

void main() {
  late FakeShopRepository repository;
  late ProviderContainer container;

  setUp(() {
    repository = FakeShopRepository();
    container = ProviderContainer.test(
      overrides: [shopRepositoryProvider.overrideWithValue(repository)],
    );
  });

  CartNotifier cart() => container.read(cartProvider.notifier);
  CartState state() => container.read(cartProvider);
  List<(int, int)> lines() => [for (final l in state().lines) (l.product.id, l.quantity)];

  test('count and total are derived from the lines', () {
    cart()
      ..addTapped(coffee)
      ..addTapped(coffee)
      ..addTapped(bread);

    expect(lines(), [(coffee.id, 2), (bread.id, 1)]);
    expect(state().itemCount, 3);
    expect(state().totalCents, 3080);
  });

  test('removing a line updates the count', () {
    cart()
      ..addTapped(coffee)
      ..addTapped(bread)
      ..removeTapped(coffee);

    expect(lines(), [(bread.id, 1)]);
    expect(state().itemCount, 1);
  });

  // #region double-tap-test
  test('a double tap places one order', () async {
    cart().addTapped(coffee);

    final firstTap = cart().placeOrderTapped();
    await cart().placeOrderTapped(); // returns at once

    expect(state().isPlacingOrder, isTrue);
    expect(repository.placedOrders, hasLength(1));

    repository.orderSucceeds();
    await firstTap;

    expect(state().isPlacingOrder, isFalse);
    expect(state().lines, isEmpty);
    expect(state().message, 'Order #7 placed');
  });
  // #endregion

  test('a failed order keeps the cart and says so', () async {
    cart().addTapped(coffee);
    final order = cart().placeOrderTapped();
    repository.orderFails();
    await order;

    expect(state().isPlacingOrder, isFalse);
    expect(state().itemCount, 1);
    expect(state().message, 'Order failed. Your cart is unchanged.');
  });

  test('products added during an order stay in the cart', () async {
    cart().addTapped(coffee);
    final order = cart().placeOrderTapped();
    cart()
      ..addTapped(coffee)
      ..addTapped(bread);
    repository.orderSucceeds();
    await order;

    expect(lines(), [(coffee.id, 1), (bread.id, 1)]);
  });

  test('an empty cart cannot be ordered', () async {
    await cart().placeOrderTapped();

    expect(repository.placedOrders, isEmpty);
  });

  test('a shown message is cleared', () {
    cart().addTapped(coffee);
    expect(state().message, 'Coffee beans added');

    cart().messageShown();
    expect(state().message, isNull);
  });
}
