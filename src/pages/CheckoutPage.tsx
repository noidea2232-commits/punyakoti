import React, { useState } from 'react';
import { Check, Copy, MessageCircle, QrCode, Truck, Upload } from 'lucide-react';
import { storeSettings } from '../data/storeSettings';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useRouter } from '../hooks/useRouter';
import { CustomerDetails, PaymentMethod, PreparedOrder } from '../types';
import { formatINR } from '../utils/pricing';
import { createPreparedOrder } from '../utils/whatsapp';

export const LAST_ORDER_STORAGE_KEY = 'punyakoti_last_order_v1';
const DRAFT_CUSTOMER_KEY = 'punyakoti_customer_draft_v1';

const initialCustomer: CustomerDetails = {
  fullName: '',
  mobileNumber: '',
  alternateNumber: '',
  houseNumber: '',
  street: '',
  landmark: '',
  city: '',
  district: '',
  state: 'Karnataka',
  pinCode: '',
  deliveryInstructions: '',
};

function loadDraftCustomer(): CustomerDetails {
  try {
    const raw = localStorage.getItem(DRAFT_CUSTOMER_KEY);
    if (!raw) return initialCustomer;
    return { ...initialCustomer, ...JSON.parse(raw) };
  } catch {
    return initialCustomer;
  }
}

