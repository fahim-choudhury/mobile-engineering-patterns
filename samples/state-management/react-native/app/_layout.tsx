import Ionicons from '@expo/vector-icons/Ionicons';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { selectItemCount, useCart } from '../src/cart/cartStore';
import { MessageBanner } from '../src/ui/MessageBanner';
import { colors } from '../src/ui/theme';

// #region app
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

export default function RootLayout() {
  // Re-renders only when the count changes, not on every cart change.
  const itemCount = useCart(selectItemCount);

  return (
    <QueryClientProvider client={queryClient}>
      <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, sceneStyle: { backgroundColor: 'white' } }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Products',
            tabBarIcon: ({ color, size }) => <Ionicons name="storefront-outline" color={color as string} size={size} />,
          }}
        />
        <Tabs.Screen
          name="cart"
          options={{
            title: 'Cart',
            tabBarBadge: itemCount > 0 ? itemCount : undefined,
            // Screen readers skip the badge, so the tab's label has to include the count.
            tabBarAccessibilityLabel: itemCount > 0 ? `Cart, ${itemCount} items` : 'Cart',
            tabBarIcon: ({ color, size }) => <Ionicons name="cart-outline" color={color as string} size={size} />,
          }}
        />
      </Tabs>
      <MessageBanner />
      <StatusBar style="dark" />
    </QueryClientProvider>
  );
}
// #endregion
