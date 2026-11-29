import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { UIStrings } from '../i18n/translations';
import { CartItem, LanguageCode, PotteryPiece } from '../types/pottery';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  t: UIStrings;
  language: LanguageCode;
  items: CartItem[];
  pieces: PotteryPiece[];
  onUpdateQty: (pieceId: string, variantId: string, delta: number) => void;
  onRemoveItem: (pieceId: string, variantId: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 180;
const FLAT_SHIPPING_EUR = 18;

export function CartDrawer({
  isOpen,
  onClose,
  t,
  language,
  items,
  pieces,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [orderRef, setOrderRef] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [customer, setCustomer] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    cityCountry: '',
  });

  if (!isOpen) return null;

  const resolvedItems = items
    .map((item) => {
      const piece = pieces.find((p) => p.id === item.pieceId);
      const variant = piece?.variants.find((v) => v.id === item.variantId);
      if (!piece || !variant) return null;
      return { ...item, piece, variant };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = resolvedItems.reduce(
    (sum, entry) => sum + entry.variant.priceEur * entry.quantity,
    0
  );
  const shippingCost =
    resolvedItems.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_EUR;
  const total = subtotal + shippingCost;

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    setOrderRef(`DF-${randomCode}`);
    onClearCart();
    setStep('confirmed');
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1917]/45 backdrop-blur-xs"
      onClick={handleClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-white border-s border-[#E4DFD5] flex flex-col justify-between shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E4DFD5] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label={t.cart.backToBag}
                className="w-8 h-8 rounded-md flex items-center justify-center text-[#5C5852] hover:text-[#1A1917] hover:bg-[#FAF8F4]"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            )}
            <h2 className="font-display text-2xl font-semibold text-[#1A1917]">
              {step === 'checkout'
                ? t.cart.checkoutTitle
                : step === 'confirmed'
                  ? t.cart.orderConfirmedTitle
                  : t.cart.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg border border-[#E4DFD5] flex items-center justify-center text-[#1A1917] hover:border-[var(--theme-primary)]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[var(--theme-accent)]/10 text-[var(--theme-accent)] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#1A1917]">
                {t.cart.orderConfirmedTitle}
              </h3>
              <p className="text-sm text-[#5C5852] leading-relaxed">
                {t.cart.orderConfirmedSubtitle}
              </p>
              <div className="py-3 px-4 bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg inline-block">
                <span className="block text-xs text-[#5C5852]">{t.cart.orderRefLabel}</span>
                <span className="text-base font-semibold text-[var(--theme-primary)] tabular-nums">
                  {orderRef}
                </span>
              </div>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-3 text-xs font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-colors"
                >
                  {t.cart.continueShopping}
                </button>
              </div>
            </div>
          ) : resolvedItems.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F2EFE9] text-[#5C5852] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#1A1917]">
                {t.cart.emptyTitle}
              </h3>
              <p className="text-sm text-[#5C5852] max-w-xs mx-auto leading-relaxed">
                {t.cart.emptySubtitle}
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-colors"
              >
                {t.cart.browseButton}
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-5">
              <p className="text-xs text-[var(--theme-accent)] bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg px-3.5 py-2.5 font-medium">
                {t.cart.shippingFreeBanner}
              </p>

              <ul className="divide-y divide-[#E4DFD5]">
                {resolvedItems.map(({ piece, variant, quantity }) => (
                  <li key={`${piece.id}:${variant.id}`} className="py-4 flex gap-4">
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F2EFE9] shrink-0">
                      <ResilientImage
                        src={piece.image}
                        alt={piece.title[language]}
                        accentHex={piece.accentHex}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#1A1917] leading-snug truncate">
                          {piece.title[language]}
                        </h3>
                        <span className="text-sm font-semibold text-[#1A1917] tabular-nums shrink-0">
                          €{variant.priceEur * quantity}
                        </span>
                      </div>

                      <p className="text-xs text-[#5C5852] mt-0.5">
                        {variant.label[language]} · {piece.originCity}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#E4DFD5] rounded-md bg-[#FAF8F4]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(piece.id, variant.id, -1)}
                            aria-label="Decrease"
                            className="w-8 h-8 flex items-center justify-center text-[#1A1917] hover:text-[var(--theme-primary)]"
                          >
                            <Minus className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(piece.id, variant.id, 1)}
                            aria-label="Increase"
                            className="w-8 h-8 flex items-center justify-center text-[#1A1917] hover:text-[var(--theme-primary)]"
                          >
                            <Plus className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(piece.id, variant.id)}
                          aria-label={t.cart.remove}
                          className="inline-flex items-center gap-1 text-xs text-[#5C5852] hover:text-[#B5482A] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.cart.remove}</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            /* CHECKOUT FORM */
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1">
                  {t.cart.fullName}
                </label>
                <input
                  type="text"
                  required
                  value={customer.fullName}
                  onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1A1917] mb-1">
                    {t.cart.email}
                  </label>
                  <input
                    type="email"
                    required
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1917] mb-1">
                    {t.cart.phone}
                  </label>
                  <input
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1">
                  {t.cart.address}
                </label>
                <input
                  type="text"
                  required
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1">
                  {t.cart.cityCountry}
                </label>
                <input
                  type="text"
                  required
                  value={customer.cityCountry}
                  onChange={(e) => setCustomer({ ...customer, cityCountry: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#1A1917] mb-2">
                  {t.cart.paymentMethod}
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`px-3 py-2.5 text-xs font-medium rounded-lg border text-center transition-colors ${
                      paymentMethod === 'card'
                        ? 'border-[var(--theme-primary)] bg-[#FAF8F4] text-[var(--theme-primary)]'
                        : 'border-[#E4DFD5] text-[#5C5852]'
                    }`}
                  >
                    {t.cart.paymentCard}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`px-3 py-2.5 text-xs font-medium rounded-lg border text-center transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-[var(--theme-primary)] bg-[#FAF8F4] text-[var(--theme-primary)]'
                        : 'border-[#E4DFD5] text-[#5C5852]'
                    }`}
                  >
                    {t.cart.paymentCod}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer Totals */}
        {resolvedItems.length > 0 && step !== 'confirmed' && (
          <div className="p-6 border-t border-[#E4DFD5] bg-[#FAF8F4] space-y-4">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-[#5C5852]">
                <span>{t.cart.subtotal}</span>
                <span className="tabular-nums font-medium text-[#1A1917]">€{subtotal}</span>
              </div>
              <div className="flex justify-between text-[#5C5852]">
                <span>{t.cart.shipping}</span>
                <span className="tabular-nums font-medium text-[var(--theme-accent)]">
                  {shippingCost === 0 ? t.cart.shippingFree : `€${shippingCost}`}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E4DFD5] flex justify-between text-base font-semibold text-[#1A1917]">
                <span>{t.cart.total}</span>
                <span className="tabular-nums">€{total}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-colors"
              >
                {t.cart.checkoutCta}
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-3.5 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-colors"
              >
                {t.cart.placeOrder} · €{total}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
