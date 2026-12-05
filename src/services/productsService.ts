import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  Unsubscribe,
  where,
  writeBatch,
} from 'firebase/firestore';
import { POTTERY_COLLECTION } from '../data/pottery';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { LocalizedText, PotteryCategory, PotteryPiece, PotteryVariant } from '../types/pottery';

const OBSOLETE_REGIONAL_PRODUCT_IDS = new Set([
  'fez-imperial-amphora',
  'tamegroute-emerald-bowl',
  'berber-rif-pitcher',
  'meknes-carved-urn',
]);

function normalizeCategory(rawCat: unknown): Exclude<PotteryCategory, 'all'> {
  if (rawCat === 'safi' || rawCat === 'terracotta' || rawCat === 'tableware') {
    return rawCat;
  }
  if (rawCat === 'tamegroute') return 'tableware';
  return 'safi';
}

export function makeUniformLocalized(value: string): LocalizedText {
  const safe = value.slice(0, 600);
  return {
    fr: safe,
    ar: safe,
    en: safe,
    es: safe,
    it: safe,
    pt: safe,
    de: safe,
    ru: safe,
    zh: safe,
  };
}

export async function compressProductImageFile(file: File): Promise<string> {
  if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
    throw new Error('Formats acceptés : PNG, JPG ou WEBP.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Impossible de lire le fichier image.'));
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.readAsDataURL(file);
  });

  if (rawDataUrl.length <= 160_000) {
    return rawDataUrl;
  }

  const compressed = await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 960;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Compression image impossible.'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => reject(new Error('Image invalide.'));
    img.src = rawDataUrl;
  });

  if (compressed.length > 260_000) {
    throw new Error('Image trop volumineuse après compression (max 260 KB).');
  }
  return compressed;
}

function normalizeVariant(v: Partial<PotteryVariant>, fallbackImage: string, idx: number): PotteryVariant {
  const label = v.label && typeof v.label === 'object' ? v.label : makeUniformLocalized(v.colorName || `Variante ${idx + 1}`);
  return {
    id: (v.id || `var-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '-'),
    label,
    colorName: v.colorName || label.fr,
    dimensions: v.dimensions || 'Standard',
    priceEur: Math.max(1, Number(v.priceEur) || 95),
    swatchHex: v.swatchHex || '#163B70',
    image: v.image || fallbackImage,
    stock: Math.max(0, Math.floor(Number(v.stock ?? 5))),
  };
}

function normalizeProductDoc(id: string, raw: Partial<PotteryPiece>): PotteryPiece {
  const image = raw.image || POTTERY_COLLECTION[0].image;
  const variantsRaw = Array.isArray(raw.variants) && raw.variants.length > 0 ? raw.variants : POTTERY_COLLECTION[0].variants;
  const variants = variantsRaw.map((v, idx) => normalizeVariant(v, image, idx));
  const hasAnyVariantStock = variants.some((v) => v.stock > 0);
  return {
    id,
    slug: raw.slug || id,
    category: normalizeCategory(raw.category),
    image,
    accentHex: raw.accentHex || variants[0]?.swatchHex || '#163B70',
    originCity: raw.originCity || 'Safi, Maroc',
    clayType: raw.clayType || makeUniformLocalized('Argile marocaine'),
    technique: raw.technique || makeUniformLocalized('Artisanat traditionnel'),
    motifName: raw.motifName || makeUniformLocalized('Motifs géométriques'),
    title: raw.title || makeUniformLocalized('Pièce artisanale'),
    subtitle: raw.subtitle || makeUniformLocalized('Céramique du Maroc'),
    description: raw.description || makeUniformLocalized('Façonnée à la main.'),
    craftStory: raw.craftStory || makeUniformLocalized('Cuisson traditionnelle.'),
    editionNote: raw.editionNote || makeUniformLocalized('Édition d’atelier'),
    inStock: typeof raw.inStock === 'boolean' ? raw.inStock && hasAnyVariantStock : hasAnyVariantStock,
    isPublished: raw.isPublished !== false,
    sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : 100,
    variants,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export function subscribePublishedProducts(
  onData: (result: { products: PotteryPiece[]; fromFirestore: boolean }) => void
): Unsubscribe {
  const q = query(
    collection(db, 'products'),
    where('isPublished', '==', true),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData({ products: POTTERY_COLLECTION, fromFirestore: false });
        return;
      }
      const list = snap.docs
        .filter((d) => !OBSOLETE_REGIONAL_PRODUCT_IDS.has(d.id))
        .map((d) => normalizeProductDoc(d.id, d.data() as Partial<PotteryPiece>))
        .sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100));
      onData({
        products: list.length > 0 ? list : POTTERY_COLLECTION,
        fromFirestore: list.length > 0,
      });
    },
    (error) => {
      console.warn('Products public subscription fallback:', error.message);
      onData({ products: POTTERY_COLLECTION, fromFirestore: false });
    }
  );
}

export function subscribeAdminProducts(
  onData: (result: { products: PotteryPiece[]; fromFirestore: boolean }) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'products';
  const q = query(collection(db, 'products'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData({ products: POTTERY_COLLECTION, fromFirestore: false });
        return;
      }
      const list = snap.docs
        .filter((d) => !OBSOLETE_REGIONAL_PRODUCT_IDS.has(d.id))
        .map((d) => normalizeProductDoc(d.id, d.data() as Partial<PotteryPiece>))
        .sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100));
      onData({
        products: list.length > 0 ? list : POTTERY_COLLECTION,
        fromFirestore: list.length > 0,
      });
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

function buildProductFirestorePayload(piece: PotteryPiece, includeCreatedAt: boolean) {
  const sanitizedVariants = piece.variants.slice(0, 16).map((v, idx) => ({
    id: (v.id || `var-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64),
    colorName: (v.colorName || v.label.fr || `Couleur ${idx + 1}`).slice(0, 80),
    label: v.label,
    dimensions: (v.dimensions || 'Standard').slice(0, 80),
    priceEur: Math.max(1, Number(v.priceEur) || 95),
    swatchHex: (v.swatchHex || '#163B70').slice(0, 20),
    image: (v.image || piece.image).slice(0, 350000),
    stock: Math.max(0, Math.floor(Number(v.stock ?? 0))),
  }));

  const anyStock = sanitizedVariants.some((v) => v.stock > 0);
  const safeSlug =
    (piece.slug || piece.id || 'piece')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 140) || 'piece';
  const safeOrigin = (piece.originCity || 'Safi, Maroc').trim().slice(0, 120) || 'Safi, Maroc';
  const rawSort = Number(piece.sortOrder ?? 100);
  const safeSortOrder = Number.isFinite(rawSort) ? Math.min(10000, Math.max(0, rawSort)) : 100;

  const payload: Record<string, unknown> = {
    slug: safeSlug,
    category: normalizeCategory(piece.category),
    image: (piece.image || sanitizedVariants[0]?.image || '').slice(0, 350000),
    accentHex: (piece.accentHex || sanitizedVariants[0]?.swatchHex || '#163B70').slice(0, 20),
    originCity: safeOrigin,
    clayType: piece.clayType,
    technique: piece.technique,
    motifName: piece.motifName,
    title: piece.title,
    subtitle: piece.subtitle,
    description: piece.description,
    craftStory: piece.craftStory,
    editionNote: piece.editionNote,
    inStock: piece.inStock && anyStock,
    isPublished: piece.isPublished !== false,
    sortOrder: safeSortOrder,
    variants: sanitizedVariants,
    updatedAt: serverTimestamp(),
  };

  if (includeCreatedAt) {
    payload.createdAt = piece.createdAt || serverTimestamp();
  }
  return payload;
}

