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
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { LanguageCode, NewsletterSubscriberRecord } from '../types/pottery';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidSubscriberEmail(raw: string): boolean {
  const normalized = raw.trim().toLowerCase();
  return normalized.length >= 5 && normalized.length <= 160 && EMAIL_REGEX.test(normalized);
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

function mapSubscriberDocs(
  docs: { id: string; data: () => Record<string, unknown> }[]
): NewsletterSubscriberRecord[] {
  return docs
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        email: typeof data.email === 'string' ? data.email : '',
        language: typeof data.language === 'string' ? data.language : 'fr',
        source: typeof data.source === 'string' ? data.source : 'footer',
        createdAt: data.createdAt ?? null,
      };
    })
    .sort((a, b) => getCreatedAtMs(b.createdAt) - getCreatedAtMs(a.createdAt));
}

export async function addNewsletterSubscriber(
  email: string,
  language: LanguageCode | string,
  source = 'footer'
): Promise<NewsletterSubscriberRecord> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!isValidSubscriberEmail(normalizedEmail)) {
    throw new Error('Adresse e-mail invalide.');
  }

  const safeLanguage = (String(language || 'fr').trim() || 'fr').slice(0, 10);
  const safeSource = (String(source || 'footer').trim() || 'footer').slice(0, 40);
  const id = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  try {
    await setDoc(doc(db, 'subscribers', id), {
      email: normalizedEmail,
      language: safeLanguage,
      source: safeSource,
      createdAt: serverTimestamp(),
    });
    return {
      id,
      email: normalizedEmail,
      language: safeLanguage,
      source: safeSource,
      createdAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `subscribers/${id}`);
  }
}

export async function fetchNewsletterSubscribersOnce(): Promise<NewsletterSubscriberRecord[]> {
  try {
    const q = query(collection(db, 'subscribers'), limit(250));
    const snapshot = await getDocs(q);
    return mapSubscriberDocs(
      snapshot.docs.map((d) => ({
        id: d.id,
        data: () => d.data() as Record<string, unknown>,
      }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'subscribers');
  }
}

export function subscribeNewsletterSubscribers(
  onData: (subscribers: NewsletterSubscriberRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  // Query without orderBy so Firestore Enterprise Edition never requires a custom index
  // and never drops documents with pending serverTimestamp().
  const q = query(collection(db, 'subscribers'), limit(250));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = mapSubscriberDocs(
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

export async function deleteNewsletterSubscriber(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'subscribers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `subscribers/${id}`);
  }
}
