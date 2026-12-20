import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  BadgeCheck,
  Building2,
  Calendar,
  Check,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileJson,
  Heart,
  Image as ImageIcon,
  Layers,
  LogIn,
  Mail,
  Palette,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Share2,
  ShieldCheck,
  Trash2,
  Type,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  auth,
  AUTHORIZED_ADMIN_EMAILS,
  googleProvider,
  isAuthorizedAdmin,
  PRIMARY_ADMIN_EMAIL,
} from '../firebase';
import {
  buildPaypalDonationUrl,
  compressDataUrlIfNeeded,
  DEFAULT_DONATION_CONFIG,
  DEFAULT_VERIFICATION_CONFIG,
  extractPublicDonationConfig,
  extractPublicSiteTheme,
  extractPublicVerificationConfig,
  PublicSiteTheme,
  savePublicSiteConfig,
} from '../services/siteConfigService';
import {
  BankSettings,
  BrandFontStyle,
  DonationConfig,
  DonationCurrency,
  LanguageCode,
  PotteryPiece,
  SiteConfig,
  SiteVerificationConfig,
  SocialLinkItem,
  SocialPlatform,
} from '../types/pottery';
import { AdminAppointmentsPanel } from './AdminAppointmentsPanel';
import { AdminBankDashboard } from './AdminBankDashboard';
import { AdminProductsManager } from './AdminProductsManager';
import { AdminSubscribersPanel } from './AdminSubscribersPanel';
import { AdminVerificationPanel } from './AdminVerificationPanel';
import {
  DEFAULT_SOCIAL_LINKS,
  normalizeSocialHref,
  SOCIAL_PLATFORM_OPTIONS,
  SocialPlatformIcon,
} from './SocialLinks';

interface EditorPanelProps {
  siteConfig: SiteConfig;
  defaultConfig: SiteConfig;
  onUpdateConfig: (next: SiteConfig) => void;
  pieces: PotteryPiece[];
  onResetPieces: () => void;
  bankSettings: BankSettings;
  language: LanguageCode;
  isEditorHost: boolean;
  publishedUnlocked: boolean;
  openRequest?: {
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
  } | null;
  cloudSocialLinks?: SocialLinkItem[] | null;
  cloudSiteTheme?: PublicSiteTheme | null;
  cloudDonationConfig?: DonationConfig | null;
  cloudVerificationConfig?: SiteVerificationConfig | null;
  socialCloudSynced?: boolean;
  themeCloudSynced?: boolean;
  donationCloudSynced?: boolean;
  verificationCloudSynced?: boolean;
  socialCloudChecked?: boolean;
  socialCloudError?: string | null;
  onSocialCloudSyncedChange?: (synced: boolean, links?: SocialLinkItem[]) => void;
  onThemeCloudSyncedChange?: (synced: boolean, theme?: PublicSiteTheme) => void;
  onDonationCloudSyncedChange?: (synced: boolean, donation?: DonationConfig) => void;
  onVerificationCloudSyncedChange?: (
    synced: boolean,
    verification?: SiteVerificationConfig
  ) => void;
}

const PRIMARY_COLOR_PRESETS = [
  { label: 'Cobalt Safi', hex: '#163B70' },
  { label: 'Terracotta', hex: '#B5482A' },
  { label: 'Émeraude', hex: '#1D5C42' },
  { label: 'Safran', hex: '#B87414' },
  { label: 'Noir Encre', hex: '#1A1917' },
];

const ACCENT_COLOR_PRESETS = [
  { label: 'Émeraude', hex: '#1D5C42' },
  { label: 'Terracotta', hex: '#B5482A' },
  { label: 'Cobalt', hex: '#163B70' },
  { label: 'Ocre', hex: '#C2841F' },
  { label: 'Olive', hex: '#4F6432' },
];

const CANVAS_COLOR_PRESETS = [
  { label: 'Sable Chaud', hex: '#FAF8F4' },
  { label: 'Blanc Pur', hex: '#FFFFFF' },
  { label: 'Lin Naturel', hex: '#F4F1EA' },
  { label: 'Pierre Douce', hex: '#EFEBE2' },
];

const BRAND_FONTS: { label: string; value: BrandFontStyle }[] = [
  { label: 'Cinzel (Sculptural)', value: 'Cinzel' },
  { label: 'Playfair Display (Éditorial)', value: 'Playfair Display' },
  { label: 'Cormorant Garamond (Classique)', value: 'Cormorant Garamond' },
  { label: 'Bodoni Moda (Luxe)', value: 'Bodoni Moda' },
  { label: 'Plus Jakarta Sans (Moderne)', value: 'Plus Jakarta Sans' },
];

