import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Unsubscribe,
} from 'firebase/firestore';
import { DEFAULT_SOCIAL_LINKS, normalizeSocialHref } from '../components/SocialLinks';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BrandFontStyle,
  DonationConfig,
  DonationCurrency,
  SiteConfig,
  SiteVerificationConfig,
  SocialLinkItem,
  SocialPlatform,
  VerificationMetaAttr,
  VerificationMetaTag,
  VerificationScriptTag,
} from '../types/pottery';

const VALID_PLATFORMS: SocialPlatform[] = [
  'facebook',
  'instagram',
  'pinterest',
  'tiktok',
  'youtube',
  'x',
  'linkedin',
  'bluesky',
  'blog',
  'gumroad',
  'website',
];

const VALID_BRAND_FONTS: BrandFontStyle[] = [
  'Cinzel',
  'Playfair Display',
  'Cormorant Garamond',
  'Bodoni Moda',
  'Plus Jakarta Sans',
];

const VALID_DONATION_CURRENCIES: DonationCurrency[] = ['EUR', 'USD', 'GBP'];

export const DEFAULT_DONATION_CONFIG: DonationConfig = {
  enabled: true,
  paypalEmail: 'najibsn07@gmail.com',
  paypalLink: '',
  currency: 'EUR',
  titleOverride: '',
  subtitleOverride: '',
  presetAmounts: [10, 25, 50, 100],
};

export const DEFAULT_VERIFICATION_CONFIG: SiteVerificationConfig = {
  metaTags: [],
  externalScripts: [],
  adsenseClientId: '',
  adsTxtDraft: '',
};

export const LEGACY_LOGO_URLS = new Set([
  '/src/assets/images/dar_al_fakhar_logo_1795815171473.jpg',
  '/assets/aistudio/golden_secretpottery_fbb7dcba.png',
]);
export const DEFAULT_LOGO_URL =
  '/assets/aistudio/golden_secretpottery__1__09629dcd.png';

export const STATIC_INDEX_HTML_META_TAGS: VerificationMetaTag[] = [
  {
    id: 'static-profiton-domain-verification',
    label: 'ProfitOn',
    attr: 'name',
    key: 'profiton-domain-verification',
    content: '49ec8b16d64f0683cc2e99dc5fe09723709baa7289ae1db4d7f111005d1d05e2',
    enabled: true,
  },
];

export interface PublicSiteTheme {
  brandName: string;
  brandColor: string;
  primaryColor: string;
  accentColor: string;
  canvasColor: string;
  brandFont: BrandFontStyle;
  brandBold: boolean;
  logoUrl: string;
  heroImageUrl: string;
  workingHours: string;
  phoneDisplay: string;
  whatsappDigits: string;
  locationLine: string;
  heroKickerOverride: string;
  heroTitleOverride: string;
  heroSubtitleOverride: string;
  footerTaglineOverride: string;
  footerAddressOverride: string;
}

export interface PublicSiteConfigSnapshot {
  socialLinks: SocialLinkItem[];
  theme: PublicSiteTheme | null;
  donation: DonationConfig | null;
  verification: SiteVerificationConfig | null;
}

export interface SiteConfigCloudStatus {
  existsInCloud: boolean;
  hasTheme: boolean;
  hasDonation: boolean;
  hasVerification: boolean;
  errorMsg?: string;
}

function truncateUtf8Bytes(input: string, maxBytes: number): string {
  if (maxBytes <= 0 || !input) return '';
  if (input.length * 3 <= maxBytes) return input;
  const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  if (!encoder) return input.slice(0, maxBytes);
  let bytes = 0;
  let endIndex = 0;
  for (const char of input) {
    const charBytes = encoder.encode(char).length;
    if (bytes + charBytes > maxBytes) break;
    bytes += charBytes;
    endIndex += char.length;
  }
  return input.slice(0, endIndex);
}

