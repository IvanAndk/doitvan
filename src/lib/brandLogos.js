const BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
    ? import.meta.env.BASE_URL
    : '/';
const NORMALIZED_BASE = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;

export function getBundledLogoUrl(logoId) {
  return `${NORMALIZED_BASE}logos/${logoId}.webp`;
}

// Ordered from specific compound brands (ShopeePay, GoPay, blu) to broader names (Shopee, Gojek, BCA).
const RAW_BRAND_CATALOG = [
  { id: 'kopi-kenangan', name: 'Kopi Kenangan', category: 'Makan', logo: 'kopi-kenangan', keywords: ['kopi kenangan', 'kenangan coffee', 'kenangan'] },
  { id: 'fore', name: 'Fore Coffee', category: 'Makan', logo: 'fore', keywords: ['fore coffee', 'fore'] },
  { id: 'janji-jiwa', name: 'Janji Jiwa', category: 'Makan', logo: 'janji-jiwa', keywords: ['janji jiwa', 'jiwa toast', 'jiwa\\+'] },
  { id: 'tomoro', name: 'Tomoro Coffee', category: 'Makan', logo: 'tomoro', keywords: ['tomoro coffee', 'tomoro'] },
  { id: 'starbucks', name: 'Starbucks', category: 'Makan', logo: 'starbucks', keywords: ['starbucks', 'sbux'] },
  { id: 'hokben', name: 'HokBen', category: 'Makan', logo: 'hokben', keywords: ['hokben', 'hoka hoka bento'] },
  { id: 'mcd', name: "McDonald's", category: 'Makan', logo: 'mcd', keywords: ['mcdonald', 'mcdonalds', 'mcd'] },
  { id: 'kfc', name: 'KFC', category: 'Makan', logo: 'kfc', keywords: ['kfcku', 'kfc'] },

  { id: 'kai', name: 'KAI', category: 'Transport', logo: 'kai', keywords: ['kereta api', 'access by kai', 'tiket kai', 'kai', 'whoosh', 'krl', 'commuter'] },
  { id: 'mrt', name: 'MRT Jakarta', category: 'Transport', logo: 'mrt', keywords: ['mymrt', 'mrt jakarta', 'mrt'] },
  { id: 'bluebird', name: 'Bluebird', category: 'Transport', logo: 'bluebird', keywords: ['mybluebird', 'bluebird', 'blue bird'] },
  { id: 'gopay', name: 'GoPay', category: 'Belanja', logo: 'gopay', keywords: ['gopay', 'go pay'] },
  { id: 'gojek', name: 'Gojek', category: 'Transport', logo: 'gojek', keywords: ['gojek', 'goride', 'gocar', 'gofood', 'gosend'] },
  { id: 'grab', name: 'Grab', category: 'Transport', logo: 'grab', keywords: ['grabfood', 'grabcar', 'grabbike', 'grab'] },
  { id: 'pertamina', name: 'Pertamina', category: 'Transport', logo: 'pertamina', keywords: ['mypertamina', 'pertamina', 'pertamax', 'pertalite', 'spbu', 'bensin', 'bbm'] },
  { id: 'shell', name: 'Shell', category: 'Transport', logo: 'shell', keywords: ['shell'] },
  { id: 'traveloka', name: 'Traveloka', category: 'Transport', logo: 'traveloka', keywords: ['traveloka'] },
  { id: 'tiket', name: 'tiket.com', category: 'Transport', logo: 'tiket', keywords: ['tiket\\.com', 'tiketcom'] },

  { id: 'shopeepay', name: 'ShopeePay', category: 'Belanja', logo: 'shopeepay', keywords: ['shopeepay', 'shopee pay', 'spay'] },
  { id: 'shopee', name: 'Shopee', category: 'Belanja', logo: 'shopee', keywords: ['shopeefood', 'shopee'] },
  { id: 'tokopedia', name: 'Tokopedia', category: 'Belanja', logo: 'tokopedia', keywords: ['tokopedia', 'tokped'] },
  { id: 'tiktok', name: 'TikTok Shop', category: 'Belanja', logo: 'tiktok', keywords: ['tiktok shop', 'tiktok'] },
  { id: 'lazada', name: 'Lazada', category: 'Belanja', logo: 'lazada', keywords: ['lazada'] },
  { id: 'blibli', name: 'Blibli', category: 'Belanja', logo: 'blibli', keywords: ['blibli'] },
  { id: 'indomaret', name: 'Indomaret', category: 'Belanja', logo: 'indomaret', keywords: ['klik indomaret', 'indomaret'] },
  { id: 'alfamart', name: 'Alfamart', category: 'Belanja', logo: 'alfamart', keywords: ['alfagift', 'alfamart', 'alfamidi'] },
  { id: 'superindo', name: 'Super Indo', category: 'Belanja', logo: 'superindo', keywords: ['superindo', 'super indo'] },
  { id: 'uniqlo', name: 'UNIQLO', category: 'Belanja', logo: 'uniqlo', keywords: ['uniqlo'] },
  { id: 'intel', name: 'Intel', category: 'Belanja', logo: 'intel', keywords: ['intel'] },
  { id: 'halodoc', name: 'Halodoc', category: 'Belanja', logo: 'halodoc', keywords: ['halodoc'] },

  { id: 'im3', name: 'IM3 Indosat', category: 'Tagihan', logo: 'im3', keywords: ['myim3', 'im3', 'indosat'] },
  { id: 'indihome', name: 'IndiHome', category: 'Tagihan', logo: 'indihome', keywords: ['indihome'] },
  { id: 'telkomsel', name: 'Telkomsel', category: 'Tagihan', logo: 'telkomsel', keywords: ['mytelkomsel', 'telkomsel', 'kartu halo', 'by\\.u', 'simpati'] },
  { id: 'xl', name: 'XL Axiata', category: 'Tagihan', logo: 'xl', keywords: ['myxl', 'xl axiata', 'xl prioritas', 'xl'] },
  { id: 'biznet', name: 'Biznet', category: 'Tagihan', logo: 'biznet', keywords: ['mybiznet', 'biznet'] },
  { id: 'pln', name: 'PLN Listrik', category: 'Tagihan', logo: 'pln', keywords: ['pln mobile', 'pln', 'listrik', 'token listrik'] },
  { id: 'bpjs', name: 'BPJS Kesehatan', category: 'Tagihan', logo: 'bpjs', keywords: ['mobile jkn', 'bpjs'] },
  { id: 'google-one', name: 'Google One', category: 'Tagihan', logo: 'google-one', keywords: ['google one', 'google workspace'] },
  { id: 'icloud', name: 'iCloud+', category: 'Tagihan', logo: 'icloud', keywords: ['icloud'] },
  { id: 'apple', name: 'Apple', category: 'Belanja', logo: 'apple', keywords: ['app store', 'apple music', 'apple one', 'apple'] },
  { id: 'chatgpt', name: 'ChatGPT', category: 'Tagihan', logo: 'chatgpt', keywords: ['chatgpt', 'openai'] },

  { id: 'netflix', name: 'Netflix', category: 'Hiburan', logo: 'netflix', keywords: ['netflix'] },
  { id: 'spotify', name: 'Spotify', category: 'Hiburan', logo: 'spotify', keywords: ['spotify'] },
  { id: 'youtube', name: 'YouTube', category: 'Hiburan', logo: 'youtube', keywords: ['youtube', 'yt premium'] },
  { id: 'disney', name: 'Disney+', category: 'Hiburan', logo: 'disney', keywords: ['disney\\+', 'disney plus', 'hotstar', 'disney'] },
  { id: 'vidio', name: 'Vidio', category: 'Hiburan', logo: 'vidio', keywords: ['vidio'] },

  { id: 'blu', name: 'blu by BCA', category: 'Lainnya', logo: 'blu', keywords: ['blu by bca', 'bca digital', 'blu'] },
  { id: 'bca', name: 'BCA', category: 'Lainnya', logo: 'bca', keywords: ['mybca', 'bca mobile', 'klikbca', 'bbca', 'bca'] },
  { id: 'mandiri', name: 'Bank Mandiri', category: 'Lainnya', logo: 'mandiri', keywords: ['livin', 'bank mandiri', 'bmri', 'mandiri'] },
  { id: 'bri', name: 'BRI', category: 'Lainnya', logo: 'bri', keywords: ['brimo', 'bank bri', 'bbri', 'bri'] },
  { id: 'bni', name: 'BNI', category: 'Lainnya', logo: 'bni', keywords: ['wondr', 'bank bni', 'bbni', 'bni'] },
  { id: 'jago', name: 'Bank Jago', category: 'Lainnya', logo: 'jago', keywords: ['bank jago', 'jago'] },
  { id: 'seabank', name: 'SeaBank', category: 'Lainnya', logo: 'seabank', keywords: ['seabank', 'sea bank'] },
  { id: 'krom', name: 'Krom', category: 'Lainnya', logo: 'krom', keywords: ['krom bank', 'krom'] },
  { id: 'ovo', name: 'OVO', category: 'Lainnya', logo: 'ovo', keywords: ['ovo'] },
  { id: 'bibit', name: 'Bibit', category: 'Lainnya', logo: 'bibit', keywords: ['bibit'] },
  { id: 'dana', name: 'DANA', category: 'Lainnya', logo: 'dana', keywords: ['dana indonesia', 'dompet dana', 'saldo dana', 'top up dana', 'qris dana', 'aplikasi dana'] },
  { id: 'stockbit', name: 'Stockbit', category: 'Lainnya', logo: 'stockbit', keywords: ['stockbit'] },
  { id: 'bareksa', name: 'Bareksa', category: 'Lainnya', logo: 'bareksa', keywords: ['bareksa'] },
  { id: 'pluang', name: 'Pluang', category: 'Lainnya', logo: 'pluang', keywords: ['pluang'] },
  { id: 'emas', name: 'Emas / Pegadaian', category: 'Lainnya', logo: 'emas', keywords: ['emas antam', 'antam', 'antm', 'logam mulia', 'pegadaian', 'emas'] },
  { id: 'tlkm', name: 'Telkom Indonesia', category: 'Lainnya', logo: 'tlkm', keywords: ['tlkm', 'telkom indonesia'] },
  { id: 'btc', name: 'Bitcoin', category: 'Lainnya', logo: 'btc', keywords: ['bitcoin', 'btc', 'crypto', 'kripto'] },
];

