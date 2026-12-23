import 'dart:convert';
import 'dart:math';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;

import 'models.dart';

// #region repository
/// Both methods throw an [Exception] when the server can't be reached or refuses.
abstract interface class ShopRepository {
  Future<List<Product>> products();

  /// Returns the new order's number.
  Future<int> placeOrder(List<CartLine> lines);
}

// Tests replace this provider with a fake.
final shopRepositoryProvider = Provider<ShopRepository>((ref) {
  final client = http.Client();
  ref.onDispose(client.close);
  return HttpShopRepository(client);
});
// #endregion

class HttpShopRepository implements ShopRepository {
  HttpShopRepository(this._client);

  // On Android, `adb reverse tcp:8787 tcp:8787` points the device's localhost at your computer.
  static final _baseUrl = Uri.parse('http://localhost:8787');

  final http.Client _client;

  @override
  Future<List<Product>> products() async {
    final json = _decode(await _client.get(_baseUrl.resolve('/products'))) as List<dynamic>;
    return [for (final item in json) Product.fromJson(item as Map<String, dynamic>)];
  }

  @override
  Future<int> placeOrder(List<CartLine> lines) async {
    final response = await _client.post(
      _baseUrl.resolve('/orders'),
      headers: {'Content-Type': 'application/json', 'Idempotency-Key': _newKey()},
      body: jsonEncode({
        'lines': [
          for (final line in lines) {'productId': line.product.id, 'quantity': line.quantity},
        ],
      }),
    );
    return (_decode(response) as Map<String, dynamic>)['id'] as int;
  }

  Object? _decode(http.Response response) {
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw http.ClientException('Server answered ${response.statusCode}');
    }
    return jsonDecode(utf8.decode(response.bodyBytes));
  }

  /// 128 random bits, unique per order.
  static String _newKey() {
    final random = Random.secure();
    return [for (var i = 0; i < 16; i++) random.nextInt(256).toRadixString(16).padLeft(2, '0')]
        .join();
  }
}