function sanitizeString(value: unknown, maxLength: number, fallback = ''): string {
  if (typeof value !== 'string') return truncateUtf8Bytes(fallback, maxLength);
  return truncateUtf8Bytes(value, maxLength);
}

function sanitizeColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 30) : fallback;
}

function sanitizeBrandFont(value: unknown): BrandFontStyle {
  if (typeof value === 'string' && VALID_BRAND_FONTS.includes(value as BrandFontStyle)) {
    return value as BrandFontStyle;
  }
  return 'Cinzel';
}

function sanitizeHttpsUrlOrEmpty(value: unknown): string {
  if (typeof value !== 'string') return '';
  let trimmed = value.trim();
  if (!trimmed) return '';
  if (/^http:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed.slice(7)}`;
  } else if (!/^https:\/\//i.test(trimmed) && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString().slice(0, 300) : '';
  } catch {
    return '';
  }
}

export function extractPublicDonationConfig(
  raw?: Partial<DonationConfig> | null
): DonationConfig {
  const rawEmail = typeof raw?.paypalEmail === 'string' ? raw.paypalEmail.trim().slice(0, 160) : '';
  const validEmail =
    rawEmail === ''
      ? raw
        ? ''
        : DEFAULT_DONATION_CONFIG.paypalEmail
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
        ? rawEmail
        : DEFAULT_DONATION_CONFIG.paypalEmail;

  const currency: DonationCurrency =
    typeof raw?.currency === 'string' &&
    VALID_DONATION_CURRENCIES.includes(raw.currency as DonationCurrency)
      ? (raw.currency as DonationCurrency)
      : 'EUR';

  const amounts = Array.isArray(raw?.presetAmounts)
    ? raw.presetAmounts
        .map((n) => Math.round(Number(n) * 100) / 100)
        .filter((n) => Number.isFinite(n) && n > 0 && n <= 100000)
        .slice(0, 6)
    : [];

  return {
    enabled: typeof raw?.enabled === 'boolean' ? raw.enabled : DEFAULT_DONATION_CONFIG.enabled,
    paypalEmail: validEmail,
    paypalLink: sanitizeHttpsUrlOrEmpty(raw?.paypalLink),
    currency,
    titleOverride: sanitizeString(raw?.titleOverride, 200, ''),
    subtitleOverride: sanitizeString(raw?.subtitleOverride, 600, ''),
    presetAmounts: amounts.length > 0 ? amounts : [...DEFAULT_DONATION_CONFIG.presetAmounts],
  };
}

export function buildPaypalDonationUrl(
  donation: DonationConfig,
  amount: number,
  itemLabel = 'Soutien Atelier Dar Al-Fakhar'
): string {
  const cleanAmount =
    Number.isFinite(amount) && amount > 0 ? Math.round(amount * 100) / 100 : 0;
  const cleanLink = sanitizeHttpsUrlOrEmpty(donation.paypalLink);

  if (cleanLink) {
    try {
      const parsed = new URL(cleanLink);
      if (parsed.hostname.toLowerCase().includes('paypal.me')) {
        const segments = parsed.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
        if (segments.length === 1 && cleanAmount > 0) {
          return `${parsed.origin}/${segments[0]}/${cleanAmount}${donation.currency}`;
        }
      }
      return parsed.toString();
    } catch {
      return '';
    }
  }

  const email = donation.paypalEmail.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return '';
  }

  const params = new URLSearchParams({
    cmd: '_donations',
    business: email,
    currency_code: donation.currency || 'EUR',
    item_name: itemLabel.trim().slice(0, 120) || 'Soutien Atelier Dar Al-Fakhar',
    no_shipping: '1',
  });
  if (cleanAmount > 0) {
    params.set('amount', cleanAmount.toString());
  }
  return `https://www.paypal.com/cgi-bin/webscr?${params.toString()}`;
}

const META_KEY_REGEX = /^[a-zA-Z0-9_.:-]+$/;
const ADSENSE_ID_REGEX = /^ca-pub-[0-9]{10,20}$/;
const BLOCKED_META_KEYS = new Set([
  'http-equiv',
  'refresh',
  'content-security-policy',
  'viewport',
  'charset',
  'referrer',
  'robots',
  'googlebot',
]);

