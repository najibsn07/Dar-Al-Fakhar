import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  FileText,
  History,
  Lock,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  Trash2,
  Wallet,
  XCircle,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  auth,
  AUTHORIZED_ADMIN_EMAILS,
  googleProvider,
  isAuthorizedAdmin,
} from '../firebase';
import {
  ALL_ORDER_STATUSES,
  buildPaymentRequestMailtoHref,
  buildVerificationMailtoHref,
  deleteOrderAsAdmin,
  EMPTY_BANK_SETTINGS,
  fetchOrderAuditLogs,
  formatCurrencyAmount,
  hasConfiguredBankDetails,
  hasConfiguredPaypal,
  isValidHttpsUrl,
  normalizeHttpsUrl,
  saveBankSettings,
  subscribeAdminOrders,
  updateOrderStatusAsAdmin,
} from '../services/bankOrdersService';
import {
  BankSettings,
  OrderAuditLog,
  OrderRecord,
  OrderStatus,
  TransferCurrency,
} from '../types/pottery';

interface AdminBankDashboardProps {
  bankSettings: BankSettings;
  primaryColor: string;
  accentColor: string;
}

const CURRENCY_OPTIONS: TransferCurrency[] = ['MAD', 'EUR', 'USD', 'GBP'];

const MOROCCAN_BANK_PRESETS = [
  'Attijariwafa Bank',
  'Banque Populaire',
  'CIH Bank',
  'Bank of Africa (BMCE)',
  'Société Générale Maroc',
  'Crédit Agricole du Maroc',
  'Al Barid Bank',
];