export function CheckoutPage({
  onOrderPrepared,
}: {
  onOrderPrepared: (order: PreparedOrder) => void;
}) {
  const { lang, t } = useLanguage();
  const { items, subtotal, deliveryCharge, grandTotal, hasInvalidItems } = useCart();
  const { navigate } = useRouter();

  const [customer, setCustomer] = useState<CustomerDetails>(() => loadDraftCustomer());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    storeSettings.codEnabled ? 'COD' : 'UPI'
  );
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshotName, setScreenshotName] = useState<string>('');
  const [upiCopied, setUpiCopied] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerDetails | 'payment', string>>>({});

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
          {t.labels.emptyCart}
        </h1>
        <p className="text-sm text-[#4A5A4E]">{t.labels.emptyCartDesc}</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-3 rounded-lg bg-[#174B2B] text-white text-sm font-semibold cursor-pointer"
        >
          {t.labels.continueShopping}
        </button>
      </div>
    );
  }

  const updateField = (field: keyof CustomerDetails, value: string) => {
    const updated = { ...customer, [field]: value };
    setCustomer(updated);
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    try {
      localStorage.setItem(DRAFT_CUSTOMER_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(storeSettings.upiId);
      setUpiCopied(true);
      window.setTimeout(() => setUpiCopied(false), 1800);
    } catch {
      setUpiCopied(false);
    }
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof CustomerDetails | 'payment', string>> = {};
    if (!customer.fullName.trim()) {
      nextErrors.fullName = lang === 'kn' ? 'ಹೆಸರು ಅಗತ್ಯವಿದೆ' : 'Full name is required';
    }
    const digitsPhone = customer.mobileNumber.replace(/\D/g, '');
    if (digitsPhone.length !== 10) {
      nextErrors.mobileNumber =
        lang === 'kn' ? '10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ' : 'Enter a valid 10-digit mobile number';
    }
    if (!customer.houseNumber.trim()) {
      nextErrors.houseNumber =
        lang === 'kn' ? 'ಮನೆ / ಫ್ಲಾಟ್ ಸಂಖ್ಯೆ ಅಗತ್ಯವಿದೆ' : 'House / Flat number is required';
    }
    if (!customer.street.trim()) {
      nextErrors.street =
        lang === 'kn' ? 'ಬೀದಿ / ಪ್ರದೇಶ ಅಗತ್ಯವಿದೆ' : 'Street / Area is required';
    }
    if (!customer.city.trim()) {
      nextErrors.city = lang === 'kn' ? 'ನಗರ ಅಗತ್ಯವಿದೆ' : 'City is required';
    }
    if (!customer.district.trim()) {
      nextErrors.district = lang === 'kn' ? 'ಜಿಲ್ಲೆ ಅಗತ್ಯವಿದೆ' : 'District is required';
    }
    if (!customer.state.trim()) {
      nextErrors.state = lang === 'kn' ? 'ರಾಜ್ಯ ಅಗತ್ಯವಿದೆ' : 'State is required';
    }
    const digitsPin = customer.pinCode.replace(/\D/g, '');
    if (digitsPin.length !== 6) {
      nextErrors.pinCode =
        lang === 'kn' ? '6 ಅಂಕಿಗಳ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ' : 'Enter a valid 6-digit PIN code';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasInvalidItems) return;
    if (!validate()) return;

    const prepared = createPreparedOrder({
      customer,
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        nameKn: item.nameKn,
        variant: item.variantLabel,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
      paymentMethod,
      utrNumber,
      paymentScreenshotName: screenshotName || undefined,
      subtotal,
      deliveryCharge,
      grandTotal,
    });

    try {
      localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(prepared));
    } catch {
      // ignore
    }

    onOrderPrepared(prepared);

    // Open WhatsApp click-to-chat via safe anchor dispatch (avoids window.open issues)
    const link = document.createElement('a');
    link.href = prepared.whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    navigate('/order-confirmation');
  };

  const inputClass = (hasError?: string) =>
    `w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#1A261D] focus:outline-none focus:border-[#174B2B] ${
      hasError ? 'border-red-600' : 'border-[#174B2B]/20'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8 space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#174B2B]">
          {t.checkout.title}
        </h1>
        <p className="text-sm sm:text-base text-[#4A5A4E]">{t.checkout.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          {/* Customer Information */}
          <section className="bg-white rounded-xl border border-[#174B2B]/12 p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#174B2B]">
              {t.checkout.customerInfo}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.fullName} *
                </label>
                <input
                  type="text"
                  value={customer.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  className={inputClass(errors.fullName)}
                  required
                />
                {errors.fullName && <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.mobileNumber} *
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={customer.mobileNumber}
                  onChange={(e) =>
                    updateField('mobileNumber', e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  placeholder="9876543210"
                  className={`${inputClass(errors.mobileNumber)} tabular-nums`}
                  required
                />
                {errors.mobileNumber && (
                  <p className="text-xs text-red-700 mt-1">{errors.mobileNumber}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.alternateNumber}
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={customer.alternateNumber}
                  onChange={(e) =>
                    updateField('alternateNumber', e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  className={`${inputClass()} tabular-nums`}
                />
              </div>
            </div>
          </section>

          {/* Delivery Address */}
          <section className="bg-white rounded-xl border border-[#174B2B]/12 p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#174B2B]">
              {t.checkout.deliveryInfo}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.houseNumber} *
                </label>
                <input
                  type="text"
                  value={customer.houseNumber}
                  onChange={(e) => updateField('houseNumber', e.target.value)}
                  className={inputClass(errors.houseNumber)}
                  required
                />
                {errors.houseNumber && (
                  <p className="text-xs text-red-700 mt-1">{errors.houseNumber}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.street} *
                </label>
                <input
                  type="text"
                  value={customer.street}
                  onChange={(e) => updateField('street', e.target.value)}
                  className={inputClass(errors.street)}
                  required
                />
                {errors.street && <p className="text-xs text-red-700 mt-1">{errors.street}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.landmark}
                </label>
                <input
                  type="text"
                  value={customer.landmark}
                  onChange={(e) => updateField('landmark', e.target.value)}
                  className={inputClass()}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.city} *
                </label>
                <input
                  type="text"
                  value={customer.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  className={inputClass(errors.city)}
                  required
                />
                {errors.city && <p className="text-xs text-red-700 mt-1">{errors.city}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.district} *
                </label>
                <input
                  type="text"
                  value={customer.district}
                  onChange={(e) => updateField('district', e.target.value)}
                  className={inputClass(errors.district)}
                  required
                />
                {errors.district && <p className="text-xs text-red-700 mt-1">{errors.district}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.state} *
                </label>
                <input
                  type="text"
                  value={customer.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className={inputClass(errors.state)}
                  required
                />
                {errors.state && <p className="text-xs text-red-700 mt-1">{errors.state}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.pinCode} *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={customer.pinCode}
                  onChange={(e) =>
                    updateField('pinCode', e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="560001"
                  className={`${inputClass(errors.pinCode)} tabular-nums`}
                  required
                />
                {errors.pinCode && <p className="text-xs text-red-700 mt-1">{errors.pinCode}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#795438] mb-1">
                  {t.checkout.deliveryInstructions}
                </label>
                <textarea
                  rows={2}
                  value={customer.deliveryInstructions}
                  onChange={(e) => updateField('deliveryInstructions', e.target.value)}
                  className={inputClass()}
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="bg-white rounded-xl border border-[#174B2B]/12 p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#174B2B]">
              {t.checkout.paymentMethod}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {storeSettings.codEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                    paymentMethod === 'COD'
                      ? 'bg-[#FFF9ED] border-[#174B2B] ring-1 ring-[#174B2B]'
                      : 'bg-white border-[#174B2B]/15 hover:border-[#174B2B]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#174B2B]">
                      {t.labels.cashOnDelivery}
                    </span>
                    <Truck className="w-4 h-4 text-[#558B36]" />
                  </div>
                  <p className="text-xs text-[#4A5A4E]">{t.labels.codDesc}</p>
                </button>
              )}

              {storeSettings.upiEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('UPI')}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                    paymentMethod === 'UPI'
                      ? 'bg-[#FFF9ED] border-[#174B2B] ring-1 ring-[#174B2B]'
                      : 'bg-white border-[#174B2B]/15 hover:border-[#174B2B]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#174B2B]">
                      {t.labels.upiPayment}
                    </span>
                    <QrCode className="w-4 h-4 text-[#558B36]" />
                  </div>
                  <p className="text-xs text-[#4A5A4E]">{t.labels.upiDesc}</p>
                </button>
              )}
            </div>

            {paymentMethod === 'UPI' && (
              <div className="bg-[#FFF9ED] rounded-xl border border-[#174B2B]/15 p-5 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <div className="sm:col-span-5 flex justify-center">
                    <img
                      src={storeSettings.upiQrImage}
                      alt={`UPI QR Code for ${storeSettings.upiId}`}
                      className="w-52 max-w-full rounded-xl border border-[#174B2B]/15 bg-black object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="sm:col-span-7 space-y-4">
                    <div>
                      <div className="text-xs text-[#795438]">{t.checkout.amountToPay}</div>
                      <div className="text-2xl font-bold text-[#174B2B] tabular-nums">
                        {formatINR(grandTotal)}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs text-[#795438]">UPI ID</div>
                      <div className="flex items-center gap-2">
                        <code className="px-3 py-2 bg-white border border-[#174B2B]/15 rounded-lg text-sm font-semibold text-[#174B2B] flex-1 truncate">
                          {storeSettings.upiId}
                        </code>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="px-3 py-2 rounded-lg bg-[#174B2B] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          {upiCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.checkout.upiCopied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t.checkout.copyUpiId}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#795438] mb-1">
                        {t.checkout.utrLabel}
                      </label>
                      <input
                        type="text"
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        placeholder={t.checkout.utrPlaceholder}
                        className={inputClass()}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#795438] mb-1">
                        {t.checkout.screenshotLabel}
                      </label>
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#174B2B]/20 text-xs font-medium text-[#174B2B] hover:bg-[#F3EAD8] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {screenshotName ||
                            (lang === 'kn' ? 'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಆಯ್ಕೆಮಾಡಿ' : 'Choose Screenshot File')}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            setScreenshotName(file ? file.name : '');
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#795438] leading-relaxed">
                  {t.checkout.upiDisclaimer}
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Order Summary Sticky Sidebar */}
        <aside className="lg:col-span-5 bg-white rounded-xl border border-[#174B2B]/12 p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-semibold text-[#174B2B]">
            {t.labels.orderSummary}
          </h2>

          <div className="divide-y divide-[#174B2B]/10 max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantLabel}`}
                className="py-3 flex items-start justify-between gap-3 text-sm"
              >
                <div>
                  <div className="font-semibold text-[#1A261D]">
                    {lang === 'kn' ? item.nameKn : item.name}
                  </div>
                  <div className="text-xs text-[#795438] tabular-nums">
                    {item.variantLabel} · Qty {item.quantity} × {formatINR(item.unitPrice)}
                  </div>
                </div>
                <div className="font-semibold text-[#174B2B] tabular-nums shrink-0">
                  {formatINR(item.subtotal)}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#174B2B]/12 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#4A5A4E]">{t.labels.subtotal}</span>
              <span className="font-semibold tabular-nums">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4A5A4E]">{t.labels.delivery}</span>
              <span className="font-semibold tabular-nums">
                {deliveryCharge === 0 ? t.labels.freeDelivery : formatINR(deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-[#174B2B]/10">
              <span className="text-base font-semibold text-[#174B2B]">
                {t.labels.grandTotal}
              </span>
              <span className="text-2xl font-bold text-[#174B2B] tabular-nums">
                {formatINR(grandTotal)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={hasInvalidItems}
            className="w-full min-h-[52px] px-5 py-3.5 rounded-lg bg-[#174B2B] text-white text-sm font-bold hover:bg-[#123B22] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.checkout.placeOrderWhatsApp}</span>
          </button>

          <p className="text-xs text-[#795438] leading-relaxed">{t.checkout.noBackendNote}</p>
        </aside>
      </form>
    </div>
  );
}
