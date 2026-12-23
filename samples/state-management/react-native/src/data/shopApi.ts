import { randomUUID } from 'expo-crypto';
import type { CartLine, Order, Product } from './models';

// On Android, `adb reverse tcp:8787 tcp:8787` points the device's localhost at your computer.
const BASE_URL = 'http://localhost:8787';

// #region repository
/** Both functions reject when the server can't be reached or refuses. */
export const fetchProducts = () => request<Product[]>('/products');

export const placeOrder = (lines: CartLine[]) =>
  request<Order>('/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': randomUUID() },
    body: JSON.stringify({
      lines: lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
    }),
  });
// #endregion

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(BASE_URL + path, init);
  if (!response.ok) throw new Error(`Server answered ${response.status}`);
  return (await response.json()) as T;
}