export async function seedCatalogToFirestore(pieces: PotteryPiece[]): Promise<void> {
  const path = 'products';
  try {
    const existingSnap = await getDocs(query(collection(db, 'products'), limit(100)));
    const existingIds = new Set<string>(existingSnap.docs.map((d) => d.id));

    const batch = writeBatch(db);
    OBSOLETE_REGIONAL_PRODUCT_IDS.forEach((obsoleteId) => {
      if (existingIds.has(obsoleteId)) {
        batch.delete(doc(db, 'products', obsoleteId));
      }
    });

    pieces.slice(0, 20).forEach((piece, index) => {
      const safeId =
        piece.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || `piece-${index + 1}`;
      const ref = doc(db, 'products', safeId);
      const sortOrder = piece.sortOrder ?? index + 1;

      if (existingIds.has(safeId)) {
        batch.update(ref, buildProductFirestorePayload({ ...piece, sortOrder }, false));
      } else {
        batch.set(
          ref,
          buildProductFirestorePayload({ ...piece, sortOrder, createdAt: undefined }, true)
        );
      }
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProductToFirestore(
  piece: PotteryPiece,
  _isNew: boolean
): Promise<void> {
  const safeId = piece.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || `piece-${Date.now()}`;
  const path = `products/${safeId}`;
  try {
    const ref = doc(db, 'products', safeId);
    const existingSnap = await getDoc(ref);

    if (existingSnap.exists()) {
      await updateDoc(ref, buildProductFirestorePayload(piece, false));
    } else {
      const payload = buildProductFirestorePayload(
        { ...piece, createdAt: undefined },
        true
      );
      payload.createdAt = serverTimestamp();
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromFirestore(pieceId: string): Promise<void> {
  const safeId = pieceId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  const path = `products/${safeId}`;
  try {
    await deleteDoc(doc(db, 'products', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
