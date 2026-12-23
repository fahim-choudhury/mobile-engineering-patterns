import 'package:cart/data/shop_repository.dart';
import 'package:cart/ui/shop_app.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

import 'fake_shop_repository.dart';

void main() {
  Future<void> pumpShop(WidgetTester tester, FakeShopRepository repository) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [shopRepositoryProvider.overrideWithValue(repository)],
        child: const ShopApp(),
      ),
    );
    await tester.pumpAndSettle();
  }

  testWidgets('shows the catalogue, and adding updates the badge', (tester) async {
    await pumpShop(tester, FakeShopRepository());
    expect(find.text('Coffee beans'), findsOneWidget);

    await tester.tap(find.text('Add').first);
    await tester.tap(find.text('Add').last);
    await tester.pumpAndSettle();

    expect(find.text('2'), findsOneWidget);
  });

  testWidgets('shows a failure with a way to retry', (tester) async {
    await pumpShop(tester, FakeShopRepository(isOffline: true));
    expect(find.text('Try again'), findsOneWidget);
  });
}
