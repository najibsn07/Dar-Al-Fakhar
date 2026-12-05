import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { MouseEvent, useEffect, useState } from 'react';
import { SHOP_TRANSLATIONS } from '../i18n/shopTranslations';
import { UIStrings } from '../i18n/translations';
import { LanguageCode, PotteryPiece, PotteryVariant } from '../types/pottery';
import { ResilientImage } from './ResilientImage';

interface ProductDetailPageProps {
  piece: PotteryPiece;
  initialVariantId?: string;
  t: UIStrings;
  language: LanguageCode;
  onBackToShop: () => void;
  onBackHome: () => void;
  onAddToCart: (pieceId: string, variantId: string, quantity: number) => void;
  onBuyNow: (pieceId: string, variantId: string, quantity: number) => void;
  relatedPieces: PotteryPiece[];
  onOpenProduct: (piece: PotteryPiece, variantId?: string) => void;
}

export function ProductDetailPage({
  piece,
  initialVariantId,
  t,
  language,
  onBackToShop,
  onBackHome,
  onAddToCart,
  onBuyNow,
  relatedPieces,
  onOpenProduct,
}: ProductDetailPageProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVariantId || piece.variants[0]?.id || ''
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const st = SHOP_TRANSLATIONS[language];

  useEffect(() => {
    const targetId =
      initialVariantId && piece.variants.some((v) => v.id === initialVariantId)
        ? initialVariantId
        : piece.variants[0]?.id || '';
    setSelectedVariantId(targetId);
    setQuantity(1);
    setAdded(false);
    setIsZoomed(false);
  }, [piece.id, initialVariantId, piece.variants]);

  const activeVariant: PotteryVariant =
    piece.variants.find((v) => v.id === selectedVariantId) ?? piece.variants[0];

  const activeImage = activeVariant.image || piece.image;
  const maxStock = Math.max(0, activeVariant.stock ?? 0);

  const handleSelectVariant = (variant: PotteryVariant) => {
    setSelectedVariantId(variant.id);
    setIsZoomed(false);
    const nextMax = Math.max(1, variant.stock ?? 1);
    setQuantity((curr) => Math.min(curr, nextMax));
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleConfirmAdd = () => {
    if (maxStock <= 0) return;
    onAddToCart(piece.id, activeVariant.id, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  const handleConfirmBuyNow = () => {
    if (maxStock <= 0) return;
    onBuyNow(piece.id, activeVariant.id, quantity);
  };

  return (
    <section className="py-10 lg:py-14 bg-[var(--theme-canvas)] min-h-[75vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-12">
        {/* Breadcrumb Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5C5852]">
            <button
              type="button"
              onClick={onBackHome}
              className="hover:text-[var(--theme-primary)] transition-colors"
            >
              {st.backToHome}
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={onBackToShop}
              className="hover:text-[var(--theme-primary)] transition-colors"
            >
              {st.shopNav}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#1A1917] font-medium truncate max-w-[220px] sm:max-w-none">
              {piece.title[language]}
            </span>
          </nav>

          <button
            type="button"
            onClick={onBackToShop}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A1917] hover:text-[var(--theme-primary)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{st.backToShop}</span>
          </button>
        </div>

        {/* Main Product Detail Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Image Gallery (Swaps Automatically on Color Selection) */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setIsZoomed(false)}
              onClick={() => setIsZoomed((prev) => !prev)}
              className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E4DFD5] bg-[#F2EFE9] select-none ${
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
                  src={activeImage}
                  alt={`${piece.title[language]} — ${activeVariant.colorName || activeVariant.label[language]}`}
                  accentHex={activeVariant.swatchHex}
                  fallbackTitle={piece.title[language]}
                  className="w-full h-full object-cover"
                />
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed((prev) => !prev);
                }}
                className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/95 text-[#1A1917] border border-[#E4DFD5] rounded-md hover:bg-white transition-colors"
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
            </div>

            {/* Color Variation Image Thumbnails */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {piece.variants.map((variant) => {
                const selected = activeVariant.id === variant.id;
                const thumbSrc = variant.image || piece.image;
                const colorLabel = variant.colorName || variant.label[language];
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => handleSelectVariant(variant)}
                    className={`group p-2 rounded-lg border text-start transition-all flex items-center gap-2.5 bg-white ${
                      selected
                        ? 'border-[var(--theme-primary)] ring-1 ring-[var(--theme-primary)]'
                        : 'border-[#E4DFD5] hover:border-[var(--theme-primary)]/45'
                    }`}
                  >
                    <div className="w-12 h-10 rounded overflow-hidden bg-[#F2EFE9] shrink-0">
                      <ResilientImage
                        src={thumbSrc}
                        alt={colorLabel}
                        accentHex={variant.swatchHex}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1917] truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: variant.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{colorLabel}</span>
                      </span>
                      <span className="block text-[11px] text-[#5C5852] tabular-nums">
                        €{variant.priceEur}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-4 bg-white border border-[#E4DFD5] rounded-xl">
              <span className="block text-xs font-semibold text-[#1A1917]">
                {st.craftStoryLabel}
              </span>
              <p className="mt-1 text-xs text-[#5C5852] leading-relaxed">
                {piece.craftStory[language]}
              </p>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-5 bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C5852]">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[var(--theme-primary)]">
                    {piece.originCity}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{piece.editionNote[language]}</span>
                </div>
                <span
                  className={`font-semibold tabular-nums ${
                    maxStock > 0 ? 'text-[var(--theme-accent)]' : 'text-[#B5482A]'
                  }`}
                >
                  {maxStock > 0 ? `${maxStock} ${st.stockAvailable}` : st.outOfStock}
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#1A1917] leading-tight [text-wrap:balance]">
                {piece.title[language]}
              </h1>
              <p className="mt-1.5 text-sm text-[#5C5852]">{piece.subtitle[language]}</p>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-3xl font-semibold text-[#1A1917] tabular-nums">
                  €{activeVariant.priceEur}
                </span>
                <span className="text-xs text-[#5C5852] tabular-nums">
                  {activeVariant.dimensions}
                </span>
              </div>
            </div>

            {/* Interactive Color Variation Selector */}
            <div className="pt-5 border-t border-[#E4DFD5] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#5C5852]">{st.selectedColorLabel}:</span>
                <span className="font-semibold text-[#1A1917]">
                  {activeVariant.colorName || activeVariant.label[language]}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {piece.variants.map((variant) => {
                  const selected = activeVariant.id === variant.id;
                  const vStock = Math.max(0, variant.stock ?? 0);
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleSelectVariant(variant)}
                      className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border text-xs transition-colors min-h-[46px] ${
                        selected
                          ? 'border-[var(--theme-primary)] bg-[#FAF8F4] text-[var(--theme-primary)] font-semibold'
                          : 'border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[var(--theme-primary)]/45'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-4 h-4 rounded-full shrink-0 border border-black/20"
                          style={{ backgroundColor: variant.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {variant.colorName || variant.label[language]}
                        </span>
                      </span>
                      <span className="text-[11px] text-[#5C5852] tabular-nums shrink-0">
                        {vStock > 0 ? `€${variant.priceEur}` : st.outOfStock}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Primary Purchase Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[#5C5852]">{st.quantityLabel}</span>
                <div className="inline-flex items-center border border-[#E4DFD5] rounded-lg bg-[#FAF8F4]">
                  <button
                    type="button"
                    disabled={maxStock <= 0}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center text-[#1A1917] hover:text-[var(--theme-primary)] disabled:opacity-40"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold tabular-nums">
                    {maxStock > 0 ? quantity : 0}
                  </span>
                  <button
                    type="button"
                    disabled={maxStock <= 0 || quantity >= maxStock}
                    onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center text-[#1A1917] hover:text-[var(--theme-primary)] disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={maxStock <= 0}
                  onClick={handleConfirmAdd}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 disabled:opacity-45 rounded-lg transition-opacity min-h-[48px]"
                >
                  {added ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>{t.gallery.addedFeedback}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>{maxStock > 0 ? t.gallery.addToBag : st.outOfStock}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={maxStock <= 0}
                  onClick={handleConfirmBuyNow}
                  className="inline-flex items-center justify-center px-5 py-3.5 text-sm font-semibold text-[#1A1917] bg-[#FAF8F4] border border-[#E4DFD5] hover:border-[var(--theme-primary)] disabled:opacity-45 rounded-lg transition-colors min-h-[48px]"
                >
                  {st.buyNow}
                </button>
              </div>
            </div>

            {/* Product Description & Specifications */}
            <div className="pt-5 border-t border-[#E4DFD5] space-y-4">
              <p className="text-sm text-[#1A1917]/90 leading-relaxed">
                {piece.description[language]}
              </p>

              <dl className="border-t border-[#E4DFD5] divide-y divide-[#E4DFD5] text-xs">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5C5852]">{t.gallery.clayLabel}</dt>
                  <dd className="text-[#1A1917] font-medium text-end">
                    {piece.clayType[language]}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5C5852]">{t.gallery.techniqueLabel}</dt>
                  <dd className="text-[#1A1917] font-medium text-end">
                    {piece.technique[language]}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5C5852]">{t.gallery.motifLabel}</dt>
                  <dd className="text-[#1A1917] font-medium text-end">
                    {piece.motifName[language]}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5C5852]">{t.gallery.dimensionsLabel}</dt>
                  <dd className="text-[#1A1917] font-medium tabular-nums">
                    {activeVariant.dimensions}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Related Pieces Strip */}
        {relatedPieces.length > 0 && (
          <div className="pt-10 border-t border-[#E4DFD5]">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="font-display text-2xl font-semibold text-[#1A1917]">
                {st.featuredTitle}
              </h2>
              <button
                type="button"
                onClick={onBackToShop}
                className="text-xs font-semibold text-[var(--theme-primary)] hover:underline"
              >
                {st.viewAllShop}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedPieces.slice(0, 3).map((rel) => {
                const v = rel.variants[0];
                return (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onOpenProduct(rel, v?.id)}
                    className="group bg-white border border-[#E4DFD5] rounded-xl overflow-hidden text-start hover:-translate-y-0.5 hover:shadow-md transition-all"
                  >
                    <div className="aspect-[4/3] w-full bg-[#F2EFE9] overflow-hidden">
                      <ResilientImage
                        src={v?.image || rel.image}
                        alt={rel.title[language]}
                        accentHex={rel.accentHex}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-4">
                      <span className="text-[11px] font-medium text-[var(--theme-primary)]">
                        {rel.originCity}
                      </span>
                      <h3 className="mt-1 font-display text-lg font-semibold text-[#1A1917] truncate">
                        {rel.title[language]}
                      </h3>
                      <span className="mt-1 block text-xs font-semibold text-[#1A1917] tabular-nums">
                        €{v?.priceEur ?? 95}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
