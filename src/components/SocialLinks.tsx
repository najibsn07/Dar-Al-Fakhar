import { MessageCircle, Phone } from 'lucide-react';

interface SocialLinksProps {
  whatsappDigits: string;
  phoneDisplay: string;
}

export function SocialLinks({ whatsappDigits, phoneDisplay }: SocialLinksProps) {
  const cleanDigits = whatsappDigits.replace(/\D/g, '').replace(/^00/, '');

  const socials = [
    {
      name: 'Facebook',
      href: 'https://www.facebook.com/najibhamza688/',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.3v8h3.2z" />
        </svg>
      ),
    },
    {
      name: 'Instagram',
      href: 'https://www.instagram.com/thenomadfreelancer/?hl=en',
      icon: (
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
      ),
    },
    {
      name: 'Pinterest',
      href: 'https://www.pinterest.com/najibsn07/',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12.2 2C6.8 2 4 5.8 4 9.1c0 2 .8 3.8 2.4 4.4.3.1.5 0 .6-.3l.3-1.2c.1-.3 0-.4-.2-.7-.5-.6-.8-1.4-.8-2.4 0-3.1 2.3-5.8 6-5.8 3.3 0 5.1 2 5.1 4.7 0 3.5-1.6 6.5-3.9 6.5-1.3 0-2.2-1.1-1.9-2.4.4-1.5 1.1-3.2 1.1-4.3 0-1-.5-1.8-1.6-1.8-1.3 0-2.3 1.3-2.3 3.1 0 1.1.4 1.9.4 1.9l-1.5 6.4c-.4 1.7-.1 3.8 0 4 .1.1.2.1.3 0 .1-.2 1.7-2.1 2.2-4.1l.7-2.7c.4.7 1.4 1.3 2.5 1.3 3.3 0 5.6-3 5.6-7.1C20 5.3 16.9 2 12.2 2z" />
        </svg>
      ),
    },
    {
      name: 'Bluesky',
      href: 'https://bsky.app/profile/tutofree.bsky.social',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12 10.8c-1.1-2.2-4-6.3-6.7-8.2C2.8.8 1.8 1.3 1.8 3.2c0 .6.3 5 .5 5.8.7 2.4 3.1 3.2 5.3 2.8-3.3.5-6.2 1.7-2.5 6 4.1 4.2 5.8-.9 6.9-3.6 1.1 2.7 2.4 7.7 6.9 3.6 3.5-3.5.9-5.5-2.5-6 2.2.4 4.6-.4 5.3-2.8.2-.8.5-5.2.5-5.8 0-1.9-1-2.4-3.5-.6-2.7 1.9-5.6 6-6.7 8.2z" />
        </svg>
      ),
    },
    {
      name: 'Blog',
      href: 'https://tutofreelance.blogspot.com/',
      icon: (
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
      ),
    },
    {
      name: 'Gumroad',
      href: 'https://sweetobe.gumroad.com/',
      icon: (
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
      ),
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {socials.map((item) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.name}
          title={item.name}
          className="w-10 h-10 rounded-lg bg-white border border-[#E4DFD5] text-[#1A1917] hover:text-[var(--theme-primary)] hover:border-[var(--theme-primary)] flex items-center justify-center transition-colors duration-150"
        >
          {item.icon}
        </a>
      ))}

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
    </div>
  );
}
