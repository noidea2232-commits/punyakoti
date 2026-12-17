import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { products as SEED_PRODUCTS } from './src/data/products.ts';
import type { CategorySlug, Product, ProductVariant, WeightUnit } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const IS_VERCEL = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);

const DATA_DIR = IS_VERCEL
  ? path.join('/tmp', 'punyakoti-data')
  : path.resolve(__dirname, 'data');
const CATALOG_FILE = path.join(DATA_DIR, 'catalog.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const UPLOADS_DIR = IS_VERCEL
  ? path.join('/tmp', 'punyakoti-uploads')
  : path.resolve(__dirname, 'uploads');
const DIST_DIR = path.resolve(__dirname, 'dist');

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const VALID_CATEGORIES = new Set<Exclude<CategorySlug, 'all'>>([
  'rice-and-grains',
  'millets',
  'oils',
  'jaggery',
  'ghee',
  'pink-salt',
  'other',
]);

const VALID_WEIGHTS = new Set<WeightUnit>([
  '250 g',
  '500 g',
  '1 kg',
  '2 kg',
  '5 kg',
  '500 ml',
  '1 litre',
]);

const VALID_STOCK_STATUSES = new Set<Product['stockStatus']>([
  'In Stock',
  'Out of Stock',
  'Seasonal Harvest',
]);

const VALID_SOURCING_METHODS = new Set<Product['sourcingMethod']>([
  'Direct from Farmers',
  'Direct Gaushala Sourcing',
  'APMC Mandi',
  'Direct Sourcing',
]);

interface StoredAdminRecord {
  phoneNormalized: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

interface TokenPayload {
  sub: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  adminPhone?: string;
}

function ensureStorageDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function writeFileAtomic(targetPath: string, content: string | Buffer): void {
  const tmpPath = `${targetPath}.tmp-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmpPath, content);
  fs.renameSync(tmpPath, targetPath);
}

function loadCatalog(): Product[] {
  ensureStorageDirs();
  if (!fs.existsSync(CATALOG_FILE)) {
    writeFileAtomic(CATALOG_FILE, JSON.stringify(SEED_PRODUCTS, null, 2));
    return [...SEED_PRODUCTS];
  }
  try {
    const raw = fs.readFileSync(CATALOG_FILE, 'utf8');
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as Product[];
    }
  } catch {
    // Fallback to seed if corrupted JSON is ever encountered
  }
  return [...SEED_PRODUCTS];
}

function saveCatalog(items: Product[]): void {
  ensureStorageDirs();
  writeFileAtomic(CATALOG_FILE, JSON.stringify(items, null, 2));
}

function normalizePhone(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

function maskPhone(normalized: string): string {
  if (!normalized) return '';
  if (normalized.length <= 4) return normalized;
  return `${'*'.repeat(normalized.length - 4)}${normalized.slice(-4)}`;
}

function constantTimeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function getEnvAdminCredentials(): { phoneNormalized: string; password: string } | null {
  const rawPhone = process.env.ADMIN_PHONE?.trim() ?? '';
  const rawPassword = process.env.ADMIN_PASSWORD ?? '';
  const phoneNormalized = normalizePhone(rawPhone);
  if (phoneNormalized.length >= 10 && rawPassword.length >= 6) {
    return { phoneNormalized, password: rawPassword };
  }
  return null;
}

function loadStoredAdmin(): StoredAdminRecord | null {
  if (!fs.existsSync(ADMIN_FILE)) return null;
  try {
    const raw = fs.readFileSync(ADMIN_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminRecord>;
    if (
      typeof parsed.phoneNormalized === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.passwordHash === 'string'
    ) {
      return {
        phoneNormalized: parsed.phoneNormalized,
        salt: parsed.salt,
        passwordHash: parsed.passwordHash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
      };
    }
  } catch {
    return null;
  }
  return null;
}

function getActiveAdminStatus(): {
  configured: boolean;
  usingEnv: boolean;
  phoneNormalized: string;
} {
  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    return {
      configured: true,
      usingEnv: true,
      phoneNormalized: envCreds.phoneNormalized,
    };
  }
  const stored = loadStoredAdmin();
  if (stored) {
    return {
      configured: true,
      usingEnv: false,
      phoneNormalized: stored.phoneNormalized,
    };
  }
  return {
    configured: false,
    usingEnv: false,
    phoneNormalized: '',
  };
}

function issueToken(phoneNormalized: string): string {
  const payload: TokenPayload = {
    sub: phoneNormalized,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifyToken(authHeader: unknown): TokenPayload | null {
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const bufProvided = Buffer.from(providedSig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');
  if (bufProvided.length !== bufExpected.length) return null;
  if (!crypto.timingSafeEqual(bufProvided, bufExpected)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (typeof payload.sub !== 'string' || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;

    const status = getActiveAdminStatus();
    if (!status.configured || !constantTimeEqualStrings(payload.sub, status.phoneNormalized)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

const authAttempts = new Map<string, { count: number; resetAt: number }>();

function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = authAttempts.get(ip);
  if (!existing || now > existing.resetAt) {
    authAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (existing.count >= 15) {
    return false;
  }
  existing.count += 1;
  return true;
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const payload = verifyToken(req.headers.authorization);
  if (!payload) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to the Admin Portal.' });
    return;
  }
  req.adminPhone = payload.sub;
  next();
}

function cleanText(val: unknown, fallback = '', maxLen = 400): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function isAllowedImageUrl(url: string): boolean {
  return (
    url.startsWith('/uploads/') ||
    url.startsWith('/src/assets/') ||
    url.startsWith('/assets/') ||
    url.startsWith('https://')
  );
}

function parseVariants(rawVariants: unknown): ProductVariant[] | null {
  if (!Array.isArray(rawVariants) || rawVariants.length === 0 || rawVariants.length > 10) {
    return null;
  }
  const seen = new Set<string>();
  const normalized: ProductVariant[] = [];

  for (const entry of rawVariants) {
    if (!entry || typeof entry !== 'object') return null;
    const item = entry as Record<string, unknown>;
    const label = item.label as WeightUnit;
    if (!VALID_WEIGHTS.has(label) || seen.has(label)) {
      return null;
    }
    seen.add(label);

    let price: number | null = null;
    if (item.price !== null && item.price !== undefined && item.price !== '') {
      const numeric = Number(item.price);
      if (!Number.isFinite(numeric) || numeric <= 0 || numeric > 500000) {
        return null;
      }
      price = Math.round(numeric * 100) / 100;
    }

    normalized.push({
      label,
      price,
      inStock: Boolean(item.inStock),
    });
  }
  return normalized;
}

function validateAndBuildProduct(
  body: Record<string, unknown>,
  existing?: Product,
  catalog?: Product[]
): { product?: Product; error?: string } {
  const name = cleanText(body.name, existing?.name ?? '', 120);
  if (name.length < 2) {
    return { error: 'Product name must be at least 2 characters.' };
  }

  const nameKn = cleanText(body.nameKn, existing?.nameKn ?? name, 140) || name;
  const category = (body.category ?? existing?.category) as Exclude<CategorySlug, 'all'>;
  if (!VALID_CATEGORIES.has(category)) {
    return { error: 'Please select a valid category.' };
  }

  const description = cleanText(body.description, existing?.description ?? '', 800);
  if (description.length < 5) {
    return { error: 'Please enter a short product description.' };
  }
  const descriptionKn =
    cleanText(body.descriptionKn, existing?.descriptionKn ?? description, 900) || description;

  const image = cleanText(body.image, existing?.image ?? '', 400);
  if (!isAllowedImageUrl(image)) {
    return { error: 'Please upload a product image or choose a valid store photo.' };
  }

  const variants = parseVariants(body.variants ?? existing?.variants);
  if (!variants) {
    return { error: 'Please provide at least one valid pack size variant.' };
  }

  const available = body.available !== undefined ? Boolean(body.available) : (existing?.available ?? true);

  let stockStatus = (body.stockStatus ?? existing?.stockStatus ?? (available ? 'In Stock' : 'Out of Stock')) as Product['stockStatus'];
  if (!VALID_STOCK_STATUSES.has(stockStatus)) {
    stockStatus = available ? 'In Stock' : 'Out of Stock';
  }
  if (!available && stockStatus === 'In Stock') {
    stockStatus = 'Out of Stock';
  }

  const firstPriced =
    variants.find((v) => v.inStock && v.price !== null) ??
    variants.find((v) => v.price !== null) ??
    variants[0];

  let price: number | null = firstPriced?.price ?? null;
  if (body.price === null) {
    price = firstPriced?.price ?? null;
  } else if (typeof body.price === 'number' && Number.isFinite(body.price) && body.price > 0) {
    price = Math.round(body.price * 100) / 100;
  }

  const sourcingLocation =
    cleanText(body.sourcingLocation, existing?.sourcingLocation ?? 'Karnataka Farmers', 140) ||
    'Karnataka Farmers';
  const sourcingLocationKn =
    cleanText(body.sourcingLocationKn, existing?.sourcingLocationKn ?? sourcingLocation, 160) ||
    sourcingLocation;

  const rawMethod = (body.sourcingMethod ?? existing?.sourcingMethod ?? 'Direct from Farmers') as Product['sourcingMethod'];
  const sourcingMethod = VALID_SOURCING_METHODS.has(rawMethod) ? rawMethod : 'Direct from Farmers';
  const methodKnMap: Record<Product['sourcingMethod'], string> = {
    'Direct from Farmers': 'ರೈತರಿಂದ ನೇರವಾಗಿ',
    'Direct Gaushala Sourcing': 'ನೇರ ಗೋಶಾಲೆ ಸಂಗ್ರಹಣೆ',
    'APMC Mandi': 'ಎಪಿಎಂಸಿ ಮಂಡಿ',
    'Direct Sourcing': 'ನೇರ ಸಂಗ್ರಹಣೆ',
  };

  const sourcingMethodKn =
    cleanText(body.sourcingMethodKn, existing?.sourcingMethodKn ?? methodKnMap[sourcingMethod], 120) ||
    methodKnMap[sourcingMethod];

  const unit = cleanText(
    body.unit,
    existing?.unit ?? (variants.some((v) => v.label.includes('ml') || v.label.includes('litre')) ? 'ml / litre' : 'g / kg'),
    30
  );

  const isSamplePrice =
    body.isSamplePrice !== undefined ? Boolean(body.isSamplePrice) : (existing?.isSamplePrice ?? false);
  const featured =
    body.featured !== undefined ? Boolean(body.featured) : (existing?.featured ?? false);
  const bestSeller =
    body.bestSeller !== undefined ? Boolean(body.bestSeller) : Boolean(existing?.bestSeller);
  const newArrival =
    body.newArrival !== undefined ? Boolean(body.newArrival) : Boolean(existing?.newArrival);

  let id = existing?.id ?? '';
  let slug = existing?.slug ?? '';
  if (!existing) {
    const baseSlug = slugify(name) || `product-${Date.now()}`;
    const existingIds = new Set((catalog ?? []).map((p) => p.id));
    const existingSlugs = new Set((catalog ?? []).map((p) => p.slug));
    let candidate = baseSlug;
    let suffix = 2;
    while (existingIds.has(candidate) || existingSlugs.has(candidate)) {
      candidate = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    id = candidate;
    slug = candidate;
  }

  return {
    product: {
      id,
      name,
      nameKn,
      slug,
      category,
      description,
      descriptionKn,
      image,
      price,
      isSamplePrice,
      variants,
      unit,
      stockStatus,
      available,
      sourcingLocation,
      sourcingLocationKn,
      sourcingMethod,
      sourcingMethodKn,
      featured,
      bestSeller,
      newArrival,
    },
  };
}

function detectImageExtension(buffer: Buffer, mimeType: string): 'jpg' | 'png' | 'webp' | null {
  const isJpeg =
    buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if ((mimeType === 'image/jpeg' || mimeType === 'image/jpg') && isJpeg) return 'jpg';
  if (mimeType === 'image/png' && isPng) return 'png';
  if (mimeType === 'image/webp' && isWebp) return 'webp';
  return null;
}

export async function createApp(options: { includeStatic?: boolean } = {}): Promise<express.Express> {
  ensureStorageDirs();
  loadCatalog();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '6mb' }));

  const uploadsMiddleware = express.static(UPLOADS_DIR, {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=604800');
    },
  });
  app.use('/uploads', uploadsMiddleware);
  app.use('/api/uploads', uploadsMiddleware);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/products', (_req, res) => {
    const items = loadCatalog();
    res.json({
      products: items,
      count: items.length,
    });
  });

  app.get('/api/admin/status', (req, res) => {
    const status = getActiveAdminStatus();
    const tokenPayload = verifyToken(req.headers.authorization);
    const catalog = loadCatalog();

    res.json({
      configured: status.configured,
      usingEnv: status.usingEnv,
      authenticated: Boolean(tokenPayload),
      maskedPhone: status.configured ? maskPhone(status.phoneNormalized) : '',
      productCount: catalog.length,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes and try again.' });
      return;
    }

    const currentStatus = getActiveAdminStatus();
    if (currentStatus.configured) {
      res.status(409).json({ error: 'Admin account is already configured. Please sign in.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const phoneNormalized = normalizePhone(body.phone);
    const password = typeof body.password === 'string' ? body.password : '';

    if (phoneNormalized.length < 10 || phoneNormalized.length > 15) {
      res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    const record: StoredAdminRecord = {
      phoneNormalized,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    writeFileAtomic(ADMIN_FILE, JSON.stringify(record, null, 2));

    const token = issueToken(phoneNormalized);
    res.status(201).json({
      token,
      maskedPhone: maskPhone(phoneNormalized),
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
      return;
    }

    const currentStatus = getActiveAdminStatus();
    if (!currentStatus.configured) {
      res.status(400).json({ error: 'Admin account is not set up yet.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const phoneNormalized = normalizePhone(body.phone);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!phoneNormalized || !password) {
      res.status(400).json({ error: 'Phone number and password are required.' });
      return;
    }

    let valid = false;
    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      const phoneMatches = constantTimeEqualStrings(phoneNormalized, envCreds.phoneNormalized);
      const passMatches = constantTimeEqualStrings(password, envCreds.password);
      valid = phoneMatches && passMatches;
    } else {
      const stored = loadStoredAdmin();
      if (stored) {
        const phoneMatches = constantTimeEqualStrings(phoneNormalized, stored.phoneNormalized);
        const computedHex = hashPassword(password, stored.salt);
        const storedBuf = Buffer.from(stored.passwordHash, 'hex');
        const computedBuf = Buffer.from(computedHex, 'hex');
        const passMatches =
          storedBuf.length === computedBuf.length && crypto.timingSafeEqual(storedBuf, computedBuf);
        valid = phoneMatches && passMatches;
      }
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid phone number or password.' });
      return;
    }

    const token = issueToken(currentStatus.phoneNormalized);
    res.json({
      token,
      maskedPhone: maskPhone(currentStatus.phoneNormalized),
    });
  });

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Upload a valid JPG, PNG, or WebP image file.' });
      return;
    }

    const mimeType = match[1];
    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image size must be 4 MB or less.' });
      return;
    }

    const ext = detectImageExtension(buffer, mimeType);
    if (!ext) {
      res.status(400).json({ error: 'File contents do not match a valid JPG, PNG, or WebP image.' });
      return;
    }

    const safeFileName = `prod-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, safeFileName);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid file destination.' });
      return;
    }

    ensureStorageDirs();
    writeFileAtomic(resolvedTarget, buffer);

    res.status(201).json({
      url: `/uploads/${safeFileName}`,
    });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const catalog = loadCatalog();
    const body = (req.body ?? {}) as Record<string, unknown>;
    const built = validateAndBuildProduct(body, undefined, catalog);

    if (built.error || !built.product) {
      res.status(400).json({ error: built.error ?? 'Invalid product details.' });
      return;
    }

    const updated = [built.product, ...catalog];
    saveCatalog(updated);

    res.status(201).json({
      product: built.product,
      products: updated,
    });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const productId = cleanText(req.params.id, '', 100);
    const catalog = loadCatalog();
    const idx = catalog.findIndex((p) => p.id === productId);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const built = validateAndBuildProduct(body, catalog[idx], catalog);
    if (built.error || !built.product) {
      res.status(400).json({ error: built.error ?? 'Invalid product details.' });
      return;
    }

    const updated = [...catalog];
    updated[idx] = built.product;
    saveCatalog(updated);

    res.json({
      product: built.product,
      products: updated,
    });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const productId = cleanText(req.params.id, '', 100);
    const catalog = loadCatalog();
    const existing = catalog.find((p) => p.id === productId);
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const updated = catalog.filter((p) => p.id !== productId);
    saveCatalog(updated);

    res.json({
      deletedId: productId,
      products: updated,
    });
  });

  if (options.includeStatic !== false && !IS_VERCEL) {
    let mountedVite = false;
    if (!IS_PRODUCTION) {
      try {
        const { createServer: createViteServer } = await import('vite');
        const vite = await createViteServer({
          server: { middlewareMode: true },
          appType: 'spa',
        });
        app.use(vite.middlewares);
        mountedVite = true;
      } catch {
        mountedVite = false;
      }
    }

    if (!mountedVite) {
      app.use(express.static(DIST_DIR));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
          next();
          return;
        }
        res.sendFile(path.join(DIST_DIR, 'index.html'));
      });
    }
  }

  return app;
}

const isMainModule =
  !IS_VERCEL &&
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  createApp({ includeStatic: true })
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`PunyaKoti Organic Storefront + Admin API running on http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
