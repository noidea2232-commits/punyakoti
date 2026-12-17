import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { categories } from '../data/categories';
import { storeSettings } from '../data/storeSettings';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useRouter } from '../hooks/useRouter';

export function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const { itemCount } = useCart();
  const { pathname, navigate } = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setCategoriesOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCategoriesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
      active
        ? 'text-[#174B2B] border-[#174B2B]'
        : 'text-[#2D3D31] border-transparent hover:text-[#174B2B] hover:border-[#558B36]/60'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9ED]/95 backdrop-blur-sm border-b border-[#174B2B]/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Brand Emblem & Wordmark Lockup */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="shrink-0 flex items-center gap-2.5 sm:gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174B2B] rounded-lg py-1"
          aria-label={storeSettings.brandName}
        >
          <img
            src={storeSettings.logoImage}
            alt={storeSettings.brandName}
            className="h-12 sm:h-14 w-auto object-contain shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="leading-tight">
            <div className="font-display text-base sm:text-lg font-bold tracking-tight text-[#174B2B] whitespace-nowrap">
              {lang === 'kn' ? storeSettings.brandNameKn : 'PunyaKoti'}
            </div>
            <div className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#558B36] whitespace-nowrap">
              {lang === 'kn' ? 'ಸಾವಯವ ಉತ್ಪನ್ನಗಳು' : 'Organic Products'}
            </div>
          </div>
        </a>

        {/* Zone 2: Single-line Primary Navigation (Desktop) */}
        <nav
          className="hidden lg:flex items-center gap-5 xl:gap-7"
          aria-label="Primary navigation"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className={navLinkClass(pathname === '/')}
          >
            {t.nav.home}
          </a>

          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              navigate('/shop');
            }}
            className={navLinkClass(pathname === '/shop')}
          >
            {t.nav.shop}
          </a>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCategoriesOpen((prev) => !prev)}
              aria-expanded={categoriesOpen}
              className={`${navLinkClass(pathname.startsWith('/category/'))} inline-flex items-center gap-1 cursor-pointer`}
            >
              <span>{t.nav.categories}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  categoriesOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {categoriesOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 bg-white border border-[#174B2B]/15 rounded-xl shadow-lg py-2 z-50">
                {categories.map((cat) => (
                  <a
                    key={cat.slug}
                    href={cat.route}
                    onClick={(e) => {
                      e.preventDefault();
                      setCategoriesOpen(false);
                      navigate(cat.route);
                    }}
                    className={`block px-4 py-2.5 text-sm transition-colors ${
                      pathname === cat.route
                        ? 'bg-[#FFF9ED] text-[#174B2B] font-semibold'
                        : 'text-[#243328] hover:bg-[#FFF9ED]'
                    }`}
                  >
                    <div className="font-medium">
                      {lang === 'kn' ? cat.nameKn : cat.name}
                    </div>
                    <div className="text-xs text-[#795438] truncate mt-0.5">
                      {lang === 'kn' ? cat.sourcingSummaryKn : cat.sourcingSummary}
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>

          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              navigate('/about');
            }}
            className={navLinkClass(pathname === '/about' || pathname === '/farmer-sourcing')}
          >
            {t.nav.about}
          </a>

          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              navigate('/contact');
            }}
            className={navLinkClass(pathname === '/contact')}
          >
            {t.nav.contact}
          </a>
        </nav>

        {/* Zone 3: Search, Language Switcher & Cart */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search products"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#174B2B] hover:bg-[#174B2B]/8 transition-colors cursor-pointer"
          >
            {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          {/* Language Switcher: English | ಕನ್ನಡ */}
          <div
            className="hidden sm:inline-flex items-center bg-[#F3EAD8] p-0.5 rounded-lg border border-[#174B2B]/12"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#174B2B] text-white'
                  : 'text-[#2D3D31] hover:text-[#174B2B]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('kn')}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer font-kn ${
                lang === 'kn'
                  ? 'bg-[#174B2B] text-white'
                  : 'text-[#2D3D31] hover:text-[#174B2B]'
              }`}
            >
              ಕನ್ನಡ
            </button>
          </div>

          <a
            href="/cart"
            onClick={(e) => {
              e.preventDefault();
              navigate('/cart');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#174B2B] text-white text-sm font-semibold hover:bg-[#123B22] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span className="tabular-nums text-xs bg-white/18 px-1.5 py-0.5 rounded">
              {itemCount}
            </span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#174B2B] hover:bg-[#174B2B]/8 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#174B2B]/10 bg-white">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3"
          >
            <Search className="w-4 h-4 text-[#795438] shrink-0" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full text-sm sm:text-base text-[#1A261D] placeholder:text-[#795438]/70 bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#174B2B] text-white text-xs sm:text-sm font-semibold hover:bg-[#123B22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'kn' ? 'ಹುಡುಕಿ' : 'Search'}
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#174B2B]/12 bg-[#FFF9ED] max-h-[82vh] overflow-y-auto">
          <div className="px-4 py-4 space-y-4">
            {/* Mobile Language Switcher */}
            <div className="flex items-center justify-between pb-3 border-b border-[#174B2B]/10">
              <span className="text-xs font-medium text-[#795438]">
                {lang === 'kn' ? 'ಭಾಷೆ / Language' : 'Language / ಭಾಷೆ'}
              </span>
              <div className="inline-flex items-center bg-[#F3EAD8] p-0.5 rounded-lg border border-[#174B2B]/12">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    lang === 'en' ? 'bg-[#174B2B] text-white' : 'text-[#2D3D31]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('kn')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer font-kn ${
                    lang === 'kn' ? 'bg-[#174B2B] text-white' : 'text-[#2D3D31]'
                  }`}
                >
                  ಕನ್ನಡ
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/');
                }}
                className="px-3 py-2.5 rounded-lg bg-white border border-[#174B2B]/10 text-sm font-semibold text-[#174B2B]"
              >
                {t.nav.home}
              </a>
              <a
                href="/shop"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/shop');
                }}
                className="px-3 py-2.5 rounded-lg bg-white border border-[#174B2B]/10 text-sm font-semibold text-[#174B2B]"
              >
                {t.nav.shop}
              </a>
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/about');
                }}
                className="px-3 py-2.5 rounded-lg bg-white border border-[#174B2B]/10 text-sm font-semibold text-[#174B2B]"
              >
                {t.nav.about}
              </a>
              <a
                href="/farmer-sourcing"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/farmer-sourcing');
                }}
                className="px-3 py-2.5 rounded-lg bg-white border border-[#174B2B]/10 text-sm font-semibold text-[#174B2B]"
              >
                {t.nav.sourcing}
              </a>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/contact');
                }}
                className="px-3 py-2.5 rounded-lg bg-white border border-[#174B2B]/10 text-sm font-semibold text-[#174B2B] col-span-2"
              >
                {t.nav.contact}
              </a>
            </div>

            <div className="pt-2 border-t border-[#174B2B]/10">
              <div className="text-xs font-semibold text-[#795438] mb-2">
                {t.nav.categories}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {categories.map((cat) => (
                  <a
                    key={cat.slug}
                    href={cat.route}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(cat.route);
                    }}
                    className="px-3 py-2 rounded-lg text-sm text-[#1A261D] hover:bg-white flex items-center justify-between"
                  >
                    <span>{lang === 'kn' ? cat.nameKn : cat.name}</span>
                    <span className="text-xs text-[#558B36]">→</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
