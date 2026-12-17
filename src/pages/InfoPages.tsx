import React, { useState } from 'react';
import { MapPin, MessageCircle, Phone, Mail, Clock, Sprout } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { storeSettings } from '../data/storeSettings';
import { useLanguage } from '../hooks/useLanguage';
import { useRouter } from '../hooks/useRouter';
import { buildGeneralWhatsAppUrl, buildWhatsAppUrl } from '../utils/whatsapp';

export function AboutUsPage() {
  const { lang } = useLanguage();
  const { navigate } = useRouter();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <div className="space-y-4">
        <p className="text-sm font-semibold text-[#558B36]">
          {lang === 'kn' ? storeSettings.taglineKn : storeSettings.tagline}
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#174B2B] text-balance">
          {lang === 'kn' ? 'ಪುಣ್ಯಕೋಟಿ ಸಾವಯವ ಉತ್ಪನ್ನಗಳ ಬಗ್ಗೆ' : 'About PunyaKoti Organic Products'}
        </h1>
        <p className="text-base sm:text-lg text-[#3A4A3E] leading-relaxed max-w-3xl">
          {lang === 'kn'
            ? 'ಪುಣ್ಯಕೋಟಿ ಸಾವಯವ ಉತ್ಪನ್ನಗಳು ಕರ್ನಾಟಕ ಮತ್ತು ಭಾರತದಾದ್ಯಂತ ರೈತರಿಂದ ನೇರವಾಗಿ ಸಂಗ್ರಹಿಸಿದ ಸಾಂಪ್ರದಾಯಿಕ ಅಕ್ಕಿ, ಸಿರಿಧಾನ್ಯಗಳು, ನೈಸರ್ಗಿಕ ಎಣ್ಣೆಗಳು, ಬೆಲ್ಲ, ದೇಸಿ ತುಪ್ಪ ಮತ್ತು ಸೈಂಧವ ಉಪ್ಪನ್ನು ಕುಟುಂಬಗಳಿಗೆ ತಲುಪಿಸುತ್ತದೆ.'
            : 'PunyaKoti Organic Products connects families directly with regional harvests — traditional unpolished rice, Sri Dhanya millets, naturally sourced oils, jaggery, pure ghee, and mineral-rich pink salt.'}
        </p>
      </div>

      <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-[#174B2B]/12 bg-[#F4EDE0]">
        <ImageWithFallback
          src="/src/assets/images/real_karnataka_farm_hero_1796917876740.jpg"
          alt="Karnataka paddy fields and Malnad farmland"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
        <div className="bg-white rounded-xl border border-[#174B2B]/12 p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#174B2B]">
            {lang === 'kn' ? 'ನಮ್ಮ ಉದ್ದೇಶ' : 'Our Purpose'}
          </h2>
          <p className="text-sm text-[#4A5A4E] leading-relaxed">
            {lang === 'kn'
              ? 'ಪ್ರತಿ ಆಹಾರ ಪದಾರ್ಥವು ಎಲ್ಲಿಂದ ಬರುತ್ತದೆ ಮತ್ತು ಅದನ್ನು ಯಾರು ಬೆಳೆದಿದ್ದಾರೆ ಎಂಬ ಸ್ಪಷ್ಟ ಮಾಹಿತಿಯನ್ನು ಕುಟುಂಬಗಳಿಗೆ ಒದಗಿಸುವುದು ನಮ್ಮ ಮೂಲ ಧ್ಯೇಯವಾಗಿದೆ.'
              : 'Our purpose is straightforward: bring honest everyday staples to households while clearly sharing the growing region and sourcing method behind each item.'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#174B2B]/12 p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#174B2B]">
            {lang === 'kn' ? 'ನೇರ ಮತ್ತು ಸರಳ ಸೇವೆ' : 'Simple & Transparent Ordering'}
          </h2>
          <p className="text-sm text-[#4A5A4E] leading-relaxed">
            {lang === 'kn'
              ? 'ನಾವು ಆರ್ಡರ್‌ಗಳನ್ನು ನೇರವಾಗಿ ವಾಟ್ಸಾಪ್ ಮೂಲಕ ಸ್ವೀಕರಿಸುತ್ತೇವೆ, ಇದರಿಂದ ಕಟಾವಿನ ಲಭ್ಯತೆ ಮತ್ತು ಡೆಲಿವರಿಯನ್ನು ವೈಯಕ್ತಿಕವಾಗಿ ದೃಢೀಕರಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತದೆ.'
              : 'Every order is coordinated directly on WhatsApp so our team can confirm harvest availability, weight options, and delivery timing personally with you.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => navigate('/farmer-sourcing')}
          className="px-5 py-3 rounded-lg bg-[#174B2B] text-white text-sm font-semibold hover:bg-[#123B22] cursor-pointer"
        >
          {lang === 'kn' ? 'ರೈತರಿಂದ ಸಂಗ್ರಹಣೆ ನೋಡಿ' : 'Explore Farmer Sourcing'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-5 py-3 rounded-lg bg-white border border-[#174B2B]/25 text-[#174B2B] text-sm font-semibold hover:bg-[#F3EAD8] cursor-pointer"
        >
          {lang === 'kn' ? 'ಉತ್ಪನ್ನಗಳನ್ನು ಖರೀದಿಸಿ' : 'Browse Shop'}
        </button>
      </div>
    </div>
  );
}

export function FarmerSourcingPage() {
  const { lang } = useLanguage();

  const regions = [
    {
      title: lang === 'kn' ? 'ಶಿವಮೊಗ್ಗ, ತೀರ್ಥಹಳ್ಳಿ ಮತ್ತು ಸಾಗರ' : 'Shivamogga, Thirthahalli & Sagara',
      items: lang === 'kn' ? 'ಮಲೆನಾಡು ಅಕ್ಕಿ (ಪಾಲಿಶ್ ಮಾಡದ ಅಕ್ಕಿ)' : 'Malnad Akki — Unpolished Rice',
      method: lang === 'kn' ? 'ರೈತರಿಂದ ನೇರವಾಗಿ' : 'Direct from Farmers',
      detail:
        lang === 'kn'
          ? 'ಮಲೆನಾಡಿನ ಮಳೆಯಾಶ್ರಿತ ಗದ್ದೆಗಳಿಂದ ಪಾಲಿಶ್ ಮಾಡದ ಸಾಂಪ್ರದಾಯಿಕ ಅಕ್ಕಿಯನ್ನು ನೇರವಾಗಿ ರೈತರಿಂದ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ.'
          : 'Unpolished traditional Malnad paddy varieties sourced directly from partner growers in the Western Ghats.',
    },
    {
      title: lang === 'kn' ? 'ಮಂಡ್ಯ ಮತ್ತು ಬೆಳಗಾವಿ' : 'Mandya & Belagavi',
      items: lang === 'kn' ? 'ಸಾಂಪ್ರದಾಯಿಕ ಬೆಲ್ಲ ಮತ್ತು ಬೆಲ್ಲದ ಪುಡಿ' : 'Traditional Jaggery & Jaggery Powder',
      method: lang === 'kn' ? 'ರೈತರಿಂದ ನೇರವಾಗಿ' : 'Direct from Farmers',
      detail:
        lang === 'kn'
          ? 'ಕಬ್ಬು ಬೆಳೆಯುವ ರೈತ ಕುಟುಂಬಗಳಿಂದ ಸಾಂಪ್ರದಾಯಿಕ ವಿಧಾನದಲ್ಲಿ ತಯಾರಿಸಿದ ಬೆಲ್ಲ ಮತ್ತು ಬೆಲ್ಲದ ಪುಡಿ.'
          : 'Prepared in traditional farm jaggery units by sugarcane farmers without harsh chemical bleaches.',
    },
    {
      title:
        lang === 'kn'
          ? 'ಮಂಡ್ಯ, ತುಮಕೂರು, ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ, ಚಿತ್ರದುರ್ಗ, ವಿಜಯಪುರ, ದಾವಣಗೆರೆ, ಧಾರವಾಡ, ಕಲಬುರಗಿ'
          : 'Mandya, Tumakuru, Bengaluru Rural, Chitradurga, Vijayapura, Davanagere, Dharwad & Kalaburagi',
      items: lang === 'kn' ? 'ರಾಗಿ, ಜವೆ ಗೋಧಿ, ಜೋಳ ಮತ್ತು ಸಿರಿಧಾನ್ಯಗಳು' : 'Ragi, Jave Godhi, Jowar & Sri Dhanya Millets',
      method: lang === 'kn' ? 'ಭಾರತದಾದ್ಯಂತ ರೈತರಿಂದ ನೇರವಾಗಿ' : 'Direct from Farmers across India',
      detail:
        lang === 'kn'
          ? 'ಆಯಾ ಪ್ರದೇಶದ ಒಣಭೂಮಿಗೆ ಸೂಕ್ತವಾದ ಸಿರಿಧಾನ್ಯಗಳನ್ನು ಆಯಾ ಜಿಲ್ಲೆಯ ರೈತರಿಂದ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ.'
          : 'Each millet variety is matched to its traditional Karnataka dryland growing district and pan-India farmer partners.',
    },
    {
      title: lang === 'kn' ? 'ತುಮಕೂರು ಜಿಲ್ಲೆ · ಮದನಪಲ್ಲಿ ಮತ್ತು ಚಿತ್ರದುರ್ಗ' : 'Tumakuru District · Madanapalle & Chitradurga',
      items: lang === 'kn' ? 'ಶುದ್ಧ ತೆಂಗಿನ ಎಣ್ಣೆ ಮತ್ತು ಶೇಂಗಾ ಎಣ್ಣೆ' : 'Pure Coconut Oil & Groundnut Oil',
      method: lang === 'kn' ? 'ರೈತರಿಂದ ನೇರವಾಗಿ ಮತ್ತು ಎಪಿಎಂಸಿ ಮಂಡಿ' : 'Direct from Farmers & APMC Mandi',
      detail:
        lang === 'kn'
          ? 'ತುಮಕೂರಿನ ರೈತರಿಂದ ತೆಂಗಿನ ಎಣ್ಣೆ ಹಾಗೂ ಮದನಪಲ್ಲಿ ಮತ್ತು ಚಿತ್ರದುರ್ಗದ ಎಪಿಎಂಸಿ ಮಂಡಿಗಳಿಂದ ಶೇಂಗಾ ಎಣ್ಣೆ.'
          : 'Coconut oil is sourced directly from Tumakuru growers; groundnut oil from Madanapalle and Chitradurga APMC mandis.',
    },
    {
      title: lang === 'kn' ? 'ರಾಮನಗರ ಮತ್ತು ನೆಲ್ಲೂರು ಜಿಲ್ಲೆ' : 'Ramanagara & Nellore District',
      items: lang === 'kn' ? 'ಶುದ್ಧ ದೇಸಿ ತುಪ್ಪ' : 'Pure Traditional Ghee',
      method: lang === 'kn' ? 'ನೇರ ಗೋಶಾಲೆ ಸಂಗ್ರಹಣೆ' : 'Direct Gaushala Sourcing',
      detail:
        lang === 'kn'
          ? 'ರಾಮನಗರದ ಗೋಶಾಲೆ ಮತ್ತು ನೆಲ್ಲೂರು ಜಿಲ್ಲೆಯಿಂದ ನೇರವಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ.'
          : 'Sourced directly from partner Gaushalas in Ramanagara and dairy producers in Nellore district.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#174B2B]">
          {lang === 'kn' ? 'ರೈತರಿಂದ ಸಂಗ್ರಹಣೆ ಮತ್ತು ಮೂಲ' : 'Farmer Sourcing & Origins'}
        </h1>
        <p className="text-base text-[#4A5A4E] leading-relaxed max-w-3xl">
          {lang === 'kn'
            ? 'ಪುಣ್ಯಕೋಟಿಯಲ್ಲಿ ಪ್ರತಿಯೊಂದು ಉತ್ಪನ್ನದ ಪ್ರದೇಶ ಮತ್ತು ಸಂಗ್ರಹಣೆ ವಿಧಾನವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹಂಚಿಕೊಳ್ಳಲಾಗುತ್ತದೆ.'
            : 'Every product category in PunyaKoti lists its growing district and sourcing channel clearly.'}
        </p>
      </div>

      <div className="space-y-4">
        {regions.map((reg) => (
          <div
            key={reg.title}
            className="bg-white rounded-xl border border-[#174B2B]/12 p-6 space-y-2.5"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#558B36]">
              <span className="inline-flex items-center gap-1">
                <Sprout className="w-3.5 h-3.5" />
                {reg.method}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#795438]">{reg.items}</span>
            </div>
            <h2 className="font-display text-xl font-semibold text-[#174B2B] flex items-start gap-2">
              <MapPin className="w-5 h-5 text-[#174B2B] shrink-0 mt-1" />
              <span>{reg.title}</span>
            </h2>
            <p className="text-sm text-[#4A5A4E] leading-relaxed">{reg.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactUsPage() {
  const { lang } = useLanguage();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = `PUNYAKOTI ORGANIC PRODUCTS — ENQUIRY\n\nName: ${name || 'Customer'}\nPhone: ${phone || 'Not provided'}\nMessage: ${message || 'General enquiry'}`;
    const url = buildWhatsAppUrl(formatted);
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#174B2B]">
          {lang === 'kn' ? 'ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ' : 'Contact Us'}
        </h1>
        <p className="text-base text-[#4A5A4E]">
          {lang === 'kn'
            ? 'ಉತ್ಪನ್ನಗಳ ಲಭ್ಯತೆ, ಆರ್ಡರ್‌ಗಳು ಅಥವಾ ಡೆಲಿವರಿ ಕುರಿತು ಪ್ರಶ್ನೆಗಳಿದ್ದರೆ ವಾಟ್ಸಾಪ್ ಅಥವಾ ಫೋನ್ ಮೂಲಕ ಸಂಪರ್ಕಿಸಿ.'
            : 'Reach out directly via WhatsApp or phone for product questions, harvest availability, or delivery enquiries.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#174B2B]/12 p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#174B2B]">
            {lang === 'kn' ? 'ಸಂಪರ್ಕ ವಿವರಗಳು' : 'Store Contact Details'}
          </h2>
          <div className="space-y-4 text-sm text-[#3A4A3E]">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#558B36] mt-0.5 shrink-0" />
              <div>
                <div className="font-semibold text-[#174B2B]">WhatsApp & Phone</div>
                <div className="tabular-nums">{storeSettings.displayPhone}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#558B36] mt-0.5 shrink-0" />
              <div>
                <div className="font-semibold text-[#174B2B]">Email</div>
                <div>{storeSettings.contactEmail}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#558B36] mt-0.5 shrink-0" />
              <div>
                <div className="font-semibold text-[#174B2B]">Hours</div>
                <div>{storeSettings.businessHours}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#558B36] mt-0.5 shrink-0" />
              <div>
                <div className="font-semibold text-[#174B2B]">Region</div>
                <div>{storeSettings.businessRegion}</div>
              </div>
            </div>
          </div>

          <a
            href={buildGeneralWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#174B2B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#123B22] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{lang === 'kn' ? 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಚಾಟ್ ಮಾಡಿ' : 'Chat on WhatsApp'}</span>
          </a>
        </div>

        <form
          onSubmit={handleContactSubmit}
          className="lg:col-span-7 bg-white rounded-xl border border-[#174B2B]/12 p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#174B2B]">
            {lang === 'kn' ? 'ವಾಟ್ಸಾಪ್ ಮೂಲಕ ಸಂದೇಶ ಕಳುಹಿಸಿ' : 'Send a Message via WhatsApp'}
          </h2>
          <div>
            <label className="block text-xs font-semibold text-[#795438] mb-1">
              {lang === 'kn' ? 'ನಿಮ್ಮ ಹೆಸರು' : 'Your Name'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#174B2B]/20 rounded-lg focus:outline-none focus:border-[#174B2B]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#795438] mb-1">
              {lang === 'kn' ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ' : 'Mobile Number'}
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#174B2B]/20 rounded-lg tabular-nums focus:outline-none focus:border-[#174B2B]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#795438] mb-1">
              {lang === 'kn' ? 'ನಿಮ್ಮ ಸಂದೇಶ' : 'Message'}
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#174B2B]/20 rounded-lg focus:outline-none focus:border-[#174B2B]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-lg bg-[#174B2B] text-white text-sm font-semibold hover:bg-[#123B22] inline-flex items-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{lang === 'kn' ? 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳುಹಿಸಿ' : 'Send via WhatsApp'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function PolicyPage({ type }: { type: 'privacy' | 'terms' | 'delivery' }) {
  const { lang } = useLanguage();

  const content = {
    privacy: {
      title: lang === 'kn' ? 'ಗೌಪ್ಯತಾ ನೀತಿ' : 'Privacy Policy',
      paragraphs: [
        'PunyaKoti Organic Products operates as a direct storefront without user accounts or centralized customer databases.',
        'Shopping cart items, language preferences, and optional checkout address drafts are stored locally inside your own browser (localStorage) for convenience. You may clear this data anytime via your browser settings.',
        'When you click Place Order on WhatsApp, your name, phone number, delivery address, and ordered items are formatted into a WhatsApp message that you choose to send directly to our business WhatsApp number.',
        'We use the details you share on WhatsApp solely to confirm availability, coordinate delivery, and support your order.',
      ],
    },
    terms: {
      title: lang === 'kn' ? 'ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು' : 'Terms & Conditions',
      paragraphs: [
        'Submitting an order summary through WhatsApp initiates an order request. Orders are confirmed only after our team verifies product availability, current harvest rates, and delivery feasibility on WhatsApp.',
        'Sample placeholder rates and seasonal harvest availability are subject to confirmation prior to dispatch.',
        'For Cash on Delivery orders, payment is collected upon delivery. For UPI QR payments, please share your UTR transaction reference in WhatsApp so our team can manually verify receipt.',
      ],
    },
    delivery: {
      title: lang === 'kn' ? 'ಡೆಲಿವರಿ ನೀತಿ' : 'Delivery Policy',
      paragraphs: [
        `Standard delivery charges are ₹${storeSettings.deliveryCharge} per order, with free delivery available on eligible orders of ₹${storeSettings.freeDeliveryThreshold} and above.`,
        'Delivery timelines and serviceable PIN codes are confirmed directly on WhatsApp once your order request is received.',
        'Staple grains, oils, jaggery, and ghee are packed carefully to preserve quality during transit. Any delivery instructions provided at checkout are included in your WhatsApp order summary.',
      ],
    },
  }[type];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#174B2B]">
        {content.title}
      </h1>
      <div className="bg-white rounded-xl border border-[#174B2B]/12 p-6 sm:p-8 space-y-4">
        {content.paragraphs.map((p, idx) => (
          <p key={idx} className="text-sm sm:text-base text-[#3A4A3E] leading-relaxed">
            {p}
          </p>
        ))}
      </div>
    </div>
  );
}
