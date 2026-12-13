import { Globe, MessageCircle, Phone } from 'lucide-react';
import { SocialLinkItem, SocialPlatform } from '../types/pottery';

export const SOCIAL_PLATFORM_OPTIONS: { platform: SocialPlatform; label: string }[] = [
  { platform: 'facebook', label: 'Facebook' },
  { platform: 'instagram', label: 'Instagram' },
  { platform: 'tiktok', label: 'TikTok' },
  { platform: 'youtube', label: 'YouTube' },
  { platform: 'pinterest', label: 'Pinterest' },
  { platform: 'x', label: 'X / Twitter' },
  { platform: 'linkedin', label: 'LinkedIn' },
  { platform: 'bluesky', label: 'Bluesky' },
  { platform: 'blog', label: 'Blog' },
  { platform: 'gumroad', label: 'Gumroad' },
  { platform: 'website', label: 'Site Web' },
];

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'social-facebook',
    platform: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com/najibhamza688/',
    enabled: true,
  },
  {
    id: 'social-instagram',
    platform: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/thenomadfreelancer/?hl=en',
    enabled: true,
  },
  {
    id: 'social-pinterest',
    platform: 'pinterest',
    label: 'Pinterest',
    url: 'https://www.pinterest.com/najibsn07/',
    enabled: true,
  },
  {
    id: 'social-bluesky',
    platform: 'bluesky',
    label: 'Bluesky',
    url: 'https://bsky.app/profile/digitproduct.bsky.social',
    enabled: true,
  },
  {
    id: 'social-blog',
    platform: 'blog',
    label: 'Blog',
    url: 'https://tutofreelance.blogspot.com/',
    enabled: true,
  },
  {
    id: 'social-gumroad',
    platform: 'gumroad',
    label: 'Gumroad',
    url: 'https://sweetobe.gumroad.com/',
    enabled: true,
  },
];

export function normalizeSocialHref(
  rawUrl: string,
  platform?: SocialPlatform
): string {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed === '#') return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^@[a-zA-Z0-9._-]+\.[a-zA-Z]{2,}$/.test(trimmed)) {
    return `https://bsky.app/profile/${trimmed.slice(1)}`;
  }
  if (platform === 'bluesky' && /^@[a-zA-Z0-9_-]{2,}$/.test(trimmed)) {
    return `https://bsky.app/profile/${trimmed.slice(1)}.bsky.social`;
  }
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