export const BRAND_CATALOG = RAW_BRAND_CATALOG.map((b) => ({
  ...b,
  logoUrl: getBundledLogoUrl(b.logo),
  matcher: new RegExp(`(?:^|[^a-z0-9])(${b.keywords.join('|')})(?=$|[^a-z0-9])`, 'i'),
}));

export const QUICK_MERCHANT_CHIPS = [
  { label: 'Kopi Kenangan', brandId: 'kopi-kenangan', category: 'Makan' },
  { label: 'Fore Coffee', brandId: 'fore', category: 'Makan' },
  { label: 'Tiket KAI', brandId: 'kai', category: 'Transport' },
  { label: 'Gojek', brandId: 'gojek', category: 'Transport' },
  { label: 'MyPertamina', brandId: 'pertamina', category: 'Transport' },
  { label: 'Indomaret', brandId: 'indomaret', category: 'Belanja' },
  { label: 'Alfamart', brandId: 'alfamart', category: 'Belanja' },
  { label: 'Pulsa IM3', brandId: 'im3', category: 'Tagihan' },
  { label: 'PLN Listrik', brandId: 'pln', category: 'Tagihan' },
  { label: 'Netflix', brandId: 'netflix', category: 'Hiburan' },
  { label: 'Spotify', brandId: 'spotify', category: 'Hiburan' },
];

