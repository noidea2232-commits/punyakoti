import { useMemo, useState } from 'react';
import { SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { categories } from '../data/categories';
import { useProducts } from '../hooks/useProducts';
import { useLanguage } from '../hooks/useLanguage';
import { CategorySlug, WeightUnit } from '../types';
import { ProductCard } from './ProductCard';

export type SortOption = 'recommended' | 'price-asc' | 'price-desc' | 'newest' | 'name-asc';
export type AvailabilityFilter = 'all' | 'in-stock' | 'out-of-stock';

interface CatalogViewProps {
  title: string;
  subtitle?: string;
  lockedCategory?: Exclude<CategorySlug, 'all'>;
  initialSearchQuery?: string;
}

const WEIGHT_OPTIONS: WeightUnit[] = ['250 g', '500 g', '1 kg', '2 kg', '5 kg', '500 ml', '1 litre'];
const MAX_CATALOG_PRICE = 1500;

export function CatalogView({
  title,
  subtitle,
  lockedCategory,
  initialSearchQuery = '',
}: CatalogViewProps) {
  const { lang, t } = useLanguage();
  const { products } = useProducts();

  const [selectedCategory, setSelectedCategory] = useState<CategorySlug>(
    lockedCategory ?? 'all'
  );
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(MAX_CATALOG_PRICE);
  const [availability, setAvailability] = useState<AvailabilityFilter>('all');
  const [selectedWeight, setSelectedWeight] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [searchInput, setSearchInput] = useState<string>(initialSearchQuery);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const effectiveCategory = lockedCategory ?? selectedCategory;

  const uniqueLocations = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.sourcingLocation));
    return Array.from(set).sort();
  }, [products]);

  const uniqueMethods = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.sourcingMethod));
    return Array.from(set).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchInput.trim().toLowerCase();

    const list = products.filter((p) => {
      if (effectiveCategory !== 'all' && p.category !== effectiveCategory) {
        return false;
      }

      if (query) {
        const hay = [
          p.name,
          p.nameKn,
          p.description,
          p.descriptionKn,
          p.sourcingLocation,
          p.sourcingMethod,
          p.category,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }

      // Price filter (unpriced items pass only when minPrice === 0 and maxPrice === MAX_CATALOG_PRICE)
      const numericPrice = p.price ?? null;
      if (numericPrice === null) {
        if (minPrice > 0 || maxPrice < MAX_CATALOG_PRICE) return false;
      } else {
        if (numericPrice < minPrice || numericPrice > maxPrice) return false;
      }

      if (availability === 'in-stock' && !p.available) return false;
      if (availability === 'out-of-stock' && p.available) return false;

      if (selectedWeight !== 'all') {
        const hasWeight = p.variants.some((v) => v.label === selectedWeight);
        if (!hasWeight) return false;
      }

      if (selectedLocation !== 'all' && p.sourcingLocation !== selectedLocation) {
        return false;
      }

      if (selectedMethod !== 'all' && p.sourcingMethod !== selectedMethod) {
        return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(Boolean(b.newArrival)) - Number(Boolean(a.newArrival)));
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) =>
        (lang === 'kn' ? a.nameKn : a.name).localeCompare(lang === 'kn' ? b.nameKn : b.name)
      );
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return sorted;
  }, [
    products,
    effectiveCategory,
    searchInput,
    minPrice,
    maxPrice,
    availability,
    selectedWeight,
    selectedLocation,
    selectedMethod,
    sortBy,
    lang,
  ]);

  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (!lockedCategory && selectedCategory !== 'all') {
      const cat = categories.find((c) => c.slug === selectedCategory);
      chips.push({
        key: 'cat',
        label: cat ? (lang === 'kn' ? cat.nameKn : cat.name) : selectedCategory,
        clear: () => setSelectedCategory('all'),
      });
    }
    if (searchInput.trim()) {
      chips.push({
        key: 'search',
        label: `"${searchInput.trim()}"`,
        clear: () => setSearchInput(''),
      });
    }
    if (minPrice > 0 || maxPrice < MAX_CATALOG_PRICE) {
      chips.push({
        key: 'price',
        label: `₹${minPrice} – ₹${maxPrice}`,
        clear: () => {
          setMinPrice(0);
          setMaxPrice(MAX_CATALOG_PRICE);
        },
      });
    }
    if (availability !== 'all') {
      chips.push({
        key: 'avail',
        label: availability === 'in-stock' ? t.labels.inStock : t.labels.outOfStock,
        clear: () => setAvailability('all'),
      });
    }
    if (selectedWeight !== 'all') {
      chips.push({
        key: 'weight',
        label: selectedWeight,
        clear: () => setSelectedWeight('all'),
      });
    }
    if (selectedLocation !== 'all') {
      chips.push({
        key: 'loc',
        label: selectedLocation,
        clear: () => setSelectedLocation('all'),
      });
    }
    if (selectedMethod !== 'all') {
      chips.push({
        key: 'method',
        label: selectedMethod,
        clear: () => setSelectedMethod('all'),
      });
    }
    return chips;
  }, [
    lockedCategory,
    selectedCategory,
    searchInput,
    minPrice,
    maxPrice,
    availability,
    selectedWeight,
    selectedLocation,
    selectedMethod,
    lang,
    t,
  ]);

  const clearAllFilters = () => {
    if (!lockedCategory) setSelectedCategory('all');
    setSearchInput('');
    setMinPrice(0);
    setMaxPrice(MAX_CATALOG_PRICE);
    setAvailability('all');
    setSelectedWeight('all');
    setSelectedLocation('all');
    setSelectedMethod('all');
    setSortBy('recommended');
  };

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Category Selector (shown on Shop All / Search) */}
      {!lockedCategory && (
        <div>
          <label className="block text-xs font-semibold text-[#795438] mb-2">
            {t.filters.category}
          </label>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#174B2B] text-white font-semibold'
                  : 'text-[#1A261D] hover:bg-[#F3EAD8]'
              }`}
            >
              {t.filters.allProducts}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#174B2B] text-white font-semibold'
                    : 'text-[#1A261D] hover:bg-[#F3EAD8]'
                }`}
              >
                {lang === 'kn' ? cat.nameKn : cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range Slider + Min/Max */}
      <div className="pt-4 border-t border-[#174B2B]/10 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#795438]">
            {t.filters.priceRange}
          </label>
          <span className="text-xs font-semibold text-[#174B2B] tabular-nums">
            ₹{minPrice} – ₹{maxPrice}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={MAX_CATALOG_PRICE}
          step={10}
          value={maxPrice}
          onChange={(e) => {
            const val = Number(e.target.value);
            setMaxPrice(Math.max(val, minPrice));
          }}
          aria-label="Maximum price slider"
          className="w-full accent-[#174B2B] cursor-pointer"
        />
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-[#795438] mb-1">
              {t.filters.minPrice}
            </label>
            <input
              type="number"
              min={0}
              max={maxPrice}
              value={minPrice}
              onChange={(e) => setMinPrice(Math.max(0, Math.min(maxPrice, Number(e.target.value) || 0)))}
              className="w-full px-2.5 py-1.5 text-sm bg-white border border-[#174B2B]/20 rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#795438] mb-1">
              {t.filters.maxPrice}
            </label>
            <input
              type="number"
              min={minPrice}
              max={MAX_CATALOG_PRICE}
              value={maxPrice}
              onChange={(e) =>
                setMaxPrice(Math.min(MAX_CATALOG_PRICE, Math.max(minPrice, Number(e.target.value) || 0)))
              }
              className="w-full px-2.5 py-1.5 text-sm bg-white border border-[#174B2B]/20 rounded-lg tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Availability */}
      <div className="pt-4 border-t border-[#174B2B]/10">
        <label className="block text-xs font-semibold text-[#795438] mb-2">
          {t.filters.availability}
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              ['all', t.filters.allAvailability],
              ['in-stock', t.labels.inStock],
              ['out-of-stock', t.labels.outOfStock],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setAvailability(val)}
              className={`px-2 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer truncate ${
                availability === val
                  ? 'bg-[#174B2B] text-white border-[#174B2B]'
                  : 'bg-white text-[#1A261D] border-[#174B2B]/15 hover:border-[#174B2B]/40'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Pack Weight */}
      <div className="pt-4 border-t border-[#174B2B]/10">
        <label htmlFor="weight-filter" className="block text-xs font-semibold text-[#795438] mb-2">
          {t.filters.weight}
        </label>
        <select
          id="weight-filter"
          value={selectedWeight}
          onChange={(e) => setSelectedWeight(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#174B2B]/20 rounded-lg text-[#1A261D]"
        >
          <option value="all">{t.filters.allWeights}</option>
          {WEIGHT_OPTIONS.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>
      </div>

      {/* Sourcing Location */}
      <div className="pt-4 border-t border-[#174B2B]/10">
        <label htmlFor="location-filter" className="block text-xs font-semibold text-[#795438] mb-2">
          {t.filters.sourcingLocation}
        </label>
        <select
          id="location-filter"
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#174B2B]/20 rounded-lg text-[#1A261D]"
        >
          <option value="all">{t.filters.allLocations}</option>
          {uniqueLocations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      {/* Sourcing Method */}
      <div className="pt-4 border-t border-[#174B2B]/10">
        <label htmlFor="method-filter" className="block text-xs font-semibold text-[#795438] mb-2">
          {t.filters.sourcingMethod}
        </label>
        <select
          id="method-filter"
          value={selectedMethod}
          onChange={(e) => setSelectedMethod(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#174B2B]/20 rounded-lg text-[#1A261D]"
        >
          <option value="all">{t.filters.allMethods}</option>
          {uniqueMethods.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="pb-6 border-b border-[#174B2B]/12 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#174B2B] text-balance">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm sm:text-base text-[#4A5A4E] leading-relaxed">{subtitle}</p>
          )}
        </div>

        {/* Inline Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            aria-label={t.nav.searchPlaceholder}
            className="px-3.5 py-2.5 text-sm bg-white border border-[#174B2B]/20 rounded-lg min-w-[220px] focus:outline-none focus:border-[#174B2B]"
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm font-semibold text-[#174B2B] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{t.labels.filters}</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label={t.labels.sortBy}
              className="px-3.5 py-2.5 text-sm bg-white border border-[#174B2B]/20 rounded-lg text-[#1A261D] font-medium"
            >
              <option value="recommended">{t.filters.sortRecommended}</option>
              <option value="price-asc">{t.filters.sortPriceAsc}</option>
              <option value="price-desc">{t.filters.sortPriceDesc}</option>
              <option value="newest">{t.filters.sortNewest}</option>
              <option value="name-asc">{t.filters.sortNameAsc}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Quick Tabs on Shop All */}
      {!lockedCategory && (
        <div className="py-4 border-b border-[#174B2B]/10 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#174B2B] text-white'
                : 'bg-white border border-[#174B2B]/15 text-[#2D3D31] hover:border-[#174B2B]/40'
            }`}
          >
            {t.filters.allProducts}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-[#174B2B] text-white'
                  : 'bg-white border border-[#174B2B]/15 text-[#2D3D31] hover:border-[#174B2B]/40'
              }`}
            >
              {lang === 'kn' ? cat.nameKn : cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Active Filters + Matching Product Count */}
      <div className="py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#174B2B] tabular-nums">
            {filteredProducts.length} {t.labels.matchingProducts}
          </span>
          {activeFilterChips.length > 0 && (
            <>
              <span className="text-[#795438]/40" aria-hidden="true">
                ·
              </span>
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#174B2B]/20 text-xs font-medium text-[#174B2B] hover:bg-[#F3EAD8] transition-colors cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#795438] hover:text-[#174B2B] px-2 py-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t.labels.clearAll}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content: Desktop Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#174B2B]/12 rounded-xl p-5 sticky top-24">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#174B2B]/10">
            <h2 className="text-sm font-semibold text-[#174B2B]">{t.labels.filters}</h2>
            {activeFilterChips.length > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-medium text-[#795438] hover:text-[#174B2B] cursor-pointer"
              >
                {t.labels.clearAll}
              </button>
            )}
          </div>
          {filterPanelContent}
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#174B2B]/12 rounded-xl p-10 text-center space-y-4">
              <p className="text-base font-medium text-[#1A261D]">{t.labels.noProductsFound}</p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-5 py-2.5 rounded-lg bg-[#174B2B] text-white text-sm font-semibold hover:bg-[#123B22] transition-colors cursor-pointer"
              >
                {t.labels.clearAll}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-[#FFF9ED] h-full overflow-y-auto p-5 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#174B2B]/15">
                <h2 className="font-display text-lg font-semibold text-[#174B2B]">
                  {t.labels.filters}
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="p-2 rounded-lg text-[#174B2B] hover:bg-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {filterPanelContent}
            </div>

            <div className="pt-6 mt-6 border-t border-[#174B2B]/15 flex items-center gap-3">
              <button
                type="button"
                onClick={clearAllFilters}
                className="flex-1 py-2.5 rounded-lg border border-[#174B2B]/25 text-sm font-semibold text-[#174B2B] bg-white cursor-pointer"
              >
                {t.labels.clearAll}
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-2.5 rounded-lg bg-[#174B2B] text-white text-sm font-semibold cursor-pointer"
              >
                {lang === 'kn' ? 'ಫಲಿತಾಂಶ ನೋಡಿ' : `Show (${filteredProducts.length})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
