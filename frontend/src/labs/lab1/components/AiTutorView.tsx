import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Globe,
  Loader2,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  LibraryDocument,
  SolverResult,
  StructuralModel,
  TutorMessage,
} from '../types';
import { buildSolverContextSummary, getMaterial, getSection } from '../lib/structuralSolver';
import { StatusBadge } from './Badges';

interface AiTutorViewProps {
  model: StructuralModel;
  result: SolverResult;
  runNumber: number;
  attachedDoc: LibraryDocument | null;
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
  onDetachDoc: () => void;
  onOpenLibrary: () => void;
  onReturnToLab: () => void;
}

const QUICK_PROMPTS = [
  'Vérifier le taux de travail de l’acier S355',
  'Expliquer le lien entre effort tranchant et moment',
  'Comparer avec un appui simple (articulation)',
];

function nowTimeString(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function AiTutorView({
  model,
  result,
  runNumber,
  attachedDoc,
  pendingPrompt,
  onClearPendingPrompt,
  onDetachDoc,
  onOpenLibrary,
  onReturnToLab,
}: AiTutorViewProps) {
  const section = getSection(model.sectionId);
  const material = getMaterial(model.materialId);

  const initialMessages = useMemo<TutorMessage[]>(() => {
    const peakMoment = result.maxMomentSignedKNm.toFixed(1);
    const maxShear = result.maxShearKN.toFixed(1);
    const maxDefl = result.maxDeflectionMm.toFixed(1);
    const lambda = result.bucklingFactor.toFixed(2);
    const util = result.utilizationRatioPct.toFixed(1);

    return [
      {
        id: 'seed-user',
        role: 'user',
        timestamp: '15:48',
        text: `Pourquoi le moment fléchissant maximal (${peakMoment} kN·m) se situe-t-il près de ${result.maxMomentNodeOrMember}, et à quel point cette structure en ${section.name} (${material.name}) est-elle proche du flambement ?`,
      },
      {
        id: 'seed-assistant',
        role: 'assistant',
        timestamp: '15:48',
        contextLabel: `À partir du calcul n° ${runNumber} · ${model.code}`,
        text:
          result.status === 'unstable'
            ? `Le calcul a détecté un problème de stabilité pour ${model.code} : la structure peut bouger librement. Avant de regarder les contraintes ou le flambement, bloquez le déplacement horizontal (Ux) sur au moins un appui, ou réduisez les articulations internes qui transmettent mal les moments.`
            : `Les poutres B1 et B2 sont continues au niveau du poteau intérieur N5 : elles tournent ensemble, ce qui concentre la courbure au-dessus de l’appui intérieur. Avec les charges actuelles, la section ${section.name} atteint ${util} % de la limite d’élasticité de l’acier ${material.name}, avec une flèche maximale δz = ${maxDefl} mm (L/${result.maxDeflectionSpanRatio}).`,
        equations: [
          {
            label: 'Courbure d’une poutre (Euler-Bernoulli) :',
            formula: 'κ(x) = Mz(x) / (E · Iy)',
            value: `Mz,max = ${peakMoment} kN·m (calcul n° ${runNumber}) · Vy = ${maxShear} kN`,
          },
          {
            label: 'Marge avant flambement :',
            formula: 'λcr = Pcr / Papplied',
            value:
              result.status === 'unstable'
                ? 'λcr = sans objet (structure instable)'
                : `λcr = ${lambda} > 1,0 (${result.bucklingFactor >= 2 ? 'stable' : 'élancement à surveiller'})`,
          },
        ],
        hints: [
          'Comparez le moment d’une poutre continue et d’une poutre sur appuis simples (-qL²/8 contre +qL²/8).',
          `Observez l’effort de compression maximal (N = -${result.maxAxialCompressionKN.toFixed(1)} kN) dans les poteaux intérieurs.`,
          'Essayez une section IPE 330 ou une articulation au nœud N5 dans la comparaison de scénarios.',
        ],
        citations: ['EN 1993-1-1 §6.2.5', 'Timoshenko — Elastic Stability'],
      },
    ];
  }, [model.code, section.name, material.name, result, runNumber]);

  const [messages, setMessages] = useState<TutorMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [activeHintsByMsg, setActiveHintsByMsg] = useState<Record<string, number>>({
    'seed-assistant': 0,
  });
  const endRef = useRef<HTMLDivElement | null>(null);
  const submittedPendingRef = useRef<string | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, loading]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorBanner(null);
    setInput('');
    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      timestamp: nowTimeString(),
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          contextSummary: buildSolverContextSummary(model, result),
          citedDocument: attachedDoc
            ? {
                code: attachedDoc.code,
                title: attachedDoc.title,
                previewSection: attachedDoc.previewSection,
                equationFormula: attachedDoc.equationFormula,
              }
            : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof data?.error === 'string'
            ? data.error
            : `Tutor request failed with status ${res.status}.`;
        setErrorBanner(msg);
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            timestamp: nowTimeString(),
            text: msg,
            error: true,
          },
        ]);
        return;
      }

      const aiMsgId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          role: 'assistant',
          timestamp: nowTimeString(),
          contextLabel: `À partir du calcul n° ${runNumber} · ${model.code}`,
          text: String(data.explanation || 'Le tuteur n’a renvoyé aucune explication.'),
          equations: Array.isArray(data.equations) ? data.equations : [],
          hints: Array.isArray(data.hints) ? data.hints : [],
          citations: Array.isArray(data.citations) ? data.citations : [],
          webSources: Array.isArray(data.webSources)
            ? data.webSources.filter(
                (s: unknown): s is { title: string; url: string } =>
                  typeof s === 'object' && s !== null && typeof (s as { url?: unknown }).url === 'string' && /^https?:\/\//i.test((s as { url: string }).url),
              )
            : [],
          webSearched: data.webSearched === true,
        },
      ]);
      setActiveHintsByMsg((prev) => ({ ...prev, [aiMsgId]: 0 }));
    } catch {
      const msg = 'Impossible de joindre le tuteur pour le moment. Vérifiez votre connexion, puis réessayez.';
      setErrorBanner(msg);
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          timestamp: nowTimeString(),
          text: msg,
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && pendingPrompt !== submittedPendingRef.current) {
      submittedPendingRef.current = pendingPrompt;
      onClearPendingPrompt();
      void sendQuestion(pendingPrompt);
    }
  }, [pendingPrompt]);

  const badgeVariant =
    result.status === 'unstable' || result.status === 'error'
      ? 'error'
      : result.status === 'warning'
      ? 'warning'
      : 'success';

  const badgeLabel =
    result.status === 'unstable'
      ? 'Instable'
      : result.status === 'warning'
      ? 'Limites à vérifier'
      : 'Convergé';

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Tutor Role & Integrity Banner */}
      <section className="px-4 lg:px-6 py-3 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge variant="ai" label="Tuteur IA · il explique, il ne calcule pas" />
          <p className="text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tous les chiffres viennent du moteur de calcul du laboratoire. Le tuteur les explique en s’appuyant sur la bibliothèque et, quand c’est utile, sur des sources web vérifiables.
          </p>
        </div>

        <span className="font-mono text-[11.5px] text-light-primary dark:text-dark-primary whitespace-nowrap">
          Calcul n° {runNumber} · résultats synchronisés
        </span>
      </section>

      {/* Main Split: Conversation (8 cols) + Verified Experiment Context (4 cols) */}
      <main className="flex-1 grid grid-cols-1 xl:grid-cols-12">
        {/* Conversation & Equations Area */}
        <section className="xl:col-span-8 flex flex-col justify-between p-4 lg:p-6 gap-5">
          <div className="flex flex-col gap-4">
            {messages.map((msg) =>
              msg.role === 'user' ? (
                <div
                  key={msg.id}
                  className="flex flex-col gap-1.5 self-end max-w-2xl p-4 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-title text-xs font-semibold text-light-primary dark:text-dark-primary">
                      Dr. Elena Vance
                    </span>
                    <span className="font-mono text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {msg.timestamp}
                    </span>
                  </div>
                  <p className="text-[14px] text-light-on-surface dark:text-dark-on-surface leading-relaxed">
                    {msg.text}
                  </p>
                </div>
              ) : (
                <article
                  key={msg.id}
                  className={`flex flex-col gap-4 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border ${
                    msg.error
                      ? 'border-light-error/50 dark:border-dark-error/50'
                      : 'border-light-secondary/45 dark:border-dark-secondary/45'
                  }`}
                >
                  <header className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
                    <div className="flex items-center gap-2">
                      {msg.error ? (
                        <AlertCircle className="w-4 h-4 text-light-error dark:text-dark-error" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-light-secondary dark:text-dark-secondary" />
                      )}
                      <span
                        className={`font-title text-[13.5px] font-semibold ${
                          msg.error
                            ? 'text-light-error dark:text-dark-error'
                            : 'text-light-secondary dark:text-dark-secondary'
                        }`}
                      >
                        {msg.error ? 'Le tuteur est momentanément indisponible' : 'Explication du tuteur'}
                      </span>
                    </div>
                    <span className="font-mono text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {msg.contextLabel || msg.timestamp}
                    </span>
                  </header>

                  <p className="text-[14px] text-light-on-surface dark:text-dark-on-surface max-w-prose leading-relaxed whitespace-pre-wrap">
                    {msg.text}
                  </p>

                  {msg.equations && msg.equations.length > 0 && (
                    <div className="p-4 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
                      <span className="font-title text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Formules utilisées et valeurs du calcul
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-[12px]">
                        {msg.equations.map((eq, idx) => (
                          <div key={idx} className="flex flex-col gap-1">
                            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {eq.label}
                            </span>
                            <span className="text-light-primary dark:text-dark-primary font-semibold text-[12.5px]">
                              {eq.formula}
                            </span>
                            <span className="text-light-on-surface dark:text-dark-on-surface tabular-nums">
                              {eq.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.hints && msg.hints.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="font-title text-[12px] font-semibold text-light-secondary dark:text-dark-secondary">
                        Indices pour réfléchir pas à pas
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        {msg.hints.slice(0, 3).map((hint, idx) => {
                          const unlockedIdx = activeHintsByMsg[msg.id] ?? 0;
                          const isUnlocked = idx <= unlockedIdx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setActiveHintsByMsg((prev) => ({
                                  ...prev,
                                  [msg.id]: Math.max(prev[msg.id] ?? 0, idx),
                                }))
                              }
                              className={`text-left p-3 rounded-md border flex flex-col gap-1 transition-colors cursor-pointer ${
                                isUnlocked
                                  ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high border-light-secondary/50 dark:border-dark-secondary/50'
                                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-light-secondary dark:hover:border-dark-secondary'
                              }`}
                            >
                              <span
                                className={`font-mono text-[11.5px] font-medium ${
                                  isUnlocked
                                    ? 'text-light-secondary dark:text-dark-secondary'
                                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                }`}
                              >
                                Indice {idx + 1} · {isUnlocked ? 'affiché' : 'cliquer pour révéler'}
                              </span>
                              <span
                                className={`text-[12.5px] leading-snug ${
                                  isUnlocked
                                    ? 'text-light-on-surface dark:text-dark-on-surface'
                                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant blur-[2px] select-none'
                                }`}
                              >
                                {hint}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <BookOpen className="w-3.5 h-3.5" /> Bibliothèque :
                      </span>
                      {msg.citations.map((cite, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={onOpenLibrary}
                          className="px-2.5 py-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                        >
                          [{idx + 1}] {cite}
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.webSources && msg.webSources.length > 0 && (
                    <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <Globe className="w-3.5 h-3.5" /> Sources web consultées pour cette réponse :
                      </span>
                      <ul className="flex flex-col gap-1">
                        {msg.webSources.map((src, idx) => (
                          <li key={`${src.url}-${idx}`}>
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[12.5px] text-light-primary dark:text-dark-primary hover:underline"
                            >
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                              <span>{src.title}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                      <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Liens vérifiés automatiquement depuis la recherche du tuteur — recoupez toujours une valeur importante avec votre cours ou la norme.
                      </span>
                    </div>
                  )}
                </article>
              )
            )}

            {loading && (
              <div className="flex items-center gap-2.5 p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-secondary/45 dark:border-dark-secondary/45 text-sm text-light-secondary dark:text-dark-secondary">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Le tuteur lit vos résultats et vérifie ses sources…</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Prompt Input Dock */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="flex flex-col gap-3 p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
          >
            {errorBanner && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-light-error-container/75 dark:bg-dark-error-container/45 text-light-on-error-container dark:text-dark-error text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorBanner}</span>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendQuestion(prompt)}
                  className="px-2.5 py-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant text-xs font-medium hover:border-light-secondary dark:hover:border-dark-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                placeholder={`Posez une question sur le calcul n° ${runNumber} : résultats, formules, hypothèses…`}
                aria-label="Poser une question au tuteur IA"
                className="flex-1 min-w-0 px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-1 focus:ring-light-secondary dark:focus:ring-dark-secondary"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-[13px] font-medium hover:opacity-90 disabled:opacity-50 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Demander au tuteur</span>
              </button>
            </div>
          </form>
        </section>

        {/* Right Verified Experiment Context Sidebar (4 cols) */}
        <aside
          aria-label="Résultats du calcul en cours"
          className="xl:col-span-4 bg-light-surface-container-low dark:bg-dark-surface-container-low border-t xl:border-t-0 xl:border-l border-light-outline-variant dark:border-dark-outline-variant p-4 lg:p-6 flex flex-col gap-5"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Résultats du calcul en cours
            </h2>
            <StatusBadge variant={badgeVariant} label={badgeLabel} />
          </div>

          <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2.5">
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
              {model.code} · Calcul n° {runNumber}
            </span>
            <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              {model.name} — {section.name} ({material.name})
            </span>
            <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs">
              <div className="flex flex-col">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Moment max. Mz
                </span>
                <span className="tabular-nums font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {result.maxMomentSignedKNm.toFixed(1)} kN·m
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Tranchant max. Vy
                </span>
                <span className="tabular-nums font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {result.maxShearKN.toFixed(1)} kN
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Flèche max. δz
                </span>
                <span className="tabular-nums font-semibold text-light-success dark:text-dark-success">
                  {result.maxDeflectionMm.toFixed(1)} mm
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Flambement λcr
                </span>
                <span className="tabular-nums font-semibold text-light-success dark:text-dark-success">
                  {result.bucklingFactor.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {attachedDoc && (
            <div className="p-3.5 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-secondary/50 dark:border-dark-secondary/50 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-light-secondary dark:text-dark-secondary">
                  Document joint depuis la bibliothèque
                </span>
                <button
                  type="button"
                  onClick={onDetachDoc}
                  aria-label="Retirer le document joint"
                  className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                {attachedDoc.code}: {attachedDoc.previewTitle}
              </span>
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
                {attachedDoc.equationFormula}
              </span>
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <h3 className="font-title text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Références utiles de la bibliothèque
            </h3>
            <button
              type="button"
              onClick={onOpenLibrary}
              className="text-left p-3.5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary flex flex-col gap-1 transition-colors cursor-pointer"
            >
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                EN 1993-1-1: Eurocode 3
              </span>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Section 6.2.5 — résistance au moment fléchissant des sections IPE laminées de classe 1.
              </p>
            </button>
            <button
              type="button"
              onClick={onOpenLibrary}
              className="text-left p-3.5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary flex flex-col gap-1 transition-colors cursor-pointer"
            >
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Timoshenko — Elastic Stability
              </span>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Facteur de charge critique λcr au flambement pour les portiques bloqués latéralement.
              </p>
            </button>
          </div>

          <button
            type="button"
            onClick={onReturnToLab}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour au laboratoire de structures</span>
          </button>
        </aside>
      </main>
    </div>
  );
}
