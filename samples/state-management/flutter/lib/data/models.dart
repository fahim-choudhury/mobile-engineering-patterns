import 'package:flutter/foundation.dart';

// #region models
@immutable
class Product {
  const Product({
    required this.id,
    required this.name,
    required this.priceCents,
    required this.emoji,
  });

  Product.fromJson(Map<String, dynamic> json)
    : id = json['id'] as int,
      name = json['name'] as String,
      priceCents = json['priceCents'] as int,
      emoji = json['emoji'] as String;

  final int id;
  final String name;
  final int priceCents;
  final String emoji;
}

@immutable
class CartLine {
  const CartLine(this.product, this.quantity);

  final Product product;
  final int quantity;

  int get totalCents => product.priceCents * quantity;
}
// #endregion

extension Price on int {
  String get asPrice => '\$${(this / 100).toStringAsFixed(2)}';
}
