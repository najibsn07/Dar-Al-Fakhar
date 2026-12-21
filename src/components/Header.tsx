import { Globe, Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SHOP_TRANSLATIONS } from '../i18n/shopTranslations';
import { LANGUAGES, UIStrings } from '../i18n/translations';
import { BrandFontStyle, LanguageCode, StorePage } from '../types/pottery';

interface HeaderProps {
  t: UIStrings;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  cartCount: number;
  onOpenCart: () => void;
  activePage: StorePage;
  onNavigatePage: (page: StorePage, sectionId?: string) => void;
  brandName: string;
  logoUrl: string;
  brandColor: string;
  brandFont: BrandFontStyle;
  brandBold: boolean;
}

export function Header({
  t,
  language,
  onLanguageChange,
  cartCount,
  onOpenCart,
  activePage,
  onNavigatePage,
  brandName,
  logoUrl,
  brandColor,
  brandFont,
  brandBold,
}: HeaderProps) {
  const [langOpen, setLangOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  const currentLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  const st = SHOP_TRANSLATIONS[language];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNav = (page: StorePage, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigatePage(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[var(--theme-canvas)]/95 backdrop-blur-sm border-b border-[#E4DFD5]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo & Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home', 'top')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--theme-primary)]"
        >
          <img
            src={logoUrl}
            alt={brandName}
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            className="w-10 h-10 rounded-full object-cover border border-[#E4DFD5] bg-white shrink-0 select-none"
          />
          <span
            className={`text-xl sm:text-2xl tracking-wide ${
              brandBold ? 'font-bold' : 'font-semibold'
            }`}
            style={{
              color: brandColor,
              fontFamily: `"${brandFont}", Georgia, serif`,
            }}
          >
            {brandName}
          </span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5C5852]"
        >
          <button
            type="button"
            onClick={() => handleNav('home', 'top')}
            className={`transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b ${
              activePage === 'home'
                ? 'text-[#1A1917] border-[var(--theme-primary)] font-semibold'
                : 'border-transparent hover:text-[#1A1917] hover:border-[var(--theme-primary)]'
            }`}
          >
            {st.homeNav}
          </button>

          <button
            type="button"
            onClick={() => handleNav('shop')}
            className={`transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b ${
              activePage === 'shop' || activePage === 'product'
                ? 'text-[#1A1917] border-[var(--theme-primary)] font-semibold'
                : 'border-transparent hover:text-[#1A1917] hover:border-[var(--theme-primary)]'
            }`}
          >
            {st.shopNav}
          </button>

          <button
            type="button"
            onClick={() => handleNav('home', 'origins')}
            className="hover:text-[#1A1917] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[var(--theme-primary)]"
          >
            {t.nav.origins}
          </button>

          <button
            type="button"
            onClick={() => handleNav('home', 'atelier')}
            className="hover:text-[#1A1917] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[var(--theme-primary)]"
          >
            {t.nav.atelier}
          </button>

          <button
            type="button"
            onClick={() => handleNav('home', 'appointment')}
            className="hover:text-[#1A1917] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[var(--theme-primary)]"
          >
            {t.nav.appointment}
          </button>
        </nav>

        {/* Zone 3: Language Switcher + Primary Bag Action */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-expanded={langOpen}
              aria-haspopup="listbox"
              aria-label={t.nav.language}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1A1917] bg-white border border-[#E4DFD5] rounded-lg hover:border-[var(--theme-primary)] transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-[var(--theme-primary)]"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--theme-primary)]" aria-hidden="true" />
              <span>{currentLang.shortCode}</span>
            </button>

            {langOpen && (
              <div
                role="listbox"
                aria-label={t.nav.language}
                className="absolute end-0 mt-2 w-48 bg-white border border-[#E4DFD5] rounded-lg shadow-lg py-1.5 z-50"
              >
                {LANGUAGES.map((lang) => {
                  const active = lang.code === language;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        onLanguageChange(lang.code);
                        setLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-xs transition-colors duration-150 ${
                        active
                          ? 'bg-[#F2EFE9] text-[var(--theme-primary)] font-semibold'
                          : 'text-[#1A1917] hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <span>{lang.nativeName}</span>
                      <span className="text-[11px] text-[#5C5852] tabular-nums">
                        {lang.shortCode}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[var(--theme-primary)] hover:opacity-90 rounded-lg transition-opacity duration-150 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-primary)]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.nav.bag}</span>
            <span className="tabular-nums opacity-90">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E4DFD5] bg-white text-[#1A1917]"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E4DFD5] bg-white px-4 py-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => handleNav('home', 'top')}
            className="py-2.5 px-2 text-start text-sm font-medium text-[#1A1917] rounded-md hover:bg-[#FAF8F4]"
          >
            {st.homeNav}
          </button>
          <button
            type="button"
            onClick={() => handleNav('shop')}
            className="py-2.5 px-2 text-start text-sm font-medium text-[#1A1917] rounded-md hover:bg-[#FAF8F4]"
          >
            {st.shopNav}
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'origins')}
            className="py-2.5 px-2 text-start text-sm font-medium text-[#1A1917] rounded-md hover:bg-[#FAF8F4]"
          >
            {t.nav.origins}
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'atelier')}
            className="py-2.5 px-2 text-start text-sm font-medium text-[#1A1917] rounded-md hover:bg-[#FAF8F4]"
          >
            {t.nav.atelier}
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'appointment')}
            className="py-2.5 px-2 text-start text-sm font-medium text-[#1A1917] rounded-md hover:bg-[#FAF8F4]"
          >
            {t.nav.appointment}
          </button>
        </div>
      )}
    </header>
  );
}
