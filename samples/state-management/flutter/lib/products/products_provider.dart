import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/models.dart';
import '../data/shop_repository.dart';

// #region products-state
// Widgets read this as an AsyncValue<List<Product>>, a sealed class:
// AsyncLoading, AsyncData or AsyncError.
final productsProvider = FutureProvider<List<Product>>(
  (ref) => ref.watch(shopRepositoryProvider).products(),
  retry: (_, _) => null, // show the error at once, with a "Try again" button
);
// #endregion
