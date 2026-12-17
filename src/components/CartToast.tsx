import { CheckCircle2, ArrowRight } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useRouter } from '../hooks/useRouter';

export function CartToast() {
  const { toastMessage, itemCount } = useCart();
  const { lang, t } = useLanguage();
  const { navigate, pathname } = useRouter();

  return (
    <>
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 bg-[#174B2B] text-white px-4 py-3 rounded-xl shadow-lg border border-white/15 flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2 className="w-5 h-5 text-[#A7D489] shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="text-xs text-[#A7D489] font-medium">{t.labels.addedToCart}</div>
            <div className="text-sm font-semibold truncate">{toastMessage}</div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.cart} ({itemCount})
          </button>
        </div>
      )}

      {/* Sticky mobile cart bar (only when items exist & not already on cart/checkout/confirmation) */}
      {itemCount > 0 &&
        pathname !== '/cart' &&
        pathname !== '/checkout' &&
        pathname !== '/order-confirmation' && (
          <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#174B2B] text-white border-t border-white/15 px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-medium tabular-nums">
              {itemCount} {lang === 'kn' ? 'ವಸ್ತುಗಳು ಕಾರ್ಟ್‌ನಲ್ಲಿವೆ' : itemCount === 1 ? 'item in cart' : 'items in cart'}
            </div>
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFF9ED] text-[#174B2B] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.nav.cart}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
    </>
  );
}
