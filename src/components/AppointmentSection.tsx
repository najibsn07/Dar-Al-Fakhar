import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Trash2,
  User,
  Video,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { UIStrings } from '../i18n/translations';
import { createAppointmentBooking } from '../services/appointmentsService';
import { AppointmentBooking, LanguageCode, SiteConfig } from '../types/pottery';

interface AppointmentSectionProps {
  t: UIStrings;
  siteConfig: SiteConfig;
  language?: LanguageCode;
}

const BOOKINGS_STORAGE_KEY = 'dar_al_fakhar_bookings';

const TIME_SLOTS = [
  '09:30 AM',
  '10:30 AM',
  '11:00 AM',
  '12:30 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
  '06:00 PM',
];

function getDefaultDate(): string {
  const tomorrow = new Date(Date.now() + 86400000);
  return tomorrow.toISOString().split('T')[0];
}

function getInitialBookings(): AppointmentBooking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export function AppointmentSection({
  t,
  siteConfig,
  language = 'fr',
}: AppointmentSectionProps) {
  const [activeTab, setActiveTab] = useState<'form' | 'bookings'>('form');
  const [bookings, setBookings] = useState<AppointmentBooking[]>(getInitialBookings);
  const [justBooked, setJustBooked] = useState<AppointmentBooking | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const notesInputRef = useRef<HTMLTextAreaElement>(null);

  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    service: t.appointment.services[0],
    date: getDefaultDate(),
    time: '11:00 AM',
    channel: t.appointment.channels[0],
    notes: '',
  });

  useEffect(() => {
    setFormState((prev) => ({
      ...prev,
      service: t.appointment.services.includes(prev.service)
        ? prev.service
        : t.appointment.services[0],
      channel: t.appointment.channels.includes(prev.channel)
        ? prev.channel
        : t.appointment.channels[0],
    }));
  }, [t.appointment.services, t.appointment.channels]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage write errors
    }
  }, [bookings]);

  const cleanWaDigits = siteConfig.whatsappDigits.replace(/\D/g, '').replace(/^00/, '');
  const telHref = `tel:+${cleanWaDigits}`;
  const defaultWaHref = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(
    `Bonjour ${siteConfig.brandName}, je souhaite obtenir des informations sur vos poteries marocaines.`
  )}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);
    setSubmitting(true);
    const bookingRef = `RDV-${Math.floor(1000 + Math.random() * 9000)}`;
    const snapshotForm = { ...formState };

    try {
      await createAppointmentBooking({
        bookingRef,
        fullName: snapshotForm.fullName,
        email: snapshotForm.email,
        phone: snapshotForm.phone,
        service: snapshotForm.service,
        date: snapshotForm.date,
        time: snapshotForm.time,
        channel: snapshotForm.channel,
        notes: snapshotForm.notes,
        language,
      });

      const newBooking: AppointmentBooking = {
        id: bookingRef,
        ...snapshotForm,
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [newBooking, ...prev]);
      setJustBooked(newBooking);
      setFormState((prev) => ({
        ...prev,
        fullName: '',
        email: '',
        phone: '',
        notes: '',
      }));
      window.dispatchEvent(new Event('dar-al-fakhar-appointments-updated'));
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message.includes('invalide')
          ? err.message
          : 'Impossible d’enregistrer ce rendez-vous pour le moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const buildWhatsappBookingUrl = (booking: AppointmentBooking) => {
    const message = [
      `Bonjour (${siteConfig.brandName}),`,
      `Référence : ${booking.id}`,
      `Nom : ${booking.fullName}`,
      `Objet : ${booking.service}`,
      `Date : ${booking.date} · ${booking.time} (GMT)`,
      `Canal : ${booking.channel}`,
      booking.notes ? `Message : ${booking.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(message)}`;
  };

  const handleFocusMessage = () => {
    setActiveTab('form');
    window.setTimeout(() => {
      notesInputRef.current?.focus();
    }, 60);
  };

  return (
    <section
      id="appointment"
      className="py-16 lg:py-20 border-t border-[#E4DFD5] bg-[var(--theme-canvas)]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT COLUMN: Consultation Info, Working Hours & Direct Call / WhatsApp / Message */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[var(--theme-primary)] tracking-wide">
                {t.appointment.kicker}
              </p>

              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1917] [text-wrap:balance]">
                {t.appointment.title}
              </h2>

              <p className="mt-3 text-sm sm:text-base text-[#5C5852] leading-relaxed">
                {t.appointment.subtitle}
              </p>
            </div>

            {/* Clean Hairline Rows matching reference */}
            <div className="divide-y divide-[#E4DFD5] border-t border-b border-[#E4DFD5]">
              <div className="py-4 flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-full bg-[var(--theme-primary)]/8 text-[var(--theme-primary)] flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#1A1917]">
                    {t.appointment.workingHoursTitle}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#5C5852]">
                    {siteConfig.workingHours}
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-full bg-[var(--theme-primary)]/8 text-[var(--theme-primary)] flex items-center justify-center shrink-0 mt-0.5">
                  <Video className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#1A1917]">
                    {t.appointment.formatsTitle}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#5C5852]">
                    {t.appointment.formatsDesc}
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-full bg-[var(--theme-accent)]/10 text-[var(--theme-accent)] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#1A1917]">
                    {t.appointment.hotlineTitle}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#5C5852]">
                    <a
                      href={telHref}
                      className="font-semibold text-[var(--theme-primary)] hover:underline tabular-nums"
                    >
                      {siteConfig.phoneDisplay}
                    </a>{' '}
                    · {siteConfig.locationLine}
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-full bg-[#1A1917]/6 text-[#1A1917] flex items-center justify-center shrink-0 mt-0.5">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#1A1917]">
                    {t.appointment.languagesTitle}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#5C5852]">
                    {t.appointment.languagesDesc}
                  </p>
                </div>
              </div>
            </div>

            {/* Direct Call / WhatsApp / Message Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={telHref}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-colors whitespace-nowrap min-h-[42px]"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.appointment.callNow}</span>
              </a>

              <a
                href={defaultWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[var(--theme-accent)] hover:opacity-90 rounded-lg transition-colors whitespace-nowrap min-h-[42px]"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.appointment.whatsappNow}</span>
              </a>

              <button
                type="button"
                onClick={handleFocusMessage}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1A1917] bg-white border border-[#E4DFD5] hover:border-[var(--theme-primary)] rounded-lg transition-colors whitespace-nowrap min-h-[42px]"
              >
                <Mail className="w-3.5 h-3.5 text-[var(--theme-primary)]" aria-hidden="true" />
                <span>{t.appointment.sendMessageNow}</span>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Schedule Your Appointment Card */}
          <div className="lg:col-span-7 bg-white border border-[#E4DFD5] rounded-xl shadow-xs overflow-hidden">
            {/* Card Top Bar */}
            <div className="px-5 sm:px-7 py-4 border-b border-[#E4DFD5] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[var(--theme-primary)]" aria-hidden="true" />
                <h3 className="text-sm sm:text-base font-semibold text-[#1A1917]">
                  {t.appointment.cardHeader}
                </h3>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F2EFE9] rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveTab('form')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    activeTab === 'form'
                      ? 'bg-white text-[#1A1917] shadow-xs'
                      : 'text-[#5C5852] hover:text-[#1A1917]'
                  }`}
                >
                  {t.appointment.tabForm}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
                    activeTab === 'bookings'
                      ? 'bg-white text-[#1A1917] shadow-xs'
                      : 'text-[#5C5852] hover:text-[#1A1917]'
                  }`}
                >
                  {t.appointment.tabBookings} ({bookings.length})
                </button>
              </div>
            </div>

            {activeTab === 'form' ? (
              <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-5">
                {justBooked && (
                  <div className="p-4 bg-[#FAF8F4] border border-[var(--theme-accent)]/30 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="w-4 h-4 text-[var(--theme-accent)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="text-xs">
                        <p className="font-semibold text-[#1A1917]">
                          {t.appointment.confirmedBanner} ({justBooked.id})
                        </p>
                        <p className="text-[#5C5852] mt-0.5 tabular-nums">
                          {justBooked.date} · {justBooked.time} · {justBooked.channel}
                        </p>
                      </div>
                    </div>
                    <a
                      href={buildWhatsappBookingUrl(justBooked)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[var(--theme-accent)] hover:opacity-90 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.appointment.sendViaWhatsapp}</span>
                    </a>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                      {t.appointment.fullNameLabel} <span className="text-[#B5482A]">*</span>
                    </label>
                    <div className="relative">
                      <User
                        className="w-4 h-4 text-[#5C5852] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        required
                        value={formState.fullName}
                        onChange={(e) =>
                          setFormState({ ...formState, fullName: e.target.value })
                        }
                        placeholder={t.appointment.fullNamePlaceholder}
                        className="w-full ps-9 pe-3 py-2.5 text-sm bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] placeholder:text-[#5C5852]/65 focus:outline-none focus:border-[var(--theme-primary)] min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                      {t.appointment.emailLabel} <span className="text-[#B5482A]">*</span>
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 text-[#5C5852] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="email"
                        required
                        value={formState.email}
                        onChange={(e) =>
                          setFormState({ ...formState, email: e.target.value })
                        }
                        placeholder={t.appointment.emailPlaceholder}
                        className="w-full ps-9 pe-3 py-2.5 text-sm bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] placeholder:text-[#5C5852]/65 focus:outline-none focus:border-[var(--theme-primary)] min-h-[44px]"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                      {t.appointment.phoneLabel}
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-4 h-4 text-[#5C5852] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="tel"
                        value={formState.phone}
                        onChange={(e) =>
                          setFormState({ ...formState, phone: e.target.value })
                        }
                        placeholder={t.appointment.phonePlaceholder}
                        className="w-full ps-9 pe-3 py-2.5 text-sm bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] placeholder:text-[#5C5852]/65 focus:outline-none focus:border-[var(--theme-primary)] min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                      {t.appointment.serviceLabel} <span className="text-[#B5482A]">*</span>
                    </label>
                    <div className="relative">
                      <Briefcase
                        className="w-4 h-4 text-[#5C5852] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <select
                        required
                        value={formState.service}
                        onChange={(e) =>
                          setFormState({ ...formState, service: e.target.value })
                        }
                        className="w-full ps-9 pe-3 py-2.5 text-sm bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] focus:outline-none focus:border-[var(--theme-primary)] min-h-[44px]"
                      >
                        {t.appointment.services.map((service) => (
                          <option key={service} value={service}>
                            {service}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                      {t.appointment.dateLabel} <span className="text-[#B5482A]">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formState.date}
                      onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] tabular-nums focus:outline-none focus:border-[var(--theme-primary)] min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                      {t.appointment.timeLabel} <span className="text-[#B5482A]">*</span>
                    </label>
                    <select
                      required
                      value={formState.time}
                      onChange={(e) => setFormState({ ...formState, time: e.target.value })}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] tabular-nums focus:outline-none focus:border-[var(--theme-primary)] min-h-[44px]"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                      {t.appointment.channelLabel}
                    </label>
                    <select
                      value={formState.channel}
                      onChange={(e) =>
                        setFormState({ ...formState, channel: e.target.value })
                      }
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] focus:outline-none focus:border-[var(--theme-primary)] min-h-[44px]"
                    >
                      {t.appointment.channels.map((channel) => (
                        <option key={channel} value={channel}>
                          {channel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                    {t.appointment.notesLabel}
                  </label>
                  <textarea
                    ref={notesInputRef}
                    rows={3}
                    value={formState.notes}
                    onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                    placeholder={t.appointment.notesPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E4DFD5] rounded-lg text-[#1A1917] placeholder:text-[#5C5852]/65 focus:outline-none focus:border-[var(--theme-primary)] resize-y"
                  />
                </div>

                {submitError && (
                  <p className="text-xs font-medium text-[#B5482A]">{submitError}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-colors duration-150 min-h-[46px] disabled:opacity-60"
                >
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  <span>{submitting ? 'Enregistrement...' : t.appointment.submitCta}</span>
                </button>
              </form>
            ) : (
              /* MY BOOKINGS TAB */
              <div className="p-5 sm:p-7">
                {bookings.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <p className="text-sm text-[#5C5852]">{t.appointment.emptyBookings}</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('form')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[var(--theme-primary)] rounded-lg hover:opacity-90"
                    >
                      {t.appointment.tabForm}
                    </button>
                  </div>
                ) : (
                  <ul className="divide-y divide-[#E4DFD5]">
                    {bookings.map((booking) => (
                      <li
                        key={booking.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#5C5852]">
                            <span className="font-semibold text-[var(--theme-primary)] tabular-nums">
                              {booking.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[var(--theme-accent)] font-medium">
                              {t.appointment.statusConfirmed}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{booking.channel}</span>
                          </div>
                          <p className="mt-1 text-sm font-semibold text-[#1A1917]">
                            {booking.service}
                          </p>
                          <p className="mt-0.5 text-xs text-[#5C5852] tabular-nums">
                            {booking.date} · {booking.time} (GMT) · {booking.fullName}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={buildWhatsappBookingUrl(booking)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[var(--theme-accent)] hover:opacity-90 rounded-md transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(booking.id)}
                            aria-label={t.appointment.cancelBooking}
                            className="inline-flex items-center gap-1 px-2.5 py-2 text-xs text-[#5C5852] hover:text-[#B5482A] border border-[#E4DFD5] rounded-md transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.appointment.cancelBooking}</span>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
