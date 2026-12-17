export type Language = 'en' | 'kn';

export type CategorySlug =
  | 'all'
  | 'rice-and-grains'
  | 'millets'
  | 'oils'
  | 'jaggery'
  | 'ghee'
  | 'pink-salt'
  | 'other';

export type WeightUnit =
  | '250 g'
  | '500 g'
  | '1 kg'
  | '2 kg'
  | '5 kg'
  | '500 ml'
  | '1 litre';

export interface ProductVariant {
  label: WeightUnit;
  /** Set to null if price is pending confirmation. Checkout is disabled when price is null or <= 0. */
  price: number | null;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  nameKn: string;
  slug: string;
  category: Exclude<CategorySlug, 'all'>;
  description: string;
  descriptionKn: string;
  image: string;
  /** Base display price (usually first available variant). Null disables checkout. */
  price: number | null;
  /** Marks sample placeholder pricing until the store owner sets final rates. */
  isSamplePrice: boolean;
  variants: ProductVariant[];
  unit: string;
  stockStatus: 'In Stock' | 'Out of Stock' | 'Seasonal Harvest';
  available: boolean;
  sourcingLocation: string;
  sourcingLocationKn: string;
  sourcingMethod: 'Direct from Farmers' | 'Direct Gaushala Sourcing' | 'APMC Mandi' | 'Direct Sourcing';
  sourcingMethodKn: string;
  featured: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
}

export interface CategoryInfo {
  slug: Exclude<CategorySlug, 'all'>;
  route: string;
  name: string;
  nameKn: string;
  description: string;
  descriptionKn: string;
  image: string;
  sourcingSummary: string;
  sourcingSummaryKn: string;
}

export interface CartItem {
  productId: string;
  variantLabel: WeightUnit;
  quantity: number;
}

export type PaymentMethod = 'COD' | 'UPI';

export interface CustomerDetails {
  fullName: string;
  mobileNumber: string;
  alternateNumber: string;
  houseNumber: string;
  street: string;
  landmark: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  deliveryInstructions: string;
}

export interface PreparedOrderItem {
  productId: string;
  name: string;
  nameKn: string;
  variant: WeightUnit;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface PreparedOrder {
  orderReference: string;
  createdAt: string;
  customer: CustomerDetails;
  items: PreparedOrderItem[];
  paymentMethod: PaymentMethod;
  utrNumber: string;
  paymentScreenshotName?: string;
  subtotal: number;
  deliveryCharge: number;
  grandTotal: number;
  whatsappMessage: string;
  whatsappUrl: string;
}
