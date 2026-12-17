import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { products as seedProducts } from '../data/products';
import { Product } from '../types';

interface ProductsContextValue {
  products: Product[];
  loading: boolean;
  refreshProducts: () => Promise<void>;
  setProductsList: (next: Product[]) => void;
  getProductById: (id: string) => Product | undefined;
  getProductBySlug: (slug: string) => Product | undefined;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => seedProducts);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshProducts = useCallback(async () => {
    try {
      const response = await fetch('/api/products', {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) return;
      const data = (await response.json()) as { products?: Product[] };
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } catch {
      // Keep current catalog if API is unreachable during static preview
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
  }, [refreshProducts]);

  const setProductsList = useCallback((next: Product[]) => {
    setProducts(next);
  }, []);

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const getProductBySlug = useCallback(
    (slug: string) => products.find((p) => p.slug === slug),
    [products]
  );

  return React.createElement(
    ProductsContext.Provider,
    {
      value: {
        products,
        loading,
        refreshProducts,
        setProductsList,
        getProductById,
        getProductBySlug,
      },
    },
    children
  );
}

export function useProducts(): ProductsContextValue {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used within ProductsProvider');
  return ctx;
}
