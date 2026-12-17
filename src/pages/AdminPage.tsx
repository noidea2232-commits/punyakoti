import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Database,
  Edit3,
  ImagePlus,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { categories } from '../data/categories';
import { useProducts } from '../hooks/useProducts';
import { useRouter } from '../hooks/useRouter';
import { CategorySlug, Product, ProductVariant, WeightUnit } from '../types';
import { formatINR } from '../utils/pricing';

interface AdminStatusResponse {
  configured: boolean;
  usingEnv: boolean;
  authenticated: boolean;
  maskedPhone: string;
  productCount: number;
}

const ALL_WEIGHT_UNITS: WeightUnit[] = [
  '250 g',
  '500 g',
  '1 kg',
  '2 kg',
  '5 kg',
  '500 ml',
  '1 litre',
];

const SOURCING_METHODS: Product['sourcingMethod'][] = [
  'Direct from Farmers',
  'Direct Gaushala Sourcing',
  'APMC Mandi',
  'Direct Sourcing',
];

const BUILTIN_STORE_PHOTOS: { label: string; url: string }[] = [
  {
    label: 'Malnad Rice & Jaggery',
    url: '/src/assets/images/real_rice_jaggery_photo_1796917879204.jpg',
  },
  {
    label: 'Sri Dhanya Millets',
    url: '/src/assets/images/real_millets_photo_1796917880609.jpg',
  },
  {
    label: 'Natural Oils & Pure Ghee',
    url: '/src/assets/images/real_oils_ghee_photo_1796917880556.jpg',
  },
  {
    label: 'Natural Pink Salt',
    url: '/src/assets/images/real_pink_salt_photo_1796917880717.jpg',
  },
];

interface DraftVariant {
  label: WeightUnit;
  priceInput: string;
  inStock: boolean;
}

interface ProductFormDraft {
  name: string;
  nameKn: string;
  category: Exclude<CategorySlug, 'all'>;
  description: string;
  descriptionKn: string;
  image: string;
  isSamplePrice: boolean;
  stockStatus: Product['stockStatus'];
  available: boolean;
  sourcingLocation: string;
  sourcingLocationKn: string;
  sourcingMethod: Product['sourcingMethod'];
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  variants: DraftVariant[];
}

function buildEmptyDraft(): ProductFormDraft {
  return {
    name: '',
    nameKn: '',
    category: 'rice-and-grains',
    description: '',
    descriptionKn: '',
    image: BUILTIN_STORE_PHOTOS[0].url,
    isSamplePrice: false,
    stockStatus: 'In Stock',
    available: true,
    sourcingLocation: 'Karnataka Farmers',
    sourcingLocationKn: 'ಕರ್ನಾಟಕದ ರೈತರು',
    sourcingMethod: 'Direct from Farmers',
    featured: false,
    bestSeller: false,
    newArrival: true,
    variants: [
      { label: '500 g', priceInput: '', inStock: true },
      { label: '1 kg', priceInput: '', inStock: true },
    ],
  };
}

function productToDraft(product: Product): ProductFormDraft {
  return {
    name: product.name,
    nameKn: product.nameKn,
    category: product.category,
    description: product.description,
    descriptionKn: product.descriptionKn,
    image: product.image,
    isSamplePrice: product.isSamplePrice,
    stockStatus: product.stockStatus,
    available: product.available,
    sourcingLocation: product.sourcingLocation,
    sourcingLocationKn: product.sourcingLocationKn,
    sourcingMethod: product.sourcingMethod,
    featured: product.featured,
    bestSeller: Boolean(product.bestSeller),
    newArrival: Boolean(product.newArrival),
    variants: product.variants.map((v) => ({
      label: v.label,
      priceInput: v.price !== null ? String(v.price) : '',
      inStock: v.inStock,
    })),
  };
}

