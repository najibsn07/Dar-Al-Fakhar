import { Check, Copy, ExternalLink, Heart, Pencil, ShieldCheck, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DONATION_TRANSLATIONS } from '../i18n/donationTranslations';
import {
  buildPaypalDonationUrl,
  DEFAULT_DONATION_CONFIG,
} from '../services/siteConfigService';
import { DonationConfig, DonationCurrency, LanguageCode } from '../types/pottery';

interface DonationSectionProps {
  donation?: DonationConfig;
  language: LanguageCode;
  brandName: string;
  primaryColor: string;
  accentColor: string;
  canEdit?: boolean;
  onEditDonation?: () => void;
}

const CURRENCY_SYMBOLS: Record<DonationCurrency, string> = {
  EUR: '€',
  USD: '$',
  GBP: '£',
};

export function DonationSection({
  donation = DEFAULT_DONATION_CONFIG,
  language,
  brandName,
  primaryColor,
  accentColor,
  canEdit = false,
  onEditDonation,
}: DonationSectionProps) {
  const dt = DONATION_TRANSLATIONS[language];
  const presets =
    donation.presetAmounts.length > 0
      ? donation.presetAmounts
      : DEFAULT_DONATION_CONFIG.presetAmounts;

  const [selectedAmount, setSelectedAmount] = useState<number>(presets[1] ?? presets[0] ?? 25);
  const [customAmountInput, setCustomAmountInput] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!customAmountInput && !presets.includes(selectedAmount)) {
      setSelectedAmount(presets[1] ?? presets[0] ?? 25);
    }
  }, [presets, selectedAmount, customAmountInput]);

  if (!donation.enabled || (!donation.paypalEmail.trim() && !donation.paypalLink.trim())) {
    return null;
  }

  const parsedCustom = Number(customAmountInput.replace(',', '.'));
  const activeAmount =
    customAmountInput.trim() !== '' && Number.isFinite(parsedCustom) && parsedCustom > 0
      ? Math.round(parsedCustom * 100) / 100
      : selectedAmount;

  const symbol = CURRENCY_SYMBOLS[donation.currency] || '€';
  const heading = donation.titleOverride.trim() || dt.title;
  const subtitle = donation.subtitleOverride.trim() || dt.subtitle;
  const itemLabel = note.trim()
    ? `${brandName} Donation — ${note.trim()}`
    : `Soutien Atelier ${brandName}`;
  const paypalUrl = buildPaypalDonationUrl(donation, activeAmount, itemLabel);

  const handleCopyPaypalEmail = async () => {
    const email = donation.paypalEmail.trim();
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      id="donation"
      className="py-16 lg:py-20 border-t border-[#E4DFD5] bg-[var(--theme-canvas)]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Story & PayPal Account Card */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide"
                style={{ color: primaryColor }}
              >
                <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{dt.kicker}</span>
              </span>

              {canEdit && onEditDonation && (
                <button
                  type="button"
                  onClick={onEditDonation}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1A1917] text-white text-[11px] font-semibold hover:opacity-90 transition-opacity"
                >
                  <Pencil className="w-3 h-3" aria-hidden="true" />
                  <span>{dt.editDonation}</span>
                </button>
              )}
            </div>

            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1917] [text-wrap:balance]">
              {heading}
            </h2>

            <p className="mt-3 text-sm sm:text-base text-[#5C5852] leading-relaxed">
              {subtitle}
            </p>
          </div>

          <ul className="space-y-2.5 pt-2 border-t border-[#E4DFD5]">
            {dt.impactPoints.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1A1917]">
                <span
                  className="w-2 h-2 rounded-xs mt-1.5 shrink-0"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          {donation.paypalEmail.trim() && (
            <div
              data-allow-copy="true"
              className="p-4 rounded-xl bg-white border border-[#E4DFD5] flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <span className="block text-[11px] font-medium text-[#5C5852]">
                  {dt.paypalDirectLabel}
                </span>
                <span className="block text-sm font-semibold text-[#1A1917] truncate mt-0.5 select-all">
                  {donation.paypalEmail}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyPaypalEmail()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] text-[#1A1917] hover:border-[var(--theme-primary)] transition-colors shrink-0"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1D5C42]" aria-hidden="true" />
                    <span>{dt.copiedEmail}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{dt.copyEmail}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right Interactive Donation Card */}
        <div className="lg:col-span-7">
          <div className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#1A1917] mb-3">
                {dt.selectAmountLabel}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {presets.map((amount) => {
                  const isSelected = customAmountInput.trim() === '' && selectedAmount === amount;
                  return (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => {
                        setCustomAmountInput('');
                        setSelectedAmount(amount);
                      }}
                      className={`py-3 px-3 rounded-lg border text-sm font-semibold tabular-nums transition-all ${
                        isSelected
                          ? 'text-white border-transparent shadow-xs'
                          : 'bg-[#FAF8F4] border-[#E4DFD5] text-[#1A1917] hover:border-[var(--theme-primary)]'
                      }`}
                      style={isSelected ? { backgroundColor: primaryColor } : undefined}
                    >
                      {symbol}
                      {amount}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  {dt.customAmountLabel} ({donation.currency})
                </label>
                <div className="relative">
                  <span className="absolute start-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#5C5852] pointer-events-none">
                    {symbol}
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    step="any"
                    value={customAmountInput}
                    onChange={(e) => setCustomAmountInput(e.target.value)}
                    placeholder={dt.customAmountPlaceholder}
                    className="w-full ps-8 pe-14 py-2.5 text-sm bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg text-[#1A1917] focus:outline-none focus:border-[var(--theme-primary)] min-h-[44px] tabular-nums"
                  />
                  <span className="absolute end-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#5C5852] pointer-events-none">
                    {donation.currency}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  {dt.noteLabel}
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={dt.notePlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg text-[#1A1917] focus:outline-none focus:border-[var(--theme-primary)] min-h-[44px]"
                />
              </div>
            </div>

            {paypalUrl && (
              <div className="pt-2 space-y-2.5">
                <a
                  href={paypalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-opacity min-h-[48px] shadow-xs"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Wallet className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">
                    {dt.donateButtonPrefix} {symbol}
                    {activeAmount} {dt.donateButtonSuffix}
                  </span>
                  <ExternalLink className="w-4 h-4 shrink-0 opacity-85" aria-hidden="true" />
                </a>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#5C5852]">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} aria-hidden="true" />
                  <span>{dt.paypalNote}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
