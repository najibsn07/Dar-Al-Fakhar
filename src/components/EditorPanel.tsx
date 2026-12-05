import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Building2,
  Check,
  Download,
  Eye,
  EyeOff,
  FileJson,
  Image as ImageIcon,
  Layers,
  LogIn,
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
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useState } from 'react';
import {
  auth,
  googleProvider,
  isAuthorizedAdmin,
  PRIMARY_ADMIN_EMAIL,
} from '../firebase';
import { savePublicSocialLinks } from '../services/siteConfigService';
import {
  BankSettings,
  BrandFontStyle,
  LanguageCode,
  PotteryPiece,
  SiteConfig,
  SocialLinkItem,
  SocialPlatform,
} from '../types/pottery';
import { AdminBankDashboard } from './AdminBankDashboard';
import { AdminProductsManager } from './AdminProductsManager';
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
    tab: 'style' | 'content' | 'items' | 'contact' | 'bank' | 'social';
    nonce: number;
  } | null;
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
}: EditorPanelProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'style' | 'content' | 'items' | 'contact' | 'bank' | 'social'>('items');
  const [visitorPreview, setVisitorPreview] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [socialDraft, setSocialDraft] = useState<SocialLinkItem[]>(
    () => siteConfig.socialLinks ?? defaultConfig.socialLinks ?? DEFAULT_SOCIAL_LINKS
  );
  const [socialSavedFeedback, setSocialSavedFeedback] = useState(false);
  const [savingSocials, setSavingSocials] = useState(false);
  const [socialSyncError, setSocialSyncError] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<User | null>(() => auth.currentUser);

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
      readFileAsDataUrl(file, (url) => {
        onUpdateConfig({ ...siteConfig, logoUrl: url });
        showToast('Logo mis à jour');
      });
    }
  };

  const handleHeroImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      readFileAsDataUrl(file, (url) => {
        onUpdateConfig({ ...siteConfig, heroImageUrl: url });
        showToast('Image bannière mise à jour');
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
    onUpdateConfig({ ...defaultConfig, isPublished: false });
    onResetPieces();
    showToast('Style du site réinitialisé par défaut');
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
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${
              activeTab === 'bank' || activeTab === 'items' ? 'max-w-2xl' : 'max-w-xl'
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

            {/* 6 Professional Studio Navigation Tabs */}
            <div className="px-4 sm:px-6 py-2.5 border-b border-[#E4DFD5] grid grid-cols-3 sm:grid-cols-6 gap-1.5 bg-[#FAF8F4]">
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
                  </div>
                </>
              )}

              {/* TAB 2: IMAGES & TEXTS (LOGO, HERO, FOOTER) */}
              {activeTab === 'content' && (
                <>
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
                </div>
              )}

              {/* TAB 5: SOCIAL MEDIA ICONS MANAGER */}
              {activeTab === 'social' && (() => {
                const savedSocials: SocialLinkItem[] =
                  siteConfig.socialLinks ?? defaultConfig.socialLinks ?? DEFAULT_SOCIAL_LINKS;
                const hasUnsavedSocials =
                  JSON.stringify(socialDraft) !== JSON.stringify(savedSocials);
                const adminReady = isAuthorizedAdmin(adminUser);

                const commitSocialChanges = async (
                  nextList: SocialLinkItem[] = socialDraft,
                  message = 'Réseaux sociaux enregistrés et publiés sur le site'
                ) => {
                  setSocialSyncError(null);
                  setSavingSocials(true);
                  const normalized = nextList.map((item) => {
                    const cleanHref = normalizeSocialHref(item.url || '');
                    return {
                      ...item,
                      label: item.label.trim() || item.platform,
                      url: cleanHref || item.url.trim(),
                    };
                  });

                  setSocialDraft(normalized);
                  onUpdateConfig({
                    ...siteConfig,
                    socialLinks: normalized,
                  });

                  try {
                    let activeUser = auth.currentUser;
                    if (!isAuthorizedAdmin(activeUser)) {
                      const cred = await signInWithPopup(auth, googleProvider);
                      if (!isAuthorizedAdmin(cred.user)) {
                        await signOut(auth);
                        setSocialSyncError(
                          `Enregistré localement uniquement. Connectez-vous avec ${PRIMARY_ADMIN_EMAIL} pour publier sur le site.`
                        );
                        return;
                      }
                      activeUser = cred.user;
                      setAdminUser(cred.user);
                    }

                    const persisted = await savePublicSocialLinks(
                      normalized,
                      activeUser?.email || PRIMARY_ADMIN_EMAIL
                    );
                    setSocialDraft(persisted);
                    onUpdateConfig({
                      ...siteConfig,
                      socialLinks: persisted,
                    });
                    setSocialSavedFeedback(true);
                    window.setTimeout(() => setSocialSavedFeedback(false), 2400);
                    showToast(message);
                  } catch (err) {
                    const errMsg =
                      err instanceof Error ? err.message : 'Synchronisation cloud annulée';
                    setSocialSyncError(
                      `Enregistré localement, mais non publié sur le site (${errMsg}).`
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
                  setSocialDraft((prev) =>
                    prev.map((item) =>
                      item.id === id ? { ...item, ...patch } : item
                    )
                  );
                };

                const handleAddSocial = () => {
                  const nextItem: SocialLinkItem = {
                    id: `social-${Date.now().toString(36)}`,
                    platform: 'tiktok',
                    label: 'TikTok',
                    url: 'https://www.tiktok.com/@',
                    enabled: true,
                  };
                  setSocialDraft((prev) => [...prev, nextItem]);
                };

                const handleRemoveSocial = (id: string) => {
                  setSocialDraft((prev) => prev.filter((item) => item.id !== id));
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
                      <div className="px-3 py-2 rounded-lg bg-[#FAF8F4] border border-[#1D5C42]/30 flex items-center gap-2 text-[11px] text-[#1D5C42]">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Synchronisé en direct avec votre site public ({adminUser?.email})
                        </span>
                      </div>
                    ) : (
                      <div className="px-3 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#E4DFD5] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C5852]">
                        <span>
                          Connectez-vous avec Google ({PRIMARY_ADMIN_EMAIL}) pour appliquer vos liens sur le site publié.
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

                    {socialSyncError && (
                      <div className="px-3 py-2 rounded-lg bg-[#FFF4F2] border border-[#B5482A]/35 text-xs text-[#B5482A]">
                        {socialSyncError}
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
                            onClick={() => setSocialDraft(DEFAULT_SOCIAL_LINKS)}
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
                          const savedMatch = savedSocials.find((s) => s.id === item.id);
                          const isItemDirty =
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
                            </div>
                          );
                        })}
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
                            : hasUnsavedSocials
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
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-[#E4DFD5] bg-[#FAF8F4] space-y-2">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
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
