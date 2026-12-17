import { useEffect, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useRouter } from '../hooks/useRouter';
import { Product, WeightUnit } from '../types';
import { formatINR } from '../utils/pricing';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { lang, t } = useLanguage();
  const { addToCart } = useCart();
  const { navigate } = useRouter();

  const initialVariant =
    product.variants.find((v) => v.inStock && v.price !== null) ?? product.variants[0];
  const [selectedLabel, setSelectedLabel] = useState<WeightUnit>(
    initialVariant?.label ?? '1 kg'
  );
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    const stillValid = product.variants.some((v) => v.label === selectedLabel);
    if (!stillValid && initialVariant) {
      setSelectedLabel(initialVariant.label);
    }
  }, [product.variants, selectedLabel, initialVariant]);

  const selectedVariant =
    product.variants.find((v) => v.label === selectedLabel) ?? initialVariant;

  const hasValidPrice =
    selectedVariant && typeof selectedVariant.price === 'number' && selectedVariant.price > 0;
  const canBuy = product.available && selectedVariant.inStock && hasValidPrice;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canBuy) return;
    const ok = addToCart(product.id, selectedVariant.label, 1);
    if (ok) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1400);
    }
  };

  const title = lang === 'kn' ? product.nameKn : product.name;
  const location = lang === 'kn' ? product.sourcingLocationKn : product.sourcingLocation;
  const method = lang === 'kn' ? product.sourcingMethodKn : product.sourcingMethod;

  return (
    <article
      className="group bg-white rounded-xl border border-[#174B2B]/12 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      {/* Product Photography (4:3 uniform aspect ratio) */}
      <a
        href={`/product/${product.slug}`}
        onClick={(e) => {
          e.preventDefault();
          navigate(`/product/${product.slug}`);
        }}
        className="block relative aspect-[4/3] bg-[#F4EDE0] overflow-hidden"
      >
        <ImageWithFallback
          src={product.image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </a>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Unboxed inline metadata with subtle separator */}
          <div className="text-xs text-[#795438] leading-snug line-clamp-1">
            <span>{location}</span>
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            <span>{method}</span>
          </div>

          <h3 className="text-base font-semibold text-[#1A261D] leading-snug">
            <a
              href={`/product/${product.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/product/${product.slug}`);
              }}
              className="hover:text-[#174B2B] transition-colors"
            >
              {title}
            </a>
          </h3>

          {/* Variant Selector (only variants actually configured for this product) */}
          <div className="flex flex-wrap gap-1.5 pt-1" role="group" aria-label={t.labels.selectVariant}>
            {product.variants.map((variant) => {
              const active = variant.label === selectedVariant.label;
              return (
                <button
                  key={variant.label}
                  type="button"
                  onClick={() => setSelectedLabel(variant.label)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#174B2B] text-white border-[#174B2B]'
                      : 'bg-[#FFF9ED] text-[#2D3D31] border-[#174B2B]/15 hover:border-[#174B2B]/40'
                  }`}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price + Action Baseline */}
        <div className="pt-3 border-t border-[#174B2B]/10 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              {hasValidPrice ? (
                <div className="flex items-baseline gap-1.5">
                  <span className="text-lg font-bold text-[#174B2B] tabular-nums">
                    {formatINR(selectedVariant.price)}
                  </span>
                  {product.isSamplePrice && (
                    <span className="text-[11px] text-[#795438]">
                      {lang === 'kn' ? 'ಮಾದರಿ ಬೆಲೆ' : 'Sample rate'}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-sm font-medium text-[#795438]">
                  {t.labels.pricePending}
                </span>
              )}
            </div>

            <span
              className={`text-xs font-medium ${
                canBuy ? 'text-[#558B36]' : 'text-[#795438]'
              }`}
            >
              {!product.available
                ? t.labels.outOfStock
                : product.stockStatus === 'Seasonal Harvest'
                ? t.labels.seasonalHarvest
                : t.labels.inStock}
            </span>
          </div>

          {canBuy ? (
            <button
              type="button"
              onClick={handleAdd}
              className={`w-full min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                justAdded
                  ? 'bg-[#558B36] text-white'
                  : 'bg-[#174B2B] text-white hover:bg-[#123B22]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{t.labels.addedToCart}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>{t.labels.addToCart}</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate(`/product/${product.slug}`)}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#F3EAD8] text-[#795438] hover:bg-[#EBDDC3] transition-colors cursor-pointer whitespace-nowrap"
            >
              {lang === 'kn' ? 'ವಿವರಗಳನ್ನು ನೋಡಿ' : 'View Details'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
