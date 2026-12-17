import { CheckCircle2, MessageCircle, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useRouter } from '../hooks/useRouter';
import { PreparedOrder } from '../types';
import { formatINR } from '../utils/pricing';
import { LAST_ORDER_STORAGE_KEY } from './CheckoutPage';

export function OrderConfirmationPage({
  preparedOrder,
}: {
  preparedOrder: PreparedOrder | null;
}) {
  const { lang, t } = useLanguage();
  const { clearCart } = useCart();
  const { navigate } = useRouter();

  let order = preparedOrder;
  if (!order) {
    try {
      const saved = localStorage.getItem(LAST_ORDER_STORAGE_KEY);
      if (saved) order = JSON.parse(saved) as PreparedOrder;
    } catch {
      order = null;
    }
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
          {lang === 'kn' ? 'ಯಾವುದೇ ಸಿದ್ಧ ಆರ್ಡರ್ ಕಂಡುಬಂದಿಲ್ಲ' : 'No Pending Order Found'}
        </h1>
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

  const handleClearAndContinue = () => {
    clearCart();
    try {
      localStorage.removeItem(LAST_ORDER_STORAGE_KEY);
    } catch {
      // ignore
    }
    navigate('/');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="bg-white rounded-2xl border border-[#174B2B]/15 p-6 sm:p-10 space-y-7">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#558B36]">
            <CheckCircle2 className="w-5 h-5" />
            <span>{order.orderReference}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#174B2B] text-balance">
            {t.confirmation.heading}
          </h1>

          <p className="text-sm sm:text-base text-[#3A4A3E] leading-relaxed">
            {t.confirmation.message}
          </p>

          <p className="text-xs sm:text-sm text-[#795438] bg-[#FFF9ED] p-3.5 rounded-lg border border-[#795438]/20">
            {t.confirmation.disclaimer}
          </p>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#174B2B]/10 text-sm">
          <div>
            <div className="text-xs text-[#795438]">{t.confirmation.orderRef}</div>
            <div className="font-bold text-[#174B2B] tabular-nums">{order.orderReference}</div>
          </div>
          <div>
            <div className="text-xs text-[#795438]">{t.confirmation.customerName}</div>
            <div className="font-semibold text-[#1A261D]">{order.customer.fullName}</div>
          </div>
          <div>
            <div className="text-xs text-[#795438]">{t.confirmation.paymentMethod}</div>
            <div className="font-semibold text-[#1A261D]">{order.paymentMethod}</div>
          </div>
          <div>
            <div className="text-xs text-[#795438]">{t.confirmation.totalAmount}</div>
            <div className="font-bold text-[#174B2B] tabular-nums">
              {formatINR(order.grandTotal)}
            </div>
          </div>
        </div>

        {/* Ordered Items */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-[#174B2B]">{t.labels.orderSummary}</h2>
          <div className="divide-y divide-[#174B2B]/10">
            {order.items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="py-2.5 flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-medium text-[#1A261D]">
                    {lang === 'kn' ? item.nameKn : item.name}
                  </span>
                  <span className="text-xs text-[#795438] ml-2 tabular-nums">
                    ({item.variant} × {item.quantity})
                  </span>
                </div>
                <span className="font-semibold text-[#174B2B] tabular-nums">
                  {formatINR(item.subtotal)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* WhatsApp Handoff & Cart Retention Controls */}
        <div className="space-y-3 pt-2">
          <a
            href={order.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[50px] px-5 py-3.5 rounded-lg bg-[#174B2B] text-white text-sm font-bold hover:bg-[#123B22] transition-colors inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.confirmation.openWhatsApp}</span>
          </a>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleClearAndContinue}
              className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#FFF9ED] border border-[#174B2B]/25 text-xs sm:text-sm font-semibold text-[#174B2B] hover:bg-[#F3EAD8] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>{t.confirmation.clearAndContinue}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="min-h-[44px] px-4 py-2.5 rounded-lg bg-white border border-[#174B2B]/15 text-xs sm:text-sm font-medium text-[#795438] hover:text-[#174B2B] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{t.confirmation.keepCartAndEdit}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
