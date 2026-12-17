import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { storeSettings } from '../data/storeSettings';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useRouter } from '../hooks/useRouter';
import { WeightUnit } from '../types';
import { formatINR } from '../utils/pricing';

export function CartPage() {
  const { lang, t } = useLanguage();
  const {
    items,
    subtotal,
    deliveryCharge,
    grandTotal,
    hasInvalidItems,
    updateQuantity,
    changeVariant,
    removeItem,
  } = useCart();
  const { navigate } = useRouter();

  const remainingForFreeDelivery = Math.max(0, storeSettings.freeDeliveryThreshold - subtotal);

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-white border border-[#174B2B]/12 mx-auto flex items-center justify-center text-[#174B2B]">
          <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
          {t.labels.emptyCart}
        </h1>
        <p className="text-sm sm:text-base text-[#4A5A4E] max-w-md mx-auto">
          {t.labels.emptyCartDesc}
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-3 rounded-lg bg-[#174B2B] text-white text-sm font-semibold hover:bg-[#123B22] transition-colors cursor-pointer"
        >
          {t.labels.continueShopping}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#174B2B] mb-8">
        {t.nav.cart}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Item List */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => {
            const title = lang === 'kn' ? item.nameKn : item.name;
            return (
              <div
                key={`${item.productId}-${item.variantLabel}`}
                className="bg-white rounded-xl border border-[#174B2B]/12 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center"
              >
                <a
                  href={`/product/${item.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/product/${item.slug}`);
                  }}
                  className="w-full sm:w-28 aspect-[4/3] rounded-lg overflow-hidden bg-[#F4EDE0] shrink-0"
                >
                  <ImageWithFallback
                    src={item.image}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                </a>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-semibold text-[#174B2B] leading-snug">
                      <a
                        href={`/product/${item.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/product/${item.slug}`);
                        }}
                        className="hover:underline"
                      >
                        {title}
                      </a>
                    </h2>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.variantLabel)}
                      aria-label={`Remove ${title}`}
                      className="p-1.5 text-[#795438] hover:text-red-700 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    {/* Variant Selector in Cart */}
                    <select
                      value={item.variantLabel}
                      onChange={(e) =>
                        changeVariant(
                          item.productId,
                          item.variantLabel,
                          e.target.value as WeightUnit
                        )
                      }
                      aria-label={t.labels.selectVariant}
                      className="px-2.5 py-1.5 text-xs font-semibold bg-[#FFF9ED] border border-[#174B2B]/20 rounded-md text-[#174B2B] tabular-nums"
                    >
                      {item.availableVariants
                        .filter((v) => v.inStock && v.price !== null && v.price > 0)
                        .map((v) => (
                          <option key={v.label} value={v.label}>
                            {v.label} ({formatINR(v.price)})
                          </option>
                        ))}
                    </select>

                    {/* Quantity Stepper */}
                    <div className="inline-flex items-center border border-[#174B2B]/20 rounded-lg bg-[#FFF9ED]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.variantLabel, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="w-8 h-8 inline-flex items-center justify-center text-[#174B2B] hover:bg-white rounded-l-lg cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-bold text-[#174B2B] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.variantLabel, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="w-8 h-8 inline-flex items-center justify-center text-[#174B2B] hover:bg-white rounded-r-lg cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="ml-auto text-right">
                      <div className="text-xs text-[#795438] tabular-nums">
                        {formatINR(item.unitPrice)} × {item.quantity}
                      </div>
                      <div className="text-base font-bold text-[#174B2B] tabular-nums">
                        {formatINR(item.subtotal)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Panel */}
        <aside className="lg:col-span-4 bg-white rounded-xl border border-[#174B2B]/12 p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-semibold text-[#174B2B]">
            {t.labels.orderSummary}
          </h2>

          <div className="space-y-3 text-sm pb-4 border-b border-[#174B2B]/10">
            <div className="flex items-center justify-between">
              <span className="text-[#4A5A4E]">{t.labels.subtotal}</span>
              <span className="font-semibold text-[#1A261D] tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#4A5A4E]">{t.labels.delivery}</span>
              <span className="font-semibold text-[#1A261D] tabular-nums">
                {deliveryCharge === 0 ? t.labels.freeDelivery : formatINR(deliveryCharge)}
              </span>
            </div>
            {remainingForFreeDelivery > 0 && (
              <p className="text-xs text-[#558B36]">
                {lang === 'kn'
                  ? `ಉಚಿತ ಡೆಲಿವರಿಗಾಗಿ ₹${remainingForFreeDelivery} ಹೆಚ್ಚು ಸೇರಿಸಿ`
                  : `Add ₹${remainingForFreeDelivery} more for free delivery (orders ₹${storeSettings.freeDeliveryThreshold}+)`}
              </p>
            )}
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-base font-semibold text-[#174B2B]">{t.labels.grandTotal}</span>
            <span className="text-2xl font-bold text-[#174B2B] tabular-nums">
              {formatINR(grandTotal)}
            </span>
          </div>

          {hasInvalidItems && (
            <p className="text-xs text-red-700">
              {lang === 'kn'
                ? 'ದಯವಿಟ್ಟು ಲಭ್ಯವಿಲ್ಲದ ಅಥವಾ ಬೆಲೆ ಇಲ್ಲದ ವಸ್ತುಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.'
                : 'Remove unavailable or unpriced items before proceeding to checkout.'}
            </p>
          )}

          <button
            type="button"
            disabled={hasInvalidItems}
            onClick={() => navigate('/checkout')}
            className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#174B2B] text-white text-sm font-semibold hover:bg-[#123B22] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t.labels.proceedToCheckout}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="w-full py-2.5 text-sm font-medium text-[#174B2B] hover:underline cursor-pointer"
          >
            {t.labels.continueShopping}
          </button>
        </aside>
      </div>
    </div>
  );
}
