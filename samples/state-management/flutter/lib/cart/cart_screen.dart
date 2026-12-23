import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../data/models.dart';
import 'cart_notifier.dart';

// #region cart-screen
class CartScreen extends ConsumerWidget {
  const CartScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cart = ref.watch(cartProvider);
    final notifier = ref.read(cartProvider.notifier);

    if (cart.lines.isEmpty) return const Center(child: Text('Your cart is empty'));
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Total ${cart.totalCents.asPrice}',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              FilledButton(
                onPressed: cart.isPlacingOrder ? null : notifier.placeOrderTapped,
                child: Text(cart.isPlacingOrder ? 'Placing order...' : 'Place order'),
              ),
            ],
          ),
        ),
        const Divider(height: 1),
        Expanded(
          child: ListView.separated(
            itemCount: cart.lines.length,
            separatorBuilder: (_, _) => const Divider(height: 1),
            itemBuilder: (_, index) => _CartRow(
              cart.lines[index],
              onRemove: cart.isPlacingOrder ? null : notifier.removeTapped,
            ),
          ),
        ),
      ],
    );
  }
}
// #endregion

class _CartRow extends StatelessWidget {
  const _CartRow(this.line, {required this.onRemove});

  final CartLine line;
  final ValueChanged<Product>? onRemove;

  @override
  Widget build(BuildContext context) {
    final CartLine(:product, :quantity) = line;
    return ListTile(
      leading: ExcludeSemantics(child: Text(product.emoji, style: const TextStyle(fontSize: 30))),
      title: Text(product.name),
      subtitle: Text('$quantity x ${product.priceCents.asPrice}'),
      trailing: TextButton(
        onPressed: onRemove == null ? null : () => onRemove!(product),
        child: Text('Remove', semanticsLabel: 'Remove ${product.name}'),
      ),
    );
  }
}
