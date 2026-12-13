import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { UIStrings } from '../i18n/translations';
import {
  buildPaypalCheckoutUrl,
  compressReceiptFile,
  convertFromEur,
  createOrderRecord,
  formatCurrencyAmount,
  generateOrderReference,
  hasConfiguredBankDetails,
  hasConfiguredPaypal,
} from '../services/bankOrdersService';
import {
  BankSettings,
  CartItem,
  LanguageCode,
  OrderStatus,
  PaymentMethod,
  PotteryPiece,
  TransferCurrency,
} from '../types/pottery';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  t: UIStrings;
  language: LanguageCode;
  items: CartItem[];
  pieces: PotteryPiece[];
  bankSettings: BankSettings;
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
  bankSettings,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [orderRef, setOrderRef] = useState<string>(() => generateOrderReference());
  const [confirmedStatus, setConfirmedStatus] = useState<OrderStatus>('Awaiting Payment');
  const [confirmedAmountDisplay, setConfirmedAmountDisplay] = useState('');
  const [confirmedTotalEur, setConfirmedTotalEur] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [transferCurrency, setTransferCurrency] = useState<TransferCurrency>('MAD');
  const [paymentReference, setPaymentReference] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [receiptDataUrl, setReceiptDataUrl] = useState('');
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedFieldKey, setCopiedFieldKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [customer, setCustomer] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    cityCountry: '',
  });

  const acceptedCurrencies =
    bankSettings.acceptedCurrencies.length > 0
      ? bankSettings.acceptedCurrencies
      : (['EUR', 'MAD', 'USD', 'GBP'] as TransferCurrency[]);

  useEffect(() => {
    if (!acceptedCurrencies.includes(transferCurrency)) {
      setTransferCurrency(acceptedCurrencies[0]);
    }
  }, [acceptedCurrencies, transferCurrency]);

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
  const totalEur = subtotal + shippingCost;
  const bankConfigured = hasConfiguredBankDetails(bankSettings);
  const paypalConfigured = hasConfiguredPaypal(bankSettings);
  const paypalCheckoutUrl = buildPaypalCheckoutUrl(bankSettings.paypalLink, totalEur);

  const activeCurrency: TransferCurrency =
    paymentMethod === 'bank_transfer' ? transferCurrency : 'EUR';
  const amountToTransfer = convertFromEur(totalEur, activeCurrency);
  const formattedTransferAmount = formatCurrencyAmount(amountToTransfer, activeCurrency);

  const handleEnterCheckout = () => {
    setOrderRef(generateOrderReference());
    setSubmitError(null);
    setReceiptError(null);
    setStep('checkout');
  };

  const handleReceiptChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptError(null);
    try {
      const { fileName, dataUrl } = await compressReceiptFile(file);
      setReceiptFileName(fileName);
      setReceiptDataUrl(dataUrl);
    } catch (err) {
      setReceiptError(err instanceof Error ? err.message : 'Unable to attach receipt.');
    }
  };

  const handleCopyBankDetails = async () => {
    const lines = [
      `${t.cart.orderRefLabel}: ${orderRef}`,
      `${t.cart.amountToTransferLabel}: ${formattedTransferAmount}`,
      bankSettings.bankName ? `${t.cart.bankNameLabel}: ${bankSettings.bankName}` : '',
      bankSettings.accountHolderName
        ? `${t.cart.accountHolderLabel}: ${bankSettings.accountHolderName}`
        : '',
      bankSettings.accountNumber
        ? `${t.cart.accountNumberLabel}: ${bankSettings.accountNumber}`
        : '',
      bankSettings.rib ? `${t.cart.ribLabel}: ${bankSettings.rib}` : '',
      bankSettings.iban ? `${t.cart.ibanLabel}: ${bankSettings.iban}` : '',
      bankSettings.swiftBic ? `${t.cart.swiftLabel}: ${bankSettings.swiftBic}` : '',
      bankSettings.bankAddress ? `${t.cart.bankAddressLabel}: ${bankSettings.bankAddress}` : '',
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedBank(true);
      window.setTimeout(() => setCopiedBank(false), 2000);
    } catch {
      // Fallback ignored if clipboard is restricted
    }
  };

  const handleCopySingleField = async (key: string, value: string) => {
    const clean = value.trim();
    if (!clean) return;
    try {
      await navigator.clipboard.writeText(clean);
      setCopiedFieldKey(key);
      window.setTimeout(() => {
        setCopiedFieldKey((curr) => (curr === key ? null : curr));
      }, 1800);
    } catch {
      // Fallback ignored if clipboard is restricted
    }
  };

  const submitOrderWithStatus = async (
    targetStatus: 'Awaiting Payment' | 'Awaiting Bank Transfer Verification'
  ) => {
    setSubmitError(null);
    setSubmitting(true);
    try {
      await createOrderRecord({
        orderRef,
        paymentMethod,
        status: targetStatus,
        currency: activeCurrency,
        subtotalEur: subtotal,
        shippingEur: shippingCost,
        totalEur,
        amountToTransfer,
        customerName: customer.fullName,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        shippingAddress: customer.address,
        cityCountry: customer.cityCountry,
        paymentReference: paymentReference.trim(),
        receiptFileName: paymentMethod === 'bank_transfer' ? receiptFileName : '',
        receiptDataUrl: paymentMethod === 'bank_transfer' ? receiptDataUrl : '',
        items: resolvedItems.map(({ piece, variant, quantity }) => {
          const itemImg = variant.image || piece.image || '';
          return {
            pieceId: piece.id,
            variantId: variant.id,
            title: piece.title[language],
            variantLabel: variant.label[language],
            colorName: variant.colorName || variant.label[language],
            swatchHex: variant.swatchHex,
            image: itemImg.startsWith('data:') ? '' : itemImg.slice(0, 300),
            unitPriceEur: variant.priceEur,
            quantity,
          };
        }),
        language,
      });

      setConfirmedStatus(targetStatus);
      setConfirmedAmountDisplay(formattedTransferAmount);
      setConfirmedTotalEur(totalEur);
      onClearCart();
      setPaymentReference('');
      setReceiptFileName('');
      setReceiptDataUrl('');
      setStep('confirmed');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not submit your order. Please review your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'bank_transfer') {
      if (!bankConfigured) return;
      await submitOrderWithStatus('Awaiting Bank Transfer Verification');
      return;
    }
    await submitOrderWithStatus('Awaiting Payment');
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
        className={`w-full ${
          step === 'checkout' ? 'max-w-xl' : 'max-w-md'
        } h-full bg-white border-s border-[#E4DFD5] flex flex-col justify-between shadow-2xl transition-all duration-200`}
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
                  ? confirmedStatus === 'Awaiting Bank Transfer Verification'
                    ? t.cart.awaitingVerificationTitle
                    : t.cart.orderConfirmedTitle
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
            <div className="py-8 text-center space-y-5">
              <div
                className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${
                  confirmedStatus === 'Awaiting Bank Transfer Verification'
                    ? 'bg-[#C2841F]/12 text-[#B87414]'
                    : 'bg-[var(--theme-accent)]/10 text-[var(--theme-accent)]'
                }`}
              >
                {confirmedStatus === 'Awaiting Bank Transfer Verification' ? (
                  <Clock className="w-6 h-6" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                )}
              </div>

              <div>
                <h3 className="font-display text-2xl font-semibold text-[#1A1917]">
                  {confirmedStatus === 'Awaiting Bank Transfer Verification'
                    ? t.cart.awaitingVerificationTitle
                    : paymentMethod === 'bank_transfer'
                      ? t.cart.awaitingPaymentTitle
                      : t.cart.orderConfirmedTitle}
                </h3>
                <p className="mt-2 text-sm text-[#5C5852] leading-relaxed max-w-md mx-auto">
                  {confirmedStatus === 'Awaiting Bank Transfer Verification'
                    ? t.cart.awaitingVerificationSubtitle
                    : paymentMethod === 'bank_transfer'
                      ? t.cart.awaitingPaymentSubtitle
                      : t.cart.orderConfirmedSubtitle}
                </p>
              </div>

              <div className="p-4 bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl text-start space-y-2.5 max-w-sm mx-auto">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-[#5C5852]">{t.cart.orderRefLabel}</span>
                  <button
                    type="button"
                    onClick={() => void handleCopySingleField('conf-ref', orderRef)}
                    className="inline-flex items-center gap-1.5 font-semibold text-[var(--theme-primary)] tabular-nums hover:underline"
                    title={t.cart.copyBankDetails}
                  >
                    <span>{orderRef}</span>
                    {copiedFieldKey === 'conf-ref' ? (
                      <Check className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3 h-3 opacity-70" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#5C5852]">{t.cart.amountToTransferLabel}</span>
                  <span className="font-semibold text-[#1A1917] tabular-nums">
                    {confirmedAmountDisplay}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E4DFD5] flex items-center justify-between text-xs">
                  <span className="text-[#5C5852]">{t.cart.orderStatusLabel}</span>
                  <span className="font-semibold text-[#1A1917]">
                    {t.cart.statusLabels[confirmedStatus]}
                  </span>
                </div>
              </div>

              {paymentMethod === 'bank_transfer' &&
                confirmedStatus === 'Awaiting Payment' &&
                bankConfigured && (
                  <div className="p-4 bg-white border border-[#E4DFD5] rounded-xl text-start space-y-2.5 max-w-sm mx-auto text-xs">
                    {bankSettings.bankName.trim() && (
                      <div className="flex justify-between gap-3">
                        <span className="text-[#5C5852]">{t.cart.bankNameLabel}</span>
                        <span className="font-semibold text-[#1A1917] text-end">
                          {bankSettings.bankName}
                        </span>
                      </div>
                    )}
                    {bankSettings.accountHolderName.trim() && (
                      <div className="flex justify-between gap-3">
                        <span className="text-[#5C5852]">{t.cart.beneficiaryLabel}</span>
                        <span className="font-semibold text-[#1A1917] text-end">
                          {bankSettings.accountHolderName}
                        </span>
                      </div>
                    )}
                    {bankSettings.rib.trim() && (
                      <div className="flex justify-between gap-3 items-center">
                        <span className="text-[#5C5852] shrink-0">{t.cart.ribLabel}</span>
                        <span className="font-mono font-medium text-[#1A1917] text-end break-all">
                          {bankSettings.rib}
                        </span>
                      </div>
                    )}
                    {bankSettings.iban.trim() && (
                      <div className="flex justify-between gap-3 items-center">
                        <span className="text-[#5C5852] shrink-0">{t.cart.ibanLabel}</span>
                        <span className="font-mono font-medium text-[#1A1917] text-end break-all">
                          {bankSettings.iban}
                        </span>
                      </div>
                    )}
                    {bankSettings.swiftBic.trim() && (
                      <div className="flex justify-between gap-3 items-center">
                        <span className="text-[#5C5852] shrink-0">{t.cart.swiftLabel}</span>
                        <span className="font-mono font-semibold text-[#1A1917] text-end">
                          {bankSettings.swiftBic}
                        </span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={handleCopyBankDetails}
                      className="w-full mt-1 inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#1A1917] bg-[#FAF8F4] border border-[#E4DFD5] hover:border-[var(--theme-primary)] rounded-lg transition-colors"
                    >
                      {copiedBank ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                          <span>{t.cart.copiedBankDetails}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[var(--theme-primary)]" aria-hidden="true" />
                          <span>{t.cart.copyBankDetails}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

              {paymentMethod === 'paypal' &&
                confirmedStatus === 'Awaiting Payment' &&
                paypalConfigured && (
                  <div className="p-4 bg-white border border-[#E4DFD5] rounded-xl text-start space-y-3 max-w-sm mx-auto text-xs">
                    {bankSettings.paypalLink?.trim() && (
                      <a
                        href={buildPaypalCheckoutUrl(bankSettings.paypalLink, confirmedTotalEur)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-opacity"
                      >
                        <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {t.cart.paypalPayNowBtn} · {confirmedAmountDisplay}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                    {bankSettings.paypalEmail?.trim() && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#5C5852]">{t.cart.paypalEmailLabel}</span>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopySingleField(
                              'conf-pp-email',
                              bankSettings.paypalEmail || ''
                            )
                          }
                          className="inline-flex items-center gap-1 font-semibold text-[#1A1917] hover:text-[var(--theme-primary)]"
                        >
                          <span>{bankSettings.paypalEmail}</span>
                          {copiedFieldKey === 'conf-pp-email' ? (
                            <Check className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3 h-3 opacity-60" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-3 text-xs font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-opacity"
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
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-opacity"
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
                {resolvedItems.map(({ piece, variant, quantity }) => {
                  const thumbSrc = variant.image || piece.image;
                  const maxStock = typeof variant.stock === 'number' ? variant.stock : 99;
                  const atMaxStock = maxStock > 0 && quantity >= maxStock;
                  return (
                    <li key={`${piece.id}:${variant.id}`} className="py-4 flex gap-4">
                      <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F2EFE9] shrink-0 border border-[#E4DFD5]">
                        <ResilientImage
                          src={thumbSrc}
                          alt={piece.title[language]}
                          accentHex={variant.swatchHex || piece.accentHex}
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

                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#5C5852] mt-0.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: variant.swatchHex }}
                            aria-hidden="true"
                          />
                          <span>{variant.colorName || variant.label[language]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{variant.dimensions}</span>
                        </div>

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
                              disabled={atMaxStock || maxStock === 0}
                              onClick={() => onUpdateQty(piece.id, variant.id, 1)}
                              aria-label="Increase"
                              className="w-8 h-8 flex items-center justify-center text-[#1A1917] hover:text-[var(--theme-primary)] disabled:opacity-35 disabled:cursor-not-allowed"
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
                  );
                })}
              </ul>
            </div>
          ) : (
            /* CHECKOUT FORM WITH 3 PAYMENT CARDS + DIRECT BANK TRANSFER PANEL */
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5">
              {/* Delivery Details */}
              <div className="space-y-3.5">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                </div>
              </div>

              {/* 2 Payment Method Cards: PayPal & Direct Bank Transfer */}
              <div className="pt-4 border-t border-[#E4DFD5] space-y-2.5">
                <span className="block text-xs font-semibold text-[#1A1917]">
                  {t.cart.paymentMethod}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Card 1: PayPal */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('paypal')}
                    className={`p-3 rounded-xl border text-start transition-colors flex flex-col justify-between gap-2 ${
                      paymentMethod === 'paypal'
                        ? 'border-[var(--theme-primary)] bg-[#FAF8F4] text-[var(--theme-primary)]'
                        : 'border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[var(--theme-primary)]/45'
                    }`}
                  >
                    <Wallet className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <div>
                      <span className="block text-xs font-semibold">{t.cart.paypalTitle}</span>
                      <span className="block text-[11px] text-[#5C5852] mt-0.5 leading-snug">
                        {t.cart.paypalDesc}
                      </span>
                    </div>
                  </button>

                  {/* Card 2: Direct Bank Transfer */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank_transfer')}
                    className={`p-3 rounded-xl border text-start transition-colors flex flex-col justify-between gap-2 ${
                      paymentMethod === 'bank_transfer'
                        ? 'border-[var(--theme-primary)] bg-[#FAF8F4] text-[var(--theme-primary)]'
                        : 'border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[var(--theme-primary)]/45'
                    }`}
                  >
                    <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <div>
                      <span className="block text-xs font-semibold">{t.cart.bankTitle}</span>
                      <span className="block text-[11px] text-[#5C5852] mt-0.5 leading-snug">
                        {t.cart.bankDesc}
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* PAYPAL PAYMENT PANEL */}
              {paymentMethod === 'paypal' && (
                <div className="p-4 sm:p-5 bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl space-y-3.5">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E4DFD5]">
                    <div>
                      <span className="block text-[11px] text-[#5C5852]">
                        {t.cart.orderRefLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopySingleField('pp-ref', orderRef)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-primary)] tabular-nums hover:underline"
                      >
                        <span>{orderRef}</span>
                        {copiedFieldKey === 'pp-ref' ? (
                          <Check className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3 h-3 opacity-70" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <div className="text-end">
                      <span className="block text-[11px] text-[#5C5852]">
                        {t.cart.total}
                      </span>
                      <span className="text-base font-bold text-[#1A1917] tabular-nums">
                        €{totalEur}
                      </span>
                    </div>
                  </div>

                  {paypalConfigured ? (
                    <>
                      <p className="text-xs text-[#1A1917] leading-relaxed">
                        {t.cart.paypalInstructions}
                      </p>

                      {paypalCheckoutUrl && (
                        <a
                          href={paypalCheckoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#163B70] hover:opacity-90 rounded-lg transition-opacity"
                        >
                          <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {t.cart.paypalPayNowBtn} · €{totalEur}
                          </span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}

                      {bankSettings.paypalEmail?.trim() && (
                        <div className="px-3.5 py-2.5 bg-white border border-[#E4DFD5] rounded-lg flex items-center justify-between gap-3 text-xs">
                          <span className="text-[#5C5852]">{t.cart.paypalEmailLabel}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopySingleField(
                                'paypalEmail',
                                bankSettings.paypalEmail || ''
                              )
                            }
                            className="inline-flex items-center gap-1.5 font-semibold text-[#1A1917] hover:text-[var(--theme-primary)]"
                          >
                            <span>{bankSettings.paypalEmail}</span>
                            {copiedFieldKey === 'paypalEmail' ? (
                              <Check className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3 h-3 opacity-60" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-medium text-[#1A1917] mb-1">
                          {t.cart.txRefLabel}
                        </label>
                        <input
                          type="text"
                          maxLength={120}
                          value={paymentReference}
                          onChange={(e) => setPaymentReference(e.target.value)}
                          placeholder={t.cart.txRefPlaceholder}
                          className="w-full px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="p-3.5 bg-white border border-[#E4DFD5] rounded-lg text-xs text-[#5C5852] leading-relaxed">
                      {t.cart.paypalUnconfigured}
                    </div>
                  )}
                </div>
              )}

              {/* DIRECT BANK TRANSFER PANEL */}
              {paymentMethod === 'bank_transfer' && (
                <div className="p-4 sm:p-5 bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl space-y-4">
                  {/* Order Ref, Currency Selector & Amount Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-3.5 border-b border-[#E4DFD5]">
                    <div>
                      <span className="block text-[11px] text-[#5C5852]">
                        {t.cart.orderRefLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopySingleField('orderRef', orderRef)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-primary)] tabular-nums hover:underline"
                        title={t.cart.copyBankDetails}
                      >
                        <span>{orderRef}</span>
                        {copiedFieldKey === 'orderRef' ? (
                          <Check className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3 h-3 opacity-75" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#5C5852] mb-1">
                        {t.cart.selectTransferCurrency}
                      </label>
                      <select
                        value={activeCurrency}
                        onChange={(e) => setTransferCurrency(e.target.value as TransferCurrency)}
                        className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#E4DFD5] rounded-md text-[#1A1917] focus:outline-none focus:border-[var(--theme-primary)]"
                      >
                        {acceptedCurrencies.map((cur) => (
                          <option key={cur} value={cur}>
                            {cur}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:text-end">
                      <span className="block text-[11px] text-[#5C5852]">
                        {t.cart.amountToTransferLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopySingleField('amount', String(amountToTransfer))
                        }
                        className="inline-flex items-center gap-1.5 text-base font-bold text-[#1A1917] tabular-nums hover:text-[var(--theme-primary)]"
                        title={t.cart.copyBankDetails}
                      >
                        <span>{formattedTransferAmount}</span>
                        {copiedFieldKey === 'amount' ? (
                          <Check className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3 h-3 opacity-60" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Instructions */}
                  <p className="text-xs text-[#1A1917] leading-relaxed">
                    {t.cart.transferInstructions}
                  </p>

                  {/* Configured Bank Account Information (Zero Invented Values!) */}
                  {!bankConfigured ? (
                    <div className="p-3.5 bg-white border border-[#B5482A]/35 rounded-lg text-xs text-[#B5482A]">
                      {t.cart.bankNotConfigured}
                    </div>
                  ) : (
                    <div
                      data-allow-copy="true"
                      className="bg-white border border-[#E4DFD5] rounded-lg divide-y divide-[#E4DFD5] text-xs"
                    >
                      {bankSettings.bankName.trim() && (
                        <div className="px-3.5 py-2.5 flex justify-between gap-4">
                          <span className="text-[#5C5852]">{t.cart.bankNameLabel}</span>
                          <span className="font-semibold text-[#1A1917] text-end">
                            {bankSettings.bankName}
                          </span>
                        </div>
                      )}

                      {bankSettings.accountHolderName.trim() && (
                        <div className="px-3.5 py-2.5 flex justify-between gap-4">
                          <span className="text-[#5C5852]">{t.cart.beneficiaryLabel}</span>
                          <span className="font-semibold text-[#1A1917] text-end">
                            {bankSettings.accountHolderName}
                          </span>
                        </div>
                      )}

                      {bankSettings.accountNumber.trim() && (
                        <div className="px-3.5 py-2.5 flex justify-between items-center gap-3">
                          <span className="text-[#5C5852] shrink-0">{t.cart.accountNumberLabel}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopySingleField('accountNumber', bankSettings.accountNumber)
                            }
                            className="inline-flex items-center gap-1.5 font-mono font-medium text-[#1A1917] tabular-nums text-end hover:text-[var(--theme-primary)]"
                            title={t.cart.copyBankDetails}
                          >
                            <span>{bankSettings.accountNumber}</span>
                            {copiedFieldKey === 'accountNumber' ? (
                              <Check className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3 h-3 opacity-60 shrink-0" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      )}

                      {bankSettings.rib.trim() && (
                        <div className="px-3.5 py-2.5 flex justify-between items-center gap-3">
                          <span className="text-[#5C5852] shrink-0">{t.cart.ribLabel}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopySingleField(
                                'rib',
                                bankSettings.rib.replace(/\s+/g, '')
                              )
                            }
                            className="inline-flex items-center gap-1.5 font-mono font-medium text-[#1A1917] tabular-nums text-end break-all hover:text-[var(--theme-primary)]"
                            title={t.cart.copyBankDetails}
                          >
                            <span>{bankSettings.rib}</span>
                            {copiedFieldKey === 'rib' ? (
                              <Check className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3 h-3 opacity-60 shrink-0" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      )}

                      {bankSettings.iban.trim() && (
                        <div className="px-3.5 py-2.5 flex justify-between items-center gap-3">
                          <span className="text-[#5C5852] shrink-0">{t.cart.ibanLabel}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopySingleField(
                                'iban',
                                bankSettings.iban.replace(/\s+/g, '')
                              )
                            }
                            className="inline-flex items-center gap-1.5 font-mono font-medium text-[#1A1917] tabular-nums text-end break-all hover:text-[var(--theme-primary)]"
                            title={t.cart.copyBankDetails}
                          >
                            <span>{bankSettings.iban}</span>
                            {copiedFieldKey === 'iban' ? (
                              <Check className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3 h-3 opacity-60 shrink-0" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      )}

                      {bankSettings.swiftBic.trim() && (
                        <div className="px-3.5 py-2.5 flex justify-between items-center gap-3">
                          <span className="text-[#5C5852] shrink-0">{t.cart.swiftLabel}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopySingleField('swift', bankSettings.swiftBic)
                            }
                            className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#1A1917] tabular-nums text-end hover:text-[var(--theme-primary)]"
                            title={t.cart.copyBankDetails}
                          >
                            <span>{bankSettings.swiftBic}</span>
                            {copiedFieldKey === 'swift' ? (
                              <Check className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3 h-3 opacity-60 shrink-0" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      )}

                      {bankSettings.bankAddress.trim() && (
                        <div className="px-3.5 py-2.5 flex justify-between gap-4">
                          <span className="text-[#5C5852]">{t.cart.bankAddressLabel}</span>
                          <span className="text-[#1A1917] text-end">
                            {bankSettings.bankAddress}
                          </span>
                        </div>
                      )}

                      <div className="px-3.5 py-2.5 flex justify-between gap-4">
                        <span className="text-[#5C5852]">{t.cart.acceptedCurrenciesLabel}</span>
                        <span className="font-medium text-[#1A1917] text-end">
                          {acceptedCurrencies.join(' · ')}
                        </span>
                      </div>
                    </div>
                  )}

                  {bankConfigured && (
                    <button
                      type="button"
                      onClick={handleCopyBankDetails}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1A1917] bg-white border border-[#E4DFD5] hover:border-[var(--theme-primary)] rounded-lg transition-colors"
                    >
                      {copiedBank ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                          <span>{t.cart.copiedBankDetails}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[var(--theme-primary)]" aria-hidden="true" />
                          <span>{t.cart.copyBankDetails}</span>
                        </>
                      )}
                    </button>
                  )}

                  {/* International Transfer Fee & Delay Disclosure */}
                  <div className="p-3 bg-white border border-[#E4DFD5] rounded-lg flex items-start gap-2.5 text-[11px] text-[#5C5852] leading-relaxed">
                    <Globe
                      className="w-4 h-4 text-[var(--theme-primary)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="block font-semibold text-[#1A1917]">
                        {t.cart.intlTransferTitle}
                      </span>
                      <span className="block mt-0.5">{t.cart.intlTransferDesc}</span>
                    </div>
                  </div>

                  {/* Optional Customer Transfer Reference & Receipt Upload */}
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-xs font-medium text-[#1A1917] mb-1">
                        {t.cart.paymentRefLabel}
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        placeholder={t.cart.paymentRefPlaceholder}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#1A1917] mb-1">
                        {t.cart.uploadReceiptLabel}
                      </span>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#E4DFD5] hover:border-[var(--theme-primary)] rounded-lg cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-[var(--theme-primary)]" aria-hidden="true" />
                          <span>{t.cart.uploadReceiptLabel}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,application/pdf"
                            onChange={handleReceiptChange}
                            className="sr-only"
                          />
                        </label>
                        <span className="text-[11px] text-[#5C5852]">{t.cart.uploadReceiptHint}</span>
                      </div>

                      {receiptFileName && (
                        <div className="mt-2 flex items-center justify-between gap-2 px-3 py-2 bg-white border border-[#E4DFD5] rounded-lg text-xs">
                          <span className="inline-flex items-center gap-1.5 text-[var(--theme-accent)] font-medium truncate">
                            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {t.cart.receiptAttached}: {receiptFileName}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setReceiptFileName('');
                              setReceiptDataUrl('');
                            }}
                            className="text-[11px] text-[#B5482A] hover:underline shrink-0"
                          >
                            {t.cart.removeReceipt}
                          </button>
                        </div>
                      )}

                      {receiptError && (
                        <p className="mt-1.5 text-xs text-[#B5482A]">{receiptError}</p>
                      )}
                    </div>

                    <p className="inline-flex items-center gap-1.5 text-[11px] text-[#5C5852]">
                      <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{t.cart.securityNote}</span>
                    </p>
                  </div>
                </div>
              )}

              {submitError && (
                <div className="p-3 bg-[#B5482A]/8 border border-[#B5482A]/30 rounded-lg text-xs text-[#B5482A]">
                  {submitError}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Drawer Footer Totals & Checkout Actions */}
        {resolvedItems.length > 0 && step !== 'confirmed' && (
          <div className="p-6 border-t border-[#E4DFD5] bg-[#FAF8F4] space-y-3">
            <div className="space-y-1.5 text-xs">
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
                <span className="tabular-nums">
                  €{totalEur}
                  {paymentMethod === 'bank_transfer' && activeCurrency !== 'EUR'
                    ? ` · ${formattedTransferAmount}`
                    : ''}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={handleEnterCheckout}
                className="w-full py-3.5 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-opacity"
              >
                {t.cart.checkoutCta}
              </button>
            ) : paymentMethod === 'bank_transfer' ? (
              <div className="space-y-2">
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting || !bankConfigured}
                  className="w-full py-3.5 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 disabled:opacity-45 rounded-lg transition-opacity"
                >
                  {submitting ? '...' : t.cart.completedTransferBtn}
                </button>
                {bankConfigured && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      const form = document.getElementById('checkout-form') as HTMLFormElement | null;
                      if (form && !form.reportValidity()) return;
                      void submitOrderWithStatus('Awaiting Payment');
                    }}
                    className="w-full py-2 text-xs font-medium text-[#5C5852] hover:text-[#1A1917] underline"
                  >
                    {t.cart.saveAwaitingPaymentBtn}
                  </button>
                )}
              </div>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="w-full py-3.5 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 disabled:opacity-45 rounded-lg transition-opacity"
              >
                {submitting ? '...' : `${t.cart.placeOrder} · €${totalEur}`}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
