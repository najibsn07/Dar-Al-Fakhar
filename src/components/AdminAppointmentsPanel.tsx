import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  auth,
  AUTHORIZED_ADMIN_EMAILS,
  googleProvider,
  isAuthorizedAdmin,
} from '../firebase';
import {
  createAppointmentBooking,
  deleteAppointmentRecord,
  fetchAdminAppointmentsOnce,
  subscribeAdminAppointments,
  updateAppointmentStatus,
} from '../services/appointmentsService';
import {
  AppointmentBooking,
  AppointmentRecord,
  AppointmentStatus,
} from '../types/pottery';

interface AdminAppointmentsPanelProps {
  primaryColor: string;
  accentColor: string;
}

const BOOKINGS_STORAGE_KEY = 'dar_al_fakhar_bookings';

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmé',
  completed: 'Terminé',
  cancelled: 'Annulé',
};

const STATUS_BADGE_STYLES: Record<AppointmentStatus, string> = {
  pending: 'bg-[#FFF8EB] text-[#9A630E] border-[#E7C88B]',
  confirmed: 'bg-[#EEF6F2] text-[#1D5C42] border-[#A7D3BE]',
  completed: 'bg-[#F0F4FA] text-[#163B70] border-[#B6C7E2]',
  cancelled: 'bg-[#FFF4F2] text-[#B5482A] border-[#E8B3A7]',
};

function readLocalBrowserBookings(): AppointmentBooking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (b): b is AppointmentBooking =>
        Boolean(b && typeof b === 'object' && typeof b.email === 'string' && typeof b.fullName === 'string')
    );
  } catch {
    return [];
  }
}

