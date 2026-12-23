import type { CartLine, Order, Product } from '../data/models';
import { createCartStore, selectItemCount, selectTotalCents } from './cartStore';

const coffee: Product = { id: 1, name: 'Coffee beans', priceCents: 1250, emoji: '☕' };
const bread: Product = { id: 2, name: 'Sourdough loaf', priceCents: 580, emoji: '🍞' };

// #region fake
/** Orders stay in flight until the test finishes them. */
function setUp() {
  const placedOrders: CartLine[][] = [];
  const response = Promise.withResolvers<Order>();
  const store = createCartStore((lines) => {
    placedOrders.push(lines);
    return response.promise;
  });
  return {
    placedOrders,
    cart: () => store.getState(),
    orderSucceeds: () => response.resolve({ id: 7 }),
    orderFails: () => response.reject(new Error('no connection')),
  };
}
// #endregion

test('count and total are derived from the lines', () => {
  const { cart } = setUp();
  cart().addTapped(coffee);
  cart().addTapped(coffee);
  cart().addTapped(bread);

  expect(cart().lines).toEqual([
    { product: coffee, quantity: 2 },
    { product: bread, quantity: 1 },
  ]);
  expect(selectItemCount(cart())).toBe(3);
  expect(selectTotalCents(cart())).toBe(3080);
});

test('removing a line updates the count', () => {
  const { cart } = setUp();
  cart().addTapped(coffee);
  cart().addTapped(bread);
  cart().removeTapped(coffee);

  expect(cart().lines).toEqual([{ product: bread, quantity: 1 }]);
  expect(selectItemCount(cart())).toBe(1);
});

// #region double-tap-test
test('a double tap places one order', async () => {
  const { cart, placedOrders, orderSucceeds } = setUp();
  cart().addTapped(coffee);

  const firstTap = cart().placeOrderTapped();
  await cart().placeOrderTapped(); // returns at once

  expect(cart().isPlacingOrder).toBe(true);
  expect(placedOrders).toHaveLength(1);

  orderSucceeds();
  await firstTap;

  expect(cart().isPlacingOrder).toBe(false);
  expect(cart().lines).toEqual([]);
  expect(cart().message).toBe('Order #7 placed');
});
// #endregion

test('a failed order keeps the cart and says so', async () => {
  const { cart, orderFails } = setUp();
  cart().addTapped(coffee);
  const order = cart().placeOrderTapped();
  orderFails();
  await order;

  expect(cart().isPlacingOrder).toBe(false);
  expect(selectItemCount(cart())).toBe(1);
  expect(cart().message).toBe('Order failed. Your cart is unchanged.');
});

test('products added during an order stay in the cart', async () => {
  const { cart, orderSucceeds } = setUp();
  cart().addTapped(coffee);
  const order = cart().placeOrderTapped();
  cart().addTapped(coffee);
  cart().addTapped(bread);
  orderSucceeds();
  await order;

  expect(cart().lines).toEqual([
    { product: coffee, quantity: 1 },
    { product: bread, quantity: 1 },
  ]);
});

test('an empty cart cannot be ordered', async () => {
  const { cart, placedOrders } = setUp();
  await cart().placeOrderTapped();

  expect(placedOrders).toEqual([]);
});

test('a shown message is cleared', () => {
  const { cart } = setUp();
  cart().addTapped(coffee);
  expect(cart().message).toBe('Coffee beans added');

  cart().messageShown();
  expect(cart().message).toBeNull();
});
