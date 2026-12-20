import { useEffect } from 'react';
import {
  isValidAdsenseClientId,
  isValidScriptHttpsUrl,
  isValidVerificationMetaKey,
  parseSafeDataAttrs,
} from '../services/siteConfigService';
import { SiteVerificationConfig } from '../types/pottery';

const MANAGED_META_ATTR = 'data-managed-verification';
const MANAGED_ADSENSE_ATTR = 'data-managed-adsense';
const MANAGED_SCRIPT_ATTR = 'data-managed-ext-script';

export function useVerificationTags(verification?: SiteVerificationConfig | null) {
  const tagsKey = JSON.stringify(verification?.metaTags ?? []);
  const scriptsKey = JSON.stringify(verification?.externalScripts ?? []);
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
    const activeScripts = (verification?.externalScripts ?? [])
      .slice(0, 10)
      .filter((item) => item.enabled && isValidScriptHttpsUrl(item.src));

    const expectedSignatures = new Set(
      activeScripts.map(
        (s) =>
          `${s.id}|${s.src}|${s.async ? 1 : 0}|${s.defer ? 1 : 0}|${s.crossOrigin}|${s.extraAttrs}`
      )
    );

    head
      .querySelectorAll(`script[${MANAGED_SCRIPT_ATTR}]`)
      .forEach((node) => {
        const sig = node.getAttribute('data-managed-script-sig') || '';
        if (!expectedSignatures.has(sig)) {
          node.remove();
        }
      });

    for (const item of activeScripts) {
      const sig = `${item.id}|${item.src}|${item.async ? 1 : 0}|${item.defer ? 1 : 0}|${item.crossOrigin}|${item.extraAttrs}`;
      const existingScript = head.querySelector(
        `script[${MANAGED_SCRIPT_ATTR}="${item.id.replace(/[^a-zA-Z0-9_-]/g, '-')}"]`
      );
      if (
        existingScript &&
        existingScript.getAttribute('data-managed-script-sig') === sig
      ) {
        continue;
      }
      if (existingScript) existingScript.remove();

      const script = document.createElement('script');
      script.src = item.src;
      script.async = Boolean(item.async);
      script.defer = Boolean(item.defer);
      if (item.crossOrigin === 'anonymous' || item.crossOrigin === 'use-credentials') {
        script.crossOrigin = item.crossOrigin;
      }
      for (const pair of parseSafeDataAttrs(item.extraAttrs)) {
        script.setAttribute(pair.name, pair.value);
      }
      script.setAttribute(
        MANAGED_SCRIPT_ATTR,
        item.id.replace(/[^a-zA-Z0-9_-]/g, '-')
      );
      script.setAttribute('data-managed-script-sig', sig);
      head.appendChild(script);
    }
  }, [scriptsKey, verification?.externalScripts]);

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
