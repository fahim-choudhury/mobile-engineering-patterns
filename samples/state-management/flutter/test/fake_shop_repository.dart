import 'dart:async';

import 'package:cart/data/models.dart';
import 'package:cart/data/shop_repository.dart';

const coffee = Product(id: 1, name: 'Coffee beans', priceCents: 1250, emoji: '☕');
const bread = Product(id: 2, name: 'Sourdough loaf', priceCents: 580, emoji: '🍞');

// #region fake
/// Orders stay in flight until the test finishes them.
class FakeShopRepository implements ShopRepository {
  FakeShopRepository({this.isOffline = false});

  final bool isOffline;
  final placedOrders = <List<CartLine>>[];
  final _response = Completer<int>();

  void orderSucceeds() => _response.complete(7);
  void orderFails() => _response.completeError(Exception('no connection'));

  @override
  Future<int> placeOrder(List<CartLine> lines) {
    placedOrders.add(lines);
    return _response.future;
  }

  @override
  Future<List<Product>> products() async =>
      isOffline ? throw Exception('no connection') : const [coffee, bread];
}
// #endregion
