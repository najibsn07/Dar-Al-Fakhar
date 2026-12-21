/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight, CheckCircle2, Heart, Mail, Pencil, Shield } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useContentProtection } from './hooks/useContentProtection';
import { useVerificationTags } from './hooks/useVerificationTags';
import { AppointmentSection } from './components/AppointmentSection';
import { CartDrawer } from './components/CartDrawer';
import { DonationSection } from './components/DonationSection';
import { DynamicGallery } from './components/DynamicGallery';
import { EditorPanel } from './components/EditorPanel';
import { Header } from './components/Header';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ResilientImage } from './components/ResilientImage';
import { ShopPage } from './components/ShopPage';
import { DEFAULT_SOCIAL_LINKS, SocialLinks } from './components/SocialLinks';
import { HERO_IMAGE, POTTERY_COLLECTION } from './data/pottery';
import { DONATION_TRANSLATIONS } from './i18n/donationTranslations';
import { LANGUAGES, TRANSLATIONS } from './i18n/translations';
import {
  EMPTY_BANK_SETTINGS,
  subscribeBankSettings,
} from './services/bankOrdersService';
import { subscribePublishedProducts } from './services/productsService';
import {
  DEFAULT_DONATION_CONFIG,
  DEFAULT_LOGO_URL,
  DEFAULT_VERIFICATION_CONFIG,
  LEGACY_DEFAULT_LOGO_URL,
  PublicSiteTheme,
  subscribePublicSiteConfig,
} from './services/siteConfigService';
import {
  addNewsletterSubscriber,
  isValidSubscriberEmail,
} from './services/subscribersService';
import {
  BankSettings,
  CartItem,
  DonationConfig,
  GalleryViewMode,
  LanguageCode,
  PotteryCategory,
  PotteryPiece,
  SiteConfig,
  SiteVerificationConfig,
  SocialLinkItem,
  StorePage,
} from './types/pottery';

const STORAGE_LANG_KEY = 'dar_al_fakhar_lang';
const STORAGE_CART_KEY = 'dar_al_fakhar_cart';
const STORAGE_CONFIG_KEY = 'dar_al_fakhar_site_config_v3';
const STORAGE_NEWSLETTER_KEY = 'dar_al_fakhar_newsletter_v1';

const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: 'Dar Al-Fakhar',
  logoUrl: DEFAULT_LOGO_URL,
  heroImageUrl: HERO_IMAGE,
  brandColor: '#B5482A',
  primaryColor: '#163B70',
  accentColor: '#1D5C42',
  canvasColor: '#FAF8F4',
  brandFont: 'Cinzel',
  brandBold: true,
  workingHours: 'Monday – Saturday · 09:30 AM to 06:30 PM (Morocco GMT)',
  phoneDisplay: '+212 610 15 44 13',
  whatsappDigits: '00212610154413',
  locationLine: 'Bab Chaaba, Safi · Marrakech, Morocco',
  heroKickerOverride: '',
  heroTitleOverride: '',
  heroSubtitleOverride: '',
  footerTaglineOverride: '',
  footerAddressOverride: '',
  socialLinks: DEFAULT_SOCIAL_LINKS,
  donation: DEFAULT_DONATION_CONFIG,
  verification: DEFAULT_VERIFICATION_CONFIG,
  priceOverrides: {},
  isPublished: false,
};

function detectEditorHost(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname.toLowerCase();
  return (
    import.meta.env.DEV ||
    host.includes('ais-dev-') ||
    host === 'localhost' ||
    host === '127.0.0.1'
  );
}

function getInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY) as LanguageCode | null;
    if (saved && saved in TRANSLATIONS) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'fr';
}

function getInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage access errors
  }
  return [];
}

