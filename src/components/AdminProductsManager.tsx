import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Check,
  Database,
  Edit3,
  Lock,
  LogIn,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { POTTERY_COLLECTION } from '../data/pottery';
import {
  auth,
  AUTHORIZED_ADMIN_EMAILS,
  googleProvider,
  isAuthorizedAdmin,
} from '../firebase';
import {
  compressProductImageFile,
  deleteProductFromFirestore,
  makeUniformLocalized,
  saveProductToFirestore,
  seedCatalogToFirestore,
  subscribeAdminProducts,
} from '../services/productsService';
import {
  LanguageCode,
  PotteryCategory,
  PotteryPiece,
  PotteryVariant,
} from '../types/pottery';
import { ResilientImage } from './ResilientImage';

interface AdminProductsManagerProps {
  language: LanguageCode;
  primaryColor: string;
  accentColor: string;
}

const CATEGORIES: { value: Exclude<PotteryCategory, 'all'>; label: string }[] = [
  { value: 'safi', label: 'Céramique de Safi' },
  { value: 'terracotta', label: 'Terre cuite · Marrakech' },
  { value: 'tableware', label: 'Art de la table · Safi & Marrakech' },
];

interface DraftVariant {
  id: string;
  colorName: string;
  dimensions: string;
  priceEur: number;
  stock: number;
  swatchHex: string;
  image: string;
}

interface DraftProduct {
  id: string;
  isNew: boolean;
  title: string;
  subtitle: string;
  description: string;
  originCity: string;
  category: Exclude<PotteryCategory, 'all'>;
  image: string;
  isPublished: boolean;
  sortOrder: number;
  variants: DraftVariant[];
  sourcePiece?: PotteryPiece;
}

function createEmptyDraft(defaultSort: number): DraftProduct {
  const newId = `piece-${Date.now()}`;
  const defaultImg = POTTERY_COLLECTION[0].image;
  return {
    id: newId,
    isNew: true,
    title: '',
    subtitle: '',
    description: '',
    originCity: 'Safi, Maroc',
    category: 'safi',
    image: defaultImg,
    isPublished: true,
    sortOrder: defaultSort,
    variants: [
      {
        id: `${newId}-cobalt`,
        colorName: 'Bleu Cobalt',
        dimensions: 'H 32 cm × Ø 22 cm',
        priceEur: 120,
        stock: 6,
        swatchHex: '#163B70',
        image: defaultImg,
      },
      {
        id: `${newId}-emerald`,
        colorName: 'Vert Émeraude',
        dimensions: 'H 32 cm × Ø 22 cm',
        priceEur: 120,
        stock: 4,
        swatchHex: '#1D5C42',
        image: POTTERY_COLLECTION[0].variants[1]?.image || defaultImg,
      },
    ],
  };
}

function pieceToDraft(piece: PotteryPiece, lang: LanguageCode): DraftProduct {
  return {
    id: piece.id,
    isNew: false,
    title: piece.title[lang] || piece.title.fr,
    subtitle: piece.subtitle[lang] || piece.subtitle.fr,
    description: piece.description[lang] || piece.description.fr,
    originCity: piece.originCity,
    category: piece.category,
    image: piece.image,
    isPublished: piece.isPublished !== false,
    sortOrder: piece.sortOrder ?? 10,
    variants: piece.variants.map((v) => ({
      id: v.id,
      colorName: v.colorName || v.label[lang] || v.label.fr,
      dimensions: v.dimensions,
      priceEur: v.priceEur,
      stock: typeof v.stock === 'number' ? v.stock : 5,
      swatchHex: v.swatchHex,
      image: v.image || piece.image,
    })),
    sourcePiece: piece,
  };
}