export function isValidVerificationMetaKey(key: string): boolean {
  const trimmed = key.trim();
  if (!trimmed || trimmed.length > 100) return false;
  if (BLOCKED_META_KEYS.has(trimmed.toLowerCase())) return false;
  return META_KEY_REGEX.test(trimmed);
}

export function normalizeAdsenseClientId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (ADSENSE_ID_REGEX.test(trimmed)) return trimmed;
  const match = trimmed.match(/ca-pub-[0-9]{10,20}/);
  return match ? match[0] : '';
}

export function isValidAdsenseClientId(value: string): boolean {
  return value === '' || ADSENSE_ID_REGEX.test(value);
}

export function parseVerificationMetaTag(
  rawInput: string
): { attr: VerificationMetaAttr; key: string; content: string } | null {
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 1000) return null;
  // Require a single <meta ...> element (never accept scripts or other tags).
  if (!/^<meta\s+[^>]+?\/?\s*>$/i.test(trimmed)) return null;

  const attrMatches = new Map<string, string>();
  const attrRegex = /([a-zA-Z][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null = attrRegex.exec(trimmed);
  while (match !== null) {
    const attrName = match[1].toLowerCase();
    const attrValue = (match[2] ?? match[3] ?? match[4] ?? '').trim();
    if (!attrMatches.has(attrName)) {
      attrMatches.set(attrName, attrValue);
    }
    match = attrRegex.exec(trimmed);
  }

  let attr: VerificationMetaAttr | null = null;
  let key = '';
  if (attrMatches.has('name') && attrMatches.get('name')) {
    attr = 'name';
    key = attrMatches.get('name') || '';
  } else if (attrMatches.has('property') && attrMatches.get('property')) {
    attr = 'property';
    key = attrMatches.get('property') || '';
  }

  if (!attr || !isValidVerificationMetaKey(key)) return null;
  const content = (attrMatches.get('content') || '').replace(/[<>]/g, '').trim().slice(0, 400);
  if (!content) return null;

  return { attr, key, content };
}

const VALID_CROSS_ORIGIN = new Set(['', 'anonymous', 'use-credentials']);
const SAFE_DATA_ATTR_NAME_REGEX = /^data-[a-z0-9][a-z0-9_-]{0,48}$/i;

export function isValidScriptHttpsUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500 || !trimmed.startsWith('https://')) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

export function normalizeScriptHttpsUrl(raw: string): string {
  let trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('//')) {
    trimmed = `https:${trimmed}`;
  }
  if (!isValidScriptHttpsUrl(trimmed)) return '';
  try {
    return new URL(trimmed).toString().slice(0, 500);
  } catch {
    return '';
  }
}