export function AdminBankDashboard({
  bankSettings,
  primaryColor,
  accentColor,
}: AdminBankDashboardProps) {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [subView, setSubView] = useState<'orders' | 'bank' | 'online'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);
  const [auditLogsByOrder, setAuditLogsByOrder] = useState<Record<string, OrderAuditLog[]>>({});
  const [rejectionInputByOrder, setRejectionInputByOrder] = useState<Record<string, string>>({});
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [bankValidationError, setBankValidationError] = useState<string | null>(null);
  const [onlineValidationError, setOnlineValidationError] = useState<string | null>(null);
  const [showBuyerPreview, setShowBuyerPreview] = useState(false);
  const [mailtoPromptOrder, setMailtoPromptOrder] = useState<OrderRecord | null>(null);

  const [bankForm, setBankForm] = useState<BankSettings>(bankSettings || EMPTY_BANK_SETTINGS);
  const [savingBank, setSavingBank] = useState(false);

  const authorized = isAuthorizedAdmin(user);

  useEffect(() => {
    setBankForm({ ...EMPTY_BANK_SETTINGS, ...bankSettings });
  }, [bankSettings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authorized) {
      setOrders([]);
      return;
    }
    const unsub = subscribeAdminOrders(
      (list) => setOrders(list),
      (err) => setAuthError(err.message)
    );
    return () => unsub();
  }, [authorized]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 3500);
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

  const handleToggleCurrency = (currency: TransferCurrency) => {
    setBankForm((prev) => {
      const exists = prev.acceptedCurrencies.includes(currency);
      const next = exists
        ? prev.acceptedCurrencies.filter((c) => c !== currency)
        : [...prev.acceptedCurrencies, currency];
      return {
        ...prev,
        acceptedCurrencies: next.length > 0 ? next : [currency],
      };
    });
  };

  const handleSaveBankSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!authorized || !user?.email) return;
    setBankValidationError(null);
    setAuthError(null);

    const hasAnyIdentifier = Boolean(
      bankForm.rib.trim() || bankForm.iban.trim() || bankForm.accountNumber.trim()
    );
    if (!hasAnyIdentifier) {
      setBankValidationError(
        'Ajoutez au moins un identifiant de compte : votre RIB (24 chiffres), votre IBAN ou votre numéro de compte bancaire pour que le client puisse effectuer le virement.'
      );
      return;
    }

    const ribDigits = bankForm.rib.replace(/\D/g, '');
    if (bankForm.rib.trim() && ribDigits.length !== 24) {
      setBankValidationError(
        `Le RIB marocain doit contenir exactement 24 chiffres (actuellement ${ribDigits.length}).`
      );
      return;
    }

    const cleanIban = bankForm.iban.replace(/\s+/g, '').toUpperCase();
    if (cleanIban && !/^[A-Z]{2}[0-9]{2}[A-Z0-9]{10,30}$/.test(cleanIban)) {
      setBankValidationError(
        'Format IBAN invalide (ex. FR76..., ES91..., MA64... sans caractères spéciaux).'
      );
      return;
    }

    const cleanSwift = bankForm.swiftBic.replace(/\s+/g, '').toUpperCase();
    if (cleanSwift && !/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(cleanSwift)) {
      setBankValidationError(
        'Le code SWIFT / BIC doit contenir 8 ou 11 caractères alphanumériques (ex. BCMAMAMC).'
      );
      return;
    }

    setSavingBank(true);
    try {
      await saveBankSettings(bankForm, user.email);
      showNotice(
        'Coordonnées bancaires enregistrées ! Le virement bancaire est maintenant actif sur votre boutique.'
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSavingBank(false);
    }
  };

  const handleSaveOnlinePayments = async (e: FormEvent) => {
    e.preventDefault();
    if (!authorized || !user?.email) return;
    setOnlineValidationError(null);
    setAuthError(null);

    const normalizedPaypal = normalizeHttpsUrl(bankForm.paypalLink || '');
    const cleanEmail = (bankForm.paypalEmail || '').trim();

    if (normalizedPaypal && !isValidHttpsUrl(normalizedPaypal)) {
      setOnlineValidationError(
        'Le lien PayPal doit être une URL sécurisée valide (ex. https://paypal.me/VotreNom).'
      );
      return;
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setOnlineValidationError('Veuillez saisir une adresse e-mail PayPal valide.');
      return;
    }

    const updatedForm: BankSettings = {
      ...bankForm,
      paypalLink: normalizedPaypal,
      paypalEmail: cleanEmail,
      cardPaymentLink: '',
      cardProviderName: '',
    };
    setBankForm(updatedForm);

    setSavingBank(true);
    try {
      await saveBankSettings(updatedForm, user.email);
      showNotice(
        'Paramètres PayPal enregistrés ! Votre compte PayPal est maintenant actif lors du passage en caisse.'
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSavingBank(false);
    }
  };

  const handleExpandOrder = async (orderId: string) => {
    const next = expandedOrderId === orderId ? null : orderId;
    setExpandedOrderId(next);
    setConfirmDeleteOrderId(null);
    if (next && authorized) {
      try {
        const logs = await fetchOrderAuditLogs(next);
        setAuditLogsByOrder((prev) => ({ ...prev, [next]: logs }));
      } catch {
        // Ignore audit load error if rules deny
      }
    }
  };

  const handleDeleteOrder = async (order: OrderRecord) => {
    if (!authorized) return;
    setActionBusyId(order.id);
    setAuthError(null);
    try {
      await deleteOrderAsAdmin(order.id);
      setConfirmDeleteOrderId(null);
      if (expandedOrderId === order.id) {
        setExpandedOrderId(null);
      }
      if (mailtoPromptOrder?.id === order.id) {
        setMailtoPromptOrder(null);
      }
      showNotice(`Commande ${order.orderRef} supprimée définitivement.`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleStatusChange = async (
    order: OrderRecord,
    nextStatus: OrderStatus,
    note: string,
    rejectionReason?: string
  ) => {
    if (!authorized || !user?.email) return;
    setActionBusyId(order.id);
    setMailtoPromptOrder(null);
    try {
      const { emailSent } = await updateOrderStatusAsAdmin({
        order,
        nextStatus,
        actorEmail: user.email,
        note,
        rejectionReason,
      });

      const logs = await fetchOrderAuditLogs(order.id);
      setAuditLogsByOrder((prev) => ({ ...prev, [order.id]: logs }));

      if (nextStatus === 'Payment Confirmed') {
        if (emailSent) {
          showNotice(
            `Paiement confirmé (${order.orderRef}) · E-mail de confirmation envoyé au client.`
          );
        } else {
          setMailtoPromptOrder(order);
          showNotice(
            `Paiement confirmé (${order.orderRef}) · Utilisez le bouton e-mail ci-dessous pour notifier le client.`
          );
        }
      } else {
        showNotice(`Statut mis à jour : ${nextStatus} (${order.orderRef})`);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Mise à jour refusée.');
    } finally {
      setActionBusyId(null);
    }
  };

  const pendingVerificationCount = orders.filter(
    (o) => o.status === 'Awaiting Bank Transfer Verification'
  ).length;

  const filteredOrders =
    statusFilter === 'ALL' ? orders : orders.filter((o) => o.status === statusFilter);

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
              Espace Administrateur Protégé · Virements & Banque
            </h3>
            <p className="text-xs text-[#5C5852] mt-1 leading-relaxed">
              Seuls les comptes administrateurs autorisés ({AUTHORIZED_ADMIN_EMAILS.join(' ou ')}) peuvent configurer les
              coordonnées bancaires, consulter les justificatifs privés et confirmer la
              réception des virements.
            </p>
          </div>
        </div>

        {authError && (
          <div className="p-3 bg-white border border-[#B5482A]/35 rounded-lg text-xs text-[#B5482A]">
            {authError}
          </div>
        )}

        <button
          type="button"
          disabled={authLoading}
          onClick={handleSignIn}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: primaryColor }}
        >
          <LogIn className="w-4 h-4" aria-hidden="true" />
          <span>
            {authLoading ? 'Connexion...' : 'Se connecter avec Google (Admin)'}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Authenticated Admin Header */}
      <div className="p-3 bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck
            className="w-4 h-4 shrink-0"
            style={{ color: accentColor }}
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-[#1A1917] truncate">
            {user?.email}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#5C5852] hover:text-[#1A1917] bg-white border border-[#E4DFD5] rounded-md shrink-0"
        >
          <LogOut className="w-3 h-3" aria-hidden="true" />
          <span>Déconnexion</span>
        </button>
      </div>

      {/* Sub-navigation: Orders Queue vs Bank Config vs PayPal/Card */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setSubView('orders')}
          className={`px-2.5 py-2 text-[11px] sm:text-xs font-semibold rounded-lg border transition-colors tabular-nums ${
            subView === 'orders'
              ? 'text-white border-transparent'
              : 'bg-white border-[#E4DFD5] text-[#5C5852] hover:text-[#1A1917]'
          }`}
          style={subView === 'orders' ? { backgroundColor: primaryColor } : undefined}
        >
          Commandes ({orders.length}
          {pendingVerificationCount > 0 ? ` · ${pendingVerificationCount} à vérif.` : ''})
        </button>
        <button
          type="button"
          onClick={() => setSubView('bank')}
          className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 text-[11px] sm:text-xs font-semibold rounded-lg border transition-colors ${
            subView === 'bank'
              ? 'text-white border-transparent'
              : 'bg-white border-[#E4DFD5] text-[#5C5852] hover:text-[#1A1917]'
          }`}
          style={subView === 'bank' ? { backgroundColor: primaryColor } : undefined}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Banque</span>
        </button>
        <button
          type="button"
          onClick={() => setSubView('online')}
          className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 text-[11px] sm:text-xs font-semibold rounded-lg border transition-colors ${
            subView === 'online'
              ? 'text-white border-transparent'
              : 'bg-white border-[#E4DFD5] text-[#5C5852] hover:text-[#1A1917]'
          }`}
          style={subView === 'online' ? { backgroundColor: primaryColor } : undefined}
        >
          <Wallet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>PayPal</span>
        </button>
      </div>

      {notice && (
        <div className="px-3.5 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#1D5C42]/35 text-xs font-medium text-[#1D5C42] flex items-center gap-2">
          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {mailtoPromptOrder && (
        <div className="p-3 bg-white border border-[#E4DFD5] rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#1A1917]">
            Notifier <strong>{mailtoPromptOrder.customerEmail}</strong> (confirmation de
            paiement) :
          </span>
          <a
            href={buildVerificationMailtoHref(mailtoPromptOrder)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-md"
            style={{ backgroundColor: accentColor }}
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Envoyer e-mail</span>
          </a>
        </div>
      )}

      {authError && (
        <div className="p-3 bg-[#B5482A]/8 border border-[#B5482A]/30 rounded-lg text-xs text-[#B5482A]">
          {authError}
        </div>
      )}

      {/* SUBVIEW 1: ORDERS & BANK TRANSFER VERIFICATION */}
      {subView === 'orders' ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-[#5C5852]">Filtrer par statut :</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'ALL')}
              className="px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg"
            >
              <option value="ALL">Tous les statuts ({orders.length})</option>
              {ALL_ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="py-10 text-center bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl text-xs text-[#5C5852]">
              Aucune commande dans cette catégorie pour le moment.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const logs = auditLogsByOrder[order.id] || [];
                const isBusy = actionBusyId === order.id;
                return (
                  <div
                    key={order.id}
                    className="bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => void handleExpandOrder(order.id)}
                      className="w-full p-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#F2EFE9]/50 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span
                            className="font-semibold tabular-nums"
                            style={{ color: primaryColor }}
                          >
                            {order.orderRef}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#1A1917] tabular-nums">
                            {formatCurrencyAmount(order.amountToTransfer, order.currency)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#5C5852]">{order.paymentMethod}</span>
                        </div>
                        <p className="text-xs font-medium text-[#1A1917] mt-0.5 truncate">
                          {order.customerName} · {order.status}
                        </p>
                      </div>

                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-[#5C5852] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#5C5852] shrink-0" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="p-4 border-t border-[#E4DFD5] bg-white space-y-4 text-xs">
                        {/* Customer & Order Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-[#E4DFD5]">
                          <div>
                            <span className="block text-[11px] text-[#5C5852]">Client</span>
                            <p className="font-semibold text-[#1A1917]">{order.customerName}</p>
                            <p className="text-[#5C5852]">{order.customerEmail}</p>
                            <p className="text-[#5C5852] tabular-nums">{order.customerPhone}</p>
                          </div>
                          <div>
                            <span className="block text-[11px] text-[#5C5852]">Livraison</span>
                            <p className="text-[#1A1917]">{order.shippingAddress}</p>
                            <p className="text-[#5C5852]">{order.cityCountry}</p>
                          </div>
                        </div>

                        {/* Line items */}
                        <div className="space-y-1.5">
                          <span className="block text-[11px] text-[#5C5852]">Articles</span>
                          {order.items.map((item, idx) => (
                            <div
                              key={`${item.pieceId}-${idx}`}
                              className="flex items-center justify-between gap-2 text-[#1A1917]"
                            >
                              <span className="inline-flex items-center gap-1.5 min-w-0">
                                {item.swatchHex && (
                                  <span
                                    className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                                    style={{ backgroundColor: item.swatchHex }}
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="truncate">
                                  {item.quantity}× {item.title} (
                                  {item.colorName || item.variantLabel})
                                </span>
                              </span>
                              <span className="tabular-nums font-medium shrink-0">
                                €{item.unitPriceEur * item.quantity}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Payment Reference & Private Uploaded Receipt */}
                        <div className="p-3 bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg space-y-2">
                          <div className="flex justify-between gap-3">
                            <span className="text-[#5C5852]">Référence soumise :</span>
                            <span className="font-mono font-semibold text-[#1A1917]">
                              {order.paymentReference || 'Non renseignée'}
                            </span>
                          </div>

                          {order.receiptDataUrl ? (
                            <div className="space-y-2 pt-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 font-medium text-[#1A1917]">
                                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Justificatif : {order.receiptFileName}</span>
                                </span>
                                <a
                                  href={order.receiptDataUrl}
                                  download={order.receiptFileName || `${order.orderRef}-receipt`}
                                  className="inline-flex items-center gap-1 font-semibold hover:underline"
                                  style={{ color: primaryColor }}
                                >
                                  <span>Télécharger</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                              </div>

                              {order.receiptDataUrl.startsWith('data:image/') && (
                                <img
                                  src={order.receiptDataUrl}
                                  alt={`Justificatif ${order.orderRef}`}
                                  className="max-h-48 rounded-lg border border-[#E4DFD5] object-contain bg-white"
                                />
                              )}
                            </div>
                          ) : (
                            <p className="text-[#5C5852]">Aucun justificatif joint.</p>
                          )}
                        </div>

                        {/* Verification Actions */}
                        <div className="space-y-2.5 pt-1">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusChange(
                                  order,
                                  'Payment Confirmed',
                                  'Fonds vérifiés et confirmés par l’administrateur.'
                                )
                              }
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90 disabled:opacity-45"
                              style={{ backgroundColor: accentColor }}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Confirmer la réception des fonds</span>
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusChange(
                                  order,
                                  'Payment Rejected',
                                  rejectionInputByOrder[order.id] ||
                                    'Paiement non vérifié ou montant incorrect.',
                                  rejectionInputByOrder[order.id] ||
                                    'Paiement non vérifié ou montant incorrect.'
                                )
                              }
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#B5482A] hover:opacity-90 disabled:opacity-45 rounded-lg transition-opacity"
                            >
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Refuser le paiement</span>
                            </button>
                          </div>

                          <input
                            type="text"
                            value={rejectionInputByOrder[order.id] || ''}
                            onChange={(e) =>
                              setRejectionInputByOrder((prev) => ({
                                ...prev,
                                [order.id]: e.target.value,
                              }))
                            }
                            placeholder="Note / motif en cas de refus (optionnel)..."
                            className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg"
                          />

                            {order.status === 'Awaiting Payment' && order.paymentMethod === 'paypal' && (
                              <a
                                href={buildPaymentRequestMailtoHref(order, bankSettings)}
                                className="inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 text-xs font-semibold bg-[#FAF8F4] border border-[#E4DFD5] hover:border-[var(--theme-primary)] text-[#1A1917] rounded-lg transition-colors"
                              >
                                <Mail className="w-3.5 h-3.5" aria-hidden="true" style={{ color: primaryColor }} />
                                <span>Envoyer le lien de paiement PayPal par e-mail</span>
                              </a>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-1">
                              <span className="text-[#5C5852]">Changer le statut :</span>
                              <select
                                disabled={isBusy}
                                value={order.status}
                                onChange={(e) =>
                                  void handleStatusChange(
                                    order,
                                    e.target.value as OrderStatus,
                                    `Statut modifié manuellement vers ${e.target.value}`
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs font-medium bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg"
                              >
                                {ALL_ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Immutable Audit Trail */}
                          <div className="pt-3 border-t border-[#E4DFD5] space-y-2">
                            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1A1917]">
                              <History className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Journal d’audit des paiements ({logs.length})</span>
                            </div>
                            {logs.length === 0 ? (
                              <p className="text-[11px] text-[#5C5852]">
                                Aucune modification enregistrée pour cette commande.
                              </p>
                            ) : (
                              <ul className="space-y-1.5">
                                {logs.map((log) => (
                                  <li
                                    key={log.id}
                                    className="p-2 bg-[#FAF8F4] border border-[#E4DFD5] rounded text-[11px]"
                                  >
                                    <div className="flex items-center justify-between gap-2 font-medium text-[#1A1917]">
                                      <span>
                                        {log.previousStatus} → {log.newStatus}
                                      </span>
                                      {log.emailSent && (
                                        <span style={{ color: accentColor }}>E-mail envoyé</span>
                                      )}
                                    </div>
                                    <p className="text-[#5C5852] mt-0.5">
                                      {log.actorEmail} · {log.note}
                                    </p>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          {/* Delete Order Action with Inline Two-Step Confirmation */}
                          <div className="pt-3 border-t border-[#E4DFD5]">
                            {confirmDeleteOrderId === order.id ? (
                              <div className="p-3 bg-[#B5482A]/8 border border-[#B5482A]/35 rounded-lg flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-medium text-[#B5482A]">
                                  Supprimer définitivement la commande {order.orderRef} ?
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleDeleteOrder(order)}
                                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#B5482A] hover:opacity-90 disabled:opacity-50 rounded-md"
                                  >
                                    {isBusy ? 'Suppression...' : 'Confirmer'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => setConfirmDeleteOrderId(null)}
                                    className="px-3 py-1.5 text-xs font-medium text-[#1A1917] bg-white border border-[#E4DFD5] rounded-md"
                                  >
                                    Annuler
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteOrderId(order.id)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B5482A] hover:underline disabled:opacity-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Supprimer cette commande de la liste</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : subView === 'bank' ? (
        /* SUBVIEW 2: BANK ACCOUNT SETTINGS */
        <form onSubmit={handleSaveBankSettings} className="space-y-4">
          {/* Live Status Banner: Active vs Not Yet Configured */}
          {hasConfiguredBankDetails(bankSettings) ? (
            <div className="p-3.5 bg-[#1D5C42]/8 border border-[#1D5C42]/30 rounded-xl flex items-start gap-2.5 text-xs">
              <CheckCircle2
                className="w-4 h-4 shrink-0 mt-0.5"
                style={{ color: accentColor }}
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-[#1A1917]">
                  Virement bancaire ACTIF sur votre boutique
                </p>
                <p className="text-[#5C5852] mt-0.5 leading-relaxed">
                  Les acheteurs voient actuellement vos coordonnées{' '}
                  <strong>{bankSettings.bankName}</strong> ({bankSettings.acceptedCurrencies.join(', ')})
                  lors du passage en caisse.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3.5 bg-[#B87414]/10 border border-[#B87414]/35 rounded-xl flex items-start gap-2.5 text-xs">
              <AlertCircle className="w-4 h-4 text-[#B87414] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#1A1917]">
                  Action requise : Virement bancaire désactivé côté acheteur
                </p>
                <p className="text-[#5C5852] mt-0.5 leading-relaxed">
                  Vos champs sont encore vides. Remplissez votre banque, votre nom et votre{' '}
                  <strong>RIB (24 chiffres)</strong> et/ou <strong>IBAN + SWIFT</strong> puis
                  enregistrez ci-dessous pour recevoir les paiements sur votre compte.
                </p>
              </div>
            </div>
          )}

          {/* 3-Step Settlement Guide: How Money Arrives in Your Bank Account */}
          <div className="p-3.5 bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl space-y-2 text-xs">
            <p className="font-semibold text-[#1A1917]">
              Comment l’argent arrive sur votre compte bancaire :
            </p>
            <ol className="space-y-1.5 text-[#5C5852] list-decimal list-inside leading-relaxed">
              <li>
                <strong className="text-[#1A1917]">Enregistrez votre RIB / IBAN</strong> ci-dessous
                (copiez-le depuis votre attestation de RIB ou votre app bancaire).
              </li>
              <li>
                <strong className="text-[#1A1917]">L’acheteur vous vire l’argent directement</strong>{' '}
                depuis sa banque (Attijari, CIH, Chaabi, Wise, carte européenne…) en notant la
                référence commande <span className="font-mono text-[#1A1917]">DF-...</span>. Aucun
                intermédiaire ni commission prélevée.
              </li>
              <li>
                <strong className="text-[#1A1917]">Vérifiez votre relevé bancaire</strong> puis
                cliquez sur <em>« Confirmer la réception des fonds »</em> dans l’onglet{' '}
                <strong>Commandes</strong> pour envoyer la confirmation par e-mail au client.
              </li>
            </ol>
          </div>

          {bankValidationError && (
            <div className="p-3 bg-[#B5482A]/8 border border-[#B5482A]/35 rounded-lg text-xs text-[#B5482A] flex items-start gap-2">
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{bankValidationError}</span>
            </div>
          )}

          {/* Quick Bank Selector + Bank Name & Account Holder */}
          <div className="space-y-2">
            <span className="block text-[11px] font-medium text-[#5C5852]">
              Sélection rapide (banques marocaines) :
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MOROCCAN_BANK_PRESETS.map((bankLabel) => {
                const selected = bankForm.bankName.trim() === bankLabel;
                return (
                  <button
                    key={bankLabel}
                    type="button"
                    onClick={() => setBankForm({ ...bankForm, bankName: bankLabel })}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                      selected
                        ? 'text-white border-transparent'
                        : 'bg-white border-[#E4DFD5] text-[#1A1917] hover:border-[var(--theme-primary)]'
                    }`}
                    style={selected ? { backgroundColor: primaryColor } : undefined}
                  >
                    {bankLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1">
                Nom de la banque *
              </label>
              <input
                type="text"
                required
                value={bankForm.bankName}
                onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                placeholder="Ex. Attijariwafa Bank / Banque Populaire"
                className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1">
                Titulaire du compte (Bénéficiaire) *
              </label>
              <input
                type="text"
                required
                value={bankForm.accountHolderName}
                onChange={(e) =>
                  setBankForm({ ...bankForm, accountHolderName: e.target.value })
                }
                placeholder="Ex. Najib Snaike / Dar Al-Fakhar"
                className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-[#1A1917]">
                  RIB (Maroc — 24 chiffres)
                </label>
                {(() => {
                  const len = bankForm.rib.replace(/\D/g, '').length;
                  if (len === 0) return null;
                  return (
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        len === 24 ? 'text-[#1D5C42]' : 'text-[#B5482A]'
                      }`}
                    >
                      {len}/24 {len === 24 ? '✓' : 'chiffres'}
                    </span>
                  );
                })()}
              </div>
              <input
                type="text"
                inputMode="numeric"
                value={bankForm.rib}
                onChange={(e) => setBankForm({ ...bankForm, rib: e.target.value })}
                placeholder="Ex. 007 620 0001234567890123 45"
                className="w-full px-3 py-2 text-xs font-mono bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
              />
              <span className="block text-[11px] text-[#5C5852] mt-1">
                Pour les clients au Maroc (virement en MAD).
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1">
                Numéro de compte bancaire (optionnel)
              </label>
              <input
                type="text"
                value={bankForm.accountNumber}
                onChange={(e) =>
                  setBankForm({ ...bankForm, accountNumber: e.target.value })
                }
                placeholder="Optionnel si le RIB est saisi"
                className="w-full px-3 py-2 text-xs font-mono bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1">
                IBAN (virements internationaux)
              </label>
              <input
                type="text"
                value={bankForm.iban}
                onChange={(e) =>
                  setBankForm({ ...bankForm, iban: e.target.value.toUpperCase() })
                }
                placeholder="Ex. MA64 0076 2000 ..."
                className="w-full px-3 py-2 text-xs font-mono bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1">
                Code SWIFT / BIC (international)
              </label>
              <input
                type="text"
                value={bankForm.swiftBic}
                onChange={(e) =>
                  setBankForm({ ...bankForm, swiftBic: e.target.value.toUpperCase() })
                }
                placeholder="Ex. BCMAMAMC ou BCPOMAMC"
                className="w-full px-3 py-2 text-xs font-mono bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
              />
            </div>
          </div>
          <p className="text-[11px] text-[#5C5852] -mt-1 leading-relaxed">
            Pour les acheteurs étrangers (EUR, USD, GBP) : indiquez votre Code SWIFT/BIC avec
            votre IBAN (ou votre RIB 24 chiffres si votre banque marocaine ne fournit pas d’IBAN).
          </p>

          <div>
            <label className="block text-xs font-medium text-[#1A1917] mb-1">
              Adresse de l’agence bancaire (optionnel)
            </label>
            <input
              type="text"
              value={bankForm.bankAddress}
              onChange={(e) => setBankForm({ ...bankForm, bankAddress: e.target.value })}
              placeholder="Ex. Avenue Mohammed V, Safi, Maroc"
              className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#1A1917] mb-1.5">
              Devises acceptées pour les virements
            </span>
            <div className="flex flex-wrap gap-2">
              {CURRENCY_OPTIONS.map((cur) => {
                const active = bankForm.acceptedCurrencies.includes(cur);
                return (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => handleToggleCurrency(cur)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                      active
                        ? 'text-white border-transparent'
                        : 'bg-white border-[#E4DFD5] text-[#5C5852]'
                    }`}
                    style={active ? { backgroundColor: primaryColor } : undefined}
                  >
                    {cur}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggle Live Buyer Checkout Preview */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowBuyerPreview((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
              style={{ color: primaryColor }}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {showBuyerPreview
                  ? 'Masquer l’aperçu côté acheteur'
                  : 'Voir l’aperçu exact affiché au client'}
              </span>
            </button>

            {showBuyerPreview && (
              <div className="mt-2.5 p-3.5 bg-white border border-[#E4DFD5] rounded-xl space-y-2 text-xs">
                <p className="text-[11px] font-semibold text-[#5C5852] uppercase tracking-wider">
                  Aperçu page de paiement client
                </p>
                {!hasConfiguredBankDetails(bankForm) ? (
                  <p className="text-[#B5482A]">
                    Saisissez le nom de la banque, le titulaire et un RIB/IBAN/numéro de compte
                    pour activer cet aperçu.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E4DFD5] border border-[#E4DFD5] rounded-lg">
                    {bankForm.bankName.trim() && (
                      <div className="px-3 py-2 flex justify-between gap-3">
                        <span className="text-[#5C5852]">Banque</span>
                        <span className="font-semibold text-[#1A1917]">{bankForm.bankName}</span>
                      </div>
                    )}
                    {bankForm.accountHolderName.trim() && (
                      <div className="px-3 py-2 flex justify-between gap-3">
                        <span className="text-[#5C5852]">Bénéficiaire</span>
                        <span className="font-semibold text-[#1A1917]">
                          {bankForm.accountHolderName}
                        </span>
                      </div>
                    )}
                    {bankForm.rib.trim() && (
                      <div className="px-3 py-2 flex justify-between gap-3">
                        <span className="text-[#5C5852]">RIB</span>
                        <span className="font-mono text-[#1A1917]">{bankForm.rib}</span>
                      </div>
                    )}
                    {bankForm.iban.trim() && (
                      <div className="px-3 py-2 flex justify-between gap-3">
                        <span className="text-[#5C5852]">IBAN</span>
                        <span className="font-mono text-[#1A1917]">{bankForm.iban}</span>
                      </div>
                    )}
                    {bankForm.swiftBic.trim() && (
                      <div className="px-3 py-2 flex justify-between gap-3">
                        <span className="text-[#5C5852]">SWIFT / BIC</span>
                        <span className="font-mono font-semibold text-[#1A1917]">
                          {bankForm.swiftBic}
                        </span>
                      </div>
                    )}
                    <div className="px-3 py-2 flex justify-between gap-3">
                      <span className="text-[#5C5852]">Devises</span>
                      <span className="font-medium text-[#1A1917]">
                        {bankForm.acceptedCurrencies.join(' · ')}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={savingBank}
            className="w-full py-3 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: primaryColor }}
          >
            {savingBank ? 'Enregistrement...' : 'Enregistrer et activer les virements'}
          </button>
        </form>
      ) : (
        /* SUBVIEW 3: PAYPAL CONFIGURATION */
        <form onSubmit={handleSaveOnlinePayments} className="space-y-4">
          {/* Live Status Summary */}
          <div
            className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs ${
              hasConfiguredPaypal(bankSettings)
                ? 'bg-[#1D5C42]/8 border-[#1D5C42]/30'
                : 'bg-[#FAF8F4] border-[#E4DFD5]'
            }`}
          >
            <Wallet
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{
                color: hasConfiguredPaypal(bankSettings) ? accentColor : '#5C5852',
              }}
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-[#1A1917]">
                PayPal : {hasConfiguredPaypal(bankSettings) ? 'Actif sur votre boutique' : 'Non configuré'}
              </p>
              <p className="text-[11px] text-[#5C5852] mt-0.5">
                {hasConfiguredPaypal(bankSettings)
                  ? 'Votre lien ou compte PayPal est visible pour les clients lors du passage en caisse.'
                  : 'Ajoutez votre lien PayPal.Me ou votre e-mail PayPal ci-dessous pour encaisser en ligne.'}
              </p>
            </div>
          </div>

          {/* Seller Guide: How to Receive PayPal Money */}
          <div className="p-3.5 bg-[#FAF8F4] border border-[#E4DFD5] rounded-xl space-y-2 text-xs">
            <p className="font-semibold text-[#1A1917]">
              Comment encaisser avec votre compte PayPal (Maroc & International) :
            </p>
            <ol className="space-y-1.5 text-[#5C5852] list-decimal list-inside leading-relaxed">
              <li>
                <strong className="text-[#1A1917]">Créez ou ouvrez votre compte PayPal :</strong> liez
                votre carte internationale marocaine ou compte bancaire, puis activez votre lien{' '}
                <span className="font-mono text-[#1A1917]">https://paypal.me/VotreNom</span>.
              </li>
              <li>
                <strong className="text-[#1A1917]">Montant automatique :</strong> en collant votre
                lien PayPal.Me ci-dessous, le site ajoute automatiquement le montant exact de la
                commande en EUR pour chaque acheteur.
              </li>
              <li>
                <strong className="text-[#1A1917]">Validation :</strong> vérifiez la réception sur
                votre application PayPal puis cliquez sur{' '}
                <em>« Confirmer la réception des fonds »</em> dans l’onglet <strong>Commandes</strong>.
              </li>
            </ol>
          </div>

          {onlineValidationError && (
            <div className="p-3 bg-[#B5482A]/8 border border-[#B5482A]/35 rounded-lg text-xs text-[#B5482A] flex items-start gap-2">
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{onlineValidationError}</span>
            </div>
          )}

          {/* PayPal Settings */}
          <div className="p-3.5 bg-white border border-[#E4DFD5] rounded-xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1917]">
              <Wallet className="w-4 h-4" style={{ color: primaryColor }} aria-hidden="true" />
              <span>Configuration PayPal</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1">
                Lien PayPal.Me ou Lien de paiement PayPal
              </label>
              <input
                type="text"
                value={bankForm.paypalLink || ''}
                onChange={(e) => setBankForm({ ...bankForm, paypalLink: e.target.value })}
                placeholder="Ex. https://paypal.me/DarAlFakhar"
                className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
              />
              <span className="block text-[11px] text-[#5C5852] mt-1">
                Avec PayPal.Me, le montant en EUR est ajouté automatiquement pour chaque client.
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1">
                E-mail de votre compte PayPal (optionnel)
              </label>
              <input
                type="email"
                value={bankForm.paypalEmail || ''}
                onChange={(e) => setBankForm({ ...bankForm, paypalEmail: e.target.value })}
                placeholder="Ex. atelier@daralfakhar.ma"
                className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[var(--theme-primary)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingBank}
            className="w-full py-3 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: primaryColor }}
          >
            {savingBank ? 'Enregistrement...' : 'Enregistrer la configuration PayPal'}
          </button>
        </form>
      )}
    </div>
  );
}