export function AdminProductsManager({
  language,
  primaryColor,
  accentColor,
}: AdminProductsManagerProps) {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [products, setProducts] = useState<PotteryPiece[]>([]);
  const [fromFirestore, setFromFirestore] = useState(false);
  const [draft, setDraft] = useState<DraftProduct | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const authorized = isAuthorizedAdmin(user);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authorized) {
      setProducts([]);
      return;
    }
    const unsub = subscribeAdminProducts(
      ({ products: list, fromFirestore: persisted }) => {
        setProducts(list);
        setFromFirestore(persisted);
      },
      (err) => setErrorMsg(err.message)
    );
    return () => unsub();
  }, [authorized]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const handleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!isAuthorizedAdmin(cred.user)) {
        await signOut(auth);
        setAuthError(
          `Accès réservé aux comptes administrateurs autorisés (${AUTHORIZED_ADMIN_EMAILS.join(' ou ')}).`
        );
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Connexion Google annulée.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSeedInitial = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await seedCatalogToFirestore(POTTERY_COLLECTION);
      showNotice('Catalogue initial publié dans Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la synchronisation.');
    } finally {
      setBusy(false);
    }
  };

  const handleBaseImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    setErrorMsg(null);
    try {
      const dataUrl = await compressProductImageFile(file);
      setDraft({ ...draft, image: dataUrl });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image invalide.');
    }
  };

  const handleVariantImageUpload = async (
    variantIdx: number,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    setErrorMsg(null);
    try {
      const dataUrl = await compressProductImageFile(file);
      setDraft({
        ...draft,
        variants: draft.variants.map((v, i) =>
          i === variantIdx ? { ...v, image: dataUrl } : v
        ),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image invalide.');
    }
  };

  const handleAddVariant = () => {
    if (!draft) return;
    const nextIdx = draft.variants.length + 1;
    setDraft({
      ...draft,
      variants: [
        ...draft.variants,
        {
          id: `${draft.id}-c${nextIdx}-${Date.now().toString(36).slice(-3)}`,
          colorName: `Couleur ${nextIdx}`,
          dimensions: draft.variants[0]?.dimensions || 'Standard',
          priceEur: draft.variants[0]?.priceEur || 110,
          stock: 5,
          swatchHex: '#B5482A',
          image: draft.image,
        },
      ],
    });
  };

  const handleRemoveVariant = (idx: number) => {
    if (!draft || draft.variants.length <= 1) return;
    setDraft({
      ...draft,
      variants: draft.variants.filter((_, i) => i !== idx),
    });
  };

  const handleSaveDraft = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft || !authorized) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      // If Firestore wasn't seeded yet and admin creates/edits, ensure base catalog stays intact if desired
      const src = draft.sourcePiece;
      const mappedVariants: PotteryVariant[] = draft.variants.map((dv) => {
        const origVar = src?.variants.find((ov) => ov.id === dv.id);
        const label = origVar
          ? { ...origVar.label, [language]: dv.colorName }
          : makeUniformLocalized(dv.colorName);
        return {
          id: dv.id,
          colorName: dv.colorName.trim() || 'Standard',
          label,
          dimensions: dv.dimensions.trim() || 'Standard',
          priceEur: Math.max(1, Number(dv.priceEur) || 95),
          swatchHex: dv.swatchHex || '#163B70',
          image: dv.image || draft.image,
          stock: Math.max(0, Math.floor(Number(dv.stock) || 0)),
        };
      });

      const anyStock = mappedVariants.some((v) => v.stock > 0);
      const updatedPiece: PotteryPiece = {
        id: draft.id,
        slug: src?.slug || draft.id,
        category: draft.category,
        image: draft.image || mappedVariants[0]?.image || POTTERY_COLLECTION[0].image,
        accentHex: mappedVariants[0].swatchHex,
        originCity: draft.originCity.trim() || 'Safi, Maroc',
        clayType: src?.clayType || makeUniformLocalized('Argile naturelle du Maroc'),
        technique: src?.technique || makeUniformLocalized('Façonnage & émaillage artisanal'),
        motifName: src?.motifName || makeUniformLocalized('Motifs géométriques traditionnels'),
        title: src
          ? { ...src.title, [language]: draft.title.trim() }
          : makeUniformLocalized(draft.title.trim()),
        subtitle: src
          ? { ...src.subtitle, [language]: draft.subtitle.trim() }
          : makeUniformLocalized(draft.subtitle.trim() || 'Pièce artisanale marocaine'),
        description: src
          ? { ...src.description, [language]: draft.description.trim() }
          : makeUniformLocalized(
              draft.description.trim() ||
                'Création artisanale tournée et peinte à la main dans nos ateliers au Maroc.'
            ),
        craftStory:
          src?.craftStory || makeUniformLocalized('Cuisson traditionnelle lente au four d’atelier.'),
        editionNote: src?.editionNote || makeUniformLocalized('Pièce d’atelier'),
        inStock: anyStock,
        isPublished: draft.isPublished,
        sortOrder: Number(draft.sortOrder) || 10,
        variants: mappedVariants,
        createdAt: src?.createdAt,
      };

      await saveProductToFirestore(updatedPiece, draft.isNew);
      showNotice(
        draft.isNew
          ? 'Nouveau produit enregistré dans la boutique.'
          : 'Produit et variations couleur mis à jour.'
      );
      setDraft(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (pieceId: string) => {
    if (!authorized) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      await deleteProductFromFirestore(pieceId);
      setConfirmDeleteId(null);
      if (draft?.id === pieceId) setDraft(null);
      showNotice('Produit supprimé de la base de données.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Suppression refusée.');
    } finally {
      setBusy(false);
    }
  };

  if (!authorized) {
    return (
      <div className="p-5 bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl space-y-4">
        <div className="flex items-start gap-3">
          <span
            className="w-9 h-9 rounded-lg text-white flex items-center justify-center shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#1A1917]">
              Gestion Produits & Variations Couleur (Firestore)
            </h3>
            <p className="text-xs text-[#5C5852] mt-1 leading-relaxed">
              Connectez-vous avec votre compte administrateur ({AUTHORIZED_ADMIN_EMAILS.join(' ou ')}) pour
              ajouter, modifier ou supprimer des produits, ajuster les prix, stocks et images
              par couleur en temps réel.
            </p>
          </div>
        </div>

        {authError && (
          <div className="p-3 bg-white border border-[#B5482A]/35 rounded-lg text-xs text-[#B5482A]">
            {authError}
          </div>
        )}

        <button
          type="button"
          disabled={authLoading}
          onClick={handleSignIn}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: primaryColor }}
        >
          <LogIn className="w-4 h-4" aria-hidden="true" />
          <span>{authLoading ? 'Connexion...' : 'Se connecter avec Google (Admin)'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Authenticated Admin Header */}
      <div className="p-3 bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck
            className="w-4 h-4 shrink-0"
            style={{ color: accentColor }}
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-[#1A1917] truncate">
            {user?.email}
          </span>
        </div>
        <button
          type="button"
          onClick={() => void signOut(auth)}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5] rounded-md shrink-0"
        >
          <LogOut className="w-3 h-3" aria-hidden="true" />
          <span>Déconnexion</span>
        </button>
      </div>

      {/* Sync Prompt if Firestore /products is currently empty or missing restored items */}
      {(!fromFirestore ||
        POTTERY_COLLECTION.some((p) => !products.some((fp) => fp.id === p.id))) && (
        <div className="p-4 bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Database
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: primaryColor }}
              aria-hidden="true"
            />
            <div className="text-xs">
              <p className="font-semibold text-[#1A1917]">
                {!fromFirestore
                  ? 'Base produits Firestore prête à être initialisée'
                  : 'Nouvelles pièces d’atelier prêtes à synchroniser'}
              </p>
              <p className="text-[#5C5852] mt-0.5">
                Publiez les {POTTERY_COLLECTION.length} pièces d’atelier de Safi & Marrakech pour
                gérer leurs stocks et variations dans le cloud.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSeedInitial()}
            className="px-3.5 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            Publier le catalogue Safi & Marrakech ({POTTERY_COLLECTION.length})
          </button>
        </div>
      )}

      {notice && (
        <div className="px-3.5 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#1D5C42]/35 text-xs font-medium text-[#1D5C42] flex items-center gap-2">
          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-[#B5482A]/8 border border-[#B5482A]/30 rounded-lg text-xs text-[#B5482A]">
          {errorMsg}
        </div>
      )}

      {/* Top Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
            Catalogue Boutique ({products.length})
          </h3>
          <p className="text-[11px] text-[#5C5852] mt-0.5">
            Chaque variation couleur possède son image, prix et stock.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDraft(createEmptyDraft(products.length + 1))}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 shrink-0"
          style={{ backgroundColor: accentColor }}
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Nouveau produit</span>
        </button>
      </div>

      {/* ADD / EDIT PRODUCT + COLOR VARIATIONS FORM */}
      {draft && (
        <form
          onSubmit={handleSaveDraft}
          className="p-4 bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E4DFD5]">
            <h4 className="text-sm font-semibold text-[#1A1917]">
              {draft.isNew ? 'Ajouter un produit' : `Modifier · ${draft.title}`}
            </h4>
            <button
              type="button"
              onClick={() => setDraft(null)}
              aria-label="Fermer le formulaire"
              className="p-1.5 text-[#5C5852] hover:text-[#1A1917]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1A1917] mb-1">
                Nom du produit *
              </label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Ex. Vase Amphore de Safi"
                className="w-full px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1">
                Origine / Atelier *
              </label>
              <input
                type="text"
                required
                value={draft.originCity}
                onChange={(e) => setDraft({ ...draft, originCity: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1">
                Catégorie
              </label>
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    category: e.target.value as Exclude<PotteryCategory, 'all'>,
                  })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1A1917] mb-1">
              Sous-titre
            </label>
            <input
              type="text"
              value={draft.subtitle}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              placeholder="Céramique tournée et peinte à la main"
              className="w-full px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1A1917] mb-1">
              Description complète
            </label>
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg"
            />
          </div>

          {/* Base Image + Publish Flag */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-8 flex items-center gap-2.5">
              <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#E4DFD5] bg-white shrink-0">
                <ResilientImage
                  src={draft.image}
                  alt={draft.title || 'Produit'}
                  accentHex={primaryColor}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 space-y-1.5">
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium bg-white border border-[#E4DFD5] rounded-md cursor-pointer hover:border-[var(--theme-primary)]">
                  <Upload className="w-3 h-3" aria-hidden="true" />
                  <span>Image principale</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleBaseImageUpload}
                    className="sr-only"
                  />
                </label>
                <input
                  type="text"
                  value={draft.image}
                  onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                  placeholder="URL image principale"
                  className="w-full px-2.5 py-1 text-[11px] bg-white border border-[#E4DFD5] rounded"
                />
              </div>
            </div>

            <div className="sm:col-span-4 space-y-1.5">
              <label className="flex items-center justify-between px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg cursor-pointer">
                <span className="font-medium text-[#1A1917]">Publié en boutique</span>
                <input
                  type="checkbox"
                  checked={draft.isPublished}
                  onChange={(e) => setDraft({ ...draft, isPublished: e.target.checked })}
                  className="w-4 h-4 accent-[#163B70]"
                />
              </label>
            </div>
          </div>

          {/* COLOR VARIATIONS EDITOR */}
          <div className="pt-3 border-t border-[#E4DFD5] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1A1917]">
                Variations de couleur ({draft.variants.length})
              </span>
              <button
                type="button"
                onClick={handleAddVariant}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-white border border-[#E4DFD5] hover:border-[var(--theme-primary)] rounded-md text-[#1A1917]"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                <span>Ajouter une couleur</span>
              </button>
            </div>

            <div className="space-y-3">
              {draft.variants.map((variant, idx) => (
                <div
                  key={variant.id}
                  className="p-3 bg-white border border-[#E4DFD5] rounded-lg space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label={`Couleur ${idx + 1}`}
                        value={variant.swatchHex}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            variants: draft.variants.map((v, i) =>
                              i === idx ? { ...v, swatchHex: e.target.value } : v
                            ),
                          })
                        }
                        className="w-7 h-7 p-0.5 rounded border border-[#E4DFD5] cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-[#1A1917]">
                        Couleur {idx + 1}
                      </span>
                    </div>

                    {draft.variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(idx)}
                        className="text-[11px] text-[#B5482A] hover:underline"
                      >
                        Retirer
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="col-span-2 sm:col-span-2">
                      <label className="block text-[11px] text-[#5C5852] mb-0.5">
                        Nom de la couleur
                      </label>
                      <input
                        type="text"
                        required
                        value={variant.colorName}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            variants: draft.variants.map((v, i) =>
                              i === idx ? { ...v, colorName: e.target.value } : v
                            ),
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#5C5852] mb-0.5">
                        Prix (€)
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={variant.priceEur}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            variants: draft.variants.map((v, i) =>
                              i === idx ? { ...v, priceEur: Number(e.target.value) || 1 } : v
                            ),
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded tabular-nums"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#5C5852] mb-0.5">
                        Stock
                      </label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={variant.stock}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            variants: draft.variants.map((v, i) =>
                              i === idx
                                ? { ...v, stock: Math.max(0, Number(e.target.value) || 0) }
                                : v
                            ),
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <div className="sm:col-span-4">
                      <label className="block text-[11px] text-[#5C5852] mb-0.5">
                        Dimensions
                      </label>
                      <input
                        type="text"
                        value={variant.dimensions}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            variants: draft.variants.map((v, i) =>
                              i === idx ? { ...v, dimensions: e.target.value } : v
                            ),
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded"
                      />
                    </div>

                    <div className="sm:col-span-8 flex items-center gap-2 pt-3 sm:pt-4">
                      <div className="w-9 h-9 rounded overflow-hidden border border-[#E4DFD5] bg-[#FAF8F4] shrink-0">
                        <ResilientImage
                          src={variant.image || draft.image}
                          alt={variant.colorName}
                          accentHex={variant.swatchHex}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium bg-[#FAF8F4] border border-[#E4DFD5] rounded cursor-pointer hover:border-[var(--theme-primary)] shrink-0">
                        <Upload className="w-3 h-3" aria-hidden="true" />
                        <span>Photo couleur</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => void handleVariantImageUpload(idx, e)}
                          className="sr-only"
                        />
                      </label>
                      <input
                        type="text"
                        value={variant.image}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            variants: draft.variants.map((v, i) =>
                              i === idx ? { ...v, image: e.target.value } : v
                            ),
                          })
                        }
                        placeholder="URL image de cette couleur"
                        className="flex-1 min-w-0 px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#E4DFD5] rounded"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="px-4 py-2 text-xs text-[#5C5852] hover:text-[#1A1917]"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: primaryColor }}
            >
              {busy ? 'Enregistrement...' : 'Enregistrer dans Firestore'}
            </button>
          </div>
        </form>
      )}

      {/* EXISTING PRODUCTS LIST */}
      <div className="space-y-2.5">
        {products.map((piece) => {
          const totalStock = piece.variants.reduce((acc, v) => acc + (v.stock ?? 0), 0);
          const minPrice = Math.min(...piece.variants.map((v) => v.priceEur));
          return (
            <div
              key={piece.id}
              className="p-3 bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#E4DFD5] bg-white shrink-0">
                  <ResilientImage
                    src={piece.image}
                    alt={piece.title[language]}
                    accentHex={piece.accentHex}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-[#1A1917] truncate">
                      {piece.title[language]}
                    </p>
                    {piece.isPublished === false && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white border border-[#E4DFD5] text-[#5C5852]">
                        Masqué
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5C5852] tabular-nums mt-0.5">
                    €{minPrice} · Stock total : {totalStock} · {piece.variants.length}{' '}
                    couleurs
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    {piece.variants.map((v) => (
                      <span
                        key={v.id}
                        title={`${v.colorName || v.label[language]} (${v.stock ?? 0})`}
                        className="w-3 h-3 rounded-full border border-black/20"
                        style={{ backgroundColor: v.swatchHex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setDraft(pieceToDraft(piece, language))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1A1917] bg-white border border-[#E4DFD5] rounded-md hover:border-[var(--theme-primary)]"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Modifier</span>
                </button>

                {confirmDeleteId === piece.id ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDeleteProduct(piece.id)}
                    className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#B5482A] rounded-md hover:opacity-90"
                  >
                    Confirmer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(piece.id)}
                    aria-label="Supprimer le produit"
                    className="p-1.5 text-[#B5482A] bg-white border border-[#E4DFD5] rounded-md hover:border-[#B5482A]"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
