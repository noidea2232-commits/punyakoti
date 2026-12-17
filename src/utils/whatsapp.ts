import { storeSettings } from '../data/storeSettings';
import { CustomerDetails, PaymentMethod, PreparedOrder, PreparedOrderItem } from '../types';

export function generateOrderReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PKP-${suffix}`;
}

export function buildWhatsAppOrderMessage(params: {
  orderReference: string;
  customer: CustomerDetails;
  items: PreparedOrderItem[];
  paymentMethod: PaymentMethod;
  utrNumber: string;
  paymentScreenshotName?: string;
  subtotal: number;
  deliveryCharge: number;
  grandTotal: number;
}): string {
  const {
    orderReference,
    customer,
    items,
    paymentMethod,
    utrNumber,
    paymentScreenshotName,
    subtotal,
    deliveryCharge,
    grandTotal,
  } = params;

  const itemsBlock = items
    .map(
      (item) =>
        `${item.name}\nVariant: ${item.variant}\nQuantity: ${item.quantity}\nPrice: ₹${item.unitPrice}\nSubtotal: ₹${item.subtotal}`
    )
    .join('\n\n');

  const phoneLine = customer.alternateNumber.trim()
    ? `Phone: ${customer.mobileNumber.trim()}\nAlternate Phone: ${customer.alternateNumber.trim()}`
    : `Phone: ${customer.mobileNumber.trim()}`;

  const paymentMethodLabel =
    paymentMethod === 'COD' ? 'COD (Cash on Delivery)' : 'UPI (UPI QR Payment)';

  const paymentRefText =
    paymentMethod === 'UPI'
      ? utrNumber.trim()
        ? `${utrNumber.trim()}${paymentScreenshotName ? ` (Screenshot selected: ${paymentScreenshotName})` : ''}`
        : 'Not provided yet'
      : 'Not Applicable (Cash on Delivery)';

  const instructionsText = customer.deliveryInstructions.trim() || 'None';
  const landmarkText = customer.landmark.trim() || 'None';

  return `PUNYAKOTI ORGANIC PRODUCTS — NEW ORDER

Order Reference: ${orderReference}

CUSTOMER DETAILS

Name: ${customer.fullName.trim()}
${phoneLine}

DELIVERY ADDRESS

House: ${customer.houseNumber.trim()}
Street: ${customer.street.trim()}
Landmark: ${landmarkText}
City: ${customer.city.trim()}
District: ${customer.district.trim()}
State: ${customer.state.trim()}
PIN: ${customer.pinCode.trim()}

ORDER ITEMS

${itemsBlock}

PAYMENT METHOD: ${paymentMethodLabel}

Payment Reference: ${paymentRefText}

ORDER SUMMARY

Subtotal: ₹${subtotal}
Delivery: ₹${deliveryCharge}
Grand Total: ₹${grandTotal}

Delivery Instructions: ${instructionsText}

Please confirm this order.`;
}

export function buildWhatsAppUrl(message: string): string {
  const cleanNumber = storeSettings.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralWhatsAppUrl(customPrompt?: string): string {
  const text =
    customPrompt ??
    'Hello PunyaKoti Organic Products, I would like to enquire about product availability and ordering.';
  return buildWhatsAppUrl(text);
}

export function createPreparedOrder(params: {
  customer: CustomerDetails;
  items: PreparedOrderItem[];
  paymentMethod: PaymentMethod;
  utrNumber: string;
  paymentScreenshotName?: string;
  subtotal: number;
  deliveryCharge: number;
  grandTotal: number;
}): PreparedOrder {
  const orderReference = generateOrderReference();
  const whatsappMessage = buildWhatsAppOrderMessage({
    orderReference,
    ...params,
  });
  const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

  return {
    orderReference,
    createdAt: new Date().toISOString(),
    customer: params.customer,
    items: params.items,
    paymentMethod: params.paymentMethod,
    utrNumber: params.utrNumber,
    paymentScreenshotName: params.paymentScreenshotName,
    subtotal: params.subtotal,
    deliveryCharge: params.deliveryCharge,
    grandTotal: params.grandTotal,
    whatsappMessage,
    whatsappUrl,
  };
}
