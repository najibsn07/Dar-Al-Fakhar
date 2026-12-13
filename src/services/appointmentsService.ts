import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { AppointmentRecord, AppointmentStatus, LanguageCode } from '../types/pottery';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface CreateAppointmentInput {
  bookingRef?: string;
  fullName: string;
  email: string;
  phone?: string;
  service: string;
  date: string;
  time: string;
  channel: string;
  notes?: string;
  language: LanguageCode | string;
}

function getCreatedAtMs(raw: unknown): number {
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

function normalizeStatus(raw: unknown): AppointmentStatus {
  if (
    raw === 'pending' ||
    raw === 'confirmed' ||
    raw === 'completed' ||
    raw === 'cancelled'
  ) {
    return raw;
  }
  return 'pending';
}

function mapAppointmentDocs(
  docs: { id: string; data: () => Record<string, unknown> }[]
): AppointmentRecord[] {
  return docs
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        bookingRef: typeof data.bookingRef === 'string' ? data.bookingRef : d.id,
        fullName: typeof data.fullName === 'string' ? data.fullName : '',
        email: typeof data.email === 'string' ? data.email : '',
        phone: typeof data.phone === 'string' ? data.phone : '',
        service: typeof data.service === 'string' ? data.service : '',
        date: typeof data.date === 'string' ? data.date : '',
        time: typeof data.time === 'string' ? data.time : '',
        channel: typeof data.channel === 'string' ? data.channel : '',
        notes: typeof data.notes === 'string' ? data.notes : '',
        language: typeof data.language === 'string' ? data.language : 'fr',
        status: normalizeStatus(data.status),
        createdAt: data.createdAt ?? null,
        updatedAt: data.updatedAt ?? null,
      };
    })
    .sort((a, b) => getCreatedAtMs(b.createdAt) - getCreatedAtMs(a.createdAt));
}

export async function createAppointmentBooking(
  input: CreateAppointmentInput
): Promise<AppointmentRecord> {
  const cleanEmail = input.email.trim().toLowerCase().slice(0, 160);
  if (cleanEmail.length < 5 || !EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Adresse e-mail invalide.');
  }

  const cleanName = input.fullName.trim().slice(0, 140);
  if (!cleanName) {
    throw new Error('Veuillez saisir votre nom complet.');
  }

  const rawRef = (input.bookingRef || `RDV-${Math.floor(1000 + Math.random() * 9000)}`)
    .trim()
    .replace(/[^A-Za-z0-9-]/g, '-')
    .slice(0, 32);
  const bookingRef = rawRef.length >= 3 ? rawRef : `RDV-${Math.floor(1000 + Math.random() * 9000)}`;

  const cleanPhone = (input.phone || '').trim().slice(0, 40);
  const cleanService = (input.service.trim() || 'Consultation').slice(0, 160);
  const cleanDate = (input.date.trim() || new Date().toISOString().slice(0, 10)).slice(0, 20);
  const cleanTime = (input.time.trim() || '11:00 AM').slice(0, 20);
  const cleanChannel = (input.channel.trim() || 'WhatsApp').slice(0, 80);
  const cleanNotes = (input.notes || '').trim().slice(0, 1000);
  const cleanLanguage = (String(input.language || 'fr').trim() || 'fr').slice(0, 10);

  const id = `rdv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  try {
    await setDoc(doc(db, 'appointments', id), {
      bookingRef,
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      service: cleanService,
      date: cleanDate,
      time: cleanTime,
      channel: cleanChannel,
      notes: cleanNotes,
      language: cleanLanguage,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id,
      bookingRef,
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      service: cleanService,
      date: cleanDate,
      time: cleanTime,
      channel: cleanChannel,
      notes: cleanNotes,
      language: cleanLanguage,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `appointments/${id}`);
  }
}

export async function fetchAdminAppointmentsOnce(): Promise<AppointmentRecord[]> {
  try {
    const q = query(collection(db, 'appointments'), limit(250));
    const snapshot = await getDocs(q);
    return mapAppointmentDocs(
      snapshot.docs.map((d) => ({
        id: d.id,
        data: () => d.data() as Record<string, unknown>,
      }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'appointments');
  }
}

export function subscribeAdminAppointments(
  onData: (appointments: AppointmentRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'appointments'), limit(250));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = mapAppointmentDocs(
        snapshot.docs.map((d) => ({
          id: d.id,
          data: () => d.data() as Record<string, unknown>,
        }))
      );
      onData(list);
    },
    (error) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
    }
  );
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'appointments', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `appointments/${id}`);
  }
}

export async function deleteAppointmentRecord(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'appointments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `appointments/${id}`);
  }
}
