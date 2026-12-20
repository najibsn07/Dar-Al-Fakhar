import { useEffect } from 'react';
import {
  isValidAdsenseClientId,
  isValidVerificationMetaKey,
} from '../services/siteConfigService';
import { SiteVerificationConfig } from '../types/pottery';

const MANAGED_META_ATTR = 'data-managed-verification';
const MANAGED_ADSENSE_ATTR = 'data-managed-adsense';

export function useVerificationTags(verification?: SiteVerificationConfig | null) {
  const tagsKey = JSON.stringify(verification?.metaTags ?? []);
  const adsenseClientId = verification?.adsenseClientId?.trim() ?? '';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const head = document.head;

    // Remove previously injected managed verification meta tags before syncing.
    head
      .querySelectorAll(`meta[${MANAGED_META_ATTR}="true"]`)
      .forEach((node) => node.remove());

    const activeTags = (verification?.metaTags ?? []).slice(0, 20);
    for (const tag of activeTags) {
      if (!tag.enabled) continue;
      const attr = tag.attr === 'property' ? 'property' : 'name';
      const key = tag.key.trim();
      const content = tag.content.replace(/[<>]/g, '').trim();
      if (!isValidVerificationMetaKey(key) || !content) continue;

      const meta = document.createElement('meta');
      meta.setAttribute(attr, key);
      meta.setAttribute('content', content);
      meta.setAttribute(MANAGED_META_ATTR, 'true');
      head.appendChild(meta);
    }

    return () => {
      head
        .querySelectorAll(`meta[${MANAGED_META_ATTR}="true"]`)
        .forEach((node) => node.remove());
    };
  }, [tagsKey, verification?.metaTags]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const head = document.head;
    const existing = head.querySelector(
      `script[${MANAGED_ADSENSE_ATTR}="true"]`
    ) as HTMLScriptElement | null;

    if (!adsenseClientId || !isValidAdsenseClientId(adsenseClientId)) {
      if (existing) existing.remove();
      return;
    }

    const expectedSrc = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
      adsenseClientId
    )}`;

    if (existing && existing.getAttribute('src') === expectedSrc) {
      return;
    }

    if (existing) existing.remove();

    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = expectedSrc;
    script.setAttribute(MANAGED_ADSENSE_ATTR, 'true');
    head.appendChild(script);
  }, [adsenseClientId]);
}