export function parseSafeDataAttrs(raw: string): { name: string; value: string }[] {
  const results: { name: string; value: string }[] = [];
  if (!raw || typeof raw !== 'string') return results;
  const trimmed = raw.trim();
  if (!trimmed) return results;
  const attrRegex =
    /(data-[a-z0-9][a-z0-9_-]{0,48})\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi;
  let match: RegExpExecArray | null = attrRegex.exec(trimmed);
  while (match !== null && results.length < 8) {
    const name = match[1].toLowerCase();
    const value = (match[2] ?? match[3] ?? match[4] ?? '')
      .replace(/[<>"'`]/g, '')
      .trim()
      .slice(0, 120);
    if (SAFE_DATA_ATTR_NAME_REGEX.test(name) && !results.some((r) => r.name === name)) {
      results.push({ name, value });
    }
    match = attrRegex.exec(trimmed);
  }
  return results;
}

export function serializeSafeDataAttrs(raw: string): string {
  const pairs = parseSafeDataAttrs(raw);
  const serialized = pairs.map((p) => `${p.name}="${p.value}"`).join(' ');
  return sanitizeString(serialized, 600, '');
}

export function parseExternalScriptTag(rawInput: string): {
  src: string;
  async: boolean;
  defer: boolean;
  crossOrigin: '' | 'anonymous' | 'use-credentials';
  extraAttrs: string;
} | null {
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 2000) return null;

  // Allow only a single external <script ...></script> or <script ... /> with empty/whitespace body.
  const tagMatch = trimmed.match(/^<script\b([^>]*?)(?:\/>|>\s*<\/script>)$/i);
  if (!tagMatch) return null;

  const attrChunk = tagMatch[1] || '';
  const attrMap = new Map<string, string>();
  const attrRegex = /([a-zA-Z][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null = attrRegex.exec(attrChunk);
  while (match !== null) {
    const key = match[1].toLowerCase();
    const value = (match[2] ?? match[3] ?? match[4] ?? '').trim();
    if (!attrMap.has(key)) {
      attrMap.set(key, value);
    }
    match = attrRegex.exec(attrChunk);
  }

  const rawSrc = attrMap.get('src') || '';
  const src = normalizeScriptHttpsUrl(rawSrc);
  if (!src) return null;

  // Detect standalone boolean attributes (async / defer) safely after stripping quoted values.
  const stripped = attrChunk.replace(/=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+)/g, '');
  const hasAsync = attrMap.has('async') || /\basync\b/i.test(stripped);
  const hasDefer = attrMap.has('defer') || /\bdefer\b/i.test(stripped);

  const rawCross = (attrMap.get('crossorigin') || '').toLowerCase();
  const crossOrigin: '' | 'anonymous' | 'use-credentials' = VALID_CROSS_ORIGIN.has(rawCross)
    ? (rawCross as '' | 'anonymous' | 'use-credentials')
    : '';

  const dataPairs: string[] = [];
  attrMap.forEach((value, key) => {
    if (SAFE_DATA_ATTR_NAME_REGEX.test(key) && dataPairs.length < 8) {
      const cleanVal = value.replace(/[<>"'`]/g, '').trim().slice(0, 120);
      dataPairs.push(`${key}="${cleanVal}"`);
    }
  });

  return {
    src,
    async: hasAsync,
    defer: hasDefer,
    crossOrigin,
    extraAttrs: sanitizeString(dataPairs.join(' '), 600, ''),
  };
}

export function extractPublicVerificationConfig(
  raw?: Partial<SiteVerificationConfig> | null
): SiteVerificationConfig {
  const rawTags = Array.isArray(raw?.metaTags) ? raw.metaTags : [];
  const metaTags: VerificationMetaTag[] = [];

  for (let idx = 0; idx < rawTags.length && metaTags.length < 20; idx += 1) {
    const item = rawTags[idx] as Partial<VerificationMetaTag> | undefined;
    if (!item || typeof item !== 'object') continue;
    const attr: VerificationMetaAttr = item.attr === 'property' ? 'property' : 'name';
    const key = typeof item.key === 'string' ? sanitizeString(item.key.trim(), 100, '') : '';
    const content =
      typeof item.content === 'string'
        ? sanitizeString(item.content.replace(/[<>]/g, '').trim(), 400, '')
        : '';
    if (!isValidVerificationMetaKey(key) || !content) continue;
    const safeId =
      typeof item.id === 'string'
        ? sanitizeString(item.id.replace(/[^a-zA-Z0-9_-]/g, '-'), 80, '')
        : '';
    metaTags.push({
      id: safeId || `meta-${idx + 1}`,
      label: sanitizeString(item.label, 80, key),
      attr,
      key,
      content,
      enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
    });
  }

  const rawScripts = Array.isArray(raw?.externalScripts) ? raw.externalScripts : [];
  const externalScripts: VerificationScriptTag[] = [];

  for (let idx = 0; idx < rawScripts.length && externalScripts.length < 10; idx += 1) {
    const item = rawScripts[idx] as Partial<VerificationScriptTag> | undefined;
    if (!item || typeof item !== 'object') continue;
    const src = typeof item.src === 'string' ? normalizeScriptHttpsUrl(item.src) : '';
    if (!src) continue;
    const safeId =
      typeof item.id === 'string'
        ? sanitizeString(item.id.replace(/[^a-zA-Z0-9_-]/g, '-'), 80, '')
        : '';
    const cross =
      typeof item.crossOrigin === 'string' && VALID_CROSS_ORIGIN.has(item.crossOrigin)
        ? (item.crossOrigin as '' | 'anonymous' | 'use-credentials')
        : '';
    const fallbackLabel = (() => {
      try {
        return new URL(src).hostname;
      } catch {
        return `script-${idx + 1}`;
      }
    })();
    externalScripts.push({
      id: safeId || `script-${idx + 1}`,
      label: sanitizeString(item.label, 80, fallbackLabel),
      src: sanitizeString(src, 500, ''),
      async: typeof item.async === 'boolean' ? item.async : true,
      defer: typeof item.defer === 'boolean' ? item.defer : false,
      crossOrigin: cross,
      extraAttrs:
        typeof item.extraAttrs === 'string' ? serializeSafeDataAttrs(item.extraAttrs) : '',
      enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
    });
  }

  const adsenseClientId =
    typeof raw?.adsenseClientId === 'string'
      ? normalizeAdsenseClientId(raw.adsenseClientId)
      : '';

  return {
    metaTags,
    externalScripts,
    adsenseClientId: isValidAdsenseClientId(adsenseClientId) ? adsenseClientId : '',
    adsTxtDraft: sanitizeString(raw?.adsTxtDraft, 4000, ''),
  };
}

export async function compressDataUrlIfNeeded(
  url: string,
  maxChars = 280_000,
  maxDim = 1200
): Promise<string> {
  if (!url || url.length <= maxChars) return url;
  if (!url.startsWith('data:image/') || typeof document === 'undefined') {
    return url.slice(0, maxChars);
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = Math.min(maxDim / width, maxDim / height);
          width = Math.max(1, Math.round(width * scale));
          height = Math.max(1, Math.round(height * scale));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(url.slice(0, maxChars));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const qualities = [0.82, 0.7, 0.58];
        for (const q of qualities) {
          const compressed = canvas.toDataURL('image/jpeg', q);
          if (compressed.length <= maxChars) {
            resolve(compressed);
            return;
          }
        }
        resolve(canvas.toDataURL('image/jpeg', 0.45).slice(0, maxChars));
      } catch {
        resolve(url.slice(0, maxChars));
      }
    };
    img.onerror = () => resolve(url.slice(0, maxChars));
    img.src = url;
  });
}

function sanitizeSocialLinksPayload(links: SocialLinkItem[]): SocialLinkItem[] {
  return links.slice(0, 20).map((item, idx) => {
    const platform: SocialPlatform = VALID_PLATFORMS.includes(item.platform)
      ? item.platform
      : 'website';
    const rawId = sanitizeString(
      (item.id || `social-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '-'),
      80,
      `social-${idx + 1}`
    );
    const normalizedUrl =
      normalizeSocialHref(item.url || '', platform) || (item.url || '').trim();
    return {
      id: rawId || `social-${idx + 1}`,
      platform,
      label: sanitizeString((item.label || platform).trim(), 80, platform),
      url: sanitizeString(normalizedUrl, 300, ''),
      enabled: Boolean(item.enabled),
    };
  });
}

export function extractPublicSiteTheme(config: Partial<SiteConfig>): PublicSiteTheme {
  return {
    brandName: sanitizeString(config.brandName, 120, 'Dar Al-Fakhar'),
    brandColor: sanitizeColor(config.brandColor, '#B5482A'),
    primaryColor: sanitizeColor(config.primaryColor, '#163B70'),
    accentColor: sanitizeColor(config.accentColor, '#1D5C42'),
    canvasColor: sanitizeColor(config.canvasColor, '#FAF8F4'),
    brandFont: sanitizeBrandFont(config.brandFont),
    brandBold: typeof config.brandBold === 'boolean' ? config.brandBold : true,
    logoUrl: (() => {
      const cleaned = sanitizeString(config.logoUrl, 350_000, '').trim();
      return !cleaned || LEGACY_LOGO_URLS.has(cleaned)
        ? DEFAULT_LOGO_URL
        : cleaned;
    })(),
    heroImageUrl: sanitizeString(config.heroImageUrl, 350_000, ''),
    workingHours: sanitizeString(config.workingHours, 160, ''),
    phoneDisplay: sanitizeString(config.phoneDisplay, 60, ''),
    whatsappDigits: sanitizeString(config.whatsappDigits, 40, ''),
    locationLine: sanitizeString(config.locationLine, 160, ''),
    heroKickerOverride: sanitizeString(config.heroKickerOverride, 200, ''),
    heroTitleOverride: sanitizeString(config.heroTitleOverride, 240, ''),
    heroSubtitleOverride: sanitizeString(config.heroSubtitleOverride, 600, ''),
    footerTaglineOverride: sanitizeString(config.footerTaglineOverride, 240, ''),
    footerAddressOverride: sanitizeString(config.footerAddressOverride, 240, ''),
  };
}

export function subscribePublicSiteConfig(
  onData: (snapshot: PublicSiteConfigSnapshot) => void,
  onCloudStatus?: (status: SiteConfigCloudStatus) => void
): Unsubscribe {
  const path = 'siteConfig/public';
  return onSnapshot(
    doc(db, 'siteConfig', 'public'),
    (snap) => {
      if (!snap.exists()) {
        onCloudStatus?.({
          existsInCloud: false,
          hasTheme: false,
          hasDonation: false,
          hasVerification: false,
        });
        return;
      }
      const data = snap.data() as {
        socialLinks?: unknown;
        theme?: unknown;
        donation?: unknown;
        verification?: unknown;
      };
      const socialLinks = Array.isArray(data.socialLinks)
        ? sanitizeSocialLinksPayload(data.socialLinks as SocialLinkItem[])
        : DEFAULT_SOCIAL_LINKS;
      const hasTheme =
        typeof data.theme === 'object' &&
        data.theme !== null &&
        !Array.isArray(data.theme);
      const theme = hasTheme
        ? extractPublicSiteTheme(data.theme as Partial<SiteConfig>)
        : null;
      const hasDonation =
        typeof data.donation === 'object' &&
        data.donation !== null &&
        !Array.isArray(data.donation);
      const donation = hasDonation
        ? extractPublicDonationConfig(data.donation as Partial<DonationConfig>)
        : null;
      const hasVerification =
        typeof data.verification === 'object' &&
        data.verification !== null &&
        !Array.isArray(data.verification);
      const verification = hasVerification
        ? extractPublicVerificationConfig(
            data.verification as Partial<SiteVerificationConfig>
          )
        : null;

      onCloudStatus?.({
        existsInCloud: true,
        hasTheme,
        hasDonation,
        hasVerification,
      });
      onData({ socialLinks, theme, donation, verification });
    },
    (error) => {
      console.warn('Public siteConfig subscription notice:', error.message);
      onCloudStatus?.({
        existsInCloud: false,
        hasTheme: false,
        hasDonation: false,
        hasVerification: false,
        errorMsg: error.message,
      });
      void path;
    }
  );
}

export async function savePublicSiteConfig(
  config: SiteConfig,
  adminEmail: string
): Promise<{
  socialLinks: SocialLinkItem[];
  theme: PublicSiteTheme;
  donation: DonationConfig;
  verification: SiteVerificationConfig;
}> {
  const path = 'siteConfig/public';
  const [safeLogoUrl, safeHeroImageUrl] = await Promise.all([
    compressDataUrlIfNeeded(config.logoUrl || '', 280_000, 600),
    compressDataUrlIfNeeded(config.heroImageUrl || '', 300_000, 1200),
  ]);

  const socialLinks = sanitizeSocialLinksPayload(
    config.socialLinks ?? DEFAULT_SOCIAL_LINKS
  );
  const theme = extractPublicSiteTheme({
    ...config,
    logoUrl: safeLogoUrl,
    heroImageUrl: safeHeroImageUrl,
  });
  const donation = extractPublicDonationConfig(config.donation ?? DEFAULT_DONATION_CONFIG);
  const verification = extractPublicVerificationConfig(
    config.verification ?? DEFAULT_VERIFICATION_CONFIG
  );

  const ref = doc(db, 'siteConfig', 'public');
  const payload = {
    socialLinks,
    theme,
    donation,
    verification,
    updatedAt: serverTimestamp(),
    updatedBy: sanitizeString(adminEmail.trim(), 160, ''),
  };

  try {
    await setDoc(ref, payload);
    return { socialLinks, theme, donation, verification };
  } catch (error) {
    const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
    const byteLen = (s: string) => (encoder ? encoder.encode(s).length : s.length);
    let existingKeys: string[] | string = 'unavailable';
    let diffKeys: string[] | string = 'unavailable';
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const existingData = snap.data() as Record<string, unknown>;
        existingKeys = Object.keys(existingData);
        const norm = (v: unknown): string => {
          if (v === null || typeof v !== 'object') return JSON.stringify(v);
          if (Array.isArray(v)) return `[${v.map(norm).join(',')}]`;
          const rec = v as Record<string, unknown>;
          return `{${Object.keys(rec)
            .sort()
            .map((k) => `${JSON.stringify(k)}:${norm(rec[k])}`)
            .join(',')}}`;
        };
        const changed: string[] = ['updatedAt'];
        for (const k of ['socialLinks', 'theme', 'donation', 'verification', 'updatedBy']) {
          const nextVal = (payload as Record<string, unknown>)[k];
          if (norm(nextVal) !== norm(existingData[k])) changed.push(k);
        }
        diffKeys = changed;
      } else {
        existingKeys = 'not-found';
        diffKeys = 'create';
      }
    } catch {
      existingKeys = 'read-failed';
    }
    const m0 = verification.metaTags[0];
    const s0 = verification.externalScripts?.[0];
    const errorCode =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code: unknown }).code)
        : 'unknown';
    const themeLimits: Record<string, number> = {
      brandName: 120,
      brandColor: 30,
      primaryColor: 30,
      accentColor: 30,
      canvasColor: 30,
      brandFont: 60,
      logoUrl: 350000,
      heroImageUrl: 350000,
      workingHours: 160,
      phoneDisplay: 60,
      whatsappDigits: 40,
      locationLine: 160,
      heroKickerOverride: 200,
      heroTitleOverride: 240,
      heroSubtitleOverride: 600,
      footerTaglineOverride: 240,
      footerAddressOverride: 240,
    };
    const themeBad: string[] = [];
    for (const [k, max] of Object.entries(themeLimits)) {
      const v = (theme as unknown as Record<string, unknown>)[k];
      if (typeof v !== 'string' || byteLen(v) > max) {
        themeBad.push(`${k}:${typeof v}:${typeof v === 'string' ? byteLen(v) : -1}`);
      }
    }
    if (typeof theme.brandBold !== 'boolean') {
      themeBad.push(`brandBold:${typeof theme.brandBold}`);
    }
    const diag = {
      errorCode,
      existingKeys,
      diffKeys,
      updatedByBytes: byteLen(payload.updatedBy),
      socialCount: socialLinks.length,
      social0Keys: socialLinks[0] ? Object.keys(socialLinks[0]) : [],
      social0IdOk:
        !socialLinks[0] ||
        (byteLen(socialLinks[0].id) >= 1 && byteLen(socialLinks[0].id) <= 80),
      social0PlatformOk:
        !socialLinks[0] ||
        (byteLen(socialLinks[0].platform) >= 1 &&
          byteLen(socialLinks[0].platform) <= 30),
      social0LabelBytes: socialLinks[0] ? byteLen(socialLinks[0].label) : 0,
      social0UrlBytes: socialLinks[0] ? byteLen(socialLinks[0].url) : 0,
      social0EnabledType: socialLinks[0] ? typeof socialLinks[0].enabled : 'none',
      themeKeyCount: Object.keys(theme).length,
      themeBad,
      donationKeys: Object.keys(donation),
      donationEnabledType: typeof donation.enabled,
      donationCurrency: donation.currency,
      donationEmailOk:
        donation.paypalEmail === '' ||
        (byteLen(donation.paypalEmail) >= 5 &&
          byteLen(donation.paypalEmail) <= 160 &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donation.paypalEmail)),
      donationLinkOk:
        donation.paypalLink === '' ||
        (byteLen(donation.paypalLink) > 8 &&
          byteLen(donation.paypalLink) <= 300 &&
          donation.paypalLink.startsWith('https://')),
      donationPreset0Ok:
        donation.presetAmounts.length >= 1 &&
        donation.presetAmounts.length <= 6 &&
        donation.presetAmounts[0] > 0 &&
        donation.presetAmounts[0] <= 100000,
      verifyKeys: Object.keys(verification),
      verifyMetaCount: verification.metaTags.length,
      meta0: m0
        ? {
            keys: Object.keys(m0),
            idBytes: typeof m0.id === 'string' ? byteLen(m0.id) : -1,
            labelBytes: typeof m0.label === 'string' ? byteLen(m0.label) : -1,
            attr: m0.attr,
            keyBytes: typeof m0.key === 'string' ? byteLen(m0.key) : -1,
            keyOk: typeof m0.key === 'string' && META_KEY_REGEX.test(m0.key),
            contentBytes: typeof m0.content === 'string' ? byteLen(m0.content) : -1,
            enabledType: typeof m0.enabled,
          }
        : null,
      verifyScriptCount: verification.externalScripts?.length ?? 0,
      script0: s0
        ? {
            keys: Object.keys(s0),
            idOk:
              typeof s0.id === 'string' &&
              byteLen(s0.id) >= 1 &&
              byteLen(s0.id) <= 80 &&
              /^[a-zA-Z0-9_-]+$/.test(s0.id),
            labelBytes: typeof s0.label === 'string' ? byteLen(s0.label) : -1,
            srcBytes: typeof s0.src === 'string' ? byteLen(s0.src) : -1,
            srcHttps: typeof s0.src === 'string' && s0.src.startsWith('https://'),
            srcHasNewline: typeof s0.src === 'string' && /[\r\n]/.test(s0.src),
            asyncType: typeof s0.async,
            deferType: typeof s0.defer,
            crossOk:
              typeof s0.crossOrigin === 'string' &&
              VALID_CROSS_ORIGIN.has(s0.crossOrigin),
            extraBytes:
              typeof s0.extraAttrs === 'string' ? byteLen(s0.extraAttrs) : -1,
            enabledType: typeof s0.enabled,
          }
        : null,
      verifyAdsenseOk: isValidAdsenseClientId(verification.adsenseClientId),
      verifyAdsTxtBytes: byteLen(verification.adsTxtDraft),
    };
    const baseMsg = error instanceof Error ? error.message : String(error);
    handleFirestoreError(
      new Error(`${baseMsg} [diag:${JSON.stringify(diag)}]`),
      OperationType.WRITE,
      path
    );
  }
}

export async function savePublicSocialLinks(
  socialLinks: SocialLinkItem[],
  adminEmail: string
): Promise<SocialLinkItem[]> {
  const path = 'siteConfig/public';
  const sanitized = sanitizeSocialLinksPayload(socialLinks);
  try {
    await setDoc(
      doc(db, 'siteConfig', 'public'),
      {
        socialLinks: sanitized,
        updatedAt: serverTimestamp(),
        updatedBy: adminEmail.trim().slice(0, 160),
      },
      { merge: true }
    );
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