export function AdminPage() {
  const { products, refreshProducts, setProductsList } = useProducts();
  const { navigate } = useRouter();

  // Bearer token kept strictly in JS memory (never written to localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<AdminStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);

  // Auth form fields
  const [phoneInput, setPhoneInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Inventory view state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<CategorySlug>('all');
  const [actionBanner, setActionBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add / Edit Product modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProductFormDraft>(() => buildEmptyDraft());
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);

  const fetchAdminStatus = useCallback(async (activeToken: string | null) => {
    try {
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (activeToken) {
        headers.Authorization = `Bearer ${activeToken}`;
      }
      const res = await fetch('/api/admin/status', { headers });
      if (!res.ok) throw new Error('Unable to reach store server.');
      const data = (await res.json()) as AdminStatusResponse;
      setStatus(data);
      if (activeToken && !data.authenticated) {
        setToken(null);
      }
    } catch {
      setAuthError('Store API is unavailable. Start the Express server to manage products.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAdminStatus(token);
  }, [fetchAdminStatus, token]);

  useEffect(() => {
    if (!actionBanner) return;
    const timer = window.setTimeout(() => setActionBanner(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionBanner]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (passwordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneInput, password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; maskedPhone?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error ?? 'Could not complete admin setup.');
        return;
      }
      setToken(data.token);
      setPasswordInput('');
      setConfirmPasswordInput('');
      await refreshProducts();
    } catch {
      setAuthError('Network error while configuring admin account.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneInput, password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error ?? 'Invalid phone number or password.');
        return;
      }
      setToken(data.token);
      setPasswordInput('');
      await refreshProducts();
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = () => {
    setToken(null);
    setEditorOpen(false);
    setConfirmDeleteId(null);
    setActionBanner(null);
  };

  const openAddModal = () => {
    setEditingProductId(null);
    setDraft(buildEmptyDraft());
    setEditorError(null);
    setEditorOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProductId(product.id);
    setDraft(productToDraft(product));
    setEditorError(null);
    setEditorOpen(true);
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setEditorError(null);

    if (file.size > 4 * 1024 * 1024) {
      setEditorError('Image file must be 4 MB or smaller.');
      return;
    }

    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        if (res.status === 401) {
          setToken(null);
        }
        setEditorError(data.error ?? 'Failed to upload image.');
        return;
      }

      setDraft((prev) => ({ ...prev, image: data.url as string }));
    } catch {
      setEditorError('Could not upload image. Ensure JPG, PNG, or WebP under 4 MB.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleToggleStock = async (product: Product) => {
    if (!token) return;
    setBusyProductId(product.id);
    const nextAvailable = !product.available;
    const nextStatus: Product['stockStatus'] = nextAvailable ? 'In Stock' : 'Out of Stock';

    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          available: nextAvailable,
          stockStatus: nextStatus,
          variants: product.variants.map((v) => ({
            ...v,
            inStock: nextAvailable,
          })),
        }),
      });
      const data = (await res.json()) as { products?: Product[]; error?: string };
      if (!res.ok || !data.products) {
        if (res.status === 401) setToken(null);
        setActionBanner({ type: 'error', text: data.error ?? 'Could not update stock status.' });
        return;
      }
      setProductsList(data.products);
      setActionBanner({
        type: 'success',
        text: `${product.name} marked as ${nextStatus}.`,
      });
    } catch {
      setActionBanner({ type: 'error', text: 'Network error while updating stock.' });
    } finally {
      setBusyProductId(null);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!token) return;
    setBusyProductId(product.id);

    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = (await res.json()) as { products?: Product[]; error?: string };
      if (!res.ok || !data.products) {
        if (res.status === 401) setToken(null);
        setActionBanner({ type: 'error', text: data.error ?? 'Could not delete product.' });
        return;
      }
      setProductsList(data.products);
      setConfirmDeleteId(null);
      setActionBanner({ type: 'success', text: `Removed "${product.name}" from store.` });
    } catch {
      setActionBanner({ type: 'error', text: 'Network error while removing product.' });
    } finally {
      setBusyProductId(null);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setEditorError(null);

    if (draft.name.trim().length < 2) {
      setEditorError('Please enter a product name.');
      return;
    }
    if (draft.description.trim().length < 5) {
      setEditorError('Please enter a product description.');
      return;
    }
    if (draft.variants.length === 0) {
      setEditorError('Add at least one pack size.');
      return;
    }

    const usedLabels = new Set<string>();
    const preparedVariants: ProductVariant[] = [];
    for (const v of draft.variants) {
      if (usedLabels.has(v.label)) {
        setEditorError(`Duplicate pack size "${v.label}". Choose distinct pack weights.`);
        return;
      }
      usedLabels.add(v.label);
      const trimmedPrice = v.priceInput.trim();
      let parsedPrice: number | null = null;
      if (trimmedPrice !== '') {
        const num = Number(trimmedPrice);
        if (!Number.isFinite(num) || num <= 0) {
          setEditorError(`Invalid price for pack size ${v.label}. Enter a positive number or leave blank.`);
          return;
        }
        parsedPrice = Math.round(num * 100) / 100;
      }
      preparedVariants.push({
        label: v.label,
        price: parsedPrice,
        inStock: draft.available ? v.inStock : false,
      });
    }

    const payload = {
      name: draft.name.trim(),
      nameKn: draft.nameKn.trim() || draft.name.trim(),
      category: draft.category,
      description: draft.description.trim(),
      descriptionKn: draft.descriptionKn.trim() || draft.description.trim(),
      image: draft.image.trim(),
      isSamplePrice: draft.isSamplePrice,
      stockStatus: draft.available
        ? draft.stockStatus === 'Out of Stock'
          ? 'In Stock'
          : draft.stockStatus
        : 'Out of Stock',
      available: draft.available,
      sourcingLocation: draft.sourcingLocation.trim() || 'Karnataka Farmers',
      sourcingLocationKn: draft.sourcingLocationKn.trim() || draft.sourcingLocation.trim() || 'ಕರ್ನಾಟಕ',
      sourcingMethod: draft.sourcingMethod,
      featured: draft.featured,
      bestSeller: draft.bestSeller,
      newArrival: draft.newArrival,
      variants: preparedVariants,
    };

    setSavingProduct(true);
    try {
      const endpoint = editingProductId
        ? `/api/admin/products/${encodeURIComponent(editingProductId)}`
        : '/api/admin/products';
      const method = editingProductId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { products?: Product[]; error?: string };
      if (!res.ok || !data.products) {
        if (res.status === 401) setToken(null);
        setEditorError(data.error ?? 'Could not save product.');
        return;
      }

      setProductsList(data.products);
      setEditorOpen(false);
      setActionBanner({
        type: 'success',
        text: editingProductId
          ? `Updated "${payload.name}" cleanly.`
          : `Added "${payload.name}" to the storefront.`,
      });
    } catch {
      setEditorError('Network error while saving product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCategory !== 'all' && p.category !== filterCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.nameKn.toLowerCase().includes(q) ||
        p.sourcingLocation.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, filterCategory]);

  const inStockCount = useMemo(() => products.filter((p) => p.available).length, [products]);
  const outOfStockCount = products.length - inStockCount;

  if (statusLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="text-sm text-[#4A5A4E]">Loading Admin Portal...</p>
      </div>
    );
  }

  // First-Run Setup or Sign In Screen
  if (!token) {
    const needsSetup = status && !status.configured;

    return (
      <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
        <div className="bg-white rounded-2xl border border-[#174B2B]/15 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#558B36]">
              {needsSetup ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>PunyaKoti Store Owner Portal</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
              {needsSetup ? 'Set Up Admin Access' : 'Admin Sign In'}
            </h1>
            <p className="text-sm text-[#4A5A4E] leading-relaxed">
              {needsSetup
                ? 'Create your store owner phone number and password to manage products, images, pricing, and stock status.'
                : 'Sign in with your authorized store phone number and password to add or edit products.'}
            </p>
          </div>

          {!needsSetup && status?.maskedPhone && (
            <div className="rounded-lg bg-[#FFF9ED] border border-[#174B2B]/12 px-3.5 py-2.5 text-xs text-[#795438]">
              Authorized account ending in{' '}
              <span className="font-semibold text-[#174B2B] tabular-nums">
                {status.maskedPhone}
              </span>
              {status.usingEnv ? ' (via environment variables)' : ''}
            </div>
          )}

          {authError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {authError}
            </div>
          )}

          <form onSubmit={needsSetup ? handleSetupSubmit : handleLoginSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-phone" className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                Mobile Phone Number *
              </label>
              <input
                id="admin-phone"
                type="tel"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="e.g. 8553272630 or +91 85532 72630"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF9ED] border border-[#174B2B]/20 text-sm focus:outline-none focus:border-[#174B2B]"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                Password *
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={6}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={needsSetup ? 'At least 6 characters' : 'Enter password'}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF9ED] border border-[#174B2B]/20 text-sm focus:outline-none focus:border-[#174B2B]"
              />
            </div>

            {needsSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-semibold text-[#174B2B] mb-1.5"
                >
                  Confirm Password *
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF9ED] border border-[#174B2B]/20 text-sm focus:outline-none focus:border-[#174B2B]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-[#174B2B] text-white text-sm font-semibold hover:bg-[#123B22] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {authBusy
                ? 'Please wait...'
                : needsSetup
                ? 'Create Admin Account & Enter Portal'
                : 'Sign In to Admin Portal'}
            </button>
          </form>

          <div className="pt-2 border-t border-[#174B2B]/10 flex items-center justify-between text-xs text-[#795438]">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="hover:text-[#174B2B] font-medium cursor-pointer"
            >
              Back to Storefront
            </button>
            <span>Server-verified login</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#174B2B]/12">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#558B36]">
            <ShieldCheck className="w-4 h-4" />
            <span>
              Signed in ({status?.maskedPhone || 'Authorized'}) · Instant Store Sync
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#174B2B]">
            Product & Inventory Admin
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refreshProducts()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#174B2B]/20 text-xs sm:text-sm font-semibold text-[#174B2B] hover:bg-[#F3EAD8] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#174B2B] text-white text-xs sm:text-sm font-semibold hover:bg-[#123B22] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#795438]/30 text-xs sm:text-sm font-semibold text-[#795438] hover:bg-[#F3EAD8] cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Summary Cards + Capacity Explanation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#174B2B]/12 p-4 space-y-1">
          <p className="text-xs font-medium text-[#795438]">Total Products</p>
          <p className="text-2xl font-bold text-[#174B2B] tabular-nums">{products.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#174B2B]/12 p-4 space-y-1">
          <p className="text-xs font-medium text-[#795438]">In Stock</p>
          <p className="text-2xl font-bold text-[#558B36] tabular-nums">{inStockCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#174B2B]/12 p-4 space-y-1">
          <p className="text-xs font-medium text-[#795438]">Out of Stock</p>
          <p className="text-2xl font-bold text-[#795438] tabular-nums">{outOfStockCount}</p>
        </div>
        <div className="bg-[#F6EFE0] rounded-xl border border-[#174B2B]/15 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#174B2B]">
            <Database className="w-3.5 h-3.5 text-[#558B36]" />
            <span>Catalog Capacity</span>
          </div>
          <p className="text-xs text-[#3A4A3E] leading-relaxed">
            Holds <span className="font-semibold text-[#174B2B]">1,000 – 5,000+ products</span> comfortably in local JSON + uploaded images without needing an external database.
          </p>
        </div>
      </div>

      {/* Action Feedback Banner */}
      {actionBanner && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center justify-between ${
            actionBanner.type === 'success'
              ? 'bg-[#EDF5E8] border-[#558B36]/30 text-[#174B2B]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span>{actionBanner.text}</span>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#795438] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products by name, Kannada title, or district..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm focus:outline-none focus:border-[#174B2B]"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value as CategorySlug)}
          aria-label="Filter by category"
          className="px-3.5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm font-medium text-[#174B2B]"
        >
          <option value="all">All Categories ({products.length})</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Product Rows */}
      <div className="bg-white rounded-2xl border border-[#174B2B]/12 overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-[#4A5A4E]">No matching products found.</p>
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2 rounded-lg bg-[#174B2B] text-white text-sm font-semibold cursor-pointer"
            >
              Add First Product
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#174B2B]/10">
            {filteredProducts.map((product) => {
              const cat = categories.find((c) => c.slug === product.category);
              const isBusy = busyProductId === product.id;
              const confirmingDelete = confirmDeleteId === product.id;

              return (
                <div
                  key={product.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FFF9ED]/50 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-[#174B2B]/12 bg-[#F4EDE0] shrink-0">
                      <ImageWithFallback
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h3 className="text-base font-semibold text-[#174B2B] truncate">
                          {product.name}
                        </h3>
                        <span className="text-xs text-[#795438] truncate">({product.nameKn})</span>
                      </div>
                      <p className="text-xs text-[#4A5A4E]">
                        {cat?.name ?? product.category} · {product.sourcingLocation}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs pt-0.5 tabular-nums">
                        <span className="font-bold text-[#174B2B]">
                          {product.price !== null ? formatINR(product.price) : 'Price Pending'}
                        </span>
                        <span className="text-[#795438]">
                          {product.variants.map((v) => `${v.label}: ${v.price ? `₹${v.price}` : '—'}`).join(' · ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleStock(product)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        product.available
                          ? 'bg-[#EDF5E8] border-[#558B36]/30 text-[#174B2B] hover:bg-[#DFECD6]'
                          : 'bg-[#F8EFE6] border-[#795438]/30 text-[#795438] hover:bg-[#EFE0D0]'
                      }`}
                    >
                      {product.available ? 'In Stock · Mark Out' : 'Out of Stock · Restock'}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEditModal(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#174B2B]/20 text-xs font-semibold text-[#174B2B] hover:bg-[#F3EAD8] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {confirmingDelete ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteProduct(product)}
                          className="px-3 py-2 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-2 rounded-lg bg-white border border-[#174B2B]/20 text-xs font-medium text-[#4A5A4E] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(product.id)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFF9ED] border border-[#174B2B]/20 rounded-2xl w-full max-w-3xl my-8 shadow-2xl overflow-hidden">
            <div className="bg-white px-6 py-4 border-b border-[#174B2B]/12 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#174B2B]">
                {editingProductId ? 'Edit Product Details & Pricing' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close modal"
                className="p-2 rounded-lg text-[#174B2B] hover:bg-[#FFF9ED] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-6">
              {editorError && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-800">
                  {editorError}
                </div>
              )}

              {/* Image Upload + Preview */}
              <div className="bg-white rounded-xl border border-[#174B2B]/12 p-4 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <div className="w-28 h-24 rounded-xl overflow-hidden border border-[#174B2B]/15 bg-[#F4EDE0] shrink-0">
                    <ImageWithFallback
                      src={draft.image}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-2 flex-1">
                    <label className="block text-xs font-semibold text-[#174B2B]">
                      Product Photograph
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#174B2B] text-white text-xs font-semibold hover:bg-[#123B22] cursor-pointer">
                        <ImagePlus className="w-4 h-4" />
                        <span>{uploadingImage ? 'Uploading...' : 'Upload Photo (JPG / PNG / WebP)'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingImage}
                          onChange={handleImageFileSelect}
                          className="sr-only"
                        />
                      </label>
                      <span className="text-[11px] text-[#795438]">Max 4 MB · Saved to server</span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#795438] mb-2">
                    Or pick one of the existing store farm photos:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {BUILTIN_STORE_PHOTOS.map((photo) => (
                      <button
                        key={photo.url}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, image: photo.url }))}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                          draft.image === photo.url
                            ? 'bg-[#174B2B] text-white border-[#174B2B]'
                            : 'bg-[#FFF9ED] text-[#174B2B] border-[#174B2B]/20 hover:border-[#174B2B]/50'
                        }`}
                      >
                        {photo.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Names & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                    Product Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.name}
                    onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Organic Rajamudi Rice"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                    Product Name (Kannada)
                  </label>
                  <input
                    type="text"
                    value={draft.nameKn}
                    onChange={(e) => setDraft((prev) => ({ ...prev, nameKn: e.target.value }))}
                    placeholder="Optional Kannada name"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                    Category *
                  </label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        category: e.target.value as Exclude<CategorySlug, 'all'>,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                    Sourcing Method
                  </label>
                  <select
                    value={draft.sourcingMethod}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        sourcingMethod: e.target.value as Product['sourcingMethod'],
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm"
                  >
                    {SOURCING_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                    Sourcing Location (English)
                  </label>
                  <input
                    type="text"
                    value={draft.sourcingLocation}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, sourcingLocation: e.target.value }))
                    }
                    placeholder="e.g. Shivamogga, Thirthahalli"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                    Sourcing Location (Kannada)
                  </label>
                  <input
                    type="text"
                    value={draft.sourcingLocationKn}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, sourcingLocationKn: e.target.value }))
                    }
                    placeholder="Optional Kannada district"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm"
                  />
                </div>
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                    Description (English) *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={draft.description}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, description: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                    Description (Kannada)
                  </label>
                  <textarea
                    rows={3}
                    value={draft.descriptionKn}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, descriptionKn: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm"
                  />
                </div>
              </div>

              {/* Pack Sizes & Pricing */}
              <div className="bg-white rounded-xl border border-[#174B2B]/12 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#174B2B]">
                      Pack Sizes & Selling Prices (₹)
                    </h3>
                    <p className="text-xs text-[#795438]">
                      Leave price blank if rate needs WhatsApp enquiry.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextUnused =
                        ALL_WEIGHT_UNITS.find(
                          (u) => !draft.variants.some((v) => v.label === u)
                        ) ?? '1 kg';
                      setDraft((prev) => ({
                        ...prev,
                        variants: [
                          ...prev.variants,
                          { label: nextUnused, priceInput: '', inStock: true },
                        ],
                      }));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFF9ED] border border-[#174B2B]/25 text-xs font-semibold text-[#174B2B] hover:bg-[#F3EAD8] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Size</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {draft.variants.map((variant, idx) => (
                    <div
                      key={`${variant.label}-${idx}`}
                      className="grid grid-cols-12 gap-2.5 items-center"
                    >
                      <div className="col-span-4 sm:col-span-4">
                        <select
                          value={variant.label}
                          onChange={(e) => {
                            const val = e.target.value as WeightUnit;
                            setDraft((prev) => ({
                              ...prev,
                              variants: prev.variants.map((item, i) =>
                                i === idx ? { ...item, label: val } : item
                              ),
                            }));
                          }}
                          className="w-full px-2.5 py-2 rounded-lg bg-[#FFF9ED] border border-[#174B2B]/20 text-xs sm:text-sm"
                        >
                          {ALL_WEIGHT_UNITS.map((unit) => (
                            <option key={unit} value={unit}>
                              {unit}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-4 sm:col-span-4">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={variant.priceInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((prev) => ({
                              ...prev,
                              variants: prev.variants.map((item, i) =>
                                i === idx ? { ...item, priceInput: val } : item
                              ),
                            }));
                          }}
                          placeholder="₹ Price"
                          className="w-full px-3 py-2 rounded-lg bg-[#FFF9ED] border border-[#174B2B]/20 text-xs sm:text-sm tabular-nums"
                        />
                      </div>

                      <label className="col-span-3 sm:col-span-3 inline-flex items-center gap-1.5 text-xs text-[#174B2B] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={variant.inStock}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraft((prev) => ({
                              ...prev,
                              variants: prev.variants.map((item, i) =>
                                i === idx ? { ...item, inStock: checked } : item
                              ),
                            }));
                          }}
                          className="accent-[#174B2B]"
                        />
                        <span>In Stock</span>
                      </label>

                      <div className="col-span-1 flex justify-end">
                        {draft.variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                variants: prev.variants.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Remove pack size"
                            className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Availability & Storefront Flags */}
              <div className="bg-white rounded-xl border border-[#174B2B]/12 p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                      Overall Availability
                    </label>
                    <select
                      value={draft.available ? 'in-stock' : 'out-of-stock'}
                      onChange={(e) => {
                        const isAvail = e.target.value === 'in-stock';
                        setDraft((prev) => ({
                          ...prev,
                          available: isAvail,
                          stockStatus: isAvail ? 'In Stock' : 'Out of Stock',
                        }));
                      }}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF9ED] border border-[#174B2B]/20 text-sm"
                    >
                      <option value="in-stock">In Stock (Available for Checkout)</option>
                      <option value="out-of-stock">Out of Stock (Checkout Disabled)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#174B2B] mb-1.5">
                      Stock Label
                    </label>
                    <select
                      value={draft.stockStatus}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          stockStatus: e.target.value as Product['stockStatus'],
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF9ED] border border-[#174B2B]/20 text-sm"
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Out of Stock">Out of Stock</option>
                      <option value="Seasonal Harvest">Seasonal Harvest</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap gap-5 pt-2 text-xs font-medium text-[#174B2B]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.featured}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, featured: e.target.checked }))
                      }
                      className="accent-[#174B2B]"
                    />
                    <span>Featured on Homepage</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.bestSeller}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, bestSeller: e.target.checked }))
                      }
                      className="accent-[#174B2B]"
                    />
                    <span>Best Seller</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.newArrival}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, newArrival: e.target.checked }))
                      }
                      className="accent-[#174B2B]"
                    />
                    <span>New Arrival</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.isSamplePrice}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, isSamplePrice: e.target.checked }))
                      }
                      className="accent-[#174B2B]"
                    />
                    <span>Sample / Placeholder Rate</span>
                  </label>
                </div>
              </div>

              {/* Submit Actions */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#174B2B]/12">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-5 py-2.5 rounded-lg bg-white border border-[#174B2B]/20 text-sm font-semibold text-[#174B2B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct || uploadingImage}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#174B2B] text-white text-sm font-semibold hover:bg-[#123B22] disabled:opacity-60 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {savingProduct
                      ? 'Saving...'
                      : editingProductId
                      ? 'Save Changes'
                      : 'Add Product to Store'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
