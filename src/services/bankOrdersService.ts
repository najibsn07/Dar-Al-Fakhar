import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  Unsubscribe,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BankSettings,
  LanguageCode,
  OrderAuditLog,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  TransferCurrency,
} from '../types/pottery';

export const EMPTY_BANK_SETTINGS: BankSettings = {
  bankName: '',
  accountHolderName: '',
  accountNumber: '',
  rib: '',
  iban: '',
  swiftBic: '',
  bankAddress: '',
  acceptedCurrencies: ['MAD', 'EUR', 'USD', 'GBP'],
  paypalLink: '',
  paypalEmail: '',
  cardPaymentLink: '',
  cardProviderName: '',
};

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Awaiting Payment',
  'Awaiting Bank Transfer Verification',
  'Payment Confirmed',
  'Payment Rejected',
  'Order Processing',
  'Shipped',
  'Completed',
  'Cancelled',
];

export const CURRENCY_RATES_FROM_EUR: Record<TransferCurrency, number> = {
  EUR: 1,
  MAD: 10.85,
  USD: 1.08,
  GBP: 0.85,
};

export function convertFromEur(amountEur: number, currency: TransferCurrency): number {
  const rate = CURRENCY_RATES_FROM_EUR[currency] ?? 1;
  return Math.round(amountEur * rate * 100) / 100;
}

export function formatCurrencyAmount(amount: number, currency: TransferCurrency): string {
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: currency === 'MAD' ? 0 : 2,
    maximumFractionDigits: 2,
  });
  switch (currency) {
    case 'EUR':
      return `€${formatted}`;
    case 'USD':
      return `$${formatted}`;
    case 'GBP':
      return `£${formatted}`;
    case 'MAD':
      return `${formatted} MAD`;
  }
}

export function hasConfiguredBankDetails(settings: BankSettings | null): boolean {
  if (!settings) return false;
  return Boolean(
    settings.bankName.trim() &&
      settings.accountHolderName.trim() &&
      (settings.accountNumber.trim() || settings.rib.trim() || settings.iban.trim())
  );
}

export function normalizeHttpsUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^http:\/\//i.test(trimmed)) {
    return `https://${trimmed.slice(7)}`.slice(0, 300);
  }
  if (/^https:\/\//i.test(trimmed)) {
    return trimmed.slice(0, 300);
  }
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    return `https://${trimmed}`.slice(0, 300);
  }
  return trimmed.slice(0, 300);
}

export function isValidHttpsUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function hasConfiguredPaypal(settings: BankSettings | null): boolean {
  if (!settings) return false;
  return Boolean(settings.paypalLink?.trim() || settings.paypalEmail?.trim());
}

export function buildPaypalCheckoutUrl(paypalLink: string | undefined, amountEur: number): string {
  const clean = normalizeHttpsUrl(paypalLink || '');
  if (!clean) return '';
  try {
    const url = new URL(clean);
    if (url.hostname.toLowerCase().includes('paypal.me')) {
      const basePath = url.pathname.replace(/\/+$/, '');
      const segments = basePath.split('/').filter(Boolean);
      if (segments.length === 1 && Number.isFinite(amountEur) && amountEur > 0) {
        return `${url.origin}/${segments[0]}/${Math.round(amountEur * 100) / 100}EUR`;
      }
    }
    return url.toString();
  } catch {
    return '';
  }
}

export function generateOrderReference(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `DF-${y}${m}${d}-${rand}`;
}