function getInitialSiteConfig(): SiteConfig {
  try {
    const raw =
      localStorage.getItem(STORAGE_CONFIG_KEY) ??
      localStorage.getItem('dar_al_fakhar_site_config_v2');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SiteConfig>;
      return {
        ...DEFAULT_SITE_CONFIG,
        ...parsed,
        logoUrl:
          !parsed.logoUrl || parsed.logoUrl.trim() === LEGACY_DEFAULT_LOGO_URL
            ? DEFAULT_LOGO_URL
            : parsed.logoUrl,
        primaryColor: parsed.primaryColor || DEFAULT_SITE_CONFIG.primaryColor,
        accentColor: parsed.accentColor || DEFAULT_SITE_CONFIG.accentColor,
        canvasColor: parsed.canvasColor || DEFAULT_SITE_CONFIG.canvasColor,
        socialLinks: Array.isArray(parsed.socialLinks)
          ? parsed.socialLinks.map((item) =>
              item.id === 'social-bluesky' &&
              item.url?.trim() === 'https://bsky.app/profile/tutofree.bsky.social'
                ? { ...item, url: 'https://bsky.app/profile/digitproduct.bsky.social' }
                : item
            )
          : DEFAULT_SOCIAL_LINKS,
        donation: parsed.donation
          ? {
              ...DEFAULT_DONATION_CONFIG,
              ...parsed.donation,
              paypalEmail:
                parsed.donation.paypalEmail ?? DEFAULT_DONATION_CONFIG.paypalEmail,
              presetAmounts:
                Array.isArray(parsed.donation.presetAmounts) &&
                parsed.donation.presetAmounts.length > 0
                  ? parsed.donation.presetAmounts
                  : DEFAULT_DONATION_CONFIG.presetAmounts,
            }
          : DEFAULT_DONATION_CONFIG,
        verification: parsed.verification
          ? {
              ...DEFAULT_VERIFICATION_CONFIG,
              ...parsed.verification,
              metaTags: Array.isArray(parsed.verification.metaTags)
                ? parsed.verification.metaTags
                : [],
              externalScripts: Array.isArray(parsed.verification.externalScripts)
                ? parsed.verification.externalScripts
                : [],
            }
          : DEFAULT_VERIFICATION_CONFIG,
      };
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_SITE_CONFIG;
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(getInitialLanguage);
  const [cart, setCart] = useState<CartItem[]>(getInitialCart);
  const [cartOpen, setCartOpen] = useState(false);

  // Storefront Multi-Page Navigation State
  const [activePage, setActivePage] = useState<StorePage>('home');
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(undefined);
  const [shopCategory, setShopCategory] = useState<PotteryCategory>('all');
  const [viewMode, setViewMode] = useState<GalleryViewMode>('grid');

  const [siteConfig, setSiteConfig] = useState<SiteConfig>(getInitialSiteConfig);
  const [cloudSocialLinks, setCloudSocialLinks] = useState<SocialLinkItem[] | null>(null);
  const [cloudSiteTheme, setCloudSiteTheme] = useState<PublicSiteTheme | null>(null);
  const [cloudDonationConfig, setCloudDonationConfig] = useState<DonationConfig | null>(null);
  const [cloudVerificationConfig, setCloudVerificationConfig] =
    useState<SiteVerificationConfig | null>(null);
  const [socialCloudSynced, setSocialCloudSynced] = useState(false);
  const [themeCloudSynced, setThemeCloudSynced] = useState(false);
  const [donationCloudSynced, setDonationCloudSynced] = useState(false);
  const [verificationCloudSynced, setVerificationCloudSynced] = useState(false);
  const [socialCloudChecked, setSocialCloudChecked] = useState(false);
  const [socialCloudError, setSocialCloudError] = useState<string | null>(null);
  const [pieces, setPieces] = useState<PotteryPiece[]>(POTTERY_COLLECTION);
  const [bankSettings, setBankSettings] = useState<BankSettings>(EMPTY_BANK_SETTINGS);

  const [isEditorHost] = useState<boolean>(detectEditorHost);
  const [publishedUnlocked, setPublishedUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('edit') === '1' || params.get('admin') === '1';
  });
  const [editorOpenRequest, setEditorOpenRequest] = useState<{
    tab:
      | 'style'
      | 'content'
      | 'items'
      | 'contact'
      | 'bank'
      | 'social'
      | 'donation'
      | 'verification'
      | 'subscribers'
      | 'appointments';
    nonce: number;
  } | null>(null);

  // Footer newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const contentProtectedNotice = useContentProtection();
  useVerificationTags(siteConfig.verification);

  const t = TRANSLATIONS[language];
  const langMeta = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = langMeta.dir;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // Ignore storage access errors
    }
  }, [language, langMeta.dir]);

  useEffect(() => {
    const canvas = siteConfig.canvasColor || '#FAF8F4';
    const root = document.documentElement;
    root.style.setProperty('--theme-primary', siteConfig.primaryColor || '#163B70');
    root.style.setProperty('--theme-accent', siteConfig.accentColor || '#1D5C42');
    root.style.setProperty('--theme-canvas', canvas);
    root.style.backgroundColor = canvas;
    document.body.style.backgroundColor = canvas;
  }, [siteConfig.primaryColor, siteConfig.accentColor, siteConfig.canvasColor]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage access errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(siteConfig));
    } catch {
      // Ignore storage access errors
    }
  }, [siteConfig]);

  // Subscribe to published products catalog in Firestore (falls back cleanly to initial catalog)
  useEffect(() => {
    const unsubscribe = subscribePublishedProducts(({ products }) => {
      if (products.length > 0) {
        setPieces(products);
      }
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to administrator-configured bank details in Firestore
  useEffect(() => {
    const unsubscribe = subscribeBankSettings(setBankSettings);
    return () => unsubscribe();
  }, []);

  // Subscribe to administrator-published storefront configuration (social links, theme, donations & verification) in Firestore
  useEffect(() => {
    const unsubscribe = subscribePublicSiteConfig(
      ({ socialLinks, theme, donation, verification }) => {
        setCloudSocialLinks(socialLinks);
        if (theme) {
          setCloudSiteTheme(theme);
        }
        if (donation) {
          setCloudDonationConfig(donation);
        }
        if (verification) {
          setCloudVerificationConfig(verification);
        }
        setSocialCloudChecked(true);
        setSocialCloudError(null);
        setSiteConfig((prev) => ({
          ...prev,
          ...(theme ?? {}),
          ...(donation ? { donation } : {}),
          ...(verification ? { verification } : {}),
          socialLinks,
        }));
      },
      ({ existsInCloud, hasTheme, hasDonation, hasVerification, errorMsg }) => {
        setSocialCloudSynced(existsInCloud);
        setThemeCloudSynced(hasTheme);
        setDonationCloudSynced(hasDonation);
        setVerificationCloudSynced(hasVerification);
        setSocialCloudChecked(true);
        setSocialCloudError(errorMsg ?? null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Owner shortcut Ctrl+Shift+E to unlock/lock admin panel on published domain
  useEffect(() => {
    function handleShortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setPublishedUnlocked((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const activeProduct = useMemo(() => {
    if (!selectedPieceId) return null;
    return pieces.find((p) => p.id === selectedPieceId) ?? pieces[0] ?? null;
  }, [selectedPieceId, pieces]);

  const relatedProducts = useMemo(() => {
    if (!activeProduct) return [];
    return pieces
      .filter((p) => p.id !== activeProduct.id)
      .sort((a, b) =>
        a.category === activeProduct.category && b.category !== activeProduct.category
          ? -1
          : b.category === activeProduct.category && a.category !== activeProduct.category
            ? 1
            : 0
      )
      .slice(0, 3);
  }, [activeProduct, pieces]);

  const handleNavigatePage = (page: StorePage, sectionId?: string) => {
    setActivePage(page);
    if (page === 'shop') {
      setShopCategory('all');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (page === 'home') {
      if (sectionId && sectionId !== 'top') {
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleOpenProduct = (piece: PotteryPiece, initialVariantId?: string) => {
    setSelectedPieceId(piece.id);
    setSelectedVariantId(initialVariantId);
    setActivePage('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (pieceId: string, variantId: string, quantity = 1) => {
    const piece = pieces.find((p) => p.id === pieceId);
    const variant = piece?.variants.find((v) => v.id === variantId);
    const maxStock = typeof variant?.stock === 'number' ? variant.stock : 99;
    if (maxStock === 0) return;

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.pieceId === pieceId && item.variantId === variantId
      );
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + quantity);
        return prev.map((item) =>
          item.pieceId === pieceId && item.variantId === variantId
            ? { ...item, quantity: nextQty }
            : item
        );
      }
      return [...prev, { pieceId, variantId, quantity: Math.min(maxStock, quantity) }];
    });
  };

  const handleBuyNow = (pieceId: string, variantId: string, quantity: number) => {
    handleAddToCart(pieceId, variantId, quantity);
    setCartOpen(true);
  };

  const handleUpdateQty = (pieceId: string, variantId: string, delta: number) => {
    const piece = pieces.find((p) => p.id === pieceId);
    const variant = piece?.variants.find((v) => v.id === variantId);
    const maxStock = typeof variant?.stock === 'number' ? variant.stock : 99;

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.pieceId !== pieceId || item.variantId !== variantId) return item;
          const next = Math.min(maxStock, item.quantity + delta);
          return { ...item, quantity: next };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (pieceId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.pieceId === pieceId && item.variantId === variantId))
    );
  };

  const handleNewsletterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim().toLowerCase();
    if (!cleaned || newsletterSubmitting) return;
    if (!isValidSubscriberEmail(cleaned)) {
      setNewsletterError('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    setNewsletterError(null);
    setNewsletterSubmitting(true);
    try {
      const raw = localStorage.getItem(STORAGE_NEWSLETTER_KEY);
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      if (Array.isArray(list) && !list.includes(cleaned)) {
        localStorage.setItem(STORAGE_NEWSLETTER_KEY, JSON.stringify([...list, cleaned]));
      }
      window.dispatchEvent(new Event('dar-al-fakhar-newsletter-updated'));
    } catch {
      // Ignore storage access errors
    }

    try {
      await addNewsletterSubscriber(cleaned, language, 'footer');
      setNewsletterEmail('');
      setNewsletterSubscribed(true);
      window.setTimeout(() => setNewsletterSubscribed(false), 5000);
    } catch {
      setNewsletterError('Impossible d’enregistrer votre inscription pour le moment.');
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const heroKicker = siteConfig.heroKickerOverride.trim() || t.hero.kicker;
  const heroHeadline = siteConfig.heroTitleOverride.trim() || t.hero.title;
  const heroSubtitle = siteConfig.heroSubtitleOverride.trim() || t.hero.subtitle;
  const footerTagline = siteConfig.footerTaglineOverride.trim() || t.footer.tagline;
  const footerAddress = siteConfig.footerAddressOverride.trim() || t.footer.atelierAddress;

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[var(--theme-canvas)] text-[#1A1917]"
    >
      <Header
        t={t}
        language={language}
        onLanguageChange={setLanguage}
        cartCount={totalBagCount}
        onOpenCart={() => setCartOpen(true)}
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        brandName={siteConfig.brandName}
        logoUrl={siteConfig.logoUrl}
        brandColor={siteConfig.brandColor}
        brandFont={siteConfig.brandFont}
        brandBold={siteConfig.brandBold}
      />

      <main className="flex-1">
        {activePage === 'shop' ? (
          <ShopPage
            t={t}
            language={language}
            pieces={pieces}
            initialCategory={shopCategory}
            onBackHome={() => handleNavigatePage('home', 'top')}
            onOpenProduct={handleOpenProduct}
            onAddToCart={(pieceId, variantId, qty = 1) =>
              handleAddToCart(pieceId, variantId, qty)
            }
          />
        ) : activePage === 'product' && activeProduct ? (
          <ProductDetailPage
            piece={activeProduct}
            initialVariantId={selectedVariantId}
            t={t}
            language={language}
            onBackToShop={() => handleNavigatePage('shop')}
            onBackHome={() => handleNavigatePage('home', 'top')}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            relatedPieces={relatedProducts}
            onOpenProduct={handleOpenProduct}
          />
        ) : (
          <>
            {/* SECTION 1: EDITORIAL HERO */}
            <section className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Left Copy Column */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-8 py-2">
                  <div>
                    <p className="text-xs font-medium text-[var(--theme-primary)] tracking-wide">
                      {heroKicker}
                    </p>

                    <h1 className="mt-4 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#1A1917] leading-[1.12] [text-wrap:balance]">
                      {heroHeadline}
                    </h1>

                    <p className="mt-5 text-base text-[#5C5852] leading-relaxed max-w-xl">
                      {heroSubtitle}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => handleNavigatePage('shop')}
                        className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-opacity duration-150 whitespace-nowrap min-h-[46px]"
                      >
                        <span>{t.hero.primaryCta}</span>
                        <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                      </button>

                      <a
                        href="#gallery"
                        onClick={() => setViewMode('grid')}
                        className="inline-flex items-center px-5 py-3.5 text-sm font-medium text-[#1A1917] bg-white border border-[#E4DFD5] hover:border-[var(--theme-primary)] rounded-lg transition-colors duration-150 whitespace-nowrap min-h-[46px]"
                      >
                        {t.hero.secondaryCta}
                      </a>
                    </div>
                  </div>

                  {/* Clean 9-Language Quick Ribbon */}
                  <div className="pt-6 border-t border-[#E4DFD5]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {LANGUAGES.map((lang) => {
                        const active = lang.code === language;
                        return (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => setLanguage(lang.code)}
                            className={`px-2.5 py-1.5 text-xs rounded-md transition-colors duration-150 whitespace-nowrap ${
                              active
                                ? 'bg-[var(--theme-primary)] text-white font-semibold'
                                : 'text-[#5C5852] hover:text-[#1A1917] hover:bg-[#F2EFE9]'
                            }`}
                          >
                            {lang.nativeName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Dominant Visual Anchor */}
                <div className="lg:col-span-7">
                  <div className="relative h-full min-h-[300px] lg:min-h-[460px] rounded-xl overflow-hidden border border-[#E4DFD5] bg-[#F2EFE9]">
                    <ResilientImage
                      src={siteConfig.heroImageUrl}
                      alt={heroHeadline}
                      accentHex={siteConfig.brandColor}
                      fallbackTitle={siteConfig.brandName}
                      className="w-full h-full lg:h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Full-width 3-column Provenance Strip below Hero Split */}
              <div className="mt-10 pt-6 border-t border-[#E4DFD5] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#5C5852]">
                <div className="flex items-center gap-3">
                  <span
                    className="w-2.5 h-2.5 rounded-xs bg-[var(--theme-primary)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[#1A1917]">{t.hero.captionRegion}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className="w-2.5 h-2.5 rounded-xs bg-[var(--theme-accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[#1A1917]">{t.hero.captionCraft}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#B5482A] shrink-0" aria-hidden="true" />
                  <span className="font-medium text-[#1A1917]">{t.hero.captionShipping}</span>
                </div>
              </div>
            </section>

            {/* SECTION 2: FEATURED COLLECTION SHOWCASE */}
            <DynamicGallery
              t={t}
              language={language}
              pieces={pieces}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onAddToCart={(pieceId, variantId) => handleAddToCart(pieceId, variantId, 1)}
              onInspectPiece={(piece, variantId) => handleOpenProduct(piece, variantId)}
              onOpenShop={() => handleNavigatePage('shop')}
            />

            {/* SECTION 3: REGIONAL ORIGINS & CRAFTSMANSHIP */}
            <section id="origins" className="py-16 lg:py-20 border-t border-[#E4DFD5] bg-white">
              <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
                <div className="max-w-2xl mb-12">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1917] [text-wrap:balance]">
                    {t.origins.sectionTitle}
                  </h2>
                  <p className="mt-2.5 text-base text-[#5C5852] leading-relaxed">
                    {t.origins.sectionSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  {t.origins.cards.map((card, index) => {
                    const regionAccents = [
                      siteConfig.primaryColor,
                      siteConfig.accentColor,
                      siteConfig.brandColor,
                    ];
                    const accent = regionAccents[index % regionAccents.length];
                    return (
                      <div
                        key={card.region}
                        className="p-6 bg-[var(--theme-canvas)] border border-[#E4DFD5] rounded-xl flex flex-col justify-between gap-5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xs font-semibold" style={{ color: accent }}>
                              {card.region}
                            </span>
                            <span className="text-xs text-[#5C5852] tabular-nums">
                              0{index + 1}
                            </span>
                          </div>

                          <h3 className="mt-3 font-display text-2xl font-semibold text-[#1A1917]">
                            {card.title}
                          </h3>

                          <p className="mt-2.5 text-sm text-[#5C5852] leading-relaxed">
                            {card.description}
                          </p>
                        </div>

                        <p className="pt-4 border-t border-[#E4DFD5] text-xs font-medium text-[#1A1917]">
                          {card.signature}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Atelier Craftsmanship Strip */}
                <div
                  id="atelier"
                  className="mt-14 pt-12 border-t border-[#E4DFD5] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                >
                  <div className="lg:col-span-5">
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1917] [text-wrap:balance]">
                      {t.atelier.title}
                    </h3>
                    <p className="mt-3 text-sm text-[#5C5852] leading-relaxed">{t.atelier.body}</p>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {t.atelier.points.map((pt) => (
                      <div key={pt.label} className="space-y-1.5">
                        <h4 className="text-sm font-semibold text-[#1A1917]">{pt.label}</h4>
                        <p className="text-xs text-[#5C5852] leading-relaxed">{pt.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 4: BOOK AN APPOINTMENT & DIRECT WHATSAPP/PHONE CONSULTATION */}
            <AppointmentSection t={t} siteConfig={siteConfig} language={language} />

            {/* SECTION 5: ATELIER PATRONAGE & PAYPAL DONATION */}
            <DonationSection
              donation={siteConfig.donation ?? DEFAULT_DONATION_CONFIG}
              language={language}
              brandName={siteConfig.brandName}
              primaryColor={siteConfig.primaryColor}
              accentColor={siteConfig.accentColor}
              canEdit={isEditorHost || publishedUnlocked}
              onEditDonation={() =>
                setEditorOpenRequest({ tab: 'donation', nonce: Date.now() })
              }
            />
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#E4DFD5] bg-[#F2EFE9] py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col gap-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-3.5">
              <img
                src={siteConfig.logoUrl}
                alt={siteConfig.brandName}
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                className="w-12 h-12 rounded-full object-cover border border-[#E4DFD5] bg-white shrink-0 select-none"
              />
              <div>
                <span
                  className={`text-2xl tracking-wide ${
                    siteConfig.brandBold ? 'font-bold' : 'font-semibold'
                  }`}
                  style={{
                    color: siteConfig.brandColor,
                    fontFamily: `"${siteConfig.brandFont}", Georgia, serif`,
                  }}
                >
                  {siteConfig.brandName}
                </span>
                <p className="mt-0.5 text-xs text-[#5C5852]">{footerTagline}</p>
              </div>
            </div>

            {/* Social Media Icons + WhatsApp & Call */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="text-xs font-medium text-[#5C5852]">
                {t.footer.followUs}:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <SocialLinks
                  socialLinks={siteConfig.socialLinks}
                  whatsappDigits={siteConfig.whatsappDigits}
                  phoneDisplay={siteConfig.phoneDisplay}
                />
                {(siteConfig.donation ?? DEFAULT_DONATION_CONFIG).enabled && (
                  <button
                    type="button"
                    onClick={() => handleNavigatePage('home', 'donation')}
                    className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg bg-white border border-[#E4DFD5] text-[#1A1917] text-xs font-semibold hover:border-[var(--theme-primary)] transition-colors"
                  >
                    <Heart
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: siteConfig.primaryColor }}
                      aria-hidden="true"
                    />
                    <span>{DONATION_TRANSLATIONS[language].footerLink}</span>
                  </button>
                )}
                {(isEditorHost || publishedUnlocked) && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditorOpenRequest({ tab: 'social', nonce: Date.now() })
                    }
                    title="Modifier les icônes réseaux sociaux"
                    className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg bg-[#1A1917] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Modifier</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Newsletter Subscription Section */}
          <div className="pt-6 border-t border-[#E4DFD5] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6">
              <h3 className="font-display text-xl font-semibold text-[#1A1917]">
                {t.footer.newsletterTitle}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#5C5852]">
                {t.footer.newsletterSubtitle}
              </p>
            </div>

            <div className="lg:col-span-6">
              <form
                onSubmit={handleNewsletterSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
              >
                <div className="relative flex-1">
                  <Mail
                    className="w-4 h-4 text-[#5C5852] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder={t.footer.newsletterPlaceholder}
                    aria-label={t.footer.newsletterPlaceholder}
                    className="w-full ps-10 pe-3.5 py-2.5 text-sm bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] placeholder:text-[#5C5852]/70 focus:outline-none focus:border-[var(--theme-primary)] min-h-[44px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={newsletterSubmitting}
                  className="px-6 py-2.5 text-sm font-semibold text-white rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap min-h-[44px] disabled:opacity-60"
                  style={{ backgroundColor: siteConfig.primaryColor }}
                >
                  {newsletterSubmitting ? '...' : t.footer.newsletterButton}
                </button>
              </form>

              {newsletterError && (
                <p className="mt-2 text-xs font-medium text-[#B5482A]">{newsletterError}</p>
              )}

              {newsletterSubscribed && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--theme-accent)]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.footer.newsletterSuccess}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#E4DFD5]/70">
            <span className="text-xs text-[#5C5852] me-1">{t.footer.languagesLabel}:</span>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                  lang.code === language
                    ? 'bg-[var(--theme-primary)] text-white font-semibold'
                    : 'bg-white border border-[#E4DFD5] text-[#1A1917] hover:border-[var(--theme-primary)]'
                }`}
              >
                {lang.nativeName}
              </button>
            ))}
          </div>

          <div className="pt-6 border-t border-[#E4DFD5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5C5852]">
            <span>
              {footerAddress} · {siteConfig.workingHours}
            </span>
            <span>{t.footer.guarantee}</span>
            <span>{t.footer.copyright}</span>
          </div>
        </div>
      </footer>

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        t={t}
        language={language}
        items={cart}
        pieces={pieces}
        bankSettings={bankSettings}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />

      {/* Mode Édition & Admin Panel: Always shown on editor host, hidden on published website */}
      <EditorPanel
        siteConfig={siteConfig}
        defaultConfig={DEFAULT_SITE_CONFIG}
        onUpdateConfig={setSiteConfig}
        pieces={pieces}
        onResetPieces={() => setPieces(POTTERY_COLLECTION)}
        bankSettings={bankSettings}
        language={language}
        isEditorHost={isEditorHost}
        publishedUnlocked={publishedUnlocked}
        openRequest={editorOpenRequest}
        cloudSocialLinks={cloudSocialLinks}
        cloudSiteTheme={cloudSiteTheme}
        cloudDonationConfig={cloudDonationConfig}
        cloudVerificationConfig={cloudVerificationConfig}
        socialCloudSynced={socialCloudSynced}
        themeCloudSynced={themeCloudSynced}
        donationCloudSynced={donationCloudSynced}
        verificationCloudSynced={verificationCloudSynced}
        socialCloudChecked={socialCloudChecked}
        socialCloudError={socialCloudError}
        onSocialCloudSyncedChange={(synced, links) => {
          setSocialCloudSynced(synced);
          setSocialCloudChecked(true);
          setSocialCloudError(null);
          if (links) {
            setCloudSocialLinks(links);
          }
        }}
        onThemeCloudSyncedChange={(synced, theme) => {
          setThemeCloudSynced(synced);
          setSocialCloudSynced(true);
          setSocialCloudChecked(true);
          setSocialCloudError(null);
          if (theme) {
            setCloudSiteTheme(theme);
          }
        }}
        onDonationCloudSyncedChange={(synced, donation) => {
          setDonationCloudSynced(synced);
          setSocialCloudSynced(true);
          setSocialCloudChecked(true);
          setSocialCloudError(null);
          if (donation) {
            setCloudDonationConfig(donation);
          }
        }}
        onVerificationCloudSyncedChange={(synced, verification) => {
          setVerificationCloudSynced(synced);
          setSocialCloudSynced(true);
          setSocialCloudChecked(true);
          setSocialCloudError(null);
          if (verification) {
            setCloudVerificationConfig(verification);
          }
        }}
      />
      {/* Storefront protection notice */}
      {contentProtectedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1A1917] text-white text-xs font-medium shadow-lg pointer-events-none"
        >
          <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {language === 'fr'
              ? 'Contenu et images protégés · Dar Al-Fakhar'
              : language === 'ar'
                ? 'المحتوى والصور محمية · دار الفخار'
                : 'Content & images protected · Dar Al-Fakhar'}
          </span>
        </div>
      )}
    </div>
  );
}
