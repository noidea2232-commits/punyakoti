import { useEffect, useState } from 'react';
import { ArrowLeft, Check, MapPin, MessageCircle, Minus, Plus, ShoppingBag, Sprout } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProductCard } from '../components/ProductCard';
import { categories } from '../data/categories';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useProducts } from '../hooks/useProducts';
import { useRouter } from '../hooks/useRouter';
import { WeightUnit } from '../types';
import { formatINR } from '../utils/pricing';
import { updatePageSeo } from '../utils/seo';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export function ProductDetailPage({ slug }: { slug: string }) {
  const { lang, t } = useLanguage();
  const { addToCart } = useCart();
  const { products, getProductBySlug } = useProducts();
  const { navigate } = useRouter();

  const product = getProductBySlug(slug);

  const initialVariant =
    product?.variants.find((v) => v.inStock && v.price !== null) ?? product?.variants[0];
  const [selectedLabel, setSelectedLabel] = useState<WeightUnit | undefined>(
    initialVariant?.label
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      const nextVar =
        product.variants.find((v) => v.inStock && v.price !== null) ?? product.variants[0];
      setSelectedLabel(nextVar?.label);
      setQuantity(1);
      updatePageSeo({
        title: product.name,
        description: `${product.name} — ${product.sourcingLocation} (${product.sourcingMethod}). ${product.description}`,
        path: `/product/${product.slug}`,
      });
    }
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#174B2B]">
          {lang === 'kn' ? 'ಉತ್ಪನ್ನ ಕಂಡುಬಂದಿಲ್ಲ' : 'Product Not Found'}
        </h1>
        <p className="text-sm text-[#4A5A4E]">
          {lang === 'kn'
            ? 'ನೀವು ಹುಡುಕುತ್ತಿರುವ ಉತ್ಪನ್ನ ಲಭ್ಯವಿಲ್ಲ.'
            : 'The product you are looking for is unavailable or moved.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-5 py-2.5 rounded-lg bg-[#174B2B] text-white text-sm font-semibold cursor-pointer"
        >
          {t.labels.continueShopping}
        </button>
      </div>
    );
  }

  const categoryInfo = categories.find((c) => c.slug === product.category);
  const selectedVariant =
    product.variants.find((v) => v.label === selectedLabel) ?? product.variants[0];
  const hasValidPrice =
    selectedVariant && typeof selectedVariant.price === 'number' && selectedVariant.price > 0;
  const canPurchase = product.available && selectedVariant?.inStock && hasValidPrice;

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const title = lang === 'kn' ? product.nameKn : product.name;
  const description = lang === 'kn' ? product.descriptionKn : product.description;
  const sourcingLocation = lang === 'kn' ? product.sourcingLocationKn : product.sourcingLocation;
  const sourcingMethod = lang === 'kn' ? product.sourcingMethodKn : product.sourcingMethod;

  const handleAddToCart = () => {
    if (!canPurchase || !selectedVariant) return;
    const ok = addToCart(product.id, selectedVariant.label, quantity);
    if (ok) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1600);
    }
  };

  const handleBuyNow = () => {
    if (!canPurchase || !selectedVariant) return;
    const ok = addToCart(product.id, selectedVariant.label, quantity);
    if (ok) {
      navigate('/checkout');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-24 lg:pb-12">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#795438] mb-8">
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-1 hover:text-[#174B2B] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.nav.shop}</span>
        </button>
        {categoryInfo && (
          <>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => navigate(categoryInfo.route)}
              className="hover:text-[#174B2B] cursor-pointer"
            >
              {lang === 'kn' ? categoryInfo.nameKn : categoryInfo.name}
            </button>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="text-[#174B2B] font-medium truncate">{title}</span>
      </nav>

      {/* Main Product Grid (Sticky Image Left, Purchase Module Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#174B2B]/12 bg-white">
            <ImageWithFallback
              src={product.image}
              alt={title}
              className="w-full h-full object-cover"
              lazy={false}
            />
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#174B2B]/12 p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="text-xs sm:text-sm text-[#795438]">
              {categoryInfo ? (lang === 'kn' ? categoryInfo.nameKn : categoryInfo.name) : ''}
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span className={canPurchase ? 'text-[#558B36] font-semibold' : 'text-[#795438] font-semibold'}>
                {!product.available
                  ? t.labels.outOfStock
                  : product.stockStatus === 'Seasonal Harvest'
                  ? t.labels.seasonalHarvest
                  : t.labels.inStock}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#174B2B] leading-tight text-balance">
              {title}
            </h1>

            <p className="text-sm sm:text-base text-[#3A4A3E] leading-relaxed">{description}</p>
          </div>

          {/* Price Block */}
          <div className="py-4 border-y border-[#174B2B]/10">
            {hasValidPrice ? (
              <div className="space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-[#174B2B] tabular-nums">
                    {formatINR(selectedVariant.price)}
                  </span>
                  <span className="text-sm text-[#795438] tabular-nums">
                    / {selectedVariant.label}
                  </span>
                </div>
                {product.isSamplePrice && (
                  <p className="text-xs text-[#795438]">{t.labels.samplePriceNote}</p>
                )}
              </div>
            ) : (
              <p className="text-base font-semibold text-[#795438]">{t.labels.pricePending}</p>
            )}
          </div>

          {/* Sourcing Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#FFF9ED] p-4 rounded-xl border border-[#174B2B]/10">
            <div className="space-y-1">
              <div className="text-xs text-[#795438] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#558B36]" />
                <span>{t.labels.sourcingLocation}</span>
              </div>
              <div className="font-semibold text-[#174B2B]">{sourcingLocation}</div>
            </div>
            <div className="space-y-1">
              <div className="text-xs text-[#795438] flex items-center gap-1.5">
                <Sprout className="w-3.5 h-3.5 text-[#558B36]" />
                <span>{t.labels.sourcingMethod}</span>
              </div>
              <div className="font-semibold text-[#174B2B]">{sourcingMethod}</div>
            </div>
          </div>

          {/* Variants Selector */}
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold text-[#174B2B]">
              {t.labels.selectVariant}
            </label>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const active = variant.label === selectedVariant?.label;
                return (
                  <button
                    key={variant.label}
                    type="button"
                    onClick={() => setSelectedLabel(variant.label)}
                    className={`px-4 py-2.5 rounded-lg text-sm font-semibold border transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#174B2B] text-white border-[#174B2B]'
                        : 'bg-[#FFF9ED] text-[#1A261D] border-[#174B2B]/20 hover:border-[#174B2B]/50'
                    }`}
                  >
                    <span>{variant.label}</span>
                    {typeof variant.price === 'number' && variant.price > 0 && (
                      <span className={`ml-2 text-xs ${active ? 'text-[#A7D489]' : 'text-[#795438]'}`}>
                        {formatINR(variant.price)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Actions */}
          {canPurchase ? (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-[#174B2B]">{t.labels.quantity}</span>
                <div className="inline-flex items-center border border-[#174B2B]/20 rounded-lg bg-[#FFF9ED]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 inline-flex items-center justify-center text-[#174B2B] hover:bg-white rounded-l-lg cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-[#174B2B] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-10 inline-flex items-center justify-center text-[#174B2B] hover:bg-white rounded-r-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`min-h-[48px] px-5 py-3 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    justAdded
                      ? 'bg-[#558B36] text-white'
                      : 'bg-[#174B2B] text-white hover:bg-[#123B22]'
                  }`}
                >
                  {justAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                  <span>{justAdded ? t.labels.addedToCart : t.labels.addToCart}</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="min-h-[48px] px-5 py-3 rounded-lg bg-[#FFF9ED] border border-[#174B2B] text-[#174B2B] text-sm font-semibold hover:bg-[#F3EAD8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.labels.buyNow}
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-2 space-y-3">
              <p className="text-xs text-[#795438]">
                {lang === 'kn'
                  ? 'ಬೆಲೆ ಅಥವಾ ಲಭ್ಯತೆ ದೃಢೀಕರಿಸದ ಉತ್ಪನ್ನಗಳಿಗೆ ಚೆಕ್‌ಔಟ್ ಲಭ್ಯವಿಲ್ಲ.'
                  : 'Online checkout is disabled for items without a confirmed price or current harvest availability.'}
              </p>
              <a
                href={buildGeneralWhatsAppUrl(
                  `Hello PunyaKoti Organic Products, I would like to check availability and price for: ${product.name}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#174B2B] text-white text-sm font-semibold hover:bg-[#123B22] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {lang === 'kn' ? 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಬೆಲೆ ಕೇಳಿ' : 'Enquire Price & Availability on WhatsApp'}
                </span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#174B2B]/12">
          <h2 className="font-display text-2xl font-semibold text-[#174B2B] mb-6">
            {t.labels.relatedProducts}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
