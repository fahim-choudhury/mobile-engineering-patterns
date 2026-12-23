import { FlatList, StyleSheet, Text, View } from 'react-native';
import { asPrice } from '../data/models';
import { Button } from '../ui/Button';
import { ItemRow } from '../ui/ItemRow';
import { selectTotalCents, useCart } from './cartStore';

// #region cart-screen
export function CartScreen() {
  const lines = useCart((cart) => cart.lines);
  const totalCents = useCart(selectTotalCents);
  const isPlacingOrder = useCart((cart) => cart.isPlacingOrder);
  const removeTapped = useCart((cart) => cart.removeTapped);
  const placeOrderTapped = useCart((cart) => cart.placeOrderTapped);

  if (lines.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Your cart is empty</Text>
      </View>
    );
  }
  return (
    <View style={styles.screen}>
      <FlatList
        data={lines}
        keyExtractor={(line) => String(line.product.id)}
        renderItem={({ item: { product, quantity } }) => (
          <ItemRow
            emoji={product.emoji}
            title={product.name}
            subtitle={`${quantity} x ${asPrice(product.priceCents)}`}
          >
            <Button
              title="Remove"
              kind="plain"
              accessibilityLabel={`Remove ${product.name}`}
              disabled={isPlacingOrder}
              onPress={() => removeTapped(product)}
            />
          </ItemRow>
        )}
      />
      <View style={styles.footer}>
        <Text style={styles.total}>Total {asPrice(totalCents)}</Text>
        <Button
          title={isPlacingOrder ? 'Placing order...' : 'Place order'}
          disabled={isPlacingOrder}
          onPress={placeOrderTapped}
        />
      </View>
    </View>
  );
}
// #endregion

const styles = StyleSheet.create({
  screen: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#C4CCC8',
  },
  total: { fontSize: 18, fontWeight: '600' },
});
