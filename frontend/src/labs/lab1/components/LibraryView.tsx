import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Quote,
  Sparkles,
} from 'lucide-react';
import type { LibraryDocument } from '../types';

type CategoryFilter = 'all' | 'papers' | 'standards' | 'docs' | 'notes';

interface LibraryViewProps {
  documents: LibraryDocument[];
  searchQuery: string;
  activeProjectCode: string;
  citedIds: string[];
  onCiteDocument: (doc: LibraryDocument) => void;
  onExplainWithTutor: (doc: LibraryDocument) => void;
}

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All Sources' },
  { id: 'papers', label: 'Research Papers' },
  { id: 'standards', label: 'Books & Standards' },
  { id: 'docs', label: 'Technical Docs' },
  { id: 'notes', label: 'Lab Notes' },
];

export function LibraryView({
  documents,
  searchQuery,
  activeProjectCode,
  citedIds,
  onCiteDocument,
  onExplainWithTutor,
}: LibraryViewProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(documents[0]?.id ?? '');
  const [copiedBibtex, setCopiedBibtex] = useState(false);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (category !== 'all' && doc.category !== category) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.code.toLowerCase().includes(q) ||
        doc.source.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [documents, category, searchQuery]);

  const selectedDoc =
    filteredDocs.find((d) => d.id === selectedId) ?? filteredDocs[0] ?? null;

  const handleCopyBibtex = async (bibtex: string) => {
    try {
      await navigator.clipboard.writeText(bibtex);
      setCopiedBibtex(true);
      window.setTimeout(() => setCopiedBibtex(false), 1800);
    } catch {
      setCopiedBibtex(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Filter & Category Bar */}
      <section className="px-4 lg:px-6 py-3 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Document categories"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.id)}
                className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {documents.length} Reference Sources
        </span>
      </section>

      {/* Main Split: Catalog List (7 cols) + Document Preview & Citations (5 cols) */}
      <main className="flex-1 grid grid-cols-1 xl:grid-cols-12">
        {/* Left Catalog List */}
        <section className="xl:col-span-7 p-4 lg:p-6 flex flex-col gap-4 border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface">
              Knowledge Repository
            </h1>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {filteredDocs.length} {filteredDocs.length === 1 ? 'source' : 'sources'} · Sorted by Relevance
            </span>
          </div>

          {filteredDocs.length === 0 ? (
            <div className="p-8 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center justify-center gap-2 text-center">
              <FileText className="w-6 h-6 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
              <p className="text-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                No matching standards, papers, or notes found.
              </p>
              <button
                type="button"
                onClick={() => setCategory('all')}
                className="text-xs font-medium text-light-primary dark:text-dark-primary hover:underline"
              >
                Reset category filter
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredDocs.map((doc) => {
                const isSelected = selectedDoc?.id === doc.id;
                const isCited = citedIds.includes(doc.id);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedId(doc.id)}
                    className={`w-full text-left p-4 rounded-md border flex flex-col gap-2 transition-colors ${
                      isSelected
                        ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
                        {doc.categoryLabel} · {doc.code}
                      </span>
                      <span
                        className={`font-mono text-xs whitespace-nowrap ${
                          isCited || doc.verified
                            ? 'text-light-success dark:text-dark-success'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {isCited
                          ? `Cited in ${activeProjectCode}`
                          : doc.verified
                          ? 'Verified Source'
                          : doc.meta}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface leading-snug">
                      {doc.title}
                    </h2>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                      {doc.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span>{doc.source}</span>
                      <span>·</span>
                      <span>{doc.meta}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Document Preview & Citation Metadata */}
        <aside
          aria-label="Document preview and citation metadata"
          className="xl:col-span-5 bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 lg:p-6 flex flex-col gap-5"
        >
          {selectedDoc ? (
            <>
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
                  DOCUMENT PREVIEW
                </span>
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {selectedDoc.previewSection}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <h2 className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {selectedDoc.previewTitle}
                </h2>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {selectedDoc.previewBody}
                </p>
              </div>

              {/* Extracted Equation Block */}
              <div className="p-3.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5 font-mono text-xs">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {selectedDoc.equationLabel}
                </span>
                <span className="text-sm text-light-primary dark:text-dark-primary font-semibold">
                  {selectedDoc.equationFormula}
                </span>
                <span className="text-light-on-surface dark:text-dark-on-surface">
                  {selectedDoc.equationExample}
                </span>
              </div>

              {/* Citation Metadata */}
              <div className="p-3.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-light-on-surface dark:text-dark-on-surface">
                    Citation Metadata (BibTeX / Reference)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyBibtex(selectedDoc.bibtex)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                  >
                    {copiedBibtex ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant break-all leading-relaxed">
                  {selectedDoc.bibtex}
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onCiteDocument(selectedDoc)}
                  className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  {citedIds.includes(selectedDoc.id) ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Quote className="w-4 h-4" />
                  )}
                  <span>
                    {citedIds.includes(selectedDoc.id)
                      ? `Cited in ${activeProjectCode}`
                      : 'Cite in Project'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onExplainWithTutor(selectedDoc)}
                  className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-[13px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Explain with AI Tutor</span>
                </button>
              </div>
            </>
          ) : (
            <div className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Select a document from the repository to inspect equations and citation metadata.
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
