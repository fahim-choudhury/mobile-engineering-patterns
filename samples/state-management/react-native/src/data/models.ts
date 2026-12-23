// #region models
export type Product = {
  id: number;
  name: string;
  priceCents: number;
  emoji: string;
};

export type CartLine = { product: Product; quantity: number };

export type Order = { id: number };
// #endregion

export const asPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;