function sanitizeSocialHref(
  rawUrl: string,
  platform?: SocialPlatform
): string | null {
  const withProtocol = normalizeSocialHref(rawUrl, platform);
  if (!withProtocol) return null;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function SocialPlatformIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.3v8h3.2z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 stroke-current fill-none"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'pinterest':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12.2 2C6.8 2 4 5.8 4 9.1c0 2 .8 3.8 2.4 4.4.3.1.5 0 .6-.3l.3-1.2c.1-.3 0-.4-.2-.7-.5-.6-.8-1.4-.8-2.4 0-3.1 2.3-5.8 6-5.8 3.3 0 5.1 2 5.1 4.7 0 3.5-1.6 6.5-3.9 6.5-1.3 0-2.2-1.1-1.9-2.4.4-1.5 1.1-3.2 1.1-4.3 0-1-.5-1.8-1.6-1.8-1.3 0-2.3 1.3-2.3 3.1 0 1.1.4 1.9.4 1.9l-1.5 6.4c-.4 1.7-.1 3.8 0 4 .1.1.2.1.3 0 .1-.2 1.7-2.1 2.2-4.1l.7-2.7c.4.7 1.4 1.3 2.5 1.3 3.3 0 5.6-3 5.6-7.1C20 5.3 16.9 2 12.2 2z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M19.6 6.7a4.8 4.8 0 0 1-3.4-1.5 4.8 4.8 0 0 1-1.4-3.2h-3.1v13.2a2.6 2.6 0 1 1-1.8-2.5V9.5a5.8 5.8 0 1 0 5 5.7V8.6a7.8 7.8 0 0 0 4.7 1.6V6.7z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M18.2 3h3l-6.6 7.5L22.3 21h-6l-4.7-6.2L6.2 21h-3l7-8L2.8 3h6.2l4.2 5.6L18.2 3zm-1 16.2h1.7L8 4.7H6.2l11 14.5z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M6.9 8.5v11H3.4v-11h3.5zM5.2 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm15.3 9.7v6.3h-3.4v-5.9c0-1.5-.5-2.5-1.9-2.5-1 0-1.7.7-2 1.4-.1.3-.1.6-.1 1v6h-3.4s.1-9.7 0-11h3.4v1.6a3.4 3.4 0 0 1 3.1-1.7c2.3 0 4.3 1.5 4.3 4.8z" />
        </svg>
      );
    case 'bluesky':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12 10.8c-1.1-2.2-4-6.3-6.7-8.2C2.8.8 1.8 1.3 1.8 3.2c0 .6.3 5 .5 5.8.7 2.4 3.1 3.2 5.3 2.8-3.3.5-6.2 1.7-2.5 6 4.1 4.2 5.8-.9 6.9-3.6 1.1 2.7 2.4 7.7 6.9 3.6 3.5-3.5.9-5.5-2.5-6 2.2.4 4.6-.4 5.3-2.8.2-.8.5-5.2.5-5.8 0-1.9-1-2.4-3.5-.6-2.7 1.9-5.6 6-6.7 8.2z" />
        </svg>
      );
    case 'blog':
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 stroke-current fill-none"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
          <path d="M7 9h10M7 13h10M7 16h6" />
        </svg>
      );
    case 'gumroad':
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 stroke-current fill-none"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M15.5 9.5a4.5 4.5 0 1 0 .5 4.5h-4v-2h5.5" />
        </svg>
      );
    case 'website':
    default:
      return <Globe className="w-4 h-4" aria-hidden="true" />;
  }
}

interface SocialLinksProps {
  socialLinks?: SocialLinkItem[];
  whatsappDigits: string;
  phoneDisplay: string;
}

export function SocialLinks({ socialLinks, whatsappDigits, phoneDisplay }: SocialLinksProps) {
  const cleanDigits = whatsappDigits.replace(/\D/g, '').replace(/^00/, '');
  const activeSocials = (socialLinks ?? DEFAULT_SOCIAL_LINKS)
    .filter((item) => item.enabled)
    .map((item) => ({
      ...item,
      safeHref: sanitizeSocialHref(item.url, item.platform),
    }))
    .filter((item): item is SocialLinkItem & { safeHref: string } => Boolean(item.safeHref));

  return (
    <div className="flex flex-wrap items-center gap-2">
      {activeSocials.map((item) => (
        <a
          key={item.id}
          href={item.safeHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label || item.platform}
          title={item.label || item.platform}
          className="w-10 h-10 rounded-lg bg-white border border-[#E4DFD5] text-[#1A1917] hover:text-[var(--theme-primary)] hover:border-[var(--theme-primary)] flex items-center justify-center transition-colors duration-150"
        >
          <SocialPlatformIcon platform={item.platform} />
        </a>
      ))}

      {cleanDigits && (
        <>
          <a
            href={`https://wa.me/${cleanDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp ${phoneDisplay}`}
            title={`WhatsApp ${phoneDisplay}`}
            className="w-10 h-10 rounded-lg bg-[var(--theme-accent)] text-white hover:opacity-90 flex items-center justify-center transition-opacity duration-150"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
          </a>

          <a
            href={`tel:+${cleanDigits}`}
            aria-label={`Call ${phoneDisplay}`}
            title={`Call ${phoneDisplay}`}
            className="w-10 h-10 rounded-lg bg-[var(--theme-primary)] text-white hover:opacity-90 flex items-center justify-center transition-opacity duration-150"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
          </a>
        </>
      )}
    </div>
  );
}