export function resolveBrand(input = {}) {
  const {
    brandId,
    logoUrl,
    note = '',
    category = '',
    type = 'expense',
    name = '',
    ticker = '',
    kind = '',
    id = '',
  } = input;

  if (brandId) {
    const exact = BRAND_CATALOG.find((b) => b.id === brandId);
    if (exact) return { ...exact, isRealLogo: true };
  }

  if (
    String(id).toLowerCase() === 'dana' ||
    String(name).trim().toLowerCase() === 'dana'
  ) {
    const danaBrand = BRAND_CATALOG.find((b) => b.id === 'dana');
    if (danaBrand) return { ...danaBrand, isRealLogo: true };
  }

  if (logoUrl) {
    return {
      id: `custom-logo-${logoUrl}`,
      name: note || name || category || 'Brand',
      logoUrl,
      isRealLogo: true,
    };
  }

  const haystack = `${note} ${name} ${ticker} ${id}`.toLowerCase().trim();
  if (haystack) {
    for (const brand of BRAND_CATALOG) {
      if (brand.matcher.test(haystack)) {
        return { ...brand, isRealLogo: true };
      }
    }
  }

  if (ticker) {
    return {
      id: `ticker-${ticker}`,
      name: name || ticker,
      bg: '#0F5C4A',
      fg: '#FFFFFF',
      text: ticker.slice(0, 4).toUpperCase(),
      isRealLogo: false,
    };
  }

  if (kind) {
    const kindColors = {
      Saham: { bg: '#003D79', fg: '#FFFFFF', text: 'SHM' },
      'Reksa Dana': { bg: '#0F5C4A', fg: '#FFFFFF', text: 'RD' },
      'Logam Mulia': { bg: '#C69214', fg: '#FFFFFF', text: 'AU' },
      SBN: { bg: '#1D4ED8', fg: '#FFFFFF', text: 'SBN' },
      Kripto: { bg: '#F7931A', fg: '#FFFFFF', text: 'KR' },
      Deposito: { bg: '#0E7490', fg: '#FFFFFF', text: 'DEP' },
      Properti: { bg: '#5B3FD9', fg: '#FFFFFF', text: 'PRP' },
    };
    if (kindColors[kind]) {
      return { id: `kind-${kind}`, name: kind, ...kindColors[kind], isRealLogo: false };
    }
  }

  if (type === 'transfer') {
    return { id: 'cat-transfer', name: 'Transfer', bg: '#EBF3F9', fg: '#005BAC', glyph: 'swap', isRealLogo: false };
  }
  if (type === 'income') {
    return { id: 'cat-income', name: category || 'Pemasukan', bg: '#E6F5F0', fg: '#0F5C4A', glyph: 'in', isRealLogo: false };
  }

  const categoryFallback = {
    Makan: { bg: '#FFF3E8', fg: '#C84B0F', glyph: 'bowl' },
    Transport: { bg: '#EBF3FC', fg: '#005BAC', glyph: 'fuel' },
    Belanja: { bg: '#FDECEC', fg: '#B3261E', glyph: 'bag' },
    Tagihan: { bg: '#FFF8D6', fg: '#8A5A00', glyph: 'bolt' },
    Hiburan: { bg: '#F3EEFF', fg: '#5B3FD9', glyph: 'play' },
  };

  return {
    id: `cat-${category || 'other'}`,
    name: category || 'Transaksi',
    isRealLogo: false,
    ...(categoryFallback[category] || { bg: '#EFECE6', fg: '#45423B', glyph: 'bag' }),
  };
}

