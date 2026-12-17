import { CatalogView } from '../components/CatalogView';
import { categories } from '../data/categories';
import { useLanguage } from '../hooks/useLanguage';
import { CategorySlug } from '../types';

export function ShopAllPage() {
  const { lang, t } = useLanguage();
  return (
    <CatalogView
      title={t.filters.allProducts}
      subtitle={
        lang === 'kn'
          ? 'ರೈತರಿಂದ ನೇರವಾಗಿ ಸಂಗ್ರಹಿಸಿದ ಸಾಂಪ್ರದಾಯಿಕ ಅಕ್ಕಿ, ಸಿರಿಧಾನ್ಯಗಳು, ಎಣ್ಣೆಗಳು, ಬೆಲ್ಲ, ತುಪ್ಪ ಮತ್ತು ಸೈಂಧವ ಉಪ್ಪು.'
          : 'Browse traditional rice, Sri Dhanya millets, natural oils, jaggery, pure ghee, and natural pink salt.'
      }
    />
  );
}

export function CategoryPage({ slug }: { slug: Exclude<CategorySlug, 'all'> }) {
  const { lang } = useLanguage();
  const cat = categories.find((c) => c.slug === slug);

  if (!cat) {
    return <ShopAllPage />;
  }

  return (
    <CatalogView
      lockedCategory={slug}
      title={lang === 'kn' ? cat.nameKn : cat.name}
      subtitle={`${lang === 'kn' ? cat.descriptionKn : cat.description} (${
        lang === 'kn' ? cat.sourcingSummaryKn : cat.sourcingSummary
      })`}
    />
  );
}

export function SearchResultsPage({ query }: { query: string }) {
  const { lang } = useLanguage();
  return (
    <CatalogView
      initialSearchQuery={query}
      title={
        query
          ? lang === 'kn'
            ? `"${query}" ಹುಡುಕಾಟದ ಫಲಿತಾಂಶಗಳು`
            : `Search Results for "${query}"`
          : lang === 'kn'
          ? 'ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಿ'
          : 'Search Products'
      }
      subtitle={
        lang === 'kn'
          ? 'ಹೆಸರು, ವಿಭಾಗ ಅಥವಾ ರೈತರ ಸ್ಥಳದ ಆಧಾರದ ಮೇಲೆ ಫಿಲ್ಟರ್ ಮಾಡಿ.'
          : 'Filter results by category, pack size, price range, availability, or sourcing region.'
      }
    />
  );
}