function formatCreatedAt(raw: unknown): string {
  if (!raw) return 'À l’instant';
  try {
    if (
      typeof raw === 'object' &&
      raw !== null &&
      'toDate' in raw &&
      typeof (raw as { toDate: () => Date }).toDate === 'function'
    ) {
      return (raw as { toDate: () => Date }).toDate().toLocaleString('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    }
    if (raw instanceof Date) {
      return raw.toLocaleString('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    }
  } catch {
    return 'Date récente';
  }
  return 'Date récente';
}

function cleanPhoneForWhatsapp(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  return digits.length >= 8 ? digits : '';
}

export function AdminAppointmentsPanel({
  primaryColor,
  accentColor,
}: AdminAppointmentsPanelProps) {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [importingLocal, setImportingLocal] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [localBookings, setLocalBookings] = useState<AppointmentBooking[]>(readLocalBrowserBookings);

  const authorized = isAuthorizedAdmin(user);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const syncLocal = () => setLocalBookings(readLocalBrowserBookings());
    window.addEventListener('dar-al-fakhar-appointments-updated', syncLocal);
    window.addEventListener('storage', syncLocal);
    return () => {
      window.removeEventListener('dar-al-fakhar-appointments-updated', syncLocal);
      window.removeEventListener('storage', syncLocal);
    };
  }, []);

  useEffect(() => {
    if (!authorized) {
      setAppointments([]);
      setLoadingList(false);
      return;
    }
    setLoadingList(true);
    setAuthError(null);
    const unsub = subscribeAdminAppointments(
      (list) => {
        setAppointments(list);
        setLoadingList(false);
        setLocalBookings(readLocalBrowserBookings());
      },
      (err) => {
        setAuthError(err.message);
        setLoadingList(false);
      }
    );
    return () => unsub();
  }, [authorized]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 3200);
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

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const unsyncedLocalBookings = useMemo(() => {
    const existingRefs = new Set(appointments.map((a) => a.bookingRef.toUpperCase()));
    return localBookings.filter(
      (b) => b.id && !existingRefs.has(b.id.toUpperCase())
    );
  }, [appointments, localBookings]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.bookingRef.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.service.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q)
      );
    });
  }, [appointments, statusFilter, searchQuery]);

  const pendingCount = appointments.filter((a) => a.status === 'pending').length;

  const handleManualRefresh = async () => {
    if (!authorized || refreshing) return;
    setRefreshing(true);
    setAuthError(null);
    setLocalBookings(readLocalBrowserBookings());
    try {
      const fresh = await fetchAdminAppointmentsOnce();
      setAppointments(fresh);
      showNotice(`Liste actualisée (${fresh.length} rendez-vous).`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Actualisation impossible.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleImportLocal = async () => {
    if (unsyncedLocalBookings.length === 0) return;
    setImportingLocal(true);
    setAuthError(null);
    try {
      for (const b of unsyncedLocalBookings) {
        await createAppointmentBooking({
          bookingRef: b.id,
          fullName: b.fullName,
          email: b.email,
          phone: b.phone || '',
          service: b.service,
          date: b.date,
          time: b.time,
          channel: b.channel,
          notes: b.notes || '',
          language: 'fr',
        });
      }
      showNotice(
        `${unsyncedLocalBookings.length} rendez-vous importé${unsyncedLocalBookings.length > 1 ? 's' : ''} vers le cloud.`
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Importation impossible.');
    } finally {
      setImportingLocal(false);
    }
  };

  const handleStatusChange = async (item: AppointmentRecord, nextStatus: AppointmentStatus) => {
    setBusyId(item.id);
    setAuthError(null);
    try {
      await updateAppointmentStatus(item.id, nextStatus);
      showNotice(`Rendez-vous ${item.bookingRef} : ${STATUS_LABELS[nextStatus]}.`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Mise à jour impossible.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: AppointmentRecord) => {
    setBusyId(item.id);
    setAuthError(null);
    try {
      await deleteAppointmentRecord(item.id);
      setConfirmDeleteId(null);
      showNotice(`Rendez-vous ${item.bookingRef} supprimé.`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    if (appointments.length === 0) return;
    const header = 'reference,status,full_name,email,phone,service,date,time,channel,notes';
    const esc = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = appointments.map((a) =>
      [
        esc(a.bookingRef),
        esc(STATUS_LABELS[a.status]),
        esc(a.fullName),
        esc(a.email),
        esc(a.phone),
        esc(a.service),
        esc(a.date),
        esc(a.time),
        esc(a.channel),
        esc(a.notes),
      ].join(',')
    );
    const csvContent = [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rendez-vous-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Rendez-vous exportés en CSV.');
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
              Rendez-vous Clients · Espace Administrateur Protégé
            </h3>
            <p className="text-xs text-[#5C5852] mt-1 leading-relaxed">
              Connectez-vous avec l’un de vos comptes Google administrateurs (
              {AUTHORIZED_ADMIN_EMAILS.join(' ou ')}) pour consulter et gérer les demandes de
              rendez-vous de vos visiteurs.
            </p>
          </div>
        </div>

        {authError && (
          <div className="p-3 rounded-lg bg-[#FFF4F2] border border-[#B5482A]/30 text-xs text-[#B5482A] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleSignIn}
          disabled={authLoading}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90 disabled:opacity-60"
          style={{ backgroundColor: primaryColor }}
        >
          <LogIn className="w-4 h-4" aria-hidden="true" />
          <span>
            {authLoading ? 'Connexion en cours...' : 'Se connecter avec Google (Admin)'}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Admin status bar */}
      <div className="px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[#1A1917]">
          <ShieldCheck className="w-4 h-4 text-[#1D5C42] shrink-0" aria-hidden="true" />
          <span>
            Connecté : <strong>{user?.email}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5852] hover:text-[#1A1917]"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Changer de compte</span>
        </button>
      </div>

      {notice && (
        <div className="px-3.5 py-2 rounded-lg bg-[#F1F8F4] border border-[#1D5C42]/30 text-xs font-medium text-[#1D5C42] flex items-center gap-2">
          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {authError && (
        <div className="p-3 rounded-lg bg-[#FFF4F2] border border-[#B5482A]/30 text-xs text-[#B5482A] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{authError}</span>
        </div>
      )}

      {unsyncedLocalBookings.length > 0 && (
        <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#1A1917]">
            <p className="font-semibold">
              {unsyncedLocalBookings.length} rendez-vous enregistré
              {unsyncedLocalBookings.length > 1 ? 's' : ''} localement détecté
              {unsyncedLocalBookings.length > 1 ? 's' : ''}
            </p>
            <p className="text-[11px] text-[#5C5852] mt-0.5">
              {unsyncedLocalBookings.map((b) => `${b.id} (${b.fullName})`).join(', ')}
            </p>
          </div>
          <button
            type="button"
            disabled={importingLocal}
            onClick={handleImportLocal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: primaryColor }}
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{importingLocal ? 'Import...' : 'Importer vers le cloud'}</span>
          </button>
        </div>
      )}

      {/* Header & Global Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
            Rendez-vous clients ({appointments.length})
            {pendingCount > 0 ? ` · ${pendingCount} en attente` : ''}
          </h3>
          <p className="text-[11px] text-[#5C5852] mt-0.5">
            Consultations atelier, visio et commandes sur mesure demandées depuis le site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void handleManualRefresh()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[#1A1917]/40 disabled:opacity-45"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Actualiser</span>
          </button>

          <button
            type="button"
            disabled={appointments.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-white hover:opacity-90 disabled:opacity-45"
            style={{ backgroundColor: primaryColor }}
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exporter CSV</span>
          </button>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((status) => {
            const count =
              status === 'ALL'
                ? appointments.length
                : appointments.filter((a) => a.status === status).length;
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors ${
                  active
                    ? 'text-white border-transparent'
                    : 'bg-white text-[#5C5852] border-[#E4DFD5] hover:text-[#1A1917]'
                }`}
                style={active ? { backgroundColor: primaryColor } : undefined}
              >
                {status === 'ALL' ? 'Tous' : STATUS_LABELS[status]} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#5C5852] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom, référence (RDV-...), e-mail ou service..."
            className="w-full ps-9 pe-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
          />
        </div>
      </div>

      {/* Appointments List */}
      {loadingList ? (
        <div className="py-10 text-center text-xs text-[#5C5852] bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl">
          Chargement des rendez-vous...
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="py-10 px-4 text-center bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl space-y-2">
          <Calendar className="w-6 h-6 text-[#5C5852] mx-auto" aria-hidden="true" />
          <p className="text-xs font-medium text-[#1A1917]">
            {appointments.length === 0
              ? 'Aucun rendez-vous enregistré pour le moment.'
              : 'Aucun rendez-vous ne correspond à ce filtre.'}
          </p>
          <p className="text-[11px] text-[#5C5852] max-w-md mx-auto leading-relaxed">
            Les nouveaux rendez-vous pris depuis la section « Prendre rendez-vous » apparaîtront
            ici automatiquement. Pensez à republier le site si vous testez depuis le lien public.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAppointments.map((item) => {
            const isBusy = busyId === item.id;
            const isConfirmingDelete = confirmDeleteId === item.id;
            const waDigits = cleanPhoneForWhatsapp(item.phone);
            const waHref = waDigits
              ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
                  `Bonjour ${item.fullName}, concernant votre rendez-vous ${item.bookingRef} (${item.date} à ${item.time}) avec Dar Al-Fakhar :`
                )}`
              : '';

            return (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-[#E4DFD5] bg-white space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#163B70] tabular-nums">
                        {item.bookingRef}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded border ${STATUS_BADGE_STYLES[item.status]}`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                      <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded bg-[#FAF8F4] border border-[#E4DFD5] text-[#5C5852]">
                        {item.language}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-[#1A1917]">
                      {item.fullName} · <span className="font-normal text-[#5C5852]">{item.service}</span>
                    </h4>
                  </div>

                  <span className="text-[11px] text-[#5C5852]">
                    Reçu {formatCreatedAt(item.createdAt)}
                  </span>
                </div>

                {/* Schedule + Contact Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#1A1917] bg-[#FAF8F4] border border-[#E4DFD5]/80 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#5C5852] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums font-medium">
                      {item.date} · {item.time} (GMT)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-3.5 h-3.5 text-[#5C5852] shrink-0" aria-hidden="true" />
                    <span>Canal : {item.channel}</span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <Mail className="w-3.5 h-3.5 text-[#5C5852] shrink-0" aria-hidden="true" />
                    <a
                      href={`mailto:${item.email}`}
                      className="text-[#163B70] hover:underline truncate"
                    >
                      {item.email}
                    </a>
                  </div>
                  {item.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#5C5852] shrink-0" aria-hidden="true" />
                      <a
                        href={`tel:${item.phone}`}
                        className="text-[#1A1917] hover:underline tabular-nums"
                      >
                        {item.phone}
                      </a>
                    </div>
                  )}
                </div>

                {item.notes && (
                  <p className="text-xs text-[#5C5852] bg-[#FAF8F4]/60 border border-[#E4DFD5]/60 rounded-lg px-3 py-2 leading-relaxed">
                    <strong className="text-[#1A1917]">Message :</strong> {item.notes}
                  </p>
                )}

                {/* Actions Footer */}
                <div className="pt-2 border-t border-[#E4DFD5] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.status !== 'confirmed' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleStatusChange(item, 'confirmed')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white rounded-md hover:opacity-90 disabled:opacity-50"
                        style={{ backgroundColor: accentColor }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Confirmer</span>
                      </button>
                    )}

                    {item.status !== 'completed' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleStatusChange(item, 'completed')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-md border border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[#163B70] disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Terminé</span>
                      </button>
                    )}

                    {item.status !== 'cancelled' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleStatusChange(item, 'cancelled')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-[#E4DFD5] bg-white text-[#5C5852] hover:text-[#B5482A] disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Annuler</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Contacter sur WhatsApp"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white rounded-md hover:opacity-90"
                        style={{ backgroundColor: accentColor }}
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    )}

                    <a
                      href={`mailto:${item.email}?subject=${encodeURIComponent(
                        `Dar Al-Fakhar · Votre rendez-vous ${item.bookingRef}`
                      )}`}
                      title="Répondre par e-mail"
                      aria-label={`Envoyer un e-mail à ${item.email}`}
                      className="w-8 h-8 rounded-md border border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[#163B70] flex items-center justify-center"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDelete(item)}
                          className="px-2.5 py-1.5 text-[11px] font-semibold rounded-md bg-[#B5482A] text-white hover:opacity-90 disabled:opacity-50"
                        >
                          {isBusy ? '...' : 'Confirmer'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 text-[11px] font-medium rounded-md border border-[#E4DFD5] bg-white text-[#5C5852]"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        title="Supprimer ce rendez-vous"
                        aria-label={`Supprimer ${item.bookingRef}`}
                        className="w-8 h-8 rounded-md border border-[#E4DFD5] bg-white text-[#B5482A] hover:border-[#B5482A] flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
