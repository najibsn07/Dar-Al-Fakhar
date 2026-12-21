import {
  AlertCircle,
  BadgeCheck,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { ReactNode, useState } from 'react';
import {
  isValidAdsenseClientId,
  isValidVerificationMetaKey,
  normalizeAdsenseClientId,
  normalizeScriptHttpsUrl,
  parseExternalScriptTag,
  parseVerificationMetaTag,
  serializeSafeDataAttrs,
  STATIC_INDEX_HTML_META_TAGS,
} from '../services/siteConfigService';
import {
  SiteVerificationConfig,
  VerificationMetaAttr,
  VerificationMetaTag,
  VerificationScriptTag,
} from '../types/pottery';

interface AdminVerificationPanelProps {
  verification: SiteVerificationConfig;
  primaryColor: string;
  onChange: (next: SiteVerificationConfig) => void;
  cloudControls: ReactNode;
}

const QUICK_PLATFORMS = [
  { label: 'Google Search / AdSense', attr: 'name' as const, key: 'google-site-verification' },
  { label: 'Pinterest', attr: 'name' as const, key: 'p:domain_verify' },
  { label: 'Meta / Facebook', attr: 'name' as const, key: 'facebook-domain-verification' },
  { label: 'Bing Webmaster', attr: 'name' as const, key: 'msvalidate.01' },
];

export function AdminVerificationPanel({
  verification,
  primaryColor,
  onChange,
  cloudControls,
}: AdminVerificationPanelProps) {
  const [pasteRaw, setPasteRaw] = useState('');
  const [pasteLabel, setPasteLabel] = useState('');
  const [manualMode, setManualMode] = useState(false);
  const [manualAttr, setManualAttr] = useState<VerificationMetaAttr>('name');
  const [manualKey, setManualKey] = useState('google-site-verification');
  const [manualContent, setManualContent] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAdsTxt, setCopiedAdsTxt] = useState(false);

  const [scriptPasteRaw, setScriptPasteRaw] = useState('');
  const [scriptLabel, setScriptLabel] = useState('');
  const [scriptManualMode, setScriptManualMode] = useState(false);
  const [scriptSrc, setScriptSrc] = useState('');
  const [scriptAsync, setScriptAsync] = useState(true);
  const [scriptDefer, setScriptDefer] = useState(false);
  const [scriptDataAttrs, setScriptDataAttrs] = useState('');
  const [scriptError, setScriptError] = useState<string | null>(null);

  const externalScripts = verification.externalScripts ?? [];

  const normalizedAdsense = normalizeAdsenseClientId(verification.adsenseClientId);
  const adsenseHasInvalidInput =
    verification.adsenseClientId.trim() !== '' &&
    !isValidAdsenseClientId(verification.adsenseClientId.trim()) &&
    !normalizedAdsense;

  const formatMetaSnippet = (tag: VerificationMetaTag) =>
    `<meta ${tag.attr}="${tag.key}" content="${tag.content}" />`;

  const copyText = (text: string, onDone: () => void) => {
    try {
      void navigator.clipboard.writeText(text).then(onDone);
    } catch {
      onDone();
    }
  };

  const handleAddTag = () => {
    setFormError(null);
    if (verification.metaTags.length >= 20) {
      setFormError('Maximum de 20 balises meta atteint.');
      return;
    }

    let attr: VerificationMetaAttr;
    let key: string;
    let content: string;

    if (manualMode) {
      attr = manualAttr;
      key = manualKey.trim();
      content = manualContent.replace(/[<>]/g, '').trim().slice(0, 400);
      if (!isValidVerificationMetaKey(key)) {
        setFormError(
          'Nom d’attribut invalide ou non autorisé (ex. google-site-verification, p:domain_verify).'
        );
        return;
      }
      if (!content) {
        setFormError('Veuillez renseigner la valeur (content) de la balise.');
        return;
      }
    } else {
      const parsed = parseVerificationMetaTag(pasteRaw);
      if (!parsed) {
        setFormError(
          'Collez une balise complète valide du type <meta name="google-site-verification" content="XXXX" />. Pour des raisons de sécurité, seules les balises <meta name|property> sont acceptées.'
        );
        return;
      }
      attr = parsed.attr;
      key = parsed.key;
      content = parsed.content;
    }

    const label = (pasteLabel.trim() || key).slice(0, 80);
    const id = `verify-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextTag: VerificationMetaTag = {
      id,
      label,
      attr,
      key,
      content,
      enabled: true,
    };

    onChange({
      ...verification,
      metaTags: [...verification.metaTags, nextTag],
    });
    setPasteRaw('');
    setPasteLabel('');
    setManualContent('');
  };

  const handleToggleTag = (id: string) => {
    const staticTag = STATIC_INDEX_HTML_META_TAGS.find((t) => t.id === id);
    if (staticTag) {
      const staticMapKey = `${staticTag.attr}:${staticTag.key.toLowerCase()}`;
      const existing = verification.metaTags.find(
        (t) => t.id === staticTag.id || `${t.attr}:${t.key.toLowerCase()}` === staticMapKey
      );
      if (existing) {
        onChange({
          ...verification,
          metaTags: verification.metaTags.map((tag) =>
            tag.id === existing.id ? { ...tag, enabled: !tag.enabled } : tag
          ),
        });
      } else {
        onChange({
          ...verification,
          metaTags: [...verification.metaTags, { ...staticTag, enabled: false }],
        });
      }
      return;
    }

    onChange({
      ...verification,
      metaTags: verification.metaTags.map((tag) =>
        tag.id === id ? { ...tag, enabled: !tag.enabled } : tag
      ),
    });
  };

  const handleDeleteTag = (id: string) => {
    const staticTag = STATIC_INDEX_HTML_META_TAGS.find((t) => t.id === id);
    if (staticTag) {
      const staticMapKey = `${staticTag.attr}:${staticTag.key.toLowerCase()}`;
      const existing = verification.metaTags.find(
        (t) => t.id === staticTag.id || `${t.attr}:${t.key.toLowerCase()}` === staticMapKey
      );
      if (existing) {
        onChange({
          ...verification,
          metaTags: verification.metaTags.map((tag) =>
            tag.id === existing.id ? { ...tag, enabled: false } : tag
          ),
        });
      } else {
        onChange({
          ...verification,
          metaTags: [...verification.metaTags, { ...staticTag, enabled: false }],
        });
      }
      return;
    }

    onChange({
      ...verification,
      metaTags: verification.metaTags.filter((tag) => tag.id !== id),
    });
  };

  const formatScriptSnippet = (script: VerificationScriptTag) => {
    const parts = ['<script'];
    if (script.async) parts.push('async');
    if (script.defer) parts.push('defer');
    parts.push(`src="${script.src}"`);
    if (script.crossOrigin) parts.push(`crossorigin="${script.crossOrigin}"`);
    if (script.extraAttrs) parts.push(script.extraAttrs);
    return `${parts.join(' ')}></script>`;
  };

  const handleAddScript = () => {
    setScriptError(null);
    if (externalScripts.length >= 10) {
      setScriptError('Maximum de 10 balises <script> externes atteint.');
      return;
    }

    let src = '';
    let asyncAttr = true;
    let deferAttr = false;
    let crossOrigin: '' | 'anonymous' | 'use-credentials' = '';
    let extraAttrs = '';

    if (scriptManualMode) {
      src = normalizeScriptHttpsUrl(scriptSrc);
      if (!src) {
        setScriptError(
          'Entrez une URL HTTPS valide commençant par https:// (ex. https://cdn.exemple.com/tag.js).'
        );
        return;
      }
      asyncAttr = scriptAsync;
      deferAttr = scriptDefer;
      extraAttrs = serializeSafeDataAttrs(scriptDataAttrs);
    } else {
      const parsed = parseExternalScriptTag(scriptPasteRaw);
      if (!parsed) {
        setScriptError(
          'Collez une balise externe valide du type <script async src="https://..."></script>. Pour des raisons de sécurité, seuls les scripts externes HTTPS sans code inline sont autorisés.'
        );
        return;
      }
      src = parsed.src;
      asyncAttr = parsed.async;
      deferAttr = parsed.defer;
      crossOrigin = parsed.crossOrigin;
      extraAttrs = parsed.extraAttrs;
    }

    const fallbackLabel = (() => {
      try {
        return new URL(src).hostname;
      } catch {
        return 'Script externe';
      }
    })();

    const nextScript: VerificationScriptTag = {
      id: `script-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: (scriptLabel.trim() || fallbackLabel).slice(0, 80),
      src,
      async: asyncAttr,
      defer: deferAttr,
      crossOrigin,
      extraAttrs,
      enabled: true,
    };

    onChange({
      ...verification,
      externalScripts: [...externalScripts, nextScript],
    });
    setScriptPasteRaw('');
    setScriptLabel('');
    setScriptSrc('');
    setScriptDataAttrs('');
    setScriptAsync(true);
    setScriptDefer(false);
  };

  const handleToggleScript = (id: string) => {
    onChange({
      ...verification,
      externalScripts: externalScripts.map((script) =>
        script.id === id ? { ...script, enabled: !script.enabled } : script
      ),
    });
  };

  const handleDeleteScript = (id: string) => {
    onChange({
      ...verification,
      externalScripts: externalScripts.filter((script) => script.id !== id),
    });
  };

  const staticOverrideIds = new Set<string>();
  const staticEntries = STATIC_INDEX_HTML_META_TAGS.map((staticTag) => {
    const staticMapKey = `${staticTag.attr}:${staticTag.key.toLowerCase()}`;
    const override = verification.metaTags.find(
      (t) => t.id === staticTag.id || `${t.attr}:${t.key.toLowerCase()}` === staticMapKey
    );
    if (override) staticOverrideIds.add(override.id);
    return {
      ...staticTag,
      enabled: override ? override.enabled : true,
      isStatic: true as const,
    };
  });
  const dynamicEntries = verification.metaTags
    .filter((t) => !staticOverrideIds.has(t.id))
    .map((t) => ({ ...t, isStatic: false as const }));
  const allDisplayedMetaTags = [...staticEntries, ...dynamicEntries];

  const activeCount = allDisplayedMetaTags.filter((t) => t.enabled).length;
  const activeScriptsCount = externalScripts.filter((s) => s.enabled).length;

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-xl border border-[#E4DFD5] bg-white space-y-4">
        <div className="flex items-start gap-2.5">
          <BadgeCheck
            className="w-5 h-5 shrink-0 mt-0.5"
            style={{ color: primaryColor }}
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-semibold text-[#1A1917]">
              Vérification de site & Publicités (Ads)
            </h3>
            <p className="text-xs text-[#5C5852] mt-0.5">
              Consultez, désactivez ou supprimez toutes vos balises <code className="font-mono">&lt;meta&gt;</code> et <code className="font-mono">&lt;script&gt;</code> (y compris ProfitOn), ainsi que votre ID Google AdSense.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[#FFF8EB] border border-[#C2841F]/35 text-[11px] text-[#6B4A10] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>À savoir :</strong> les balises ajoutées ici sont injectées dynamiquement dans le <code className="font-mono">&lt;head&gt;</code>. Les balises marquées <strong>Statique · index.html</strong> peuvent être désactivées/retirées du site en direct ci-dessous ; pour les effacer du HTML brut, demandez-le ici.
          </p>
        </div>

        {/* Add Meta Tag Card */}
        <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5] space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[#1A1917]">
              Ajouter une balise &lt;meta&gt; ({verification.metaTags.length}/20)
            </span>
            <button
              type="button"
              onClick={() => {
                setManualMode((prev) => !prev);
                setFormError(null);
              }}
              className="text-[11px] font-semibold underline hover:opacity-80"
              style={{ color: primaryColor }}
            >
              {manualMode ? 'Coller une balise HTML' : 'Saisie manuelle'}
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#1A1917] mb-1">
              Nom / plateforme (optionnel)
            </label>
            <input
              type="text"
              value={pasteLabel}
              onChange={(e) => setPasteLabel(e.target.value)}
              placeholder="Ex. Google AdSense, Pinterest, Meta Business..."
              maxLength={80}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
            />
          </div>

          {!manualMode ? (
            <div>
              <label className="block text-[11px] font-medium text-[#1A1917] mb-1">
                Coller la balise &lt;meta&gt; fournie par la plateforme
              </label>
              <textarea
                rows={2}
                value={pasteRaw}
                onChange={(e) => {
                  setPasteRaw(e.target.value);
                  setFormError(null);
                }}
                placeholder='<meta name="google-site-verification" content="votre_code_ici" />'
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PLATFORMS.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => {
                      setManualAttr(preset.attr);
                      setManualKey(preset.key);
                      setPasteLabel(preset.label);
                      setFormError(null);
                    }}
                    className="px-2 py-1 text-[11px] rounded-md bg-white border border-[#E4DFD5] hover:border-[#1A1917]/40 text-[#1A1917]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={manualAttr}
                  onChange={(e) => setManualAttr(e.target.value as VerificationMetaAttr)}
                  aria-label="Type d’attribut"
                  className="px-2 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                >
                  <option value="name">name</option>
                  <option value="property">property</option>
                </select>
                <input
                  type="text"
                  value={manualKey}
                  onChange={(e) => setManualKey(e.target.value)}
                  placeholder="google-site-verification"
                  className="col-span-2 px-3 py-2 text-xs font-mono bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                />
              </div>
              <input
                type="text"
                value={manualContent}
                onChange={(e) => setManualContent(e.target.value)}
                placeholder="Code de vérification (attribut content)"
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
              />
            </div>
          )}

          {formError && (
            <p className="text-[11px] text-[#B5482A] bg-[#FFF4F2] border border-[#B5482A]/30 rounded-lg px-2.5 py-2">
              {formError}
            </p>
          )}

          <button
            type="button"
            onClick={handleAddTag}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 transition-opacity"
            style={{ backgroundColor: primaryColor }}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ajouter la balise</span>
          </button>
        </div>

        {/* Configured Meta Tags List (includes static index.html tags like ProfitOn) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#1A1917]">
              Balises configurées ({activeCount} active{activeCount > 1 ? 's' : ''})
            </span>
          </div>

          {allDisplayedMetaTags.length === 0 ? (
            <p className="text-xs text-[#5C5852] p-3.5 rounded-lg border border-dashed border-[#E4DFD5] bg-[#FAF8F4] text-center">
              Aucune balise de vérification ajoutée pour le moment.
            </p>
          ) : (
            <div className="space-y-2">
              {allDisplayedMetaTags.map((tag) => {
                const snippet = formatMetaSnippet(tag);
                return (
                  <div
                    key={tag.id}
                    className={`p-3 rounded-lg border space-y-1.5 ${
                      tag.enabled
                        ? 'bg-white border-[#E4DFD5]'
                        : 'bg-[#FAF8F4] border-[#E4DFD5] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="text-xs font-semibold text-[#1A1917] truncate">
                          {tag.label}
                        </span>
                        {tag.isStatic && (
                          <span
                            className={`text-[10px] font-medium px-1.5 py-0.5 rounded border whitespace-nowrap ${
                              tag.enabled
                                ? 'bg-[#F1F8F5] border-[#1D5C42]/30 text-[#1D5C42]'
                                : 'bg-[#FFF4F2] border-[#B5482A]/30 text-[#B5482A]'
                            }`}
                          >
                            {tag.enabled ? 'Statique · index.html' : 'Retirée en direct · index.html'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleTag(tag.id)}
                          aria-label={tag.enabled ? 'Désactiver' : 'Réactiver'}
                          title={tag.enabled ? 'Désactiver' : 'Réactiver'}
                          className="p-1.5 rounded-md border border-[#E4DFD5] bg-white text-[#5C5852] hover:text-[#1A1917]"
                        >
                          {tag.enabled ? (
                            <Eye className="w-3.5 h-3.5 text-[#1D5C42]" aria-hidden="true" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(snippet, () => {
                              setCopiedId(tag.id);
                              window.setTimeout(
                                () => setCopiedId((curr) => (curr === tag.id ? null : curr)),
                                1800
                              );
                            })
                          }
                          aria-label="Copier la balise"
                          title="Copier la balise"
                          className="p-1.5 rounded-md border border-[#E4DFD5] bg-white text-[#5C5852] hover:text-[#1A1917]"
                        >
                          {copiedId === tag.id ? (
                            <Check className="w-3.5 h-3.5 text-[#1D5C42]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTag(tag.id)}
                          aria-label={
                            tag.isStatic ? 'Retirer la balise du site en direct' : 'Supprimer la balise'
                          }
                          title={
                            tag.isStatic
                              ? 'Retirer la balise du site en direct'
                              : 'Supprimer la balise'
                          }
                          className="p-1.5 rounded-md border border-[#E4DFD5] bg-white text-[#B5482A] hover:bg-[#FFF4F2]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <p
                      data-allow-copy="true"
                      className="text-[11px] font-mono text-[#5C5852] break-all bg-[#FAF8F4] px-2 py-1 rounded border border-[#E4DFD5]/70"
                    >
                      {snippet}
                    </p>
                    {tag.isStatic && !tag.enabled && (
                      <p className="text-[11px] text-[#B5482A]">
                        Désactivée pour les visiteurs en direct. Cliquez sur l’œil pour la réactiver, ou demandez sa suppression définitive d’<code className="font-mono">index.html</code> pour les robots sans JavaScript.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* External HTTPS Script Tags (Ads / Networks) */}
        <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5] space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1917]">
              <Code2 className="w-3.5 h-3.5" style={{ color: primaryColor }} aria-hidden="true" />
              <span>Balises &lt;script&gt; externes / Ads ({externalScripts.length}/10)</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setScriptManualMode((prev) => !prev);
                setScriptError(null);
              }}
              className="text-[11px] font-semibold underline hover:opacity-80"
              style={{ color: primaryColor }}
            >
              {scriptManualMode ? 'Coller une balise <script>' : 'Saisie manuelle'}
            </button>
          </div>

          <p className="text-[11px] text-[#5C5852]">
            Autorise vos balises publicitaires ou de mesure externes en HTTPS (<code className="font-mono">&lt;script src=&quot;https://...&quot;&gt;&lt;/script&gt;</code>, y compris les attributs <code className="font-mono">data-*</code>). Les scripts inline sont bloqués par sécurité.
          </p>

          <div>
            <label className="block text-[11px] font-medium text-[#1A1917] mb-1">
              Nom / régie publicitaire (optionnel)
            </label>
            <input
              type="text"
              value={scriptLabel}
              onChange={(e) => setScriptLabel(e.target.value)}
              placeholder="Ex. ProfitOn Ads, Adsterra, Analytics..."
              maxLength={80}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
            />
          </div>

          {!scriptManualMode ? (
            <div>
              <label className="block text-[11px] font-medium text-[#1A1917] mb-1">
                Coller la balise &lt;script&gt; externe
              </label>
              <textarea
                rows={2}
                value={scriptPasteRaw}
                onChange={(e) => {
                  setScriptPasteRaw(e.target.value);
                  setScriptError(null);
                }}
                placeholder='<script async src="https://cdn.exemple.com/tag.js" data-zone="12345"></script>'
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-medium text-[#1A1917] mb-1">
                  URL du script (HTTPS uniquement)
                </label>
                <input
                  type="url"
                  value={scriptSrc}
                  onChange={(e) => {
                    setScriptSrc(e.target.value);
                    setScriptError(null);
                  }}
                  placeholder="https://cdn.exemple.com/tag.js"
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#1A1917] mb-1">
                  Attributs data-* optionnels
                </label>
                <input
                  type="text"
                  value={scriptDataAttrs}
                  onChange={(e) => setScriptDataAttrs(e.target.value)}
                  placeholder='data-zone="12345" data-cfasync="false"'
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
                />
              </div>
              <div className="flex items-center gap-4 text-[11px] text-[#1A1917]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scriptAsync}
                    onChange={(e) => setScriptAsync(e.target.checked)}
                    className="accent-[#163B70]"
                  />
                  <span>async</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scriptDefer}
                    onChange={(e) => setScriptDefer(e.target.checked)}
                    className="accent-[#163B70]"
                  />
                  <span>defer</span>
                </label>
              </div>
            </div>
          )}

          {scriptError && (
            <p className="text-[11px] text-[#B5482A] bg-[#FFF4F2] border border-[#B5482A]/30 rounded-lg px-2.5 py-2">
              {scriptError}
            </p>
          )}

          <button
            type="button"
            onClick={handleAddScript}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 transition-opacity"
            style={{ backgroundColor: primaryColor }}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ajouter la balise script</span>
          </button>

          {externalScripts.length > 0 && (
            <div className="space-y-2 pt-1">
              <span className="block text-[11px] font-semibold text-[#1A1917]">
                Scripts configurés ({activeScriptsCount} actif{activeScriptsCount > 1 ? 's' : ''})
              </span>
              {externalScripts.map((script) => {
                const snippet = formatScriptSnippet(script);
                return (
                  <div
                    key={script.id}
                    className={`p-3 rounded-lg border space-y-1.5 ${
                      script.enabled
                        ? 'bg-white border-[#E4DFD5]'
                        : 'bg-[#FAF8F4] border-[#E4DFD5] opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1A1917] truncate">
                        {script.label}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleScript(script.id)}
                          aria-label={script.enabled ? 'Désactiver' : 'Activer'}
                          title={script.enabled ? 'Désactiver' : 'Activer'}
                          className="p-1.5 rounded-md border border-[#E4DFD5] bg-white text-[#5C5852] hover:text-[#1A1917]"
                        >
                          {script.enabled ? (
                            <Eye className="w-3.5 h-3.5 text-[#1D5C42]" aria-hidden="true" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(snippet, () => {
                              setCopiedId(script.id);
                              window.setTimeout(
                                () => setCopiedId((curr) => (curr === script.id ? null : curr)),
                                1800
                              );
                            })
                          }
                          aria-label="Copier la balise"
                          title="Copier la balise"
                          className="p-1.5 rounded-md border border-[#E4DFD5] bg-white text-[#5C5852] hover:text-[#1A1917]"
                        >
                          {copiedId === script.id ? (
                            <Check className="w-3.5 h-3.5 text-[#1D5C42]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteScript(script.id)}
                          aria-label="Supprimer la balise"
                          title="Supprimer la balise"
                          className="p-1.5 rounded-md border border-[#E4DFD5] bg-white text-[#B5482A] hover:bg-[#FFF4F2]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <p
                      data-allow-copy="true"
                      className="text-[11px] font-mono text-[#5C5852] break-all bg-[#FAF8F4] px-2 py-1 rounded border border-[#E4DFD5]/70"
                    >
                      {snippet}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Google AdSense Publisher ID */}
        <div className="p-3.5 rounded-xl bg-white border border-[#E4DFD5] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1917]">
              <ShieldCheck className="w-4 h-4" style={{ color: primaryColor }} aria-hidden="true" />
              <span>Google AdSense (optionnel)</span>
            </div>
            {verification.adsenseClientId.trim() !== '' && (
              <button
                type="button"
                onClick={() => onChange({ ...verification, adsenseClientId: '' })}
                aria-label="Supprimer AdSense"
                title="Supprimer AdSense"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-[#E4DFD5] bg-white text-[#B5482A] hover:bg-[#FFF4F2]"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
                <span>Supprimer</span>
              </button>
            )}
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#1A1917] mb-1">
              Identifiant éditeur AdSense (<code className="font-mono">ca-pub-...</code>)
            </label>
            <input
              type="text"
              value={verification.adsenseClientId}
              onChange={(e) => {
                const raw = e.target.value;
                const extracted = normalizeAdsenseClientId(raw);
                onChange({
                  ...verification,
                  adsenseClientId: extracted || raw.trim().slice(0, 40),
                });
              }}
              placeholder="ca-pub-1234567890123456"
              className="w-full px-3 py-2 text-xs font-mono bg-[#FAF8F4] border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
            />
            {adsenseHasInvalidInput ? (
              <p className="text-[11px] text-[#B5482A] mt-1">
                Format attendu : <code className="font-mono">ca-pub-</code> suivi de 10 à 20 chiffres.
              </p>
            ) : (
              <p className="text-[11px] text-[#5C5852] mt-1">
                Vous pouvez coller directement l’ID ou le script AdSense : seul l’ID sécurisé <code className="font-mono">ca-pub-...</code> est extrait pour charger le script officiel Google.
              </p>
            )}
          </div>
        </div>

        {/* ads.txt Draft / Reference */}
        <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E4DFD5] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1917]">
              <FileText className="w-3.5 h-3.5" style={{ color: primaryColor }} aria-hidden="true" />
              <span>Brouillon ads.txt (optionnel)</span>
            </div>
            {verification.adsTxtDraft.trim() && (
              <button
                type="button"
                onClick={() =>
                  copyText(verification.adsTxtDraft, () => {
                    setCopiedAdsTxt(true);
                    window.setTimeout(() => setCopiedAdsTxt(false), 1800);
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
                style={{ color: primaryColor }}
              >
                {copiedAdsTxt ? (
                  <Check className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Copy className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{copiedAdsTxt ? 'Copié' : 'Copier'}</span>
              </button>
            )}
          </div>
          <textarea
            rows={3}
            value={verification.adsTxtDraft}
            onChange={(e) =>
              onChange({
                ...verification,
                adsTxtDraft: e.target.value.slice(0, 4000),
              })
            }
            placeholder="google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0"
            className="w-full px-3 py-2 text-[11px] font-mono bg-white border border-[#E4DFD5] rounded-lg focus:outline-none focus:border-[#163B70]"
          />
          <p className="text-[11px] text-[#5C5852]">
            Gardez vos lignes <code className="font-mono">ads.txt</code> ici pour référence. Pour qu’elles soient lues par les régies à la racine (<code className="font-mono">/ads.txt</code>), elles doivent être placées dans <code className="font-mono">public/ads.txt</code> puis republiées.
          </p>
        </div>
      </div>

      <div className="pt-1">{cloudControls}</div>
    </div>
  );
}
