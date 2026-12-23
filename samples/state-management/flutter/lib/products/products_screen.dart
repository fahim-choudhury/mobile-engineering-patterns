import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../cart/cart_notifier.dart';
import '../data/models.dart';
import 'products_provider.dart';

// #region products-screen
class ProductsScreen extends ConsumerWidget {
  const ProductsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final products = ref.watch(productsProvider);

    return switch (products) {
      AsyncValue(isLoading: true) => const Center(child: CircularProgressIndicator()),
      AsyncError() => _LoadFailed(onRetry: () => ref.invalidate(productsProvider)),
      AsyncData(value: final products) => ListView.separated(
        itemCount: products.length,
        separatorBuilder: (_, _) => const Divider(height: 1),
        itemBuilder: (_, index) =>
            _ProductRow(products[index], onAdd: ref.read(cartProvider.notifier).addTapped),
      ),
      AsyncLoading() => const Center(child: CircularProgressIndicator()),
    };
  }
}
// #endregion

class _ProductRow extends StatelessWidget {
  const _ProductRow(this.product, {required this.onAdd});

  final Product product;
  final ValueChanged<Product> onAdd;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: ExcludeSemantics(child: Text(product.emoji, style: const TextStyle(fontSize: 30))),
      title: Text(product.name),
      subtitle: Text(product.priceCents.asPrice),
      trailing: FilledButton.tonal(
        onPressed: () => onAdd(product),
        child: Text('Add', semanticsLabel: 'Add ${product.name}'),
      ),
    );
  }
}

class _LoadFailed extends StatelessWidget {
  const _LoadFailed({required this.onRetry});

  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          spacing: 16,
          children: [
            const Text(
              "Can't load products. Is the sample server running?",
              textAlign: TextAlign.center,
            ),
            FilledButton(onPressed: onRetry, child: const Text('Try again')),
          ],
        ),
      ),
    );
  }
}
