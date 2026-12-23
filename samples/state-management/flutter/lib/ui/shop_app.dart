import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../cart/cart_notifier.dart';
import '../cart/cart_screen.dart';
import '../products/products_screen.dart';

class ShopApp extends StatelessWidget {
  const ShopApp({super.key});

  @override
  Widget build(BuildContext context) {
    const seed = Color(0xFF1D6B4F);
    return MaterialApp(
      title: 'Cart',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorScheme: .fromSeed(seedColor: seed)),
      darkTheme: ThemeData(
        colorScheme: .fromSeed(seedColor: seed, brightness: .dark),
      ),
      home: const ShopHome(),
    );
  }
}

// #region app
class ShopHome extends ConsumerStatefulWidget {
  const ShopHome({super.key});

  @override
  ConsumerState<ShopHome> createState() => _ShopHomeState();
}

class _ShopHomeState extends ConsumerState<ShopHome> {
  static const _titles = ['Products', 'Cart'];
  int _tab = 0; // element state: only this widget needs it

  @override
  Widget build(BuildContext context) {
    ref.listen(cartProvider.select((cart) => cart.message), (_, message) {
      if (message != null) _show(message);
    });
    return Scaffold(
      appBar: AppBar(title: Text(_titles[_tab])),
      body: IndexedStack(index: _tab, children: const [ProductsScreen(), CartScreen()]),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (tab) => setState(() => _tab = tab),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.storefront_outlined), label: 'Products'),
          NavigationDestination(icon: CartIcon(), label: 'Cart'),
        ],
      ),
    );
  }
  // #endregion

  // #region message-effect
  void _show(String message) {
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar() // the newest message wins
      ..showSnackBar(SnackBar(content: Text(message)));
    ref.read(cartProvider.notifier).messageShown(); // clear it now, so it can't show twice
  }
  // #endregion
}

// #region badge
class CartIcon extends ConsumerWidget {
  const CartIcon({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // Rebuilds only when the count changes, not on every cart change.
    final count = ref.watch(cartProvider.select((cart) => cart.itemCount));
    return Badge(
      isLabelVisible: count > 0,
      label: Text('$count'),
      child: const Icon(Icons.shopping_cart_outlined),
    );
  }
}
// #endregion