export async function compressReceiptFile(file: File): Promise<{
  fileName: string;
  dataUrl: string;
}> {
  const safeName = file.name.replace(/[^\w.\- ]+/g, '').slice(0, 120) || 'receipt';

  if (file.type === 'application/pdf') {
    if (file.size > 460 * 1024) {
      throw new Error('PDF receipt must be under 450 KB.');
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('Failed to read receipt file.'));
      reader.onerror = () => reject(new Error('Failed to read receipt file.'));
      reader.readAsDataURL(file);
    });
    return { fileName: safeName, dataUrl };
  }

  if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
    throw new Error('Supported formats: PNG, JPG, WEBP, or PDF.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Failed to read image file.'));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  if (rawDataUrl.length <= 460_000) {
    return { fileName: safeName, dataUrl: rawDataUrl };
  }

  const compressed = await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not process receipt image.'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => reject(new Error('Invalid receipt image.'));
    img.src = rawDataUrl;
  });

  if (compressed.length > 620_000) {
    throw new Error('Receipt image is too large. Please upload a smaller screenshot.');
  }

  return { fileName: safeName, dataUrl: compressed };
}

export async function fetchBankSettings(): Promise<BankSettings> {
  const path = 'settings/bankConfig';
  try {
    const snap = await getDoc(doc(db, 'settings', 'bankConfig'));
    if (!snap.exists()) {
      return EMPTY_BANK_SETTINGS;
    }
    const data = snap.data() as Partial<BankSettings>;
    return {
      bankName: data.bankName || '',
      accountHolderName: data.accountHolderName || '',
      accountNumber: data.accountNumber || '',
      rib: data.rib || '',
      iban: data.iban || '',
      swiftBic: data.swiftBic || '',
      bankAddress: data.bankAddress || '',
      acceptedCurrencies:
        Array.isArray(data.acceptedCurrencies) && data.acceptedCurrencies.length > 0
          ? data.acceptedCurrencies
          : ['MAD', 'EUR', 'USD', 'GBP'],
      paypalLink: data.paypalLink || '',
      paypalEmail: data.paypalEmail || '',
      cardPaymentLink: data.cardPaymentLink || '',
      cardProviderName: data.cardProviderName || '',
      updatedAt: data.updatedAt,
      updatedBy: data.updatedBy,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeBankSettings(
  onData: (settings: BankSettings) => void
): Unsubscribe {
  const path = 'settings/bankConfig';
  return onSnapshot(
    doc(db, 'settings', 'bankConfig'),
    (snap) => {
      if (!snap.exists()) {
        onData(EMPTY_BANK_SETTINGS);
        return;
      }
      const data = snap.data() as Partial<BankSettings>;
      onData({
        bankName: data.bankName || '',
        accountHolderName: data.accountHolderName || '',
        accountNumber: data.accountNumber || '',
        rib: data.rib || '',
        iban: data.iban || '',
        swiftBic: data.swiftBic || '',
        bankAddress: data.bankAddress || '',
        acceptedCurrencies:
          Array.isArray(data.acceptedCurrencies) && data.acceptedCurrencies.length > 0
            ? data.acceptedCurrencies
            : ['MAD', 'EUR', 'USD', 'GBP'],
        paypalLink: data.paypalLink || '',
        paypalEmail: data.paypalEmail || '',
        cardPaymentLink: data.cardPaymentLink || '',
        cardProviderName: data.cardProviderName || '',
        updatedAt: data.updatedAt,
        updatedBy: data.updatedBy,
      });
    },
    (error) => {
      console.warn('Bank settings subscription notice:', error.message);
      onData(EMPTY_BANK_SETTINGS);
      void path;
    }
  );
}

export async function saveBankSettings(
  settings: BankSettings,
  adminEmail: string
): Promise<void> {
  const path = 'settings/bankConfig';
  const cleanIban = settings.iban.replace(/\s+/g, '').toUpperCase().slice(0, 80);
  const formattedIban = cleanIban.replace(/(.{4})/g, '$1 ').trim().slice(0, 80);
  const cleanSwift = settings.swiftBic.replace(/\s+/g, '').toUpperCase().slice(0, 40);
  const ribDigits = settings.rib.replace(/\D/g, '').slice(0, 24);
  const cleanRib =
    ribDigits.length === 24
      ? `${ribDigits.slice(0, 3)} ${ribDigits.slice(3, 6)} ${ribDigits.slice(6, 22)} ${ribDigits.slice(22, 24)}`
      : settings.rib.trim().slice(0, 80);
  const cleanPaypalLink = normalizeHttpsUrl(settings.paypalLink || '').slice(0, 300);
  const cleanCardLink = normalizeHttpsUrl(settings.cardPaymentLink || '').slice(0, 300);

  try {
    await setDoc(doc(db, 'settings', 'bankConfig'), {
      bankName: settings.bankName.trim().slice(0, 140),
      accountHolderName: settings.accountHolderName.trim().slice(0, 140),
      accountNumber: settings.accountNumber.trim().slice(0, 80),
      rib: cleanRib,
      iban: formattedIban,
      swiftBic: cleanSwift,
      bankAddress: settings.bankAddress.trim().slice(0, 240),
      acceptedCurrencies:
        settings.acceptedCurrencies.length > 0 ? settings.acceptedCurrencies : ['EUR'],
      paypalLink: cleanPaypalLink && isValidHttpsUrl(cleanPaypalLink) ? cleanPaypalLink : '',
      paypalEmail: (settings.paypalEmail || '').trim().slice(0, 160),
      cardPaymentLink: cleanCardLink && isValidHttpsUrl(cleanCardLink) ? cleanCardLink : '',
      cardProviderName: (settings.cardProviderName || '').trim().slice(0, 100),
      updatedAt: serverTimestamp(),
      updatedBy: adminEmail.slice(0, 140),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface CreateOrderInput {
  orderRef: string;
  paymentMethod: PaymentMethod;
  status: 'Awaiting Payment' | 'Awaiting Bank Transfer Verification';
  currency: TransferCurrency;
  subtotalEur: number;
  shippingEur: number;
  totalEur: number;
  amountToTransfer: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  cityCountry: string;
  paymentReference: string;
  receiptFileName: string;
  receiptDataUrl: string;
  items: OrderLineItem[];
  language: LanguageCode;
}

export async function createOrderRecord(input: CreateOrderInput): Promise<string> {
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `orders/${orderId}`;
  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderRef: input.orderRef.trim().slice(0, 64),
      paymentMethod: input.paymentMethod,
      status: input.status,
      currency: input.currency,
      subtotalEur: input.subtotalEur,
      shippingEur: input.shippingEur,
      totalEur: input.totalEur,
      amountToTransfer: input.amountToTransfer,
      customerName: input.customerName.trim().slice(0, 140),
      customerEmail: input.customerEmail.trim().slice(0, 160),
      customerPhone: input.customerPhone.trim().slice(0, 40),
      shippingAddress: input.shippingAddress.trim().slice(0, 240),
      cityCountry: input.cityCountry.trim().slice(0, 140),
      paymentReference: input.paymentReference.trim().slice(0, 140),
      receiptFileName: input.receiptFileName.trim().slice(0, 140),
      receiptDataUrl: input.receiptDataUrl,
      rejectionReason: '',
      items: input.items.slice(0, 50),
      language: input.language,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeAdminOrders(
  onData: (orders: OrderRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'orders';
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list: OrderRecord[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<OrderRecord, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function fetchOrderAuditLogs(orderId: string): Promise<OrderAuditLog[]> {
  const path = `orders/${orderId}/auditLogs`;
  try {
    const q = query(
      collection(db, 'orders', orderId, 'auditLogs'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<OrderAuditLog, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function dispatchVerificationEmail(order: OrderRecord): Promise<boolean> {
  const amountDisplay = formatCurrencyAmount(order.amountToTransfer, order.currency);
  try {
    const response = await fetch('/.netlify/functions/send-verification-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: order.customerEmail,
        customerName: order.customerName,
        orderRef: order.orderRef,
        amountDisplay,
      }),
    });
    if (!response.ok) return false;
    const data = (await response.json()) as { sent?: boolean };
    return Boolean(data.sent);
  } catch {
    return false;
  }
}

export function buildVerificationMailtoHref(order: OrderRecord): string {
  const amountDisplay = formatCurrencyAmount(order.amountToTransfer, order.currency);
  const subject = encodeURIComponent(
    `Dar Al-Fakhar · Payment Confirmed (${order.orderRef})`
  );
  const body = encodeURIComponent(
    [
      `Bonjour ${order.customerName},`,
      '',
      `Nous confirmons la bonne réception de votre virement bancaire de ${amountDisplay} pour la commande ${order.orderRef}.`,
      `Votre commande est désormais en cours de préparation à notre atelier (Bab Chaaba, Safi, Maroc).`,
      '',
      `Cordialement,`,
      `Dar Al-Fakhar`,
    ].join('\n')
  );
  return `mailto:${order.customerEmail}?subject=${subject}&body=${body}`;
}

export async function updateOrderStatusAsAdmin(params: {
  order: OrderRecord;
  nextStatus: OrderStatus;
  actorEmail: string;
  note: string;
  rejectionReason?: string;
}): Promise<{ emailSent: boolean }> {
  const { order, nextStatus, actorEmail, note, rejectionReason } = params;
  const orderPath = `orders/${order.id}`;

  let emailSent = false;
  if (nextStatus === 'Payment Confirmed') {
    emailSent = await dispatchVerificationEmail(order);
  }

  try {
    await updateDoc(doc(db, 'orders', order.id), {
      status: nextStatus,
      rejectionReason:
        nextStatus === 'Payment Rejected'
          ? (rejectionReason || '').trim().slice(0, 300)
          : order.rejectionReason || '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, orderPath);
  }

  const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const logPath = `orders/${order.id}/auditLogs/${logId}`;
  try {
    await setDoc(doc(db, 'orders', order.id, 'auditLogs', logId), {
      previousStatus: order.status,
      newStatus: nextStatus,
      actorEmail: actorEmail.slice(0, 160),
      note: note.trim().slice(0, 300),
      emailSent,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, logPath);
  }

  return { emailSent };
}

export function buildPaymentRequestMailtoHref(
  order: OrderRecord,
  settings: BankSettings
): string {
  const amountDisplay = formatCurrencyAmount(order.amountToTransfer, order.currency);
  const methodLabel =
    order.paymentMethod === 'paypal'
      ? 'PayPal'
      : order.paymentMethod === 'card'
        ? 'Carte bancaire (Visa / Mastercard)'
        : 'Virement bancaire';
  const paymentUrl =
    order.paymentMethod === 'paypal'
      ? buildPaypalCheckoutUrl(settings.paypalLink, order.totalEur)
      : order.paymentMethod === 'card'
        ? normalizeHttpsUrl(settings.cardPaymentLink || '')
        : '';

  const lines = [
    `Bonjour ${order.customerName},`,
    '',
    `Merci pour votre commande ${order.orderRef} chez Dar Al-Fakhar (${amountDisplay}) via ${methodLabel}.`,
    paymentUrl
      ? `Voici votre lien de règlement sécurisé : ${paymentUrl}`
      : order.paymentMethod === 'paypal' && settings.paypalEmail?.trim()
        ? `Vous pouvez effectuer votre règlement PayPal vers : ${settings.paypalEmail.trim()} en indiquant la référence ${order.orderRef}.`
        : `Veuillez nous répondre à cet e-mail afin que nous vous envoyions votre lien de règlement sécurisé pour la référence ${order.orderRef}.`,
    '',
    `Cordialement,`,
    `Dar Al-Fakhar · Bab Chaaba, Safi`,
  ];

  const subject = encodeURIComponent(`Dar Al-Fakhar · Paiement commande ${order.orderRef}`);
  const body = encodeURIComponent(lines.join('\n'));
  return `mailto:${order.customerEmail}?subject=${subject}&body=${body}`;
}

export async function deleteOrderAsAdmin(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const logsSnap = await getDocs(
      query(collection(db, 'orders', orderId, 'auditLogs'), limit(50))
    );
    const batch = writeBatch(db);
    logsSnap.docs.forEach((logDoc) => {
      batch.delete(logDoc.ref);
    });
    batch.delete(doc(db, 'orders', orderId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
