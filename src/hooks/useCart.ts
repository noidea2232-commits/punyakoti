import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useProducts } from './useProducts';
import { CartItem, WeightUnit } from '../types';
import { calculateDeliveryCharge, hydrateCartItems, HydratedCartItem } from '../utils/pricing';

const CART_STORAGE_KEY = 'punyakoti_cart_v1';

interface CartContextValue {
  items: HydratedCartItem[];
  itemCount: number;
  subtotal: number;
  deliveryCharge: number;
  grandTotal: number;
  hasInvalidItems: boolean;
  toastMessage: string | null;
  addToCart: (productId: string, variantLabel: WeightUnit, quantity?: number) => boolean;
  updateQuantity: (productId: string, variantLabel: WeightUnit, quantity: number) => void;
  changeVariant: (productId: string, oldVariantLabel: WeightUnit, newVariantLabel: WeightUnit) => void;
  removeItem: (productId: string, variantLabel: WeightUnit) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        entry &&
        typeof entry.productId === 'string' &&
        typeof entry.variantLabel === 'string' &&
        typeof entry.quantity === 'number' &&
        entry.quantity >= 1
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { products, getProductById } = useProducts();
  const [rawItems, setRawItems] = useState<CartItem[]>(() => loadStoredCart());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(rawItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [rawItems]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const hydratedItems = useMemo(
    () => hydrateCartItems(rawItems, products),
    [rawItems, products]
  );

  const subtotal = useMemo(
    () => hydratedItems.reduce((sum, item) => sum + item.subtotal, 0),
    [hydratedItems]
  );

  const deliveryCharge = useMemo(() => calculateDeliveryCharge(subtotal), [subtotal]);
  const grandTotal = subtotal + deliveryCharge;
  const itemCount = useMemo(
    () => hydratedItems.reduce((sum, item) => sum + item.quantity, 0),
    [hydratedItems]
  );
  const hasInvalidItems = useMemo(
    () => hydratedItems.some((item) => !item.isValidForCheckout),
    [hydratedItems]
  );

  const addToCart = (productId: string, variantLabel: WeightUnit, quantity = 1): boolean => {
    const product = getProductById(productId);
    if (!product || !product.available) return false;

    const variant = product.variants.find((v) => v.label === variantLabel);
    if (!variant || !variant.inStock || variant.price === null || variant.price <= 0) {
      return false;
    }

    const validQty = Math.max(1, Math.min(25, Math.floor(quantity)));

    setRawItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === productId && i.variantLabel === variantLabel
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(25, next[idx].quantity + validQty),
        };
        return next;
      }
      return [...prev, { productId, variantLabel, quantity: validQty }];
    });

    setToastMessage(`${product.name} (${variantLabel})`);
    return true;
  };

  const updateQuantity = (productId: string, variantLabel: WeightUnit, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId, variantLabel);
      return;
    }
    const clamped = Math.max(1, Math.min(25, Math.floor(quantity)));
    setRawItems((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variantLabel === variantLabel
          ? { ...item, quantity: clamped }
          : item
      )
    );
  };

  const changeVariant = (
    productId: string,
    oldVariantLabel: WeightUnit,
    newVariantLabel: WeightUnit
  ) => {
    if (oldVariantLabel === newVariantLabel) return;
    const product = getProductById(productId);
    const targetVariant = product?.variants.find((v) => v.label === newVariantLabel);
    if (!product || !targetVariant || !targetVariant.inStock || !targetVariant.price) return;

    setRawItems((prev) => {
      const existingNew = prev.find(
        (i) => i.productId === productId && i.variantLabel === newVariantLabel
      );
      const existingOld = prev.find(
        (i) => i.productId === productId && i.variantLabel === oldVariantLabel
      );
      if (!existingOld) return prev;

      if (existingNew) {
        return prev
          .filter((i) => !(i.productId === productId && i.variantLabel === oldVariantLabel))
          .map((i) =>
            i.productId === productId && i.variantLabel === newVariantLabel
              ? { ...i, quantity: Math.min(25, i.quantity + existingOld.quantity) }
              : i
          );
      }

      return prev.map((i) =>
        i.productId === productId && i.variantLabel === oldVariantLabel
          ? { ...i, variantLabel: newVariantLabel }
          : i
      );
    });
  };

  const removeItem = (productId: string, variantLabel: WeightUnit) => {
    setRawItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantLabel === variantLabel))
    );
  };

  const clearCart = () => {
    setRawItems([]);
  };

  return React.createElement(
    CartContext.Provider,
    {
      value: {
        items: hydratedItems,
        itemCount,
        subtotal,
        deliveryCharge,
        grandTotal,
        hasInvalidItems,
        toastMessage,
        addToCart,
        updateQuantity,
        changeVariant,
        removeItem,
        clearCart,
      },
    },
    children
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
