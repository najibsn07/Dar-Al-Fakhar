import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  LayoutGrid,
  Search,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { MouseEvent, useEffect, useMemo, useState } from 'react';
import { SHOP_TRANSLATIONS } from '../i18n/shopTranslations';
import { UIStrings } from '../i18n/translations';
import {
  GalleryViewMode,
  LanguageCode,
  PotteryCategory,
  PotteryPiece,
  SortOrder,
} from '../types/pottery';
import { ResilientImage } from './ResilientImage';

interface DynamicGalleryProps {
  t: UIStrings;
  language: LanguageCode;
  pieces: PotteryPiece[];
  viewMode: GalleryViewMode;
  onViewModeChange: (mode: GalleryViewMode) => void;
  onAddToCart: (pieceId: string, variantId: string) => void;
  onInspectPiece: (piece: PotteryPiece, variantId?: string) => void;
  onOpenShop?: () => void;
}

const CATEGORY_KEYS: PotteryCategory[] = [
  'all',
  'safi',
  'terracotta',
  'tableware',
];

export function DynamicGallery({
  t,
  language,
  pieces,
  viewMode,
  onViewModeChange,
  onAddToCart,
  onInspectPiece,
  onOpenShop,
}: DynamicGalleryProps) {
  const st = SHOP_TRANSLATIONS[language];
  const [category, setCategory] = useState<PotteryCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [selectedVariantByPiece, setSelectedVariantByPiece] = useState<Record<string, string>>({});
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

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
      return [...list].sort((a, b) => a.variants[0].priceEur - b.variants[0].priceEur);
    }
    if (sortOrder === 'price-desc') {
      return [...list].sort((a, b) => b.variants[0].priceEur - a.variants[0].priceEur);
    }
    return list;
  }, [pieces, category, searchQuery, sortOrder, language]);

  useEffect(() => {
    setSpotlightIndex(0);
    setIsZoomed(false);
  }, [category, searchQuery, sortOrder]);

  const activePiece = filteredPieces[spotlightIndex] ?? filteredPieces[0];

  const getSelectedVariant = (piece: PotteryPiece) => {
    const chosenId = selectedVariantByPiece[piece.id];
    return piece.variants.find((v) => v.id === chosenId) ?? piece.variants[0];
  };

  const handleAdd = (pieceId: string, variantId: string) => {
    onAddToCart(pieceId, variantId);
    const key = `${pieceId}:${variantId}`;
    setAddedKey(key);
    window.setTimeout(() => {
      setAddedKey((curr) => (curr === key ? null : curr));
    }, 1500);
  };

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handlePrev = () => {
    if (filteredPieces.length === 0) return;
    setIsZoomed(false);
    setSpotlightIndex((prev) => (prev - 1 + filteredPieces.length) % filteredPieces.length);
  };

  const handleNext = () => {
    if (filteredPieces.length === 0) return;
    setIsZoomed(false);
    setSpotlightIndex((prev) => (prev + 1) % filteredPieces.length);
  };

  return (
    <section id="gallery" className="py-16 lg:py-20 border-t border-[#E4DFD5] bg-[var(--theme-canvas)]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Section Heading & View Mode Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1917] [text-wrap:balance]">
              {t.gallery.sectionTitle}
            </h2>
            <p className="mt-2.5 text-base text-[#5C5852] leading-relaxed">
              {t.gallery.sectionSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {onOpenShop && (
              <button
                type="button"
                onClick={onOpenShop}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--theme-primary)] bg-white border border-[#E4DFD5] hover:border-[var(--theme-primary)] rounded-lg transition-colors whitespace-nowrap min-h-[38px]"
              >
                <span>{st.viewAllShop}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            )}

            <div className="flex items-center gap-2 p-1 bg-[#F2EFE9] border border-[#E4DFD5] rounded-lg">
              <button
                type="button"
                onClick={() => onViewModeChange('spotlight')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[38px] ${
                  viewMode === 'spotlight'
                    ? 'bg-white text-[var(--theme-primary)] shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.filters.spotlightMode}</span>
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('grid')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[38px] ${
                  viewMode === 'grid'
                    ? 'bg-white text-[var(--theme-primary)] shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1917]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.filters.gridMode}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs + Search + Sort Toolbar */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-8 border-b border-[#E4DFD5]">
          <div
            role="tablist"
            aria-label="Pottery traditions"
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
        ) : viewMode === 'spotlight' && activePiece ? (
          /* DYNAMIC SPOTLIGHT GALLERY VIEW */
          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#E4DFD5] rounded-xl p-4 sm:p-6 lg:p-8">
              {/* Left: Interactive Texture & Motif Stage */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                <div
                  onMouseMove={handleStageMouseMove}
                  onMouseLeave={() => setIsZoomed(false)}
                  onClick={() => setIsZoomed((prev) => !prev)}
                  className={`relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F2EFE9] select-none ${
                    isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                  }`}
                >
                  <div
                    className="w-full h-full transition-transform duration-300 ease-out"
                    style={
                      isZoomed
                        ? {
                            transform: 'scale(1.85)',
                            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                          }
                        : undefined
                    }
                  >
                    <ResilientImage
                      src={getSelectedVariant(activePiece).image || activePiece.image}
                      alt={activePiece.title[language]}
                      accentHex={getSelectedVariant(activePiece).swatchHex || activePiece.accentHex}
                      fallbackTitle={activePiece.title[language]}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Top-Right Zoom Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsZoomed((prev) => !prev);
                    }}
                    className="absolute top-3 end-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/90 backdrop-blur-xs text-[#1A1917] border border-[#E4DFD5] rounded-md hover:bg-white transition-colors min-h-[36px]"
                  >
                    {isZoomed ? (
                      <>
                        <ZoomOut className="w-3.5 h-3.5 text-[var(--theme-primary)]" aria-hidden="true" />
                        <span>{t.gallery.zoomDisable}</span>
                      </>
                    ) : (
                      <>
                        <ZoomIn className="w-3.5 h-3.5 text-[var(--theme-primary)]" aria-hidden="true" />
                        <span>{t.gallery.zoomEnable}</span>
                      </>
                    )}
                  </button>

                  {/* Left/Right Navigation Controls */}
                  {filteredPieces.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrev();
                        }}
                        aria-label={t.gallery.previousPiece}
                        className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 border border-[#E4DFD5] flex items-center justify-center text-[#1A1917] hover:bg-white hover:border-[var(--theme-primary)] transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNext();
                        }}
                        aria-label={t.gallery.nextPiece}
                        className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 border border-[#E4DFD5] flex items-center justify-center text-[#1A1917] hover:bg-white hover:border-[var(--theme-primary)] transition-colors"
                      >
                        <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-[#5C5852]">
                  <span>{t.gallery.spotlightHint}</span>
                  <span className="tabular-nums font-medium text-[#1A1917]">
                    {spotlightIndex + 1} / {filteredPieces.length}
                  </span>
                </div>
              </div>

              {/* Right: Editorial Specification & Purchase Module */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <div>
                  {/* Clean unboxed metadata */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5852]">
                    <span className="font-semibold text-[var(--theme-primary)]">{activePiece.originCity}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activePiece.editionNote[language]}</span>
                  </div>

                  <h3 className="mt-3 font-display text-3xl font-semibold text-[#1A1917] leading-tight [text-wrap:balance]">
                    {activePiece.title[language]}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#5C5852]">
                    {activePiece.subtitle[language]}
                  </p>

                  <p className="mt-4 text-sm text-[#1A1917]/90 leading-relaxed">
                    {activePiece.description[language]}
                  </p>

                  {/* Provenance & Motif Table */}
                  <dl className="mt-6 border-t border-[#E4DFD5] divide-y divide-[#E4DFD5] text-xs">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#5C5852] shrink-0">{t.gallery.clayLabel}</dt>
                      <dd className="text-[#1A1917] font-medium text-end">
                        {activePiece.clayType[language]}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#5C5852] shrink-0">{t.gallery.motifLabel}</dt>
                      <dd className="text-[#1A1917] font-medium text-end">
                        {activePiece.motifName[language]}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#5C5852] shrink-0">{t.gallery.techniqueLabel}</dt>
                      <dd className="text-[#1A1917] font-medium text-end">
                        {activePiece.technique[language]}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Variant Selector & Contiguous Buy Action */}
                <div className="pt-4 border-t border-[#E4DFD5] space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-medium text-[#5C5852]">
                        {st.selectedColorLabel}:{' '}
                        <span className="text-[#1A1917] font-semibold">
                          {getSelectedVariant(activePiece).colorName ||
                            getSelectedVariant(activePiece).label[language]}
                        </span>
                      </span>
                      <span className="text-[#1A1917] tabular-nums">
                        {getSelectedVariant(activePiece).dimensions}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {activePiece.variants.map((variant) => {
                        const selected = getSelectedVariant(activePiece).id === variant.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => {
                              setIsZoomed(false);
                              setSelectedVariantByPiece((prev) => ({
                                ...prev,
                                [activePiece.id]: variant.id,
                              }));
                            }}
                            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors duration-150 min-h-[42px] ${
                              selected
                                ? 'border-[var(--theme-primary)] bg-[#FAF8F4] text-[var(--theme-primary)]'
                                : 'border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[var(--theme-primary)]/40'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                              style={{ backgroundColor: variant.swatchHex }}
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {variant.colorName || variant.label[language]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div>
                      <span className="block text-2xl font-semibold text-[#1A1917] tabular-nums">
                        €{getSelectedVariant(activePiece).priceEur}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          (getSelectedVariant(activePiece).stock ?? 0) > 0
                            ? 'text-[var(--theme-accent)]'
                            : 'text-[#B5482A]'
                        }`}
                      >
                        {(getSelectedVariant(activePiece).stock ?? 0) > 0
                          ? `${getSelectedVariant(activePiece).stock} ${st.stockAvailable}`
                          : st.outOfStock}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onInspectPiece(activePiece, getSelectedVariant(activePiece).id)
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-3 text-xs font-semibold text-[#1A1917] bg-white border border-[#E4DFD5] hover:border-[var(--theme-primary)] rounded-lg transition-colors whitespace-nowrap min-h-[46px]"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.gallery.inspectPiece}</span>
                      </button>

                      <button
                        type="button"
                        disabled={(getSelectedVariant(activePiece).stock ?? 0) <= 0}
                        onClick={() =>
                          handleAdd(activePiece.id, getSelectedVariant(activePiece).id)
                        }
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 disabled:opacity-45 rounded-lg transition-colors duration-150 whitespace-nowrap min-h-[46px]"
                      >
                        {addedKey === `${activePiece.id}:${getSelectedVariant(activePiece).id}` ? (
                          <>
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>{t.gallery.addedFeedback}</span>
                          </>
                        ) : (
                          <span>{t.gallery.addToBag}</span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Thumbnail Filmstrip */}
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {filteredPieces.map((piece, idx) => {
                const isSelected = idx === spotlightIndex;
                return (
                  <button
                    key={piece.id}
                    type="button"
                    onClick={() => {
                      setSpotlightIndex(idx);
                      setIsZoomed(false);
                    }}
                    className={`group flex items-center gap-3 p-2 pe-4 rounded-lg border text-start transition-all duration-150 shrink-0 min-w-[210px] ${
                      isSelected
                        ? 'bg-white border-[var(--theme-primary)] shadow-xs'
                        : 'bg-[#F2EFE9]/70 border-[#E4DFD5] hover:bg-white'
                    }`}
                  >
                    <div className="w-14 h-11 rounded overflow-hidden bg-[#F2EFE9] shrink-0">
                      <ResilientImage
                        src={piece.image}
                        alt={piece.title[language]}
                        accentHex={piece.accentHex}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-[#5C5852] truncate">
                        {piece.originCity}
                      </span>
                      <span
                        className={`block text-xs font-semibold truncate ${
                          isSelected ? 'text-[var(--theme-primary)]' : 'text-[#1A1917]'
                        }`}
                      >
                        {piece.title[language]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* EDITORIAL 3-COLUMN GRID VIEW */
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredPieces.map((piece) => {
              const selectedVariant = getSelectedVariant(piece);
              const isAdded = addedKey === `${piece.id}:${selectedVariant.id}`;
              const cardImage = selectedVariant.image || piece.image;
              const stockQty = selectedVariant.stock ?? 0;
              return (
                <article
                  key={piece.id}
                  className="group bg-white border border-[#E4DFD5] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onInspectPiece(piece, selectedVariant.id)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2EFE9] text-start focus-visible:outline-2 focus-visible:outline-[var(--theme-primary)]"
                  >
                    <ResilientImage
                      src={cardImage}
                      alt={piece.title[language]}
                      accentHex={selectedVariant.swatchHex || piece.accentHex}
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
                          className={`text-[11px] font-medium shrink-0 ${
                            stockQty > 0 ? 'text-[var(--theme-accent)]' : 'text-[#B5482A]'
                          }`}
                        >
                          {stockQty > 0 ? `${stockQty} ${st.stockAvailable}` : st.outOfStock}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-semibold text-[#1A1917] leading-snug">
                        <button
                          type="button"
                          onClick={() => onInspectPiece(piece, selectedVariant.id)}
                          className="text-start hover:text-[var(--theme-primary)] transition-colors"
                        >
                          {piece.title[language]}
                        </button>
                      </h3>

                      <p className="mt-1 text-xs text-[#5C5852] line-clamp-2 leading-relaxed">
                        {piece.subtitle[language]}
                      </p>

                      {/* Color Variation Swatches — swaps card image */}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {piece.variants.map((variant) => {
                          const isSelected = variant.id === selectedVariant.id;
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() =>
                                setSelectedVariantByPiece((prev) => ({
                                  ...prev,
                                  [piece.id]: variant.id,
                                }))
                              }
                              title={variant.colorName || variant.label[language]}
                              aria-label={variant.colorName || variant.label[language]}
                              className={`w-5 h-5 rounded-full transition-transform ${
                                isSelected
                                  ? 'ring-2 ring-offset-2 ring-[var(--theme-primary)] scale-110'
                                  : 'border border-black/20 hover:scale-110'
                              }`}
                              style={{ backgroundColor: variant.swatchHex }}
                            />
                          );
                        })}
                        <span className="text-[11px] text-[#5C5852] truncate ms-0.5">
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
                          onClick={() => onInspectPiece(piece, selectedVariant.id)}
                          aria-label={t.gallery.inspectPiece}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4DFD5] text-[#5C5852] hover:text-[#1A1917] hover:border-[var(--theme-primary)] transition-colors"
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          disabled={stockQty <= 0}
                          onClick={() => handleAdd(piece.id, selectedVariant.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap min-h-[36px]"
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.gallery.addedFeedback}</span>
                            </>
                          ) : (
                            <span>{t.gallery.addToBag}</span>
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
