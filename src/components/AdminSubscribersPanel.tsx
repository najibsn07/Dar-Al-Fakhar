import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Lock,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  auth,
  AUTHORIZED_ADMIN_EMAILS,
  googleProvider,
  isAuthorizedAdmin,
} from '../firebase';
import {
  addNewsletterSubscriber,
  deleteNewsletterSubscriber,
  fetchNewsletterSubscribersOnce,
  isValidSubscriberEmail,
  subscribeNewsletterSubscribers,
} from '../services/subscribersService';
import { NewsletterSubscriberRecord } from '../types/pottery';

interface AdminSubscribersPanelProps {
  primaryColor: string;
}

const STORAGE_NEWSLETTER_KEY = 'dar_al_fakhar_newsletter_v1';

interface GroupedSubscriber {
  email: string;
  language: string;
  source: string;
  createdAt: unknown;
  docIds: string[];
}

function formatSubscriberDate(raw: unknown): string {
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
    return 'Date inconnue';
  }
  return 'Date récente';
}

function getTimestampMs(raw: unknown): number {
  if (!raw) return Date.now();
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'toMillis' in raw &&
    typeof (raw as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (raw as { toMillis: () => number }).toMillis();
  }
  if (raw instanceof Date) return raw.getTime();
  return 0;
}

function readLocalBrowserEmails(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_NEWSLETTER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique = new Set<string>();
    for (const entry of parsed) {
      if (typeof entry === 'string') {
        const cleaned = entry.trim().toLowerCase();
        if (isValidSubscriberEmail(cleaned)) {
          unique.add(cleaned);
        }
      }
    }
    return Array.from(unique);
  } catch {
    return [];
  }
}

