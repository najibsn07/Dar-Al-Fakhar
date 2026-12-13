import {
  doc,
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
  SocialLinkItem,
  SocialPlatform,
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
}

export interface SiteConfigCloudStatus {
  existsInCloud: boolean;
  hasTheme: boolean;
  hasDonation: boolean;
  errorMsg?: string;
}

function sanitizeString(value: unknown, maxLength: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback.slice(0, maxLength);
  return value.slice(0, maxLength);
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
    const rawId = (item.id || `social-${idx + 1}`)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 80);
    const normalizedUrl =
      normalizeSocialHref(item.url || '', platform) || (item.url || '').trim();
    return {
      id: rawId || `social-${idx + 1}`,
      platform,
      label: (item.label || platform).trim().slice(0, 80),
      url: normalizedUrl.slice(0, 300),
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
    logoUrl: sanitizeString(config.logoUrl, 350_000, ''),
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
        onCloudStatus?.({ existsInCloud: false, hasTheme: false, hasDonation: false });
        return;
      }
      const data = snap.data() as {
        socialLinks?: unknown;
        theme?: unknown;
        donation?: unknown;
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

      onCloudStatus?.({ existsInCloud: true, hasTheme, hasDonation });
      onData({ socialLinks, theme, donation });
    },
    (error) => {
      console.warn('Public siteConfig subscription notice:', error.message);
      onCloudStatus?.({
        existsInCloud: false,
        hasTheme: false,
        hasDonation: false,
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

  try {
    await setDoc(doc(db, 'siteConfig', 'public'), {
      socialLinks,
      theme,
      donation,
      updatedAt: serverTimestamp(),
      updatedBy: adminEmail.trim().slice(0, 160),
    });
    return { socialLinks, theme, donation };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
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
