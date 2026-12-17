import { useEffect, useState } from 'react';
import { CartToast } from './components/CartToast';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { categories } from './data/categories';
import { storeSettings } from './data/storeSettings';
import { CartProvider } from './hooks/useCart';
import { LanguageProvider } from './hooks/useLanguage';
import { ProductsProvider } from './hooks/useProducts';
import { RouterProvider, useRouter } from './hooks/useRouter';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { AboutUsPage, ContactUsPage, FarmerSourcingPage, PolicyPage } from './pages/InfoPages';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CategoryPage, SearchResultsPage, ShopAllPage } from './pages/ShopAndCategoryPages';
import { PreparedOrder } from './types';
import { updatePageSeo } from './utils/seo';

function AppRoutes() {
  const { pathname, search } = useRouter();
  const [preparedOrder, setPreparedOrder] = useState<PreparedOrder | null>(null);

  useEffect(() => {
    if (pathname === '/') {
      updatePageSeo({
        title: `${storeSettings.brandName} — ${storeSettings.tagline}`,
        description:
          'Discover traditional rice, wholesome Sri Dhanya millets, naturally sourced oils, pure ghee and traditional jaggery — brought closer to your family.',
        path: '/',
      });
    } else if (pathname === '/shop') {
      updatePageSeo({
        title: 'Shop All Organic Products',
        description:
          'Browse traditional Malnad rice, Sri Dhanya millets, natural oils, jaggery, pure ghee, and natural pink salt.',
        path: '/shop',
      });
    } else if (pathname.startsWith('/category/')) {
      const slug = pathname.replace('/category/', '');
      const cat = categories.find((c) => c.slug === slug);
      if (cat) {
        updatePageSeo({
          title: cat.name,
          description: `${cat.description} (${cat.sourcingSummary})`,
          path: cat.route,
        });
      }
    } else if (pathname === '/cart') {
      updatePageSeo({
        title: 'Shopping Cart',
        description: 'Review your selected PunyaKoti Organic Products items before WhatsApp checkout.',
        path: '/cart',
      });
    } else if (pathname === '/checkout') {
      updatePageSeo({
        title: 'Checkout & WhatsApp Ordering',
        description: 'Complete your delivery address and place your order directly on WhatsApp.',
        path: '/checkout',
      });
    } else if (pathname === '/about') {
      updatePageSeo({
        title: 'About Us',
        description: 'Learn about PunyaKoti Organic Products and our commitment to regional farmer sourcing.',
        path: '/about',
      });
    } else if (pathname === '/farmer-sourcing') {
      updatePageSeo({
        title: 'Farmer Sourcing & Origins',
        description: 'Explore the Karnataka districts, farms, APMC mandis, and Gaushalas behind our organic staples.',
        path: '/farmer-sourcing',
      });
    } else if (pathname === '/contact') {
      updatePageSeo({
        title: 'Contact Us',
        description: 'Contact PunyaKoti Organic Products directly via WhatsApp or phone.',
        path: '/contact',
      });
    } else if (pathname === '/admin') {
      updatePageSeo({
        title: 'Store Admin Portal',
        description: 'Manage PunyaKoti Organic Products catalog, pricing, images, and stock availability.',
        path: '/admin',
      });
    }
  }, [pathname]);

  const renderPage = () => {
    if (pathname === '/' || pathname === '') {
      return <HomePage />;
    }
    if (pathname === '/shop') {
      return <ShopAllPage />;
    }
    if (pathname.startsWith('/category/')) {
      const slug = pathname.replace('/category/', '') as
        | 'rice-and-grains'
        | 'millets'
        | 'oils'
        | 'jaggery'
        | 'ghee'
        | 'pink-salt'
        | 'other';
      return <CategoryPage slug={slug} />;
    }
    if (pathname.startsWith('/product/')) {
      const slug = pathname.replace('/product/', '');
      return <ProductDetailPage slug={slug} />;
    }
    if (pathname === '/search') {
      const params = new URLSearchParams(search);
      return <SearchResultsPage query={params.get('q') ?? ''} />;
    }
    if (pathname === '/cart') {
      return <CartPage />;
    }
    if (pathname === '/checkout') {
      return <CheckoutPage onOrderPrepared={setPreparedOrder} />;
    }
    if (pathname === '/order-confirmation') {
      return <OrderConfirmationPage preparedOrder={preparedOrder} />;
    }
    if (pathname === '/about') {
      return <AboutUsPage />;
    }
    if (pathname === '/farmer-sourcing') {
      return <FarmerSourcingPage />;
    }
    if (pathname === '/contact') {
      return <ContactUsPage />;
    }
    if (pathname === '/privacy-policy') {
      return <PolicyPage type="privacy" />;
    }
    if (pathname === '/terms-and-conditions') {
      return <PolicyPage type="terms" />;
    }
    if (pathname === '/delivery-policy') {
      return <PolicyPage type="delivery" />;
    }
    if (pathname === '/admin') {
      return <AdminPage />;
    }

    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9ED] text-[#1A261D]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartToast />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ProductsProvider>
        <CartProvider>
          <RouterProvider>
            <AppRoutes />
          </RouterProvider>
        </CartProvider>
      </ProductsProvider>
    </LanguageProvider>
  );
}
