import { Check, Minus, Plus, X, ZoomIn, ZoomOut } from 'lucide-react';
import { MouseEvent, useEffect, useState } from 'react';
import { UIStrings } from '../i18n/translations';
import { LanguageCode, PotteryPiece } from '../types/pottery';
import { ResilientImage } from './ResilientImage';

interface PieceModalProps {
  piece: PotteryPiece | null;
  t: UIStrings;
  language: LanguageCode;
  onClose: () => void;
  onAddToCart: (pieceId: string, variantId: string, quantity: number) => void;
}

export function PieceModal({
  piece,
  t,
  language,
  onClose,
  onAddToCart,
}: PieceModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (piece) {
      setSelectedVariantId(piece.variants[0].id);
      setQuantity(1);
      setAdded(false);
      setIsZoomed(false);
    }
  }, [piece]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (piece) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [piece, onClose]);

  if (!piece) return null;

  const activeVariant =
    piece.variants.find((v) => v.id === selectedVariantId) ?? piece.variants[0];

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleConfirmAdd = () => {
    onAddToCart(piece.id, activeVariant.id, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={piece.title[language]}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1A1917]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border border-[#E4DFD5] rounded-xl shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute top-4 end-4 z-10 w-10 h-10 rounded-full bg-white/95 border border-[#E4DFD5] flex items-center justify-center text-[#1A1917] hover:border-[var(--theme-primary)] transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Left Image Stage */}
        <div className="md:col-span-6 bg-[#F2EFE9] p-4 sm:p-6 flex flex-col justify-between gap-3">
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setIsZoomed(false)}
            onClick={() => setIsZoomed((prev) => !prev)}
            className={`relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#FAF8F4] ${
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
                src={piece.image}
                alt={piece.title[language]}
                accentHex={piece.accentHex}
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
              className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/95 text-[#1A1917] border border-[#E4DFD5] rounded-md"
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

          <p className="text-xs text-[#5C5852] leading-relaxed">{piece.craftStory[language]}</p>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#5C5852]">
              <span className="font-semibold text-[var(--theme-primary)]">{piece.originCity}</span>
              <span aria-hidden="true">·</span>
              <span>{piece.editionNote[language]}</span>
            </div>

            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#1A1917] leading-tight">
              {piece.title[language]}
            </h2>
            <p className="mt-1 text-sm text-[#5C5852]">{piece.subtitle[language]}</p>

            <p className="mt-4 text-sm text-[#1A1917]/90 leading-relaxed">
              {piece.description[language]}
            </p>

            <dl className="mt-5 border-t border-[#E4DFD5] divide-y divide-[#E4DFD5] text-xs">
              <div className="py-2 flex justify-between gap-4">
                <dt className="text-[#5C5852]">{t.gallery.clayLabel}</dt>
                <dd className="text-[#1A1917] font-medium text-end">{piece.clayType[language]}</dd>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <dt className="text-[#5C5852]">{t.gallery.motifLabel}</dt>
                <dd className="text-[#1A1917] font-medium text-end">{piece.motifName[language]}</dd>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <dt className="text-[#5C5852]">{t.gallery.dimensionsLabel}</dt>
                <dd className="text-[#1A1917] font-medium tabular-nums">{activeVariant.dimensions}</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#E4DFD5]">
            <div>
              <span className="block text-xs font-medium text-[#5C5852] mb-2">
                {t.gallery.selectVariant}
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {piece.variants.map((variant) => {
                  const selected = activeVariant.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors min-h-[42px] ${
                        selected
                          ? 'border-[var(--theme-primary)] bg-[#FAF8F4] text-[var(--theme-primary)]'
                          : 'border-[#E4DFD5] bg-white text-[#1A1917]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0 border border-black/15"
                        style={{ backgroundColor: variant.swatchHex }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{variant.label[language]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center border border-[#E4DFD5] rounded-lg bg-[#FAF8F4]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#1A1917] hover:text-[var(--theme-primary)]"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#1A1917] hover:text-[var(--theme-primary)]"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="text-end">
                <span className="block text-2xl font-semibold text-[#1A1917] tabular-nums">
                  €{activeVariant.priceEur * quantity}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmAdd}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-opacity min-h-[46px]"
            >
              {added ? (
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
  );
}
