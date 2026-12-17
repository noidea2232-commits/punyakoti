import { storeSettings } from '../data/storeSettings';
import { products as fallbackProducts } from '../data/products';
import { CartItem, Product, ProductVariant, WeightUnit } from '../types';

export interface HydratedCartItem {
  productId: string;
  name: string;
  nameKn: string;
  slug: string;
  image: string;
  variantLabel: WeightUnit;
  availableVariants: ProductVariant[];
  unitPrice: number;
  quantity: number;
  subtotal: number;
  isValidForCheckout: boolean;
  isSamplePrice: boolean;
}

export function hydrateCartItems(
  items: CartItem[],
  productList: Product[] = fallbackProducts
): HydratedCartItem[] {
  const result: HydratedCartItem[] = [];

  for (const item of items) {
    const product = productList.find((p) => p.id === item.productId);
    if (!product) continue;

    const variant =
      product.variants.find((v) => v.label === item.variantLabel) ?? product.variants[0];
    if (!variant) continue;

    const validPrice = typeof variant.price === 'number' && variant.price > 0;
    const isValid = product.available && variant.inStock && validPrice;
    const safePrice = validPrice ? (variant.price as number) : 0;
    const safeQty = Math.max(1, Math.min(25, Math.floor(item.quantity)));

    result.push({
      productId: product.id,
      name: product.name,
      nameKn: product.nameKn,
      slug: product.slug,
      image: product.image,
      variantLabel: variant.label,
      availableVariants: product.variants,
      unitPrice: safePrice,
      quantity: safeQty,
      subtotal: safePrice * safeQty,
      isValidForCheckout: isValid,
      isSamplePrice: product.isSamplePrice,
    });
  }

  return result;
}

export function calculateDeliveryCharge(subtotal: number): number {
  if (subtotal <= 0) return 0;
  if (subtotal >= storeSettings.freeDeliveryThreshold) return 0;
  return storeSettings.deliveryCharge;
}

export function formatINR(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) return '—';
  return `${storeSettings.currencySymbol}${amount.toLocaleString('en-IN')}`;
}