export function AdminSubscribersPanel({ primaryColor }: AdminSubscribersPanelProps) {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [subscribers, setSubscribers] = useState<NewsletterSubscriberRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDeleteEmail, setConfirmDeleteEmail] = useState<string | null>(null);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);
  const [importingLocal, setImportingLocal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [localEmails, setLocalEmails] = useState<string[]>(() => readLocalBrowserEmails());

  const authorized = isAuthorizedAdmin(user);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const syncLocal = () => setLocalEmails(readLocalBrowserEmails());
    window.addEventListener('dar-al-fakhar-newsletter-updated', syncLocal);
    window.addEventListener('storage', syncLocal);
    return () => {
      window.removeEventListener('dar-al-fakhar-newsletter-updated', syncLocal);
      window.removeEventListener('storage', syncLocal);
    };
  }, []);

  useEffect(() => {
    if (!authorized) {
      setSubscribers([]);
      setLoadingList(false);
      return;
    }
    setLoadingList(true);
    setAuthError(null);
    const unsub = subscribeNewsletterSubscribers(
      (list) => {
        setSubscribers(list);
        setLoadingList(false);
        setLocalEmails(readLocalBrowserEmails());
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

  const groupedSubscribers = useMemo<GroupedSubscriber[]>(() => {
    const map = new Map<string, GroupedSubscriber>();
    for (const item of subscribers) {
      const key = item.email.trim().toLowerCase();
      if (!key) continue;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          email: key,
          language: item.language || 'fr',
          source: item.source || 'footer',
          createdAt: item.createdAt,
          docIds: [item.id],
        });
      } else {
        existing.docIds.push(item.id);
        if (getTimestampMs(item.createdAt) > getTimestampMs(existing.createdAt)) {
          existing.createdAt = item.createdAt;
          existing.language = item.language || existing.language;
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt)
    );
  }, [subscribers]);

  const filteredSubscribers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return groupedSubscribers;
    return groupedSubscribers.filter(
      (sub) =>
        sub.email.toLowerCase().includes(q) ||
        sub.language.toLowerCase().includes(q) ||
        sub.source.toLowerCase().includes(q)
    );
  }, [groupedSubscribers, searchQuery]);

  const unsyncedLocalEmails = useMemo(() => {
    const existingSet = new Set(groupedSubscribers.map((s) => s.email.toLowerCase()));
    return localEmails.filter((email) => !existingSet.has(email.toLowerCase()));
  }, [groupedSubscribers, localEmails]);

  const handleCopyText = async (text: string, key: string, feedbackMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showNotice(feedbackMessage);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 2000);
    } catch {
      showNotice('Copie impossible automatiquement.');
    }
  };

  const handleExportCsv = () => {
    if (groupedSubscribers.length === 0) return;
    const header = 'email,language,source,subscribed_at';
    const rows = groupedSubscribers.map((sub) => {
      const dateStr = formatSubscriberDate(sub.createdAt).replace(/"/g, '""');
      const emailStr = sub.email.replace(/"/g, '""');
      const langStr = sub.language.replace(/"/g, '""');
      const srcStr = sub.source.replace(/"/g, '""');
      return `"${emailStr}","${langStr}","${srcStr}","${dateStr}"`;
    });
    const csvContent = [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `abonnes-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Liste exportée en CSV.');
  };

  const handleDeleteSubscriber = async (sub: GroupedSubscriber) => {
    setBusyEmail(sub.email);
    setAuthError(null);
    try {
      await Promise.all(sub.docIds.map((docId) => deleteNewsletterSubscriber(docId)));
      setConfirmDeleteEmail(null);
      showNotice(`Abonné ${sub.email} supprimé.`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setBusyEmail(null);
    }
  };

  const handleImportLocalEmails = async () => {
    if (unsyncedLocalEmails.length === 0) return;
    setImportingLocal(true);
    setAuthError(null);
    try {
      for (const email of unsyncedLocalEmails) {
        await addNewsletterSubscriber(email, 'fr', 'local-import');
      }
      showNotice(
        `${unsyncedLocalEmails.length} adresse${unsyncedLocalEmails.length > 1 ? 's' : ''} importée${unsyncedLocalEmails.length > 1 ? 's' : ''} vers le cloud.`
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Importation impossible.');
    } finally {
      setImportingLocal(false);
    }
  };

  const handleManualRefresh = async () => {
    if (!authorized || refreshing) return;
    setRefreshing(true);
    setAuthError(null);
    setLocalEmails(readLocalBrowserEmails());
    try {
      const fresh = await fetchNewsletterSubscribersOnce();
      setSubscribers(fresh);
      showNotice(`Liste actualisée (${fresh.length} entrée${fresh.length > 1 ? 's' : ''}).`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Actualisation impossible.');
    } finally {
      setRefreshing(false);
    }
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
              Abonnés Newsletter · Espace Administrateur Protégé
            </h3>
            <p className="text-xs text-[#5C5852] mt-1 leading-relaxed">
              Pour protéger les adresses e-mail de vos visiteurs, connectez-vous avec l’un de vos
              comptes Google administrateurs ({AUTHORIZED_ADMIN_EMAILS.join(' ou ')}).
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
            {authLoading
              ? 'Connexion en cours...'
              : 'Se connecter avec Google (Admin)'}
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

      {unsyncedLocalEmails.length > 0 && (
        <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#1A1917]">
            <p className="font-semibold">
              {unsyncedLocalEmails.length} adresse{unsyncedLocalEmails.length > 1 ? 's' : ''}{' '}
              enregistrée{unsyncedLocalEmails.length > 1 ? 's' : ''} localement détectée
              {unsyncedLocalEmails.length > 1 ? 's' : ''}
            </p>
            <p className="text-[11px] text-[#5C5852] mt-0.5">
              {unsyncedLocalEmails.join(', ')}
            </p>
          </div>
          <button
            type="button"
            disabled={importingLocal}
            onClick={handleImportLocalEmails}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: primaryColor }}
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{importingLocal ? 'Import...' : 'Importer vers le cloud'}</span>
          </button>
        </div>
      )}

      {/* Summary & Global Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
            Abonnés par e-mail ({groupedSubscribers.length})
          </h3>
          <p className="text-[11px] text-[#5C5852] mt-0.5">
            Toutes les adresses soumises depuis le pied de page du site publié ou de l’aperçu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void handleManualRefresh()}
            title="Actualiser la liste"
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
            disabled={groupedSubscribers.length === 0}
            onClick={() =>
              void handleCopyText(
                groupedSubscribers.map((s) => s.email).join(', '),
                '__ALL__',
                'Toutes les adresses e-mail copiées.'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[#1A1917]/40 disabled:opacity-45"
          >
            {copiedKey === '__ALL__' ? (
              <Check className="w-3.5 h-3.5 text-[#1D5C42]" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Copier tout</span>
          </button>

          <button
            type="button"
            disabled={groupedSubscribers.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-white hover:opacity-90 disabled:opacity-45"
            style={{ backgroundColor: primaryColor }}
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exporter CSV</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-[#5C5852] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher une adresse e-mail ou une langue..."
          className="w-full ps-9 pe-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
        />
      </div>

      {/* Subscriber List */}
      {loadingList ? (
        <div className="py-10 text-center text-xs text-[#5C5852] bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl">
          Chargement des abonnés...
        </div>
      ) : filteredSubscribers.length === 0 ? (
        <div className="py-10 px-4 text-center bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl space-y-2">
          <Mail className="w-6 h-6 text-[#5C5852] mx-auto" aria-hidden="true" />
          <p className="text-xs font-medium text-[#1A1917]">
            {groupedSubscribers.length === 0
              ? 'Aucun abonné enregistré pour le moment.'
              : 'Aucun résultat ne correspond à votre recherche.'}
          </p>
          <p className="text-[11px] text-[#5C5852] max-w-md mx-auto leading-relaxed">
            Dès qu’un visiteur saisit son adresse dans la newsletter en bas de page, elle apparaît
            ici instantanément. Si vous avez testé depuis le site publié, assurez-vous de l’avoir
            mis à jour / republié au préalable.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E4DFD5] border border-[#E4DFD5] rounded-xl bg-white overflow-hidden">
          {filteredSubscribers.map((sub) => {
            const isConfirming = confirmDeleteEmail === sub.email;
            const isBusy = busyEmail === sub.email;

            return (
              <div
                key={sub.email}
                className="p-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#FAF8F4]/70 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-[#1A1917] break-all">
                      {sub.email}
                    </span>
                    <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded bg-[#FAF8F4] border border-[#E4DFD5] text-[#5C5852]">
                      {sub.language}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5C5852] mt-0.5">
                    Inscrit le {formatSubscriberDate(sub.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={`mailto:${sub.email}`}
                    title={`Envoyer un e-mail à ${sub.email}`}
                    aria-label={`Envoyer un e-mail à ${sub.email}`}
                    className="w-8 h-8 rounded-lg border border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[#163B70] flex items-center justify-center"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyText(
                        sub.email,
                        sub.email,
                        `Adresse ${sub.email} copiée.`
                      )
                    }
                    title="Copier l’adresse e-mail"
                    aria-label={`Copier ${sub.email}`}
                    className="w-8 h-8 rounded-lg border border-[#E4DFD5] bg-white text-[#1A1917] hover:border-[#163B70] flex items-center justify-center"
                  >
                    {copiedKey === sub.email ? (
                      <Check className="w-3.5 h-3.5 text-[#1D5C42]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>

                  {isConfirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDeleteSubscriber(sub)}
                        className="px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-[#B5482A] text-white hover:opacity-90 disabled:opacity-50"
                      >
                        {isBusy ? '...' : 'Confirmer'}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteEmail(null)}
                        className="px-2 py-1.5 text-[11px] font-medium rounded-lg border border-[#E4DFD5] bg-white text-[#5C5852]"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteEmail(sub.email)}
                      title="Supprimer cet abonné"
                      aria-label={`Supprimer ${sub.email}`}
                      className="w-8 h-8 rounded-lg border border-[#E4DFD5] bg-white text-[#B5482A] hover:border-[#B5482A] flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