export function EditorPanel({
  siteConfig,
  defaultConfig,
  onUpdateConfig,
  pieces,
  onResetPieces,
  bankSettings,
  language,
  isEditorHost,
  publishedUnlocked,
  openRequest,
  cloudSocialLinks = null,
  cloudSiteTheme = null,
  cloudDonationConfig = null,
  cloudVerificationConfig = null,
  socialCloudSynced = false,
  themeCloudSynced = false,
  donationCloudSynced = false,
  verificationCloudSynced = false,
  socialCloudChecked = false,
  socialCloudError = null,
  onSocialCloudSyncedChange,
  onThemeCloudSyncedChange,
  onDonationCloudSyncedChange,
  onVerificationCloudSyncedChange,
}: EditorPanelProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    | 'style'
    | 'content'
    | 'items'
    | 'contact'
    | 'bank'
    | 'social'
    | 'donation'
    | 'verification'
    | 'subscribers'
    | 'appointments'
  >('items');
  const [visitorPreview, setVisitorPreview] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [socialDraft, setSocialDraft] = useState<SocialLinkItem[]>(
    () => siteConfig.socialLinks ?? defaultConfig.socialLinks ?? DEFAULT_SOCIAL_LINKS
  );
  const [socialSavedFeedback, setSocialSavedFeedback] = useState(false);
  const [savingSocials, setSavingSocials] = useState(false);
  const [socialSyncError, setSocialSyncError] = useState<string | null>(null);
  const [savingTheme, setSavingTheme] = useState(false);
  const [themeSavedFeedback, setThemeSavedFeedback] = useState(false);
  const [themeSyncError, setThemeSyncError] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<User | null>(() => auth.currentUser);
  const autoSyncedRef = useRef(false);
  const autoThemeSyncedRef = useRef(false);
  const themeDebounceRef = useRef<number | null>(null);
  const inFlightSaveRef = useRef(false);
  const lastFailedAutoSaveSigRef = useRef<string | null>(null);

  const currentTheme = extractPublicSiteTheme(siteConfig);
  const currentDonation = extractPublicDonationConfig(
    siteConfig.donation ?? DEFAULT_DONATION_CONFIG
  );
  const currentVerification = extractPublicVerificationConfig(
    siteConfig.verification ?? DEFAULT_VERIFICATION_CONFIG
  );
  const cloudStateSignature = JSON.stringify({
    theme: currentTheme,
    donation: currentDonation,
    verification: currentVerification,
    socialLinks: siteConfig.socialLinks ?? socialDraft,
  });
  const hasUnsavedTheme =
    !themeCloudSynced ||
    !cloudSiteTheme ||
    JSON.stringify(currentTheme) !== JSON.stringify(cloudSiteTheme);
  const hasUnsavedDonation =
    !donationCloudSynced ||
    !cloudDonationConfig ||
    JSON.stringify(currentDonation) !== JSON.stringify(cloudDonationConfig);
  const hasUnsavedVerification =
    !verificationCloudSynced ||
    !cloudVerificationConfig ||
    JSON.stringify(currentVerification) !== JSON.stringify(cloudVerificationConfig);
  const hasUnsavedCloudState =
    hasUnsavedTheme || hasUnsavedDonation || hasUnsavedVerification;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setAdminUser(u);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    setSocialDraft(
      siteConfig.socialLinks ?? defaultConfig.socialLinks ?? DEFAULT_SOCIAL_LINKS
    );
  }, [siteConfig.socialLinks, defaultConfig.socialLinks]);

  // If the admin already customized social links or theme/colors in localStorage before Firestore sync existed,
  // automatically publish them to Firestore once signed in and Firestore confirms no cloud config exists yet.
  useEffect(() => {
    if (
      autoSyncedRef.current ||
      !socialCloudChecked ||
      socialCloudSynced ||
      cloudSocialLinks !== null ||
      inFlightSaveRef.current ||
      !isAuthorizedAdmin(adminUser)
    ) {
      return;
    }
    const localLinks = siteConfig.socialLinks ?? DEFAULT_SOCIAL_LINKS;
    if (JSON.stringify(localLinks) === JSON.stringify(DEFAULT_SOCIAL_LINKS)) {
      return;
    }
    autoSyncedRef.current = true;
    inFlightSaveRef.current = true;
    void (async () => {
      try {
        const persisted = await savePublicSiteConfig(
          siteConfig,
          adminUser?.email || PRIMARY_ADMIN_EMAIL
        );
        onSocialCloudSyncedChange?.(true, persisted.socialLinks);
        onThemeCloudSyncedChange?.(true, persisted.theme);
        onDonationCloudSyncedChange?.(true, persisted.donation);
        onVerificationCloudSyncedChange?.(true, persisted.verification);
      } catch (err) {
        setSocialSyncError(
          err instanceof Error ? err.message : 'Échec de synchronisation automatique.'
        );
      } finally {
        inFlightSaveRef.current = false;
      }
    })();
  }, [
    adminUser,
    cloudSocialLinks,
    onDonationCloudSyncedChange,
    onSocialCloudSyncedChange,
    onThemeCloudSyncedChange,
    onVerificationCloudSyncedChange,
    siteConfig,
    socialCloudChecked,
    socialCloudSynced,
  ]);

  useEffect(() => {
    if (
      autoThemeSyncedRef.current ||
      !socialCloudChecked ||
      themeCloudSynced ||
      cloudSiteTheme !== null ||
      inFlightSaveRef.current ||
      !isAuthorizedAdmin(adminUser)
    ) {
      return;
    }
    const defaultTheme = extractPublicSiteTheme(defaultConfig);
    if (JSON.stringify(currentTheme) === JSON.stringify(defaultTheme)) {
      return;
    }
    autoThemeSyncedRef.current = true;
    inFlightSaveRef.current = true;
    void (async () => {
      try {
        const persisted = await savePublicSiteConfig(
          siteConfig,
          adminUser?.email || PRIMARY_ADMIN_EMAIL
        );
        onThemeCloudSyncedChange?.(true, persisted.theme);
        onSocialCloudSyncedChange?.(true, persisted.socialLinks);
        onDonationCloudSyncedChange?.(true, persisted.donation);
        onVerificationCloudSyncedChange?.(true, persisted.verification);
      } catch (err) {
        setThemeSyncError(
          err instanceof Error ? err.message : 'Échec de synchronisation du thème.'
        );
      } finally {
        inFlightSaveRef.current = false;
      }
    })();
  }, [
    adminUser,
    cloudSiteTheme,
    currentTheme,
    defaultConfig,
    onDonationCloudSyncedChange,
    onSocialCloudSyncedChange,
    onThemeCloudSyncedChange,
    onVerificationCloudSyncedChange,
    siteConfig,
    socialCloudChecked,
    themeCloudSynced,
  ]);

  // Debounced auto-save to Firestore when signed in as authorized admin so color/text/donation/verification changes publish live
  useEffect(() => {
    if (
      !socialCloudChecked ||
      !isAuthorizedAdmin(adminUser) ||
      !hasUnsavedCloudState ||
      savingTheme ||
      inFlightSaveRef.current ||
      lastFailedAutoSaveSigRef.current === cloudStateSignature
    ) {
      return;
    }

    if (themeDebounceRef.current !== null) {
      window.clearTimeout(themeDebounceRef.current);
    }

    themeDebounceRef.current = window.setTimeout(() => {
      themeDebounceRef.current = null;
      if (inFlightSaveRef.current) return;
      inFlightSaveRef.current = true;
      void (async () => {
        try {
          setSavingTheme(true);
          setThemeSyncError(null);
          const persisted = await savePublicSiteConfig(
            {
              ...siteConfig,
              socialLinks: siteConfig.socialLinks ?? socialDraft,
            },
            adminUser?.email || PRIMARY_ADMIN_EMAIL
          );
          lastFailedAutoSaveSigRef.current = null;
          onThemeCloudSyncedChange?.(true, persisted.theme);
          onSocialCloudSyncedChange?.(true, persisted.socialLinks);
          onDonationCloudSyncedChange?.(true, persisted.donation);
          onVerificationCloudSyncedChange?.(true, persisted.verification);
        } catch (err) {
          lastFailedAutoSaveSigRef.current = cloudStateSignature;
          setThemeSyncError(
            err instanceof Error ? err.message : 'Échec de sauvegarde automatique.'
          );
        } finally {
          inFlightSaveRef.current = false;
          setSavingTheme(false);
        }
      })();
    }, 900);

    return () => {
      if (themeDebounceRef.current !== null) {
        window.clearTimeout(themeDebounceRef.current);
        themeDebounceRef.current = null;
      }
    };
  }, [
    adminUser,
    cloudStateSignature,
    hasUnsavedCloudState,
    onDonationCloudSyncedChange,
    onSocialCloudSyncedChange,
    onThemeCloudSyncedChange,
    onVerificationCloudSyncedChange,
    savingTheme,
    siteConfig,
    socialCloudChecked,
    socialDraft,
  ]);

  useEffect(() => {
    if (openRequest) {
      setVisitorPreview(false);
      setActiveTab(openRequest.tab);
      setDrawerOpen(true);
    }
  }, [openRequest]);

  // Visibility Rule:
  // - On editor/dev host (`isEditorHost`): ALWAYS shown while working on the website!
  //   (Only collapsible temporarily during session via Visitor Preview toggle).
  // - On published host (`!isEditorHost`): HIDDEN from visitors unless unlocked via ?edit=1 or Ctrl+Shift+E.
  if (!isEditorHost && !publishedUnlocked) {
    return null;
  }

  const showToast = (message: string) => {
    setStatusNotice(message);
    window.setTimeout(() => {
      setStatusNotice((curr) => (curr === message ? null : curr));
    }, 2200);
  };

  const commitThemeChanges = async (
    nextConfig: SiteConfig = siteConfig,
    message = 'Apparence et paramètres publiés sur le site',
    interactive = true
  ) => {
    if (themeDebounceRef.current !== null) {
      window.clearTimeout(themeDebounceRef.current);
      themeDebounceRef.current = null;
    }
    setThemeSyncError(null);
    lastFailedAutoSaveSigRef.current = null;
    inFlightSaveRef.current = true;
    setSavingTheme(true);
    const mergedConfig: SiteConfig = {
      ...nextConfig,
      socialLinks: nextConfig.socialLinks ?? socialDraft,
    };

    try {
      let activeUser = auth.currentUser;
      if (!isAuthorizedAdmin(activeUser)) {
        if (!interactive) {
          return;
        }
        const cred = await signInWithPopup(auth, googleProvider);
        if (!isAuthorizedAdmin(cred.user)) {
          await signOut(auth);
          setThemeSyncError(
            `Modifié dans l’aperçu uniquement. Connectez-vous avec ${AUTHORIZED_ADMIN_EMAILS.join(' ou ')} pour publier sur le site.`
          );
          return;
        }
        activeUser = cred.user;
        setAdminUser(cred.user);
      }

      const persisted = await savePublicSiteConfig(
        mergedConfig,
        activeUser?.email || PRIMARY_ADMIN_EMAIL
      );
      if (
        persisted.theme.logoUrl !== mergedConfig.logoUrl ||
        persisted.theme.heroImageUrl !== mergedConfig.heroImageUrl
      ) {
        onUpdateConfig({
          ...mergedConfig,
          logoUrl: persisted.theme.logoUrl,
          heroImageUrl: persisted.theme.heroImageUrl,
          socialLinks: persisted.socialLinks,
        });
      }
      lastFailedAutoSaveSigRef.current = null;
      onThemeCloudSyncedChange?.(true, persisted.theme);
      onSocialCloudSyncedChange?.(true, persisted.socialLinks);
      onDonationCloudSyncedChange?.(true, persisted.donation);
      onVerificationCloudSyncedChange?.(true, persisted.verification);
      setThemeSavedFeedback(true);
      window.setTimeout(() => setThemeSavedFeedback(false), 2400);
      if (message) {
        showToast(message);
      }
    } catch (err) {
      const errCode =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      const errMsg =
        errCode === 'auth/popup-blocked'
          ? 'Fenêtre Google bloquée par le navigateur — autorisez les popups ou ouvrez l’éditeur dans un nouvel onglet.'
          : errCode === 'auth/popup-closed-by-user'
            ? 'Connexion Google fermée avant validation.'
            : err instanceof Error
              ? err.message
              : 'Synchronisation cloud annulée';
      setThemeSyncError(
        `Enregistré dans cet onglet uniquement, non publié sur le site (${errMsg}).`
      );
    } finally {
      inFlightSaveRef.current = false;
      setSavingTheme(false);
    }
  };

  const renderThemeCloudControls = () => {
    const adminReady = isAuthorizedAdmin(adminUser);
    const allSynced =
      themeCloudSynced &&
      donationCloudSynced &&
      verificationCloudSynced &&
      !hasUnsavedCloudState;
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="min-w-0">
            {adminReady ? (
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] ${
                  allSynced
                    ? 'bg-[#FAF8F4] border-[#1D5C42]/30 text-[#1D5C42]'
                    : 'bg-[#FFF8EB] border-[#C2841F]/40 text-[#7A500B]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {savingTheme
                    ? 'Publication en cours...'
                    : allSynced
                      ? `Publié en direct (${adminUser?.email})`
                      : 'Modifications locales non encore publiées'}
                </span>
              </div>
            ) : (
              <p className="text-[11px] text-[#5C5852]">
                Connectez-vous avec Google ({AUTHORIZED_ADMIN_EMAILS.join(' ou ')}) pour publier ces réglages sur le site.
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={savingTheme}
            onClick={() => void commitThemeChanges()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 shrink-0"
            style={{
              backgroundColor:
                adminReady && allSynced
                  ? siteConfig.accentColor
                  : siteConfig.primaryColor,
            }}
          >
            {adminReady ? (
              themeSavedFeedback && allSynced ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
              )
            ) : (
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {savingTheme
                ? 'Publication...'
                : !adminReady
                  ? 'Connecter & Publier'
                  : themeSavedFeedback && allSynced
                    ? 'Publié'
                    : 'Enregistrer & publier'}
            </span>
          </button>
        </div>

        {(themeSyncError || socialCloudError) && (
          <div className="px-3 py-2 rounded-lg bg-[#FFF4F2] border border-[#B5482A]/35 text-xs text-[#B5482A]">
            {themeSyncError || socialCloudError}
          </div>
        )}
      </div>
    );
  };

  const readFileAsDataUrl = (file: File, callback: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        callback(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      readFileAsDataUrl(file, (rawUrl) => {
        void (async () => {
          const safeUrl = await compressDataUrlIfNeeded(rawUrl, 240_000, 600);
          onUpdateConfig({ ...siteConfig, logoUrl: safeUrl });
          showToast('Logo mis à jour');
        })();
      });
    }
  };

  const handleHeroImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      readFileAsDataUrl(file, (rawUrl) => {
        void (async () => {
          const safeUrl = await compressDataUrlIfNeeded(rawUrl, 260_000, 1200);
          onUpdateConfig({ ...siteConfig, heroImageUrl: safeUrl });
          showToast('Image bannière mise à jour');
        })();
      });
    }
  };

  const handlePieceImageUpload = () => {};
  void handlePieceImageUpload;

  const handleExportSiteJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      siteConfig,
      pieces,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${siteConfig.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'site'}-studio-backup.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Configuration exportée en JSON');
  };

  const handleImportSiteJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (typeof reader.result !== 'string') return;
        const parsed = JSON.parse(reader.result) as {
          siteConfig?: Partial<SiteConfig>;
        };
        if (parsed.siteConfig) {
          onUpdateConfig({
            ...defaultConfig,
            ...parsed.siteConfig,
            socialLinks: Array.isArray(parsed.siteConfig.socialLinks)
              ? parsed.siteConfig.socialLinks
              : defaultConfig.socialLinks,
            isPublished: false,
          });
        }
        showToast('Configuration importée');
      } catch {
        showToast('Fichier JSON invalide');
      }
    };
    reader.readAsText(file);
  };

  const handleResetAll = () => {
    const resetConfig: SiteConfig = { ...defaultConfig, isPublished: false };
    onUpdateConfig(resetConfig);
    onResetPieces();
    if (isAuthorizedAdmin(auth.currentUser)) {
      void commitThemeChanges(
        resetConfig,
        'Style du site réinitialisé et publié par défaut',
        false
      );
    } else {
      showToast('Style du site réinitialisé par défaut');
    }
  };

  // Compact restore bar if user temporarily clicked "Aperçu visiteur" inside editor
  if (visitorPreview && !drawerOpen) {
    return (
      <div className="fixed bottom-4 start-4 z-40">
        <button
          type="button"
          onClick={() => setVisitorPreview(false)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#1A1917]/90 hover:bg-[#1A1917] rounded-lg shadow-lg border border-white/15 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Quitter l’aperçu · Mode Édition</span>
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Persistent Professional Studio Bar in Editor Website (Hidden Automatically on Published Website) */}
      <div className="fixed bottom-4 start-4 z-40 flex items-center gap-2 bg-[#1A1917] text-white px-2.5 py-2 rounded-xl shadow-2xl border border-white/15">
        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap"
          style={{ backgroundColor: siteConfig.primaryColor }}
        >
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Mode Édition</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setVisitorPreview(true);
          }}
          title="Aperçu visiteur (le Mode Édition est toujours masqué sur le site publié)"
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white/90 bg-white/10 hover:bg-white/18 rounded-lg transition-colors whitespace-nowrap"
        >
          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Aperçu visiteur</span>
        </button>
      </div>

      {/* Full Professional Studio CMS Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Studio Mode Édition"
          className="fixed inset-0 z-50 flex justify-start bg-[#1A1917]/55 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            data-editor-panel="true"
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${
              activeTab === 'bank' ||
              activeTab === 'items' ||
              activeTab === 'subscribers' ||
              activeTab === 'appointments'
                ? 'max-w-2xl'
                : 'max-w-xl'
            } h-full bg-white border-e border-[#E4DFD5] flex flex-col justify-between shadow-2xl transition-[max-width] duration-200`}
          >
            {/* Studio Header */}
            <div className="px-6 py-4 border-b border-[#E4DFD5] flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl font-bold text-[#1A1917]">
                    Studio · Admin & Édition
                  </h2>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#FAF8F4] border border-[#E4DFD5] text-[#5C5852]">
                    {isEditorHost ? 'Éditeur actif · Masqué une fois publié' : 'Session déverrouillée'}
                  </span>
                </div>
                <p className="text-xs text-[#5C5852] mt-0.5">
                  Gérez produits, variations couleur, commandes, banque et identité du site.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Fermer"
                className="w-9 h-9 rounded-lg border border-[#E4DFD5] flex items-center justify-center text-[#1A1917] hover:border-[#163B70] shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Studio Navigation Tabs */}
            <div className="px-4 sm:px-6 py-2.5 border-b border-[#E4DFD5] grid grid-cols-3 gap-1.5 bg-[#FAF8F4]">
              <button
                type="button"
                onClick={() => setActiveTab('items')}
                className={`inline-flex items-center justify-center gap-1 px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap tabular-nums ${
                  activeTab === 'items'
                    ? 'text-white shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5]'
                }`}
                style={activeTab === 'items' ? { backgroundColor: siteConfig.primaryColor } : undefined}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Produits ({pieces.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('bank')}
                className={`inline-flex items-center justify-center gap-1 px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'bank'
                    ? 'text-white shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5]'
                }`}
                style={activeTab === 'bank' ? { backgroundColor: siteConfig.primaryColor } : undefined}
              >
                <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Commandes</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('subscribers')}
                className={`inline-flex items-center justify-center gap-1 px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'subscribers'
                    ? 'text-white shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5]'
                }`}
                style={activeTab === 'subscribers' ? { backgroundColor: siteConfig.primaryColor } : undefined}
              >
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Abonnés</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('appointments')}
                className={`inline-flex items-center justify-center gap-1 px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'appointments'
                    ? 'text-white shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5]'
                }`}
                style={activeTab === 'appointments' ? { backgroundColor: siteConfig.primaryColor } : undefined}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Rendez-vous</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('donation')}
                className={`inline-flex items-center justify-center gap-1 px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'donation'
                    ? 'text-white shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5]'
                }`}
                style={activeTab === 'donation' ? { backgroundColor: siteConfig.primaryColor } : undefined}
              >
                <Heart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Donation</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('social')}
                className={`inline-flex items-center justify-center gap-1 px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'social'
                    ? 'text-white shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5]'
                }`}
                style={activeTab === 'social' ? { backgroundColor: siteConfig.primaryColor } : undefined}
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Réseaux</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('style')}
                className={`inline-flex items-center justify-center gap-1 px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'style'
                    ? 'text-white shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5]'
                }`}
                style={activeTab === 'style' ? { backgroundColor: siteConfig.primaryColor } : undefined}
              >
                <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Couleurs</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('content')}
                className={`inline-flex items-center justify-center gap-1 px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'content'
                    ? 'text-white shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5]'
                }`}
                style={activeTab === 'content' ? { backgroundColor: siteConfig.primaryColor } : undefined}
              >
                <Type className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Textes</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('contact')}
                className={`inline-flex items-center justify-center gap-1 px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'contact'
                    ? 'text-white shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5]'
                }`}
                style={activeTab === 'contact' ? { backgroundColor: siteConfig.primaryColor } : undefined}
              >
                <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Contact</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('verification')}
                className={`col-span-3 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'verification'
                    ? 'text-white shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5]'
                }`}
                style={activeTab === 'verification' ? { backgroundColor: siteConfig.primaryColor } : undefined}
              >
                <BadgeCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Vérification & Ads</span>
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {statusNotice && (
                <div className="px-3.5 py-2 rounded-lg bg-[#FAF8F4] border border-[#1D5C42]/35 text-xs font-medium text-[#1D5C42] flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{statusNotice}</span>
                </div>
              )}

              {/* TAB 1: GLOBAL COLORS, BRAND WORDMARK STYLE & TYPOGRAPHY */}
              {activeTab === 'style' && (
                <>
                  <div className="p-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5]">
                    {renderThemeCloudControls()}
                  </div>

                  {/* Global Theme Colors */}
                  <div className="space-y-4 pb-5 border-b border-[#E4DFD5]">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                        Palette globale du site
                      </h3>
                      <p className="text-[11px] text-[#5C5852] mt-0.5">
                        S’applique aux boutons, newsletter, onglets actifs et arrière-plans.
                      </p>
                    </div>

                    {/* Primary Color */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-[#1A1917]">
                          Couleur principale (Boutons & S’abonner)
                        </span>
                        <span className="text-[11px] font-mono text-[#5C5852]">
                          {siteConfig.primaryColor}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {PRIMARY_COLOR_PRESETS.map((preset) => (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() =>
                              onUpdateConfig({ ...siteConfig, primaryColor: preset.hex })
                            }
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors ${
                              siteConfig.primaryColor.toLowerCase() === preset.hex.toLowerCase()
                                ? 'border-[#1A1917] bg-[#FAF8F4] font-semibold'
                                : 'border-[#E4DFD5] bg-white hover:border-[#1A1917]/40'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.hex }}
                              aria-hidden="true"
                            />
                            <span>{preset.label}</span>
                          </button>
                        ))}
                        <input
                          type="color"
                          aria-label="Couleur principale personnalisée"
                          value={siteConfig.primaryColor}
                          onChange={(e) =>
                            onUpdateConfig({ ...siteConfig, primaryColor: e.target.value })
                          }
                          className="w-9 h-8 p-0.5 rounded border border-[#E4DFD5] cursor-pointer bg-white"
                        />
                      </div>
                    </div>

                    {/* Secondary Accent Color */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-[#1A1917]">
                          Couleur secondaire (WhatsApp & Badges)
                        </span>
                        <span className="text-[11px] font-mono text-[#5C5852]">
                          {siteConfig.accentColor}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {ACCENT_COLOR_PRESETS.map((preset) => (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() =>
                              onUpdateConfig({ ...siteConfig, accentColor: preset.hex })
                            }
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors ${
                              siteConfig.accentColor.toLowerCase() === preset.hex.toLowerCase()
                                ? 'border-[#1A1917] bg-[#FAF8F4] font-semibold'
                                : 'border-[#E4DFD5] bg-white hover:border-[#1A1917]/40'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.hex }}
                              aria-hidden="true"
                            />
                            <span>{preset.label}</span>
                          </button>
                        ))}
                        <input
                          type="color"
                          aria-label="Couleur secondaire personnalisée"
                          value={siteConfig.accentColor}
                          onChange={(e) =>
                            onUpdateConfig({ ...siteConfig, accentColor: e.target.value })
                          }
                          className="w-9 h-8 p-0.5 rounded border border-[#E4DFD5] cursor-pointer bg-white"
                        />
                      </div>
                    </div>

                    {/* Canvas Background Color */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-[#1A1917]">
                          Fond général du site
                        </span>
                        <span className="text-[11px] font-mono text-[#5C5852]">
                          {siteConfig.canvasColor}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {CANVAS_COLOR_PRESETS.map((preset) => (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() =>
                              onUpdateConfig({ ...siteConfig, canvasColor: preset.hex })
                            }
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors ${
                              siteConfig.canvasColor.toLowerCase() === preset.hex.toLowerCase()
                                ? 'border-[#1A1917] bg-[#FAF8F4] font-semibold'
                                : 'border-[#E4DFD5] bg-white hover:border-[#1A1917]/40'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-black/20"
                              style={{ backgroundColor: preset.hex }}
                              aria-hidden="true"
                            />
                            <span>{preset.label}</span>
                          </button>
                        ))}
                        <input
                          type="color"
                          aria-label="Fond personnalisé"
                          value={siteConfig.canvasColor}
                          onChange={(e) =>
                            onUpdateConfig({ ...siteConfig, canvasColor: e.target.value })
                          }
                          className="w-9 h-8 p-0.5 rounded border border-[#E4DFD5] cursor-pointer bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Brand Wordmark Name, Color, Font Style & Bold */}
                  <div className="space-y-3.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                      Nom de marque & Typographie
                    </h3>

                    <div className="p-3.5 rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] flex items-center justify-between">
                      <span
                        className={`text-xl tracking-wide ${
                          siteConfig.brandBold ? 'font-bold' : 'font-semibold'
                        }`}
                        style={{
                          color: siteConfig.brandColor,
                          fontFamily: `"${siteConfig.brandFont}", Georgia, serif`,
                        }}
                      >
                        {siteConfig.brandName || 'Dar Al-Fakhar'}
                      </span>
                      <span className="text-[11px] text-[#5C5852]">Aperçu direct</span>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1A1917] mb-1">
                        Nom affiché
                      </label>
                      <input
                        type="text"
                        value={siteConfig.brandName}
                        onChange={(e) =>
                          onUpdateConfig({ ...siteConfig, brandName: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#1A1917] mb-1.5">
                        Couleur du titre « {siteConfig.brandName} »
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {PRIMARY_COLOR_PRESETS.map((preset) => (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() =>
                              onUpdateConfig({ ...siteConfig, brandColor: preset.hex })
                            }
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors ${
                              siteConfig.brandColor.toLowerCase() === preset.hex.toLowerCase()
                                ? 'border-[#1A1917] bg-[#FAF8F4] font-semibold'
                                : 'border-[#E4DFD5] bg-white'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.hex }}
                              aria-hidden="true"
                            />
                            <span>{preset.label}</span>
                          </button>
                        ))}
                        <input
                          type="color"
                          aria-label="Couleur du nom de marque"
                          value={siteConfig.brandColor}
                          onChange={(e) =>
                            onUpdateConfig({ ...siteConfig, brandColor: e.target.value })
                          }
                          className="w-9 h-8 p-0.5 rounded border border-[#E4DFD5] cursor-pointer bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#1A1917] mb-1">
                          Police d’écriture
                        </label>
                        <select
                          value={siteConfig.brandFont}
                          onChange={(e) =>
                            onUpdateConfig({
                              ...siteConfig,
                              brandFont: e.target.value as BrandFontStyle,
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                        >
                          {BRAND_FONTS.map((f) => (
                            <option key={f.value} value={f.value}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-end">
                        <label className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg cursor-pointer">
                          <span>Écriture en Gras (Bold)</span>
                          <input
                            type="checkbox"
                            checked={siteConfig.brandBold}
                            onChange={(e) =>
                              onUpdateConfig({
                                ...siteConfig,
                                brandBold: e.target.checked,
                              })
                            }
                            className="w-4 h-4 accent-[#163B70]"
                          />
                        </label>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-[#E4DFD5]">
                      {renderThemeCloudControls()}
                    </div>
                  </div>
                </>
              )}

              {/* TAB 2: IMAGES & TEXTS (LOGO, HERO, FOOTER) */}
              {activeTab === 'content' && (
                <>
                  <div className="p-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5]">
                    {renderThemeCloudControls()}
                  </div>

                  {/* Logo */}
                  <div className="space-y-3 pb-5 border-b border-[#E4DFD5]">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                      Logo du site
                    </h3>
                    <div className="flex items-center gap-3">
                      <img
                        src={siteConfig.logoUrl}
                        alt={siteConfig.brandName}
                        className="w-14 h-14 rounded-lg object-cover border border-[#E4DFD5] bg-[#FAF8F4] shrink-0"
                      />
                      <div className="flex-1 space-y-2">
                        <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-[#1A1917] bg-[#FAF8F4] border border-[#E4DFD5] hover:border-[#163B70] rounded-lg cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-[#163B70]" aria-hidden="true" />
                          <span>Importer un logo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="sr-only"
                          />
                        </label>
                        <input
                          type="text"
                          value={siteConfig.logoUrl}
                          onChange={(e) =>
                            onUpdateConfig({ ...siteConfig, logoUrl: e.target.value })
                          }
                          placeholder="Ou coller l’URL du logo"
                          className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Hero Image & Copy */}
                  <div className="space-y-3 pb-5 border-b border-[#E4DFD5]">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                      Bannière Hero & Textes principaux
                    </h3>

                    <div className="flex items-center gap-3">
                      <img
                        src={siteConfig.heroImageUrl}
                        alt="Hero"
                        className="w-20 h-14 rounded-lg object-cover border border-[#E4DFD5] bg-[#FAF8F4] shrink-0"
                      />
                      <div className="flex-1 space-y-2">
                        <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-[#1A1917] bg-[#FAF8F4] border border-[#E4DFD5] hover:border-[#163B70] rounded-lg cursor-pointer">
                          <ImageIcon className="w-3.5 h-3.5 text-[#163B70]" aria-hidden="true" />
                          <span>Changer l’image Hero</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleHeroImageUpload}
                            className="sr-only"
                          />
                        </label>
                        <input
                          type="text"
                          value={siteConfig.heroImageUrl}
                          onChange={(e) =>
                            onUpdateConfig({ ...siteConfig, heroImageUrl: e.target.value })
                          }
                          placeholder="Ou coller l’URL de l’image Hero"
                          className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1A1917] mb-1">
                        Accroche supérieure (Kicker)
                      </label>
                      <input
                        type="text"
                        value={siteConfig.heroKickerOverride}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...siteConfig,
                            heroKickerOverride: e.target.value,
                          })
                        }
                        placeholder="Laisser vide pour le texte multilingue"
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1A1917] mb-1">
                        Titre principal (H1)
                      </label>
                      <input
                        type="text"
                        value={siteConfig.heroTitleOverride}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...siteConfig,
                            heroTitleOverride: e.target.value,
                          })
                        }
                        placeholder="Laisser vide pour le texte multilingue"
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1A1917] mb-1">
                        Sous-titre principal
                      </label>
                      <textarea
                        rows={2}
                        value={siteConfig.heroSubtitleOverride}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...siteConfig,
                            heroSubtitleOverride: e.target.value,
                          })
                        }
                        placeholder="Laisser vide pour le texte multilingue"
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                      />
                    </div>
                  </div>

                  {/* Footer Texts */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                      Textes du pied de page (Footer)
                    </h3>

                    <div>
                      <label className="block text-xs font-medium text-[#1A1917] mb-1">
                        Slogan du footer
                      </label>
                      <input
                        type="text"
                        value={siteConfig.footerTaglineOverride}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...siteConfig,
                            footerTaglineOverride: e.target.value,
                          })
                        }
                        placeholder="Laisser vide pour le texte multilingue"
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1A1917] mb-1">
                        Adresse / Signature atelier
                      </label>
                      <input
                        type="text"
                        value={siteConfig.footerAddressOverride}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...siteConfig,
                            footerAddressOverride: e.target.value,
                          })
                        }
                        placeholder="Laisser vide pour le texte multilingue"
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E4DFD5]">
                    {renderThemeCloudControls()}
                  </div>
                </>
              )}

              {/* TAB 3: FIRESTORE PRODUCTS & COLOR VARIATIONS MANAGER */}
              {activeTab === 'items' && (
                <AdminProductsManager
                  language={language}
                  primaryColor={siteConfig.primaryColor}
                  accentColor={siteConfig.accentColor}
                />
              )}

              {/* TAB 4: CONTACT, HOURS & PORTABLE JSON EXPORT/IMPORT */}
              {activeTab === 'contact' && (
                <div className="space-y-5">
                  <div className="p-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5]">
                    {renderThemeCloudControls()}
                  </div>

                  <div className="space-y-3.5 pb-5 border-b border-[#E4DFD5]">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                      Horaires & Coordonnées
                    </h3>

                    <div>
                      <label className="block text-xs font-medium text-[#1A1917] mb-1">
                        Heures d’ouverture (Working Hours)
                      </label>
                      <input
                        type="text"
                        value={siteConfig.workingHours}
                        onChange={(e) =>
                          onUpdateConfig({ ...siteConfig, workingHours: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#1A1917] mb-1">
                          Téléphone affiché
                        </label>
                        <input
                          type="text"
                          value={siteConfig.phoneDisplay}
                          onChange={(e) =>
                            onUpdateConfig({ ...siteConfig, phoneDisplay: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#1A1917] mb-1">
                          Numéro WhatsApp
                        </label>
                        <input
                          type="text"
                          value={siteConfig.whatsappDigits}
                          onChange={(e) =>
                            onUpdateConfig({ ...siteConfig, whatsappDigits: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1A1917] mb-1">
                        Ville / Localisation
                      </label>
                      <input
                        type="text"
                        value={siteConfig.locationLine}
                        onChange={(e) =>
                          onUpdateConfig({ ...siteConfig, locationLine: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                      />
                    </div>
                  </div>

                  {/* Portable Studio Backup (Export / Import across websites) */}
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                        Sauvegarde & Transfert Studio (JSON)
                      </h3>
                      <p className="text-[11px] text-[#5C5852] mt-0.5">
                        Exportez ou importez vos couleurs, images et articles sur vos autres sites.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleExportSiteJson}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#1A1917] bg-[#FAF8F4] border border-[#E4DFD5] hover:border-[#163B70] rounded-lg transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Exporter JSON</span>
                      </button>

                      <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#1A1917] bg-[#FAF8F4] border border-[#E4DFD5] hover:border-[#163B70] rounded-lg cursor-pointer transition-colors">
                        <FileJson className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Importer JSON</span>
                        <input
                          type="file"
                          accept="application/json"
                          onChange={handleImportSiteJson}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E4DFD5]">
                    {renderThemeCloudControls()}
                  </div>
                </div>
              )}

              {/* TAB 5: SOCIAL MEDIA ICONS MANAGER */}
              {activeTab === 'social' && (() => {
                const cloudBaseline: SocialLinkItem[] =
                  cloudSocialLinks ?? defaultConfig.socialLinks ?? DEFAULT_SOCIAL_LINKS;
                const hasUnsavedSocials =
                  !socialCloudSynced ||
                  JSON.stringify(socialDraft) !== JSON.stringify(cloudBaseline);
                const adminReady = isAuthorizedAdmin(adminUser);

                const applyLiveSocialDraft = (nextList: SocialLinkItem[]) => {
                  setSocialDraft(nextList);
                  onUpdateConfig({
                    ...siteConfig,
                    socialLinks: nextList,
                  });
                };

                const commitSocialChanges = async (
                  nextList: SocialLinkItem[] = socialDraft,
                  message = 'Réseaux sociaux enregistrés et publiés sur le site'
                ) => {
                  setSocialSyncError(null);
                  setSavingSocials(true);
                  const normalized = nextList.map((item) => {
                    const cleanHref = normalizeSocialHref(item.url || '', item.platform);
                    return {
                      ...item,
                      label: item.label.trim() || item.platform,
                      url: cleanHref || item.url.trim(),
                    };
                  });

                  applyLiveSocialDraft(normalized);

                  try {
                    let activeUser = auth.currentUser;
                    if (!isAuthorizedAdmin(activeUser)) {
                      const cred = await signInWithPopup(auth, googleProvider);
                      if (!isAuthorizedAdmin(cred.user)) {
                        await signOut(auth);
                        setSocialSyncError(
                          `Enregistré dans l’aperçu uniquement. Connectez-vous avec ${AUTHORIZED_ADMIN_EMAILS.join(' ou ')} pour publier sur le site.`
                        );
                        return;
                      }
                      activeUser = cred.user;
                      setAdminUser(cred.user);
                    }

                    const persisted = await savePublicSiteConfig(
                      {
                        ...siteConfig,
                        socialLinks: normalized,
                      },
                      activeUser?.email || PRIMARY_ADMIN_EMAIL
                    );
                    applyLiveSocialDraft(persisted.socialLinks);
                    lastFailedAutoSaveSigRef.current = null;
                    onSocialCloudSyncedChange?.(true, persisted.socialLinks);
                    onThemeCloudSyncedChange?.(true, persisted.theme);
                    onDonationCloudSyncedChange?.(true, persisted.donation);
                    onVerificationCloudSyncedChange?.(true, persisted.verification);
                    setSocialSavedFeedback(true);
                    window.setTimeout(() => setSocialSavedFeedback(false), 2400);
                    showToast(message);
                  } catch (err) {
                    const errCode =
                      typeof err === 'object' && err !== null && 'code' in err
                        ? String((err as { code?: unknown }).code)
                        : '';
                    const errMsg =
                      errCode === 'auth/popup-blocked'
                        ? 'Fenêtre Google bloquée par le navigateur — autorisez les popups ou ouvrez l’éditeur dans un nouvel onglet.'
                        : errCode === 'auth/popup-closed-by-user'
                          ? 'Connexion Google fermée avant validation.'
                          : err instanceof Error
                            ? err.message
                            : 'Synchronisation cloud annulée';
                    setSocialSyncError(
                      `Enregistré dans cet onglet uniquement, non publié sur le site (${errMsg}).`
                    );
                  } finally {
                    setSavingSocials(false);
                  }
                };

                const handleAdminConnectAndSync = async () => {
                  await commitSocialChanges(
                    socialDraft,
                    'Réseaux sociaux synchronisés sur votre site public'
                  );
                };

                const updateSocialDraftItem = (
                  id: string,
                  patch: Partial<SocialLinkItem>
                ) => {
                  const next = socialDraft.map((item) =>
                    item.id === id ? { ...item, ...patch } : item
                  );
                  applyLiveSocialDraft(next);
                };

                const handleAddSocial = () => {
                  const nextItem: SocialLinkItem = {
                    id: `social-${Date.now().toString(36)}`,
                    platform: 'tiktok',
                    label: 'TikTok',
                    url: 'https://www.tiktok.com/@',
                    enabled: true,
                  };
                  applyLiveSocialDraft([...socialDraft, nextItem]);
                };

                const handleRemoveSocial = (id: string) => {
                  applyLiveSocialDraft(socialDraft.filter((item) => item.id !== id));
                };

                return (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917] flex items-center gap-1.5">
                          <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Icônes Réseaux Sociaux (Pied de page)</span>
                        </h3>
                        <p className="text-[11px] text-[#5C5852] mt-0.5">
                          Modifiez les liens, changez d’icône, puis cliquez sur Enregistrer.
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={handleAddSocial}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1A1917] bg-[#FAF8F4] border border-[#E4DFD5] hover:border-[#163B70] rounded-lg"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Ajouter</span>
                        </button>

                        <button
                          type="button"
                          disabled={savingSocials}
                          onClick={() => void commitSocialChanges()}
                          title="Enregistrer et publier les réseaux sociaux"
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60"
                          style={{
                            backgroundColor: hasUnsavedSocials
                              ? siteConfig.primaryColor
                              : siteConfig.accentColor,
                          }}
                        >
                          {socialSavedFeedback && !hasUnsavedSocials ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {savingSocials
                              ? 'Enregistrement...'
                              : socialSavedFeedback && !hasUnsavedSocials
                                ? 'Enregistré'
                                : 'Enregistrer'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {adminReady ? (
                      <div
                        className={`px-3 py-2 rounded-lg border flex flex-wrap items-center justify-between gap-2 text-[11px] ${
                          socialCloudSynced && !hasUnsavedSocials
                            ? 'bg-[#FAF8F4] border-[#1D5C42]/30 text-[#1D5C42]'
                            : 'bg-[#FFF8EB] border-[#C2841F]/40 text-[#7A500B]'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {socialCloudSynced && !hasUnsavedSocials
                              ? `Publié en direct (${adminUser?.email})`
                              : `Connecté (${adminUser?.email}) — cliquez sur Enregistrer pour publier`}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await signOut(auth);
                            setAdminUser(null);
                            await handleAdminConnectAndSync();
                          }}
                          className="text-[11px] font-semibold underline hover:no-underline shrink-0"
                        >
                          Changer de compte
                        </button>
                      </div>
                    ) : (
                      <div className="px-3 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#E4DFD5] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C5852]">
                        <span>
                          Connectez-vous avec Google ({AUTHORIZED_ADMIN_EMAILS.join(' ou ')}) pour appliquer vos liens sur le site publié.
                        </span>
                        <button
                          type="button"
                          disabled={savingSocials}
                          onClick={() => void handleAdminConnectAndSync()}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white rounded-md hover:opacity-90 shrink-0"
                          style={{ backgroundColor: siteConfig.primaryColor }}
                        >
                          <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Connecter & Publier</span>
                        </button>
                      </div>
                    )}

                    {(socialSyncError || socialCloudError) && (
                      <div className="px-3 py-2 rounded-lg bg-[#FFF4F2] border border-[#B5482A]/35 text-xs text-[#B5482A]">
                        {socialSyncError || socialCloudError}
                      </div>
                    )}

                    {hasUnsavedSocials && (
                      <div className="px-3 py-2 rounded-lg bg-[#FFF8EB] border border-[#C2841F]/40 flex items-center justify-between gap-2 text-xs text-[#7A500B]">
                        <span>Modifications non enregistrées</span>
                        <button
                          type="button"
                          disabled={savingSocials}
                          onClick={() => void commitSocialChanges()}
                          className="inline-flex items-center gap-1 font-semibold underline hover:no-underline shrink-0"
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Enregistrer</span>
                        </button>
                      </div>
                    )}

                    {socialDraft.length === 0 ? (
                      <div className="p-5 bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl text-center space-y-2.5">
                        <p className="text-xs text-[#5C5852]">
                          Aucune icône de réseau social configurée.
                        </p>
                        <div className="flex items-center justify-center gap-3">
                          <button
                            type="button"
                            onClick={() => applyLiveSocialDraft(DEFAULT_SOCIAL_LINKS)}
                            className="text-xs font-semibold text-[#163B70] hover:underline"
                          >
                            Restaurer les icônes par défaut
                          </button>
                          {hasUnsavedSocials && (
                            <button
                              type="button"
                              disabled={savingSocials}
                              onClick={() => void commitSocialChanges([])}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white rounded-lg disabled:opacity-60"
                              style={{ backgroundColor: siteConfig.primaryColor }}
                            >
                              <Save className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Enregistrer</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {socialDraft.map((item) => {
                          const savedMatch = cloudBaseline.find((s) => s.id === item.id);
                          const isItemDirty =
                            !socialCloudSynced ||
                            !savedMatch ||
                            savedMatch.platform !== item.platform ||
                            savedMatch.label !== item.label ||
                            savedMatch.url !== item.url ||
                            savedMatch.enabled !== item.enabled;

                          return (
                            <div
                              key={item.id}
                              className={`p-3 rounded-xl border space-y-2 transition-colors ${
                                isItemDirty
                                  ? 'bg-[#FFFDF7] border-[#C2841F]/60'
                                  : item.enabled
                                    ? 'bg-[#FAF8F4] border-[#E4DFD5]'
                                    : 'bg-white border-[#E4DFD5]/70 opacity-65'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 sm:gap-2">
                                <span className="w-9 h-9 rounded-lg bg-white border border-[#E4DFD5] text-[#1A1917] flex items-center justify-center shrink-0">
                                  <SocialPlatformIcon platform={item.platform} />
                                </span>

                                <select
                                  value={item.platform}
                                  onChange={(e) => {
                                    const nextPlatform = e.target.value as SocialPlatform;
                                    const opt = SOCIAL_PLATFORM_OPTIONS.find(
                                      (o) => o.platform === nextPlatform
                                    );
                                    updateSocialDraftItem(item.id, {
                                      platform: nextPlatform,
                                      label: opt ? opt.label : item.label,
                                    });
                                  }}
                                  aria-label="Plateforme"
                                  className="px-2 py-2 text-xs font-medium bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917]"
                                >
                                  {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
                                    <option key={opt.platform} value={opt.platform}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>

                                <input
                                  type="text"
                                  value={item.label}
                                  onChange={(e) =>
                                    updateSocialDraftItem(item.id, { label: e.target.value })
                                  }
                                  placeholder="Nom affiché"
                                  className="flex-1 min-w-0 px-2.5 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                                />

                                <button
                                  type="button"
                                  disabled={savingSocials}
                                  onClick={() =>
                                    void commitSocialChanges(
                                      socialDraft,
                                      `Modification enregistrée et publiée (${item.label || item.platform})`
                                    )
                                  }
                                  title="Enregistrer et publier cette modification"
                                  aria-label={`Enregistrer ${item.label || item.platform}`}
                                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-colors disabled:opacity-60 ${
                                    isItemDirty
                                      ? 'text-white border-transparent shadow-xs hover:opacity-90'
                                      : 'bg-white border-[#E4DFD5] text-[#163B70] hover:border-[#163B70]'
                                  }`}
                                  style={
                                    isItemDirty
                                      ? { backgroundColor: siteConfig.accentColor }
                                      : undefined
                                  }
                                >
                                  <Save className="w-4 h-4" aria-hidden="true" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSocialDraftItem(item.id, { enabled: !item.enabled })
                                  }
                                  title={item.enabled ? 'Masquer cette icône' : 'Afficher cette icône'}
                                  aria-label={item.enabled ? 'Masquer' : 'Afficher'}
                                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                                    item.enabled
                                      ? 'bg-white border-[#1D5C42]/40 text-[#1D5C42]'
                                      : 'bg-[#F2EFE9] border-[#E4DFD5] text-[#5C5852]'
                                  }`}
                                >
                                  {item.enabled ? (
                                    <Eye className="w-4 h-4" aria-hidden="true" />
                                  ) : (
                                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleRemoveSocial(item.id)}
                                  title="Supprimer cette icône"
                                  aria-label="Supprimer"
                                  className="w-9 h-9 rounded-lg bg-white border border-[#E4DFD5] text-[#B5482A] hover:border-[#B5482A] flex items-center justify-center shrink-0"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>

                              <input
                                type="url"
                                value={item.url}
                                onChange={(e) =>
                                  updateSocialDraftItem(item.id, { url: e.target.value })
                                }
                                placeholder="https://..."
                                className="w-full px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                              />

                              {(() => {
                                const resolvedHref = normalizeSocialHref(
                                  item.url || '',
                                  item.platform
                                );
                                return resolvedHref ? (
                                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#5C5852]">
                                    <span className="truncate">
                                      Lien actif : {resolvedHref}
                                    </span>
                                    <a
                                      href={resolvedHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[#163B70] font-semibold hover:underline shrink-0"
                                    >
                                      <span>Tester</span>
                                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                    </a>
                                  </div>
                                ) : (
                                  <p className="text-[11px] text-[#B5482A]">
                                    Entrez une URL valide (ex: https://bsky.app/profile/...) pour afficher cette icône.
                                  </p>
                                );
                              })()}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {(socialSyncError || socialCloudError) && (
                      <div className="px-3 py-2 rounded-lg bg-[#FFF4F2] border border-[#B5482A]/35 text-xs text-[#B5482A]">
                        {socialSyncError || socialCloudError}
                      </div>
                    )}

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DFD5]">
                      <button
                        type="button"
                        disabled={savingSocials}
                        onClick={() =>
                          void commitSocialChanges(
                            DEFAULT_SOCIAL_LINKS,
                            'Icônes sociales par défaut restaurées et publiées'
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5852] hover:text-[#1A1917] disabled:opacity-60"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Restaurer par défaut</span>
                      </button>

                      <button
                        type="button"
                        disabled={savingSocials}
                        onClick={() => void commitSocialChanges()}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60"
                        style={{ backgroundColor: siteConfig.primaryColor }}
                      >
                        <Save className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {savingSocials
                            ? 'Enregistrement...'
                            : hasUnsavedSocials || !socialCloudSynced
                              ? 'Enregistrer & publier'
                              : 'Enregistrer les réseaux sociaux'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* TAB 6: BANK SETTINGS & DIRECT BANK TRANSFER ADMIN DASHBOARD */}
              {activeTab === 'bank' && (
                <AdminBankDashboard
                  bankSettings={bankSettings}
                  primaryColor={siteConfig.primaryColor}
                  accentColor={siteConfig.accentColor}
                />
              )}

              {/* TAB 7: NEWSLETTER SUBSCRIBERS */}
              {activeTab === 'subscribers' && (
                <AdminSubscribersPanel primaryColor={siteConfig.primaryColor} />
              )}

              {/* TAB 8: CUSTOMER APPOINTMENTS */}
              {activeTab === 'appointments' && (
                <AdminAppointmentsPanel
                  primaryColor={siteConfig.primaryColor}
                  accentColor={siteConfig.accentColor}
                />
              )}

              {/* TAB 9: PAYPAL DONATION SETTINGS */}
              {activeTab === 'donation' && (() => {
                const donationState: DonationConfig = {
                  ...DEFAULT_DONATION_CONFIG,
                  ...(siteConfig.donation ?? {}),
                  presetAmounts:
                    siteConfig.donation?.presetAmounts &&
                    siteConfig.donation.presetAmounts.length > 0
                      ? siteConfig.donation.presetAmounts
                      : DEFAULT_DONATION_CONFIG.presetAmounts,
                };

                const updateDonation = (patch: Partial<DonationConfig>) => {
                  onUpdateConfig({
                    ...siteConfig,
                    donation: {
                      ...donationState,
                      ...patch,
                    },
                  });
                };

                const testDonateUrl = buildPaypalDonationUrl(
                  donationState,
                  donationState.presetAmounts[1] ?? donationState.presetAmounts[0] ?? 25,
                  `Soutien Atelier ${siteConfig.brandName}`
                );

                return (
                  <div className="space-y-5">
                    <div className="p-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5]">
                      {renderThemeCloudControls()}
                    </div>

                    <div className="space-y-4 pb-5 border-b border-[#E4DFD5]">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917] flex items-center gap-1.5">
                            <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Option Donation · PayPal</span>
                          </h3>
                          <p className="text-[11px] text-[#5C5852] mt-0.5">
                            Permet aux visiteurs de soutenir l’atelier par don libre via PayPal.
                          </p>
                        </div>
                      </div>

                      <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5] cursor-pointer">
                        <div>
                          <span className="block text-xs font-semibold text-[#1A1917]">
                            Afficher la section Donation sur le site
                          </span>
                          <span className="block text-[11px] text-[#5C5852] mt-0.5">
                            Active la section « Soutenir l’atelier » et le bouton en pied de page.
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={donationState.enabled}
                          onChange={(e) => updateDonation({ enabled: e.target.checked })}
                          className="w-4 h-4 accent-[#163B70] shrink-0"
                        />
                      </label>

                      <div className="p-3.5 rounded-xl bg-white border border-[#E4DFD5] space-y-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1917]">
                          <Wallet className="w-4 h-4" style={{ color: siteConfig.primaryColor }} aria-hidden="true" />
                          <span>Compte PayPal bénéficiaire</span>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#1A1917] mb-1">
                            Adresse e-mail PayPal *
                          </label>
                          <input
                            type="email"
                            value={donationState.paypalEmail}
                            onChange={(e) =>
                              updateDonation({ paypalEmail: e.target.value })
                            }
                            placeholder="najibsn07@gmail.com"
                            className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                          />
                          <span className="block text-[11px] text-[#5C5852] mt-1">
                            Les dons envoyés via le bouton PayPal du site arrivent directement sur ce compte.
                          </span>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#1A1917] mb-1">
                            Lien PayPal.Me ou lien de don personnalisé (optionnel)
                          </label>
                          <input
                            type="url"
                            value={donationState.paypalLink}
                            onChange={(e) =>
                              updateDonation({ paypalLink: e.target.value })
                            }
                            placeholder="https://paypal.me/VotreNom (laisser vide pour utiliser l’e-mail ci-dessus)"
                            className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-[#1A1917] mb-1">
                              Devise des dons
                            </label>
                            <select
                              value={donationState.currency}
                              onChange={(e) =>
                                updateDonation({
                                  currency: e.target.value as DonationCurrency,
                                })
                              }
                              className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                            >
                              <option value="EUR">EUR (€)</option>
                              <option value="USD">USD ($)</option>
                              <option value="GBP">GBP (£)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-[#1A1917] mb-1">
                              Montants suggérés (séparés par virgule)
                            </label>
                            <input
                              type="text"
                              value={donationState.presetAmounts.join(', ')}
                              onChange={(e) => {
                                const parsed = e.target.value
                                  .split(',')
                                  .map((part) => Number(part.trim()))
                                  .filter((n) => Number.isFinite(n) && n > 0 && n <= 100000)
                                  .slice(0, 6);
                                if (parsed.length > 0) {
                                  updateDonation({ presetAmounts: parsed });
                                }
                              }}
                              placeholder="10, 25, 50, 100"
                              className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                            />
                          </div>
                        </div>

                        {testDonateUrl && (
                          <div className="pt-1 flex items-center justify-between gap-2 text-[11px] text-[#5C5852]">
                            <span>Aperçu du lien PayPal généré :</span>
                            <a
                              href={testDonateUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold hover:underline shrink-0"
                              style={{ color: siteConfig.primaryColor }}
                            >
                              <span>Tester le don PayPal</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                          Textes de la section Donation (optionnel)
                        </h4>

                        <div>
                          <label className="block text-xs font-medium text-[#1A1917] mb-1">
                            Titre personnalisé
                          </label>
                          <input
                            type="text"
                            value={donationState.titleOverride}
                            onChange={(e) =>
                              updateDonation({ titleOverride: e.target.value })
                            }
                            placeholder="Laisser vide pour le titre multilingue automatique"
                            className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#1A1917] mb-1">
                            Description personnalisée
                          </label>
                          <textarea
                            rows={2}
                            value={donationState.subtitleOverride}
                            onChange={(e) =>
                              updateDonation({ subtitleOverride: e.target.value })
                            }
                            placeholder="Laisser vide pour le texte multilingue automatique"
                            className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-1">
                      {renderThemeCloudControls()}
                    </div>
                  </div>
                );
              })()}

              {/* TAB 10: VERIFICATION & ADS */}
              {activeTab === 'verification' && (
                <AdminVerificationPanel
                  verification={siteConfig.verification ?? DEFAULT_VERIFICATION_CONFIG}
                  primaryColor={siteConfig.primaryColor}
                  onChange={(nextVerification) =>
                    onUpdateConfig({ ...siteConfig, verification: nextVerification })
                  }
                  cloudControls={renderThemeCloudControls()}
                />
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-[#E4DFD5] bg-[#FAF8F4] space-y-2">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextConfig = {
                      ...siteConfig,
                      socialLinks: socialDraft,
                    };
                    onUpdateConfig(nextConfig);
                    if (isAuthorizedAdmin(auth.currentUser) && hasUnsavedCloudState) {
                      void commitThemeChanges(nextConfig, '', false);
                    }
                    setDrawerOpen(false);
                    setVisitorPreview(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90"
                  style={{ backgroundColor: siteConfig.primaryColor }}
                >
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Aperçu visiteur</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5] rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Réinitialiser</span>
                </button>
              </div>
              <p className="text-[11px] text-center text-[#5C5852]">
                Enregistrement automatique · Masqué automatiquement sur le site publié
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
