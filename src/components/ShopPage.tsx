import {
  ArrowLeft,
  Check,
  Eye,
  LayoutGrid,
  Search,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SHOP_TRANSLATIONS } from '../i18n/shopTranslations';
import { UIStrings } from '../i18n/translations';
import {
  GalleryViewMode,
  LanguageCode,
  PotteryCategory,
  PotteryPiece,
  PotteryVariant,
  SortOrder,
} from '../types/pottery';
import { ResilientImage } from './ResilientImage';

interface ShopPageProps {
  t: UIStrings;
  language: LanguageCode;
  pieces: PotteryPiece[];
  initialCategory?: PotteryCategory;
  onBackHome: () => void;
  onOpenProduct: (piece: PotteryPiece, initialVariantId?: string) => void;
  onAddToCart: (pieceId: string, variantId: string, quantity?: number) => void;
}

const CATEGORY_KEYS: PotteryCategory[] = [
  'all',
  'safi',
  'terracotta',
  'tableware',
];

export function ShopPage({
  t,
  language,
  pieces,
  initialCategory = 'all',
  onBackHome,
  onOpenProduct,
  onAddToCart,
}: ShopPageProps) {
  const [category, setCategory] = useState<PotteryCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [viewMode, setViewMode] = useState<GalleryViewMode>('grid');
  const [selectedVariantByPiece, setSelectedVariantByPiece] = useState<Record<string, string>>({});
  const [addedKey, setAddedKey] = useState<string | null>(null);

  const st = SHOP_TRANSLATIONS[language];

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const filteredPieces = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = pieces.filter((piece) => {
      if (category !== 'all' && piece.category !== category) return false;
      if (!query) return true;
      const haystack = [
        piece.title[language],
        piece.subtitle[language],
        piece.description[language],
        piece.motifName[language],
        piece.originCity,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });

    if (sortOrder === 'price-asc') {
      return [...list].sort(
        (a, b) => (a.variants[0]?.priceEur ?? 0) - (b.variants[0]?.priceEur ?? 0)
      );
    }
    if (sortOrder === 'price-desc') {
      return [...list].sort(
        (a, b) => (b.variants[0]?.priceEur ?? 0) - (a.variants[0]?.priceEur ?? 0)
      );
    }
    return list;
  }, [pieces, category, searchQuery, sortOrder, language]);

  const getSelectedVariant = (piece: PotteryPiece): PotteryVariant => {
    const chosenId = selectedVariantByPiece[piece.id];
    return piece.variants.find((v) => v.id === chosenId) ?? piece.variants[0];
  };

  const handleSelectVariant = (pieceId: string, variantId: string) => {
    setSelectedVariantByPiece((prev) => ({
      ...prev,
      [pieceId]: variantId,
    }));
  };

  const handleAdd = (pieceId: string, variantId: string) => {
    onAddToCart(pieceId, variantId, 1);
    const key = `${pieceId}:${variantId}`;
    setAddedKey(key);
    window.setTimeout(() => {
      setAddedKey((curr) => (curr === key ? null : curr));
    }, 1500);
  };

  return (
    <section className="py-10 lg:py-14 bg-[var(--theme-canvas)] min-h-[75vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Top Breadcrumb & Shop Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5852] hover:text-[var(--theme-primary)] transition-colors mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              <span>{st.backToHome}</span>
            </button>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1A1917] [text-wrap:balance]">
              {st.shopTitle}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#5C5852] max-w-2xl leading-relaxed">
              {st.shopSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto p-1 bg-[#F2EFE9] border border-[#E4DFD5] rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[38px] ${
                viewMode === 'grid'
                  ? 'bg-white text-[var(--theme-primary)] shadow-xs'
                  : 'text-[#5C5852] hover:text-[#1A1917]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.filters.gridMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('spotlight')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[38px] ${
                viewMode === 'spotlight'
                  ? 'bg-white text-[var(--theme-primary)] shadow-xs'
                  : 'text-[#5C5852] hover:text-[#1A1917]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.filters.spotlightMode}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs + Search + Sort Toolbar */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-8 border-b border-[#E4DFD5]">
          <div
            role="tablist"
            aria-label="Pottery categories"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0"
          >
            {CATEGORY_KEYS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] ${
                    active
                      ? 'bg-[var(--theme-primary)] text-white'
                      : 'bg-white text-[#5C5852] border border-[#E4DFD5] hover:text-[#1A1917] hover:border-[var(--theme-primary)]/40'
                  }`}
                >
                  {t.filters[cat]}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Search
                className="w-4 h-4 text-[#5C5852] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.filters.searchPlaceholder}
                className="w-full ps-9 pe-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] placeholder:text-[#5C5852]/70 focus:outline-none focus:border-[var(--theme-primary)] min-h-[40px]"
              />
            </div>

            <select
              aria-label="Sort order"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="px-3 py-2 text-xs font-medium bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] focus:outline-none focus:border-[var(--theme-primary)] min-h-[40px]"
            >
              <option value="featured">{t.filters.sortFeatured}</option>
              <option value="price-asc">{t.filters.sortPriceAsc}</option>
              <option value="price-desc">{t.filters.sortPriceDesc}</option>
            </select>

            <span className="text-xs text-[#5C5852] tabular-nums whitespace-nowrap">
              {filteredPieces.length} {t.filters.piecesCount}
            </span>
          </div>
        </div>

        {/* Empty State */}
        {filteredPieces.length === 0 ? (
          <div className="py-20 text-center bg-white border border-[#E4DFD5] rounded-xl mt-8 px-6">
            <p className="text-base font-medium text-[#1A1917]">{t.filters.emptyTitle}</p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSearchQuery('');
              }}
              className="mt-4 px-5 py-2.5 text-xs font-semibold text-white bg-[var(--theme-primary)] rounded-lg hover:opacity-90 transition-colors"
            >
              {t.filters.emptyReset}
            </button>
          </div>
        ) : viewMode === 'spotlight' ? (
          /* DETAILED SPLIT CATALOG VIEW */
          <div className="mt-8 space-y-6">
            {filteredPieces.map((piece) => {
              const selectedVariant = getSelectedVariant(piece);
              const activeImage = selectedVariant.image || piece.image;
              const isAdded = addedKey === `${piece.id}:${selectedVariant.id}`;
              const variantStock = selectedVariant.stock ?? 0;

              return (
                <article
                  key={piece.id}
                  className="bg-white border border-[#E4DFD5] rounded-xl p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(piece, selectedVariant.id)}
                    className="lg:col-span-5 relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F2EFE9] text-start focus-visible:outline-2 focus-visible:outline-[var(--theme-primary)]"
                  >
                    <ResilientImage
                      src={activeImage}
                      alt={`${piece.title[language]} — ${selectedVariant.colorName || selectedVariant.label[language]}`}
                      accentHex={selectedVariant.swatchHex}
                      fallbackTitle={piece.title[language]}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  </button>

                  <div className="lg:col-span-7 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5852]">
                        <span className="font-semibold text-[var(--theme-primary)]">
                          {piece.originCity}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{piece.editionNote[language]}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-medium tabular-nums ${
                            variantStock > 0 ? 'text-[var(--theme-accent)]' : 'text-[#B5482A]'
                          }`}
                        >
                          {variantStock > 0
                            ? `${variantStock} ${st.stockAvailable}`
                            : st.outOfStock}
                        </span>
                      </div>

                      <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#1A1917] leading-snug">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(piece, selectedVariant.id)}
                          className="text-start hover:text-[var(--theme-primary)] transition-colors"
                        >
                          {piece.title[language]}
                        </button>
                      </h2>
                      <p className="mt-1 text-sm text-[#5C5852]">{piece.subtitle[language]}</p>
                      <p className="mt-3 text-sm text-[#1A1917]/90 leading-relaxed line-clamp-2">
                        {piece.description[language]}
                      </p>

                      {/* Color Variation Swatches that swap image */}
                      <div className="mt-4 pt-4 border-t border-[#E4DFD5]">
                        <span className="block text-xs font-medium text-[#5C5852] mb-2">
                          {st.colorVariationLabel}:{' '}
                          <strong className="text-[#1A1917]">
                            {selectedVariant.colorName || selectedVariant.label[language]}
                          </strong>
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          {piece.variants.map((variant) => {
                            const selected = selectedVariant.id === variant.id;
                            return (
                              <button
                                key={variant.id}
                                type="button"
                                onClick={() => handleSelectVariant(piece.id, variant.id)}
                                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                                  selected
                                    ? 'border-[var(--theme-primary)] bg-[#FAF8F4] text-[var(--theme-primary)]'
                                    : 'border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[var(--theme-primary)]/45'
                                }`}
                              >
                                <span
                                  className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                                  style={{ backgroundColor: variant.swatchHex }}
                                  aria-hidden="true"
                                />
                                <span>{variant.colorName || variant.label[language]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E4DFD5]">
                      <div>
                        <span className="block text-2xl font-semibold text-[#1A1917] tabular-nums">
                          €{selectedVariant.priceEur}
                        </span>
                        <span className="text-xs text-[#5C5852] tabular-nums">
                          {selectedVariant.dimensions}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(piece, selectedVariant.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#1A1917] bg-white border border-[#E4DFD5] hover:border-[var(--theme-primary)] rounded-lg transition-colors whitespace-nowrap min-h-[42px]"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{st.viewDetails}</span>
                        </button>

                        <button
                          type="button"
                          disabled={variantStock <= 0}
                          onClick={() => handleAdd(piece.id, selectedVariant.id)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 disabled:opacity-45 rounded-lg transition-opacity whitespace-nowrap min-h-[42px]"
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.gallery.addedFeedback}</span>
                            </>
                          ) : (
                            <span>
                              {variantStock > 0 ? t.gallery.addToBag : st.outOfStock}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* 3-COLUMN SHOP PRODUCT GRID WITH INTERACTIVE COLOR SWATCHES */
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredPieces.map((piece) => {
              const selectedVariant = getSelectedVariant(piece);
              const activeImage = selectedVariant.image || piece.image;
              const variantStock = selectedVariant.stock ?? 0;
              const isAdded = addedKey === `${piece.id}:${selectedVariant.id}`;

              return (
                <article
                  key={piece.id}
                  className="group bg-white border border-[#E4DFD5] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(piece, selectedVariant.id)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2EFE9] text-start focus-visible:outline-2 focus-visible:outline-[var(--theme-primary)]"
                  >
                    <ResilientImage
                      src={activeImage}
                      alt={`${piece.title[language]} — ${selectedVariant.colorName || selectedVariant.label[language]}`}
                      accentHex={selectedVariant.swatchHex}
                      fallbackTitle={piece.title[language]}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5C5852]">
                        <span className="font-medium text-[var(--theme-primary)] truncate">
                          {piece.originCity}
                        </span>
                        <span
                          className={`tabular-nums font-medium shrink-0 ${
                            variantStock > 0 ? 'text-[var(--theme-accent)]' : 'text-[#B5482A]'
                          }`}
                        >
                          {variantStock > 0
                            ? `${variantStock} ${st.stockAvailable}`
                            : st.outOfStock}
                        </span>
                      </div>

                      <h2 className="mt-2 font-display text-xl font-semibold text-[#1A1917] leading-snug">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(piece, selectedVariant.id)}
                          className="text-start hover:text-[var(--theme-primary)] transition-colors"
                        >
                          {piece.title[language]}
                        </button>
                      </h2>

                      <p className="mt-1 text-xs text-[#5C5852] line-clamp-2 leading-relaxed">
                        {piece.subtitle[language]}
                      </p>

                      {/* Color Swatch Selector (Changes Card Image Immediately) */}
                      <div className="mt-3.5 pt-3 border-t border-[#E4DFD5]/80 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {piece.variants.map((variant) => {
                            const selected = selectedVariant.id === variant.id;
                            const label = variant.colorName || variant.label[language];
                            return (
                              <button
                                key={variant.id}
                                type="button"
                                title={label}
                                aria-label={label}
                                onClick={() => handleSelectVariant(piece.id, variant.id)}
                                className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform ${
                                  selected
                                    ? 'ring-2 ring-offset-2 ring-[var(--theme-primary)] scale-105'
                                    : 'ring-1 ring-black/15 hover:scale-105'
                                }`}
                                style={{ backgroundColor: variant.swatchHex }}
                              />
                            );
                          })}
                        </div>
                        <span className="text-[11px] text-[#5C5852] truncate">
                          {selectedVariant.colorName || selectedVariant.label[language]}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E4DFD5] flex items-center justify-between gap-3">
                      <div>
                        <span className="text-base font-semibold text-[#1A1917] tabular-nums">
                          €{selectedVariant.priceEur}
                        </span>
                        <span className="block text-[11px] text-[#5C5852] tabular-nums">
                          {selectedVariant.dimensions}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(piece, selectedVariant.id)}
                          aria-label={st.viewDetails}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4DFD5] text-[#5C5852] hover:text-[#1A1917] hover:border-[var(--theme-primary)] transition-colors"
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          disabled={variantStock <= 0}
                          onClick={() => handleAdd(piece.id, selectedVariant.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap min-h-[36px]"
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.gallery.addedFeedback}</span>
                            </>
                          ) : (
                            <span>
                              {variantStock > 0 ? t.gallery.addToBag : st.outOfStock}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
