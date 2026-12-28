import React, { useState, useEffect } from 'react';
import { Copy, Check, Search, X, ArrowRightLeft } from 'lucide-react';
import { DocArticle } from '../../types/structuralab';

interface DocumentationViewProps {
  docs: DocArticle[];
  initialSelectedId?: string | null;
  onNotify: (message: string, tone?: 'success' | 'warning' | 'info') => void;
}

export const DocumentationView: React.FC<DocumentationViewProps> = ({
  docs,
  initialSelectedId,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | DocArticle['category']>('all');
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId ?? null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Quick SI converter state
  const [mpaInput, setMpaInput] = useState(5.38);

  useEffect(() => {
    if (initialSelectedId) setSelectedId(initialSelectedId);
  }, [initialSelectedId]);

  const categories: ('all' | DocArticle['category'])[] = [
    'all',
    'FORMULATIONS',
    'CONVENTIONS SI',
    'SDK PLUGINS',
    'VALIDATION',
    'SCHÉMAS HDF5',
  ];

  const filtered = docs.filter((d) => {
    const matchCat = categoryFilter === 'all' ? true : d.category === categoryFilter;
    const q = query.trim().toLowerCase();
    const matchQ = q
      ? d.title.toLowerCase().includes(q) ||
        d.excerpt.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      : true;
    return matchCat && matchQ;
  });

  const selected = docs.find((d) => d.id === selectedId) ?? null;

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    onNotify('Extrait copié dans le presse-papiers.', 'success');
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Search + Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une formulation, convention, API…"
            className="w-full pl-9 pr-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-[13px] focus:outline-2"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded text-[11.5px] font-mono whitespace-nowrap transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {cat === 'all' ? 'TOUT' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Stitch 3-Column Documentation Card Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filtered.map((doc) => {
          const isSelected = selected?.id === doc.id;
          return (
            <article
              key={doc.id}
              onClick={() => setSelectedId(doc.id)}
              className={`p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border flex flex-col gap-2 cursor-pointer transition-colors ${
                isSelected
                  ? 'border-light-primary dark:border-dark-primary'
                  : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60 dark:hover:border-dark-primary/60'
              }`}
            >
              <span className="font-mono text-[11.5px] text-light-primary dark:text-dark-primary">
                {doc.category}
              </span>
              <h2 className="font-headline text-[16px] font-semibold leading-snug">
                {doc.title}
              </h2>
              <p className="font-body text-[12.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {doc.excerpt}
              </p>
              <div className="mt-auto pt-3 flex items-center justify-between text-[11.5px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>
                  {doc.readTime} · {doc.version}
                </span>
                <span className="text-light-primary dark:text-dark-primary">Lire →</span>
              </div>
            </article>
          );
        })}
      </section>

      {/* Full Technical Reader Panel */}
      {selected && (
        <article className="p-6 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <div className="font-mono text-[11.5px] text-light-primary dark:text-dark-primary">
                {selected.category} · {selected.version} · Mis à jour le {selected.updatedAt}
              </div>
              <h2 className="mt-1 font-headline text-[20px] font-semibold">{selected.title}</h2>
            </div>
            <button
              type="button"
              aria-label="Fermer l’article"
              onClick={() => setSelectedId(null)}
              className="p-1.5 rounded hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col gap-5">
            {selected.sections.map((sec, idx) => (
              <section key={idx} className="flex flex-col gap-2">
                <h3 className="font-headline text-[15px] font-semibold">{sec.heading}</h3>
                <p className="text-[13.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-3xl">
                  {sec.body}
                </p>
                {sec.equation && (
                  <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px] overflow-x-auto max-w-3xl">
                    {sec.equation}
                  </div>
                )}
                {sec.code && (
                  <div className="relative max-w-3xl">
                    <button
                      type="button"
                      onClick={() => handleCopy(`${selected.id}-${idx}`, sec.code!)}
                      className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 px-2 py-1 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] cursor-pointer"
                    >
                      {copiedKey === `${selected.id}-${idx}` ? (
                        <>
                          <Check className="w-3 h-3 text-light-success dark:text-dark-success" />
                          <span>Copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copier</span>
                        </>
                      )}
                    </button>
                    <pre className="p-4 pr-20 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] leading-relaxed overflow-x-auto">
                      {sec.code}
                    </pre>
                  </div>
                )}
              </section>
            ))}
          </div>
        </article>
      )}

      {/* Compact SI Unit Converter Utility */}
      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-light-primary dark:text-dark-primary" />
          <h2 className="font-headline text-[15px] font-semibold">
            Convertisseur rapide de contraintes SI
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end font-mono text-[12.5px] tabular-nums">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Entrée (MPa)
            </span>
            <input
              type="number"
              step="0.01"
              value={mpaInput}
              onChange={(e) => setMpaInput(Number(e.target.value))}
              className="px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
            />
          </label>
          <div className="p-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <span className="block text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Pa (SI Strict)</span>
            <span className="font-semibold">{(mpaInput * 1e6).toLocaleString('fr-FR')} Pa</span>
          </div>
          <div className="p-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <span className="block text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">kPa</span>
            <span className="font-semibold">{(mpaInput * 1000).toLocaleString('fr-FR')} kPa</span>
          </div>
          <div className="p-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <span className="block text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">psi (Impérial)</span>
            <span className="font-semibold">{(mpaInput * 145.0377).toFixed(2)} psi</span>
          </div>
        </div>
      </section>
    </div>
  );
};
