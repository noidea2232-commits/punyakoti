import { ArrowRight, MapPin, MessageCircle, Sprout, Truck, Handshake } from 'lucide-react';
import { categories } from '../data/categories';
import { storeSettings } from '../data/storeSettings';
import { useLanguage } from '../hooks/useLanguage';
import { useProducts } from '../hooks/useProducts';
import { useRouter } from '../hooks/useRouter';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProductCard } from '../components/ProductCard';

export function HomePage() {
  const { lang, t } = useLanguage();
  const { navigate } = useRouter();
  const { products } = useProducts();

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const bestSellerProducts = products.filter((p) => p.bestSeller).slice(0, 3);

  const sourcingHighlights = [
    {
      region: lang === 'kn' ? 'ಶಿವಮೊಗ್ಗ, ತೀರ್ಥಹಳ್ಳಿ ಮತ್ತು ಸಾಗರ' : 'Shivamogga, Thirthahalli & Sagara',
      crop: lang === 'kn' ? 'ಮಲೆನಾಡು ಅಕ್ಕಿ (ಪಾಲಿಶ್ ಮಾಡದ ಅಕ್ಕಿ)' : 'Malnad Akki — Unpolished Rice',
      method: lang === 'kn' ? 'ರೈತರಿಂದ ನೇರವಾಗಿ' : 'Direct from Farmers',
    },
    {
      region: lang === 'kn' ? 'ಮಂಡ್ಯ ಮತ್ತು ಬೆಳಗಾವಿ' : 'Mandya & Belagavi',
      crop: lang === 'kn' ? 'ಸಾಂಪ್ರದಾಯಿಕ ಬೆಲ್ಲ ಮತ್ತು ಬೆಲ್ಲದ ಪುಡಿ' : 'Traditional Jaggery & Jaggery Powder',
      method: lang === 'kn' ? 'ರೈತರಿಂದ ನೇರವಾಗಿ' : 'Direct from Farmers',
    },
    {
      region: lang === 'kn' ? 'ತುಮಕೂರು, ಚಿತ್ರದುರ್ಗ ಮತ್ತು ಮದನಪಲ್ಲಿ' : 'Tumakuru, Chitradurga & Madanapalle',
      crop: lang === 'kn' ? 'ತೆಂಗಿನ ಎಣ್ಣೆ, ಶೇಂಗಾ ಎಣ್ಣೆ ಮತ್ತು ಸಿರಿಧಾನ್ಯಗಳು' : 'Coconut Oil, Groundnut Oil & Sri Dhanya Millets',
      method: lang === 'kn' ? 'ರೈತರು ಮತ್ತು ಎಪಿಎಂಸಿ ಮಂಡಿ' : 'Direct Farmers & APMC Mandi',
    },
    {
      region: lang === 'kn' ? 'ರಾಮನಗರ ಮತ್ತು ನೆಲ್ಲೂರು ಜಿಲ್ಲೆ' : 'Ramanagara & Nellore District',
      crop: lang === 'kn' ? 'ಶುದ್ಧ ದೇಸಿ ತುಪ್ಪ' : 'Pure Traditional Ghee',
      method: lang === 'kn' ? 'ನೇರ ಗೋಶಾಲೆ ಸಂಗ್ರಹಣೆ' : 'Direct Gaushala Sourcing',
    },
  ];

  const pillars = [
    {
      icon: Handshake,
      title: lang === 'kn' ? 'ರೈತರೊಂದಿಗೆ ನೇರ ಬಾಂಧವ್ಯ' : 'Direct Farmer Relationships',
      body:
        lang === 'kn'
          ? 'ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ಕರ್ನಾಟಕ ಮತ್ತು ಭಾರತದಾದ್ಯಂತ ರೈತರು, ಮಂಡಿಗಳು ಮತ್ತು ಗೋಶಾಲೆಗಳಿಂದ ಪಾರದರ್ಶಕವಾಗಿ ಸಂಗ್ರಹಣೆ.'
          : 'Transparent sourcing directly from farmers, regional APMC mandis, and partner Gaushalas across Karnataka and India.',
    },
    {
      icon: Sprout,
      title: lang === 'kn' ? 'ಸಾಂಪ್ರದಾಯಿಕ ಮತ್ತು ನೈಸರ್ಗಿಕ' : 'Traditional & Minimally Processed',
      body:
        lang === 'kn'
          ? 'ಪಾಲಿಶ್ ಮಾಡದ ಮಲೆನಾಡು ಅಕ್ಕಿ, ಸಿರಿಧಾನ್ಯಗಳು ಮತ್ತು ರಾಸಾಯನಿಕ ರಹಿತ ಬೆಲ್ಲದಂತಹ ದೈನಂದಿನ ಆಹಾರ ಪದಾರ್ಥಗಳು.'
          : 'Unpolished Malnad rice, rain-fed Sri Dhanya millets, and traditionally prepared jaggery kept close to their natural state.',
    },
    {
      icon: Truck,
      title: lang === 'kn' ? 'ಸರಳ ವಾಟ್ಸಾಪ್ ಆರ್ಡರ್' : 'Personal WhatsApp Order Confirmation',
      body:
        lang === 'kn'
          ? 'ಯಾವುದೇ ಖಾತೆ ಅಥವಾ ಸಂಕೀರ್ಣ ಪ್ರಕ್ರಿಯೆ ಇಲ್ಲದೆ ನೇರವಾಗಿ ವಾಟ್ಸಾಪ್ ಮೂಲಕ ಆರ್ಡರ್ ದೃಢೀಕರಣ ಮತ್ತು ಡೆಲಿವರಿ ಮಾಹಿತಿ.'
          : 'Order without creating an account. Every order is personally reviewed on WhatsApp to confirm fresh stock and delivery.',
    },
  ];

  return (
    <div>
      {/* 1. Split Hero Section */}
      <section className="bg-[#FFF9ED] border-b border-[#174B2B]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-semibold text-[#558B36]">
                {lang === 'kn' ? storeSettings.taglineKn : storeSettings.tagline}
              </p>

              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#174B2B] leading-[1.12] text-balance">
                {t.hero.heading}
              </h1>

              <p className="text-base sm:text-lg text-[#3A4A3E] leading-relaxed max-w-xl">
                {t.hero.subheading}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="px-6 py-3.5 rounded-lg bg-[#174B2B] text-white text-sm sm:text-base font-semibold hover:bg-[#123B22] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>{t.hero.shopNow}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#categories"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 rounded-lg bg-white border border-[#174B2B]/25 text-[#174B2B] text-sm sm:text-base font-semibold hover:bg-[#F3EAD8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.hero.exploreProducts}
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-[#174B2B]/12 bg-[#E9DFCD]">
                <ImageWithFallback
                  src="/src/assets/images/real_karnataka_farm_hero_1796917876740.jpg"
                  alt="Green paddy fields in Malnad Karnataka with farmer tending crops"
                  className="w-full h-full object-cover"
                  lazy={false}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-5 sm:p-6">
                  <p className="text-xs sm:text-sm font-medium text-[#FFF9ED]">
                    {lang === 'kn'
                      ? 'ಶಿವಮೊಗ್ಗ · ಮಂಡ್ಯ · ತುಮಕೂರು · ರಾಮನಗರ · ಚಿತ್ರದುರ್ಗ'
                      : 'Shivamogga · Mandya · Tumakuru · Ramanagara · Chitradurga'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
              {t.sections.shopByCategory}
            </h2>
          </div>
          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              navigate('/shop');
            }}
            className="text-sm font-semibold text-[#174B2B] hover:text-[#558B36] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{t.sections.viewAll}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <a
              key={cat.slug}
              href={cat.route}
              onClick={(e) => {
                e.preventDefault();
                navigate(cat.route);
              }}
              className="group bg-white rounded-xl border border-[#174B2B]/12 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[4/3] bg-[#F4EDE0] overflow-hidden">
                <ImageWithFallback
                  src={cat.image}
                  alt={lang === 'kn' ? cat.nameKn : cat.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4 space-y-1">
                <h3 className="text-base font-semibold text-[#174B2B] group-hover:text-[#558B36] transition-colors">
                  {lang === 'kn' ? cat.nameKn : cat.name}
                </h3>
                <p className="text-xs text-[#795438] line-clamp-1">
                  {lang === 'kn' ? cat.sourcingSummaryKn : cat.sourcingSummary}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 3. Featured Products */}
      <section className="bg-white border-y border-[#174B2B]/10 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
              {t.sections.featuredProducts}
            </h2>
            <a
              href="/shop"
              onClick={(e) => {
                e.preventDefault();
                navigate('/shop');
              }}
              className="text-sm font-semibold text-[#174B2B] hover:text-[#558B36] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>{t.sections.viewAll}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Direct from Farmers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
              {t.sections.directFromFarmers}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5A4E]">
              {lang === 'kn'
                ? 'ಪ್ರತಿ ಉತ್ಪನ್ನದ ಮೂಲ ಪ್ರದೇಶ ಮತ್ತು ಸಂಗ್ರಹಣೆ ವಿಧಾನದ ಸಂಪೂರ್ಣ ಪಾರದರ್ಶಕತೆ.'
                : 'Every staple is traced back to its growing belt and sourcing channel across Karnataka and India.'}
            </p>
          </div>
          <a
            href="/farmer-sourcing"
            onClick={(e) => {
              e.preventDefault();
              navigate('/farmer-sourcing');
            }}
            className="text-sm font-semibold text-[#174B2B] hover:text-[#558B36] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{t.nav.sourcing}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {sourcingHighlights.map((item) => (
            <div
              key={item.region}
              className="bg-white rounded-xl border border-[#174B2B]/12 p-5 space-y-2.5"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#558B36]">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{item.method}</span>
              </div>
              <h3 className="text-base font-semibold text-[#174B2B]">{item.region}</h3>
              <p className="text-sm text-[#4A5A4E] leading-relaxed">{item.crop}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Best Sellers */}
      <section className="bg-white border-t border-[#174B2B]/10 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
              {t.sections.bestSellers}
            </h2>
            <a
              href="/shop"
              onClick={(e) => {
                e.preventDefault();
                navigate('/shop');
              }}
              className="text-sm font-semibold text-[#174B2B] hover:text-[#558B36] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>{t.sections.viewAll}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {bestSellerProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why Choose PunyaKoti & Brand Story */}
      <section className="bg-[#F6EFE0] border-y border-[#174B2B]/12 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
                {t.sections.whyChoose}
              </h2>
              <p className="text-sm sm:text-base text-[#4A5A4E] leading-relaxed">
                {lang === 'kn'
                  ? 'ಪುಣ್ಯಕೋಟಿ ಸಾವಯವ ಉತ್ಪನ್ನಗಳು ಪ್ರಾಮಾಣಿಕ ಸಂಗ್ರಹಣೆ ಮತ್ತು ರೈತರ ಕಷ್ಟಕ್ಕೆ ಗೌರವ ನೀಡುವ ಮೌಲ್ಯಗಳ ಮೇಲೆ ನಿರ್ಮಿತವಾಗಿದೆ.'
                  : 'PunyaKoti Organic Products is built on honest regional sourcing, transparent farmer origins, and everyday household staples.'}
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-6">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="space-y-2.5">
                    <Icon className="w-5 h-5 text-[#174B2B]" strokeWidth={1.75} />
                    <h3 className="text-base font-semibold text-[#174B2B]">{pillar.title}</h3>
                    <p className="text-sm text-[#4A5A4E] leading-relaxed">{pillar.body}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-10 border-t border-[#174B2B]/12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
                {t.sections.brandStory}
              </h2>
              <p className="text-sm sm:text-base text-[#3A4A3E] leading-relaxed">
                {lang === 'kn'
                  ? 'ಶಿವಮೊಗ್ಗದ ಅಕ್ಕಿ ಗದ್ದೆಗಳಿಂದ ಮಂಡ್ಯದ ಕಬ್ಬಿನ ತೋಟಗಳವರೆಗೆ, ತುಮಕೂರಿನ ತೆಂಗಿನ ತೋಟಗಳಿಂದ ರಾಮನಗರದ ಗೋಶಾಲೆಗಳವರೆಗೆ — ರೈತರ ಶ್ರಮವನ್ನು ನೇರವಾಗಿ ನಿಮ್ಮ ಕುಟುಂಬದ ಅಡುಗೆಮನೆಗೆ ತಲುಪಿಸುವುದೇ ನಮ್ಮ ಉದ್ದೇಶ.'
                  : 'From the rain-fed paddy fields of Shivamogga to the sugarcane belts of Mandya and Belagavi, the millet drylands of Chitradurga, and Gaushalas in Ramanagara — our work brings regional harvests closer to your kitchen with clarity on where each food comes from.'}
              </p>
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/about');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174B2B] hover:text-[#558B36]"
              >
                <span>{lang === 'kn' ? 'ನಮ್ಮ ಬಗ್ಗೆ ಇನ್ನಷ್ಟು ಓದಿ' : 'Read our story'}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="lg:col-span-5 bg-white rounded-xl border border-[#174B2B]/12 p-6 sm:p-8 space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#174B2B]">
                {t.sections.whatsappCtaTitle}
              </h3>
              <p className="text-sm text-[#4A5A4E] leading-relaxed">
                {t.sections.whatsappCtaDesc}
              </p>
              <a
                href={buildGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#174B2B] text-white text-sm font-semibold hover:bg-[#123B22] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.sections.whatsappCtaBtn}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
