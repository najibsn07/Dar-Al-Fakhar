import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Unsubscribe,
} from 'firebase/firestore';
import { normalizeSocialHref } from '../components/SocialLinks';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SocialLinkItem, SocialPlatform } from '../types/pottery';

const VALID_PLATFORMS: SocialPlatform[] = [
  'facebook',
  'instagram',
  'pinterest',
  'tiktok',
  'youtube',
  'x',
  'linkedin',
  'bluesky',
  'blog',
  'gumroad',
  'website',
];

function sanitizeSocialLinksPayload(links: SocialLinkItem[]): SocialLinkItem[] {
  return links.slice(0, 20).map((item, idx) => {
    const platform: SocialPlatform = VALID_PLATFORMS.includes(item.platform)
      ? item.platform
      : 'website';
    const rawId = (item.id || `social-${idx + 1}`)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 80);
    const normalizedUrl = normalizeSocialHref(item.url || '') || (item.url || '').trim();
    return {
      id: rawId || `social-${idx + 1}`,
      platform,
      label: (item.label || platform).trim().slice(0, 80),
      url: normalizedUrl.slice(0, 300),
      enabled: Boolean(item.enabled),
    };
  });
}

export function subscribePublicSocialLinks(
  onData: (socialLinks: SocialLinkItem[]) => void
): Unsubscribe {
  const path = 'siteConfig/public';
  return onSnapshot(
    doc(db, 'siteConfig', 'public'),
    (snap) => {
      if (!snap.exists()) {
        return;
      }
      const data = snap.data() as { socialLinks?: unknown };
      if (Array.isArray(data.socialLinks)) {
        const sanitized = sanitizeSocialLinksPayload(
          data.socialLinks as SocialLinkItem[]
        );
        onData(sanitized);
      }
    },
    (error) => {
      console.warn('Public siteConfig subscription notice:', error.message);
      void path;
    }
  );
}

export async function savePublicSocialLinks(
  socialLinks: SocialLinkItem[],
  adminEmail: string
): Promise<SocialLinkItem[]> {
  const path = 'siteConfig/public';
  const sanitized = sanitizeSocialLinksPayload(socialLinks);
  try {
    await setDoc(doc(db, 'siteConfig', 'public'), {
      socialLinks: sanitized,
      updatedAt: serverTimestamp(),
      updatedBy: adminEmail.trim().slice(0, 160),
    });
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
