import { useQuery } from '@tanstack/react-query';
import { fetchProducts } from '../data/shopApi';

// #region products-state
// The server owns the products, so they live in a query cache and not in the cart store.
// The result is a union on `status`: 'pending' | 'error' | 'success'.
export const useProducts = () =>
  useQuery({ queryKey: ['products'], queryFn: fetchProducts });
// #endregion
