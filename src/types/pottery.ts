export type LanguageCode = 'fr' | 'ar' | 'en' | 'es' | 'it' | 'pt' | 'de' | 'ru' | 'zh';

export type PotteryCategory =
  | 'all'
  | 'safi'
  | 'terracotta'
  | 'tableware';

export type GalleryViewMode = 'spotlight' | 'grid';

export type StorePage = 'home' | 'shop' | 'product';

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
  colorName?: string;
  dimensions: string;
  priceEur: number;
  swatchHex: string;
  image?: string;
  stock: number;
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
  isPublished?: boolean;
  sortOrder?: number;
  editionNote: LocalizedText;
  variants: PotteryVariant[];
  createdAt?: unknown;
  updatedAt?: unknown;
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

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'pinterest'
  | 'tiktok'
  | 'youtube'
  | 'x'
  | 'linkedin'
  | 'bluesky'
  | 'blog'
  | 'gumroad'
  | 'website';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  enabled: boolean;
}

export type DonationCurrency = 'EUR' | 'USD' | 'GBP';

export interface DonationConfig {
  enabled: boolean;
  paypalEmail: string;
  paypalLink: string;
  currency: DonationCurrency;
  titleOverride: string;
  subtitleOverride: string;
  presetAmounts: number[];
}

export type VerificationMetaAttr = 'name' | 'property';

export interface VerificationMetaTag {
  id: string;
  label: string;
  attr: VerificationMetaAttr;
  key: string;
  content: string;
  enabled: boolean;
}

export interface VerificationScriptTag {
  id: string;
  label: string;
  src: string;
  async: boolean;
  defer: boolean;
  crossOrigin: '' | 'anonymous' | 'use-credentials';
  extraAttrs: string;
  enabled: boolean;
}

export interface SiteVerificationConfig {
  metaTags: VerificationMetaTag[];
  externalScripts?: VerificationScriptTag[];
  adsenseClientId: string;
  adsTxtDraft: string;
}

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
  socialLinks?: SocialLinkItem[];
  donation?: DonationConfig;
  verification?: SiteVerificationConfig;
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

export type PaymentMethod = 'paypal' | 'card' | 'bank_transfer';

export type TransferCurrency = 'EUR' | 'MAD' | 'USD' | 'GBP';

export type OrderStatus =
  | 'Awaiting Payment'
  | 'Awaiting Bank Transfer Verification'
  | 'Payment Confirmed'
  | 'Payment Rejected'
  | 'Order Processing'
  | 'Shipped'
  | 'Completed'
  | 'Cancelled';

export interface BankSettings {
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  rib: string;
  iban: string;
  swiftBic: string;
  bankAddress: string;
  acceptedCurrencies: TransferCurrency[];
  paypalLink?: string;
  paypalEmail?: string;
  cardPaymentLink?: string;
  cardProviderName?: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface OrderLineItem {
  pieceId: string;
  variantId: string;
  title: string;
  variantLabel: string;
  colorName?: string;
  swatchHex?: string;
  image?: string;
  unitPriceEur: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  currency: TransferCurrency;
  subtotalEur: number;
  shippingEur: number;
  totalEur: number;
  amountToTransfer: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  cityCountry: string;
  paymentReference: string;
  receiptFileName: string;
  receiptDataUrl: string;
  rejectionReason: string;
  items: OrderLineItem[];
  language: LanguageCode;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface OrderAuditLog {
  id: string;
  previousStatus: OrderStatus;
  newStatus: OrderStatus;
  actorEmail: string;
  note: string;
  emailSent: boolean;
  createdAt: unknown;
}

export interface NewsletterSubscriberRecord {
  id: string;
  email: string;
  language: string;
  source: string;
  createdAt: unknown;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface AppointmentRecord {
  id: string;
  bookingRef: string;
  fullName: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  channel: string;
  notes: string;
  language: string;
  status: AppointmentStatus;
  createdAt: unknown;
  updatedAt: unknown;
}

