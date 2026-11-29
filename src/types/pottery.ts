export type LanguageCode = 'fr' | 'ar' | 'en' | 'es' | 'it' | 'pt' | 'de' | 'ru' | 'zh';

export type PotteryCategory =
  | 'all'
  | 'fez'
  | 'tamegroute'
  | 'safi'
  | 'terracotta'
  | 'tableware';

export type GalleryViewMode = 'spotlight' | 'grid';

export type SortOrder = 'featured' | 'price-asc' | 'price-desc';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  shortCode: string;
  dir: 'ltr' | 'rtl';
}

export interface LocalizedText {
  fr: string;
  ar: string;
  en: string;
  es: string;
  it: string;
  pt: string;
  de: string;
  ru: string;
  zh: string;
}

export interface PotteryVariant {
  id: string;
  label: LocalizedText;
  dimensions: string;
  priceEur: number;
  swatchHex: string;
}

export interface PotteryPiece {
  id: string;
  slug: string;
  category: Exclude<PotteryCategory, 'all'>;
  image: string;
  accentHex: string;
  originCity: string;
  clayType: LocalizedText;
  technique: LocalizedText;
  motifName: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  craftStory: LocalizedText;
  inStock: boolean;
  editionNote: LocalizedText;
  variants: PotteryVariant[];
}

export interface CartItem {
  pieceId: string;
  variantId: string;
  quantity: number;
}

export type BrandFontStyle =
  | 'Cinzel'
  | 'Playfair Display'
  | 'Cormorant Garamond'
  | 'Bodoni Moda'
  | 'Plus Jakarta Sans';

export interface SiteConfig {
  brandName: string;
  logoUrl: string;
  heroImageUrl: string;
  brandColor: string;
  primaryColor: string;
  accentColor: string;
  canvasColor: string;
  brandFont: BrandFontStyle;
  brandBold: boolean;
  workingHours: string;
  phoneDisplay: string;
  whatsappDigits: string;
  locationLine: string;
  heroKickerOverride: string;
  heroTitleOverride: string;
  heroSubtitleOverride: string;
  footerTaglineOverride: string;
  footerAddressOverride: string;
  priceOverrides: Record<string, number>;
  isPublished: boolean;
}

export interface AppointmentBooking {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  channel: string;
  notes: string;
  createdAt: string;
}
