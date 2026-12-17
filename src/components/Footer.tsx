import { Phone, Mail, MessageCircle } from 'lucide-react';
import { categories } from '../data/categories';
import { storeSettings } from '../data/storeSettings';
import { useLanguage } from '../hooks/useLanguage';
import { useRouter } from '../hooks/useRouter';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export function Footer() {
  const { lang, t } = useLanguage();
  const { navigate } = useRouter();

  const handleLink = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <footer className="bg-[#174B2B] text-[#FFF9ED] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="bg-[#FFF9ED] inline-flex items-center gap-3 px-3.5 py-2 rounded-2xl shadow-sm">
              <img
                src={storeSettings.logoImage}
                alt={storeSettings.brandName}
                className="h-14 w-auto object-contain shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="leading-tight pr-1">
                <div className="font-display text-base font-bold text-[#174B2B]">
                  {lang === 'kn' ? storeSettings.brandNameKn : 'PunyaKoti'}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#558B36]">
                  {lang === 'kn' ? 'ಸಾವಯವ ಉತ್ಪನ್ನಗಳು' : 'Organic Products'}
                </div>
              </div>
            </div>
            <p className="text-sm text-[#FFF9ED]/85 leading-relaxed">
              {lang === 'kn' ? storeSettings.taglineKn : storeSettings.tagline}
            </p>
            <div className="space-y-2 text-sm text-[#FFF9ED]/85">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#A7D489] shrink-0" />
                <span className="tabular-nums">{storeSettings.displayPhone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#A7D489] shrink-0" />
                <span>{storeSettings.contactEmail}</span>
              </div>
              <a
                href={buildGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#A7D489] hover:text-white transition-colors pt-1"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.sections.whatsappCtaBtn}</span>
              </a>
            </div>
          </div>

          {/* Categories Column */}
          <div>
            <h3 className="font-display text-base font-semibold text-white mb-4">
              {t.footer.categories}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FFF9ED]/80">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <a
                    href={cat.route}
                    onClick={handleLink(cat.route)}
                    className="hover:text-white transition-colors"
                  >
                    {lang === 'kn' ? cat.nameKn : cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="font-display text-base font-semibold text-white mb-4">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FFF9ED]/80">
              <li>
                <a href="/shop" onClick={handleLink('/shop')} className="hover:text-white transition-colors">
                  {t.nav.shop}
                </a>
              </li>
              <li>
                <a href="/about" onClick={handleLink('/about')} className="hover:text-white transition-colors">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a
                  href="/farmer-sourcing"
                  onClick={handleLink('/farmer-sourcing')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.sourcing}
                </a>
              </li>
              <li>
                <a href="/contact" onClick={handleLink('/contact')} className="hover:text-white transition-colors">
                  {t.nav.contact}
                </a>
              </li>
              <li>
                <a href="/cart" onClick={handleLink('/cart')} className="hover:text-white transition-colors">
                  {t.nav.cart}
                </a>
              </li>
              <li>
                <a href="/admin" onClick={handleLink('/admin')} className="hover:text-white transition-colors">
                  {lang === 'kn' ? 'ಸ್ಟೋರ್ ಅಡ್ಮಿನ್' : 'Admin Portal'}
                </a>
              </li>
            </ul>
          </div>

          {/* Policies Column */}
          <div>
            <h3 className="font-display text-base font-semibold text-white mb-4">
              {t.footer.policies}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FFF9ED]/80">
              <li>
                <a
                  href="/privacy-policy"
                  onClick={handleLink('/privacy-policy')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.privacyPolicy}
                </a>
              </li>
              <li>
                <a
                  href="/terms-and-conditions"
                  onClick={handleLink('/terms-and-conditions')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.termsConditions}
                </a>
              </li>
              <li>
                <a
                  href="/delivery-policy"
                  onClick={handleLink('/delivery-policy')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.deliveryPolicy}
                </a>
              </li>
            </ul>
            <p className="mt-6 text-xs text-[#FFF9ED]/70 leading-relaxed">
              {storeSettings.businessRegion}
              <br />
              {storeSettings.businessHours}
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#FFF9ED]/70">
          <p>
            © {new Date().getFullYear()} {t.footer.copyright}
          </p>
          <p>{lang === 'kn' ? storeSettings.brandNameKn : storeSettings.brandName}</p>
        </div>
      </div>
    </footer>
  );
}