const LIVE_LOGO_CACHE_KEY = 'doitvan:realLogoCache:v1';
const GENERIC_NON_BRAND_WORDS = new Set([
  'makan', 'siang', 'malam', 'pagi', 'sarapan', 'warteg', 'warung', 'kopi',
  'nasi', 'ayam', 'bakso', 'mie', 'soto', 'parkir', 'tol', 'gaji', 'bulanan',
  'bonus', 'freelance', 'proyek', 'tabungan', 'tunai', 'dompet', 'kas',
  'tagihan', 'cicilan', 'air', 'pdam', 'belanja', 'sayur', 'buah', 'pasar',
]);

let memoryLogoCache = null;
const inflightLookups = new Map();

function readLogoCache() {
  if (memoryLogoCache) return memoryLogoCache;
  try {
    const raw = localStorage.getItem(LIVE_LOGO_CACHE_KEY);
    memoryLogoCache = raw ? JSON.parse(raw) : {};
  } catch {
    memoryLogoCache = {};
  }
  return memoryLogoCache;
}

function writeLogoCache(key, value) {
  const cache = readLogoCache();
  cache[key] = value;
  try {
    localStorage.setItem(LIVE_LOGO_CACHE_KEY, JSON.stringify(cache));
  } catch {}
}

export function extractBrandSearchQuery(rawText) {
  const cleaned = String(rawText || '')
    .replace(/\b(qris|pembayaran|bayar|beli|tiket|langganan|top\s*up|isi\s+saldo|pulsa|paket\s*data|saham|transfer|dari|ke|di)\b/gi, ' ')
    .replace(/[^A-Za-z0-9+.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length < 3) return '';
  const words = cleaned.split(' ').filter((w) => w.length >= 2);
  if (words.length === 0) return '';
  if (words.every((w) => GENERIC_NON_BRAND_WORDS.has(w.toLowerCase()))) return '';
  return words.slice(0, 3).join(' ');
}

export async function lookupLiveBrandLogo(rawText) {
  const query = extractBrandSearchQuery(rawText);
  if (!query || typeof fetch === 'undefined') return null;

  const cacheKey = query.toLowerCase();
  const cache = readLogoCache();
  if (cacheKey in cache) {
    return cache[cacheKey] || null;
  }

  if (inflightLookups.has(cacheKey)) {
    return inflightLookups.get(cacheKey);
  }

  const promise = (async () => {
    try {
      const firstWord = cacheKey.split(' ')[0];
      if (firstWord.length < 3) return null;

      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
        query
      )}&country=id&entity=software&limit=4`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();

      const hit = (data.results || []).find((r) => {
        const title = `${r.trackName || ''} ${r.sellerName || ''}`.toLowerCase();
        return title.includes(firstWord);
      });

      const art = hit?.artworkUrl100 || null;
      writeLogoCache(cacheKey, art || '');
      return art;
    } catch {
      return null;
    } finally {
      inflightLookups.delete(cacheKey);
    }
  })();

  inflightLookups.set(cacheKey, promise);
  return promise;
}
