import { create } from 'zustand';
import type { CartLine, Order, Product } from '../data/models';
import { placeOrder } from '../data/shopApi';

// #region cart-state
type CartState = {
  lines: CartLine[];
  isPlacingOrder: boolean;
  message: string | null;
};

// Derived on every read, so they can't disagree with the lines.
export const selectItemCount = (cart: CartState) =>
  cart.lines.reduce((sum, line) => sum + line.quantity, 0);
export const selectTotalCents = (cart: CartState) =>
  cart.lines.reduce((sum, line) => sum + line.product.priceCents * line.quantity, 0);
// #endregion

type CartActions = {
  addTapped: (product: Product) => void;
  removeTapped: (product: Product) => void;
  placeOrderTapped: () => Promise<void>;
  messageShown: () => void;
};

// #region cart-holder
export const createCartStore = (sendOrder: (lines: CartLine[]) => Promise<Order>) =>
  create<CartState & CartActions>()((set, get) => ({
    lines: [],
    isPlacingOrder: false,
    message: null,

    addTapped: (product) =>
      set((cart) => ({ lines: adding(cart.lines, product), message: `${product.name} added` })),

    // TODO(challenge): keep the removed line, and offer "Undo" in the message.
    removeTapped: (product) =>
      set((cart) => ({
        lines: cart.lines.filter((line) => line.product.id !== product.id),
        message: `${product.name} removed`,
      })),
    // #endregion

    // #region place-order
    placeOrderTapped: async () => {
      const { isPlacingOrder, lines: ordered } = get();
      if (isPlacingOrder || ordered.length === 0) return; // a second tap ends here

      set({ isPlacingOrder: true });
      try {
        const order = await sendOrder(ordered);
        set((cart) => ({
          lines: removing(cart.lines, ordered),
          isPlacingOrder: false,
          message: `Order #${order.id} placed`,
        }));
      } catch {
        set({ isPlacingOrder: false, message: 'Order failed. Your cart is unchanged.' });
      }
    },
    // #endregion

    // #region message-shown
    messageShown: () => set({ message: null }),
    // #endregion
  }));

// #region cart-instance
// App state: one store, imported by any screen that needs the cart.
export const useCart = createCartStore(placeOrder);
// #endregion

function adding(lines: CartLine[], product: Product): CartLine[] {
  if (!lines.some((line) => line.product.id === product.id)) {
    return [...lines, { product, quantity: 1 }];
  }
  return lines.map((line) =>
    line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line,
  );
}

/** Keeps whatever the user added while the order was on its way. */
function removing(lines: CartLine[], ordered: CartLine[]): CartLine[] {
  return lines
    .map((line) => {
      const sold = ordered.find((o) => o.product.id === line.product.id)?.quantity ?? 0;
      return { ...line, quantity: line.quantity - sold };
    })
    .filter((line) => line.quantity > 0);
}
