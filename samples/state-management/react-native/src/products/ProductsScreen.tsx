import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useCart } from '../cart/cartStore';
import type { Product } from '../data/models';
import { asPrice } from '../data/models';
import { Button } from '../ui/Button';
import { ItemRow } from '../ui/ItemRow';
import { useProducts } from './useProducts';

// #region products-screen
export function ProductsScreen() {
  const products = useProducts();
  const addTapped = useCart((cart) => cart.addTapped);

  switch (products.status) {
    case 'pending':
      return <ActivityIndicator style={styles.centered} size="large" />;

    case 'error':
      return (
        <View style={styles.centered}>
          <Text style={styles.reason}>Can't load products. Is the sample server running?</Text>
          <Button title="Try again" onPress={() => products.refetch()} disabled={products.isFetching} />
        </View>
      );

    case 'success':
      return (
        <FlatList
          data={products.data}
          keyExtractor={(product) => String(product.id)}
          renderItem={({ item }) => <ProductRow product={item} onAdd={addTapped} />}
        />
      );
  }
}
// #endregion

function ProductRow({ product, onAdd }: { product: Product; onAdd: (product: Product) => void }) {
  return (
    <ItemRow emoji={product.emoji} title={product.name} subtitle={asPrice(product.priceCents)}>
      <Button
        title="Add"
        kind="secondary"
        accessibilityLabel={`Add ${product.name}`}
        onPress={() => onAdd(product)}
      />
    </ItemRow>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 },
  reason: { fontSize: 16, textAlign: 'center' },
});
