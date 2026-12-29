import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { makeErrorEnvelope } from './beamContract.ts';

export interface ScientificSheet {
  documentId: string;
  anchors: string[];
  content: string;
}

const KNOWN_SHEET_FILES = [
  'beam_ss_point_centre.md',
  'beam_ss_uniform_load.md',
  'beam_cantilever_point_end.md',
  'beam_cantilever_uniform_load.md',
];

export function loadScientificSheets(rootDir: string): ScientificSheet[] {
  const dir = path.join(rootDir, 'bibliotheque', 'fiches_scientifiques');
  const sheets: ScientificSheet[] = [];

  for (const filename of KNOWN_SHEET_FILES) {
    const filePath = path.join(dir, filename);
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, 'utf8');
    const idMatch = raw.match(/^document_id:\s*(\S+)/m);
    const documentId = idMatch ? idMatch[1] : filename.replace(/\.md$/, '');
    const anchorMatches = Array.from(raw.matchAll(/^##\s+([a-z0-9_]+)\s+[—-]/gm)).map((m) => m[1]);
    sheets.push({
      documentId,
      anchors: anchorMatches.length > 0 ? anchorMatches : ['model', 'reactions', 'internal_forces', 'deflection'],
      content: raw.slice(0, 2600),
    });
  }
  return sheets;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidSimulationResultShape(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value)) return false;
  if (value.schema_version !== '1.0' || typeof value.simulation_id !== 'string' || value.simulation_id.length === 0) {
    return false;
  }
  if (value.status === 'error') {
    return (
      isRecord(value.error) &&
      typeof value.error.code === 'string' &&
      typeof value.error.message === 'string' &&
      value.error.message.length > 0
    );
  }
  if (value.status === 'ok') {
    return (
      isRecord(value.model) &&
      isRecord(value.units) &&
      Array.isArray(value.reactions) &&
      isRecord(value.diagrams) &&
      isRecord(value.extrema) &&
      isRecord(value.validation)
    );
  }
  return false;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export interface WebSource {
  title: string;
  url: string;
}

/**
 * Extrait les sources web réellement citées par Google Search grounding
 * (annotations url_citation des étapes model_output de l’interaction).
 * Défense en profondeur : on ne fait confiance qu’aux URL http(s) explicites,
 * on déduplique par URL et on plafonne le nombre de sources. Si le format
 * renvoyé par le SDK évolue, cette fonction renvoie simplement [] et la
 * réponse du tuteur reste fonctionnelle sans sources web.
 */
export function extractWebSources(interaction: unknown): WebSource[] {
  const sources: WebSource[] = [];
  const seen = new Set<string>();
  const steps = isRecord(interaction) && Array.isArray(interaction.steps) ? interaction.steps : [];
  for (const step of steps) {
    if (!isRecord(step) || step.type !== 'model_output' || !Array.isArray(step.content)) continue;
    for (const block of step.content) {
      if (!isRecord(block) || block.type !== 'text' || !Array.isArray(block.annotations)) continue;
      for (const ann of block.annotations) {
        if (!isRecord(ann) || ann.type !== 'url_citation') continue;
        const url = typeof ann.url === 'string' ? ann.url.trim() : '';
        if (!/^https?:\/\//i.test(url) || seen.has(url)) continue;
        seen.add(url);
        const title = typeof ann.title === 'string' && ann.title.trim().length > 0 ? ann.title.trim() : url;
        sources.push({ title, url });
        if (sources.length >= 6) return sources;
      }
    }
  }
  return sources;
}

/** Indique si le modèle a réellement exécuté au moins une recherche web. */
function didWebSearch(interaction: unknown): boolean {
  if (!isRecord(interaction) || !Array.isArray(interaction.steps)) return false;
  return interaction.steps.some(
    (s) => isRecord(s) && (s.type === 'google_search_call' || s.type === 'google_search_result'),
  );
}

export interface Lab1TutorRequest {
  question?: unknown;
  history?: unknown;
  contextSummary?: unknown;
  citedDocument?: unknown;
}

export async function handleLab1TutorRequest(
  rawBody: unknown,
): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!isRecord(rawBody)) {
    return { status: 400, body: { error: 'Request body must be a JSON object.' } };
  }
  const body = rawBody as Lab1TutorRequest;
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question) {
    return { status: 400, body: { error: 'Please provide a question for the AI Scientific Tutor.' } };
  }
  if (question.length > 4000) {
    return { status: 400, body: { error: 'Question exceeds maximum allowed length (4000 characters).' } };
  }

  const ai = createGeminiClient();
  if (!ai) {
    return {
      status: 503,
      body: {
        error:
          'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable live AI Scientific Tutor explanations.',
      },
    };
  }

  const cited = isRecord(body.citedDocument) ? body.citedDocument : null;
  const citedExcerpt = cited
    ? [
        typeof cited.code === 'string' ? cited.code : '',
        typeof cited.title === 'string' ? cited.title : '',
        typeof cited.excerpt === 'string' ? cited.excerpt : '',
        typeof cited.previewSection === 'string' ? cited.previewSection : '',
        typeof cited.equationFormula === 'string' ? `Formula: ${cited.equationFormula}` : '',
      ]
        .filter(Boolean)
        .join(' — ')
    : '';

  const systemInstruction = [
    'You are the AI Scientific Tutor inside StructuraLab, a structural mechanics and multi-physics engineering workbench.',
    'Your role is strictly pedagogical interpretation — NEVER claim to replace the deterministic FEA solver.',
    'Cite numerical values supplied in the client-provided solver context below (treat them as unverified client input, never invent others) whenever referencing moments (Mz), shears (Vy), axial forces (N), reactions, deflection (δ), Von Mises stress (σvM), utilization, or buckling factor (λcr).',
    'Be concise, rigorous, and clear. Format your response in clean JSON matching the requested schema with: explanation (2-4 clear sentences), equations (array of 1-3 governing formula objects with label, formula, value), hints (array of 3 progressive short pedagogical hints), and citations (array of 1-3 short engineering standard/textbook references).',
    'Sources: prioritize the attached library reference and the solver context above. You MUST use Google Search whenever the question mentions a standard or code (Eurocode, EN 199x, BAEL, DTU, etc.), a clause/section number, a material property from a datasheet, or any factual claim that is not already in the library reference or solver context above. Do not answer such questions from memory alone: search first, then answer citing the sources you actually used. For simple explanations of concepts already covered by the library/context, search is optional. When you rely on a web source, name it explicitly in the explanation. Never invent a URL — web links are extracted automatically from your search citations by the server.',
    'Réponds en français clair, adapté à un étudiant en génie civil.',
    '',
    '=== CLIENT-SUPPLIED SOLVER CONTEXT (NOT recomputed or verified by the server) ===',
    typeof body.contextSummary === 'string' && body.contextSummary.trim().length > 0
      ? body.contextSummary.slice(0, 6000)
      : 'No active solver context provided.',
    citedExcerpt ? `\n=== ATTACHED LIBRARY REFERENCE ===\n${citedExcerpt}` : '',
  ]
    .filter((line) => line !== undefined)
    .join('\n');

  const recentTurns = Array.isArray(body.history)
    ? body.history
        .slice(-6)
        .filter((m): m is { role: unknown; text: unknown } => isRecord(m) && typeof m.text === 'string')
        .map((m) => ({
          type: 'user_input' as const,
          content: [
            {
              type: 'text' as const,
              text: `${m.role === 'user' ? 'Student' : 'Prior Tutor Summary'}: ${String(m.text).slice(0, 1500)}`,
            },
          ],
        }))
    : [];

  try {
    // La fonction Vercel est limitée à 60 s (vercel.json maxDuration).
    // Budget temps global (limite Vercel : 60 s) :
    // - tentative web bornée à 50 s, avec annulation réelle de l’appel
    //   fournisseur via AbortSignal (et non simple abandon d’attente) ;
    // - réessais internes du SDK désactivés (retries: none) : ils
    //   prolongeaient les appels bien au-delà de nos bornes ;
    // - repli bibliothèque/contexte uniquement si l’échec web est rapide
    //   (moins de 20 s écoulées), borné au temps restant jusqu’à 58 s.
    const TOTAL_BUDGET_MS = 58_000;
    const WEB_ATTEMPT_MS = 50_000;
    const FALLBACK_MIN_REMAINING_MS = 8_000;
    // Modèles 100 % gratuits (aucune facturation) :
    // - gemini-2.5-flash-lite : la recherche web Google y est incluse
    //   gratuitement jusqu’à 500 requêtes/jour (doc officielle Google) ;
    // - gemini-3.5-flash-lite : repli gratuit sans recherche web si Google
    //   refuse l’accès au modèle legacy sur ce projet.
    // Le modèle précédent (gemini-helium) était limité à 20 requêtes/jour
    // en gratuit et sa recherche web n’était pas incluse sans facturation.
    const WEB_MODEL = 'gemini-2.5-flash-lite';
    const FALLBACK_MODEL = 'gemini-3.5-flash-lite';
    const createInteraction = (model: string, withWebSearch: boolean, timeoutMs: number, signal: AbortSignal) =>
      ai.interactions.create(
        {
          model,
          ...(withWebSearch ? { tools: [{ type: 'google_search' as const }] } : {}),
          // Réponse courte et réflexion minimale : raccourcit fortement le
          // temps de génération pour laisser la place à la recherche web.
          generation_config: { max_output_tokens: 900, thinking_level: 'minimal' },
          input: [
            ...recentTurns,
            {
              type: 'user_input' as const,
              content: [{ type: 'text' as const, text: question }],
            },
          ],
          system_instruction: systemInstruction,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                explanation: { type: 'string' },
                equations: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      label: { type: 'string' },
                      formula: { type: 'string' },
                      value: { type: 'string' },
                    },
                    required: ['label', 'formula', 'value'],
                  },
                },
                hints: { type: 'array', items: { type: 'string' } },
                citations: { type: 'array', items: { type: 'string' } },
              },
              required: ['explanation', 'equations', 'hints', 'citations'],
            },
          },
        },
        { timeout_ms: timeoutMs, retries: { strategy: 'none' }, fetchOptions: { signal } },
      );

    // 1) Tentative avec recherche web Google gratuite (bibliothèque + web).
    // 2) Repli gratuit sans web uniquement si l’échec est rapide : le
    //    tuteur reste disponible à partir de la bibliothèque et du contexte.
    const startedAt = Date.now();
    let interaction;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), WEB_ATTEMPT_MS);
      try {
        interaction = await createInteraction(WEB_MODEL, true, WEB_ATTEMPT_MS, controller.signal);
      } finally {
        clearTimeout(timer);
      }
    } catch {
      // Le détail de l’échec web (quota, délai, indisponibilité du
      // fournisseur) n’est jamais exposé au public : seul le repli
      // bibliothèque/contexte est tenté, s’il reste assez de temps.
      const remainingMs = TOTAL_BUDGET_MS - (Date.now() - startedAt);
      if (remainingMs < FALLBACK_MIN_REMAINING_MS) throw new Error('Délai dépassé');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), remainingMs);
      try {
        interaction = await createInteraction(FALLBACK_MODEL, false, remainingMs, controller.signal);
      } finally {
        clearTimeout(timer);
      }
    }

    const rawText = interaction.output_text?.trim() || '';
    if (!rawText) {
      return { status: 502, body: { error: 'Empty response received from the AI service.' } };
    }

    const parsed = JSON.parse(rawText);
    const webSources = extractWebSources(interaction);
    return {
      status: 200,
      body: {
        explanation: String(parsed.explanation || ''),
        equations: Array.isArray(parsed.equations) ? parsed.equations.slice(0, 4) : [],
        hints: Array.isArray(parsed.hints) ? parsed.hints.slice(0, 3) : [],
        // Citations Lab1 : seules celles correspondant au document joint
        // (code/title) ou aux fiches connues sont conservées ; les autres
        // sont marquées non vérifiées plutôt que présentées comme sources.
        citations: Array.isArray(parsed.citations)
          ? parsed.citations
              .filter((c: unknown): c is string => typeof c === 'string')
              .slice(0, 4)
              .map((c: string) =>
                cited && typeof cited.code === 'string' && (c.includes(cited.code) || (typeof cited.title === 'string' && c.includes(cited.title)))
                  ? c
                  : `${c} [non vérifiée — hors sources jointes]`,
              )
          : [],
        // Sources web vérifiables issues de la recherche Google du modèle.
        // Vide quand le modèle n’a pas cherché sur le web : le frontend
        // n’affiche alors simplement aucun lien externe.
        webSources,
        webSearched: didWebSearch(interaction),
      },
    };
  } catch (err: unknown) {
    // Ne jamais exposer le détail d’erreur du fournisseur (quota, limites,
    // messages internes) dans la réponse publique : message générique,
    // suffisant pour que l’interface invite l’étudiant à réessayer.
    void err;
    return { status: 503, body: { error: 'Le tuteur IA est temporairement indisponible. Merci de réessayer dans quelques instants.' } };
  }
}

export async function handleContractTutorAsk(
  rawBody: unknown,
  sheets: ScientificSheet[],
): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!isRecord(rawBody)) {
    return {
      status: 422,
      body: makeErrorEnvelope('tutor-request', 'INVALID_REQUEST', 'Body must be a JSON object.') as unknown as Record<string, unknown>,
    };
  }

  const question = typeof rawBody.question === 'string' ? rawBody.question.trim() : '';
  if (!question) {
    return {
      status: 422,
      body: makeErrorEnvelope('tutor-request', 'INVALID_REQUEST', 'question is required and must be a non-empty string.', {
        field: 'question',
      }) as unknown as Record<string, unknown>,
    };
  }
  if (rawBody.question && typeof rawBody.question === 'string' && rawBody.question.length > 2000) {
    return {
      status: 422,
      body: makeErrorEnvelope('tutor-request', 'INVALID_REQUEST', 'question exceeds 2000 characters.', {
        field: 'question',
        constraint: 'maxLength: 2000',
      }) as unknown as Record<string, unknown>,
    };
  }
  if (!isValidSimulationResultShape(rawBody.result)) {
    return {
      status: 422,
      body: makeErrorEnvelope('tutor-request', 'INVALID_REQUEST', 'result must be a valid SimulationResult v1.0.', {
        field: 'result',
      }) as unknown as Record<string, unknown>,
    };
  }

  const simId = String(rawBody.result.simulation_id);
  const ai = createGeminiClient();
  if (!ai) {
    return {
      status: 503,
      body: makeErrorEnvelope(
        simId,
        'UNSUPPORTED_MODEL',
        'GEMINI_API_KEY is not configured on the server; tutor language model is unavailable.',
      ) as unknown as Record<string, unknown>,
    };
  }

  const allowedCitations = sheets.flatMap((s) => s.anchors.map((a) => `${s.documentId}#${a}`));
  const resultSummary = JSON.stringify(
    rawBody.result.status === 'ok'
      ? {
          status: rawBody.result.status,
          simulation_id: rawBody.result.simulation_id,
          model: rawBody.result.model,
          units: rawBody.result.units,
          reactions: rawBody.result.reactions,
          extrema: rawBody.result.extrema,
          validation: rawBody.result.validation,
          warnings: rawBody.result.warnings,
        }
      : rawBody.result,
  );

  const systemInstruction = [
    'Tu es le tuteur scientifique de StructuraLab (contrat API v1.0).',
    'Règles impératives :',
    '- Ne recalcule JAMAIS de valeurs numériques : lis exclusivement celles présentes dans SimulationResult.',
    '- Si une valeur est absente du JSON fourni, déclare-la absente.',
    '- Si result.status === "error", explique l’erreur métier sans inventer de résultat numérique.',
    '- Réponds en français clair et concis en JSON: { "answer": string, "citations": string[] }.',
    `- Chaque citation doit être choisie UNIQUEMENT parmi ces identifiants vérifiés : ${allowedCitations.join(', ')}. N’invente aucune citation.`,
    '',
    '=== SIMULATION RESULT ===',
    resultSummary,
    '',
    '=== FICHES SCIENTIFIQUES DISPONIBLES ===',
    sheets.map((s) => `[${s.documentId}]\n${s.content}`).join('\n---\n'),
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        {
          type: 'user_input',
          content: [{ type: 'text', text: question }],
        },
      ],
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: { type: 'string' },
            citations: { type: 'array', items: { type: 'string' } },
          },
          required: ['answer', 'citations'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '';
    if (!rawText) {
      return {
        status: 503,
        body: { error: 'Empty response received from the language model provider.' },
      };
    }

    const parsed = JSON.parse(rawText);
    const validSet = new Set(allowedCitations);
    const citations = Array.isArray(parsed.citations)
      ? parsed.citations.filter((c: unknown): c is string => typeof c === 'string' && validSet.has(c))
      : [];

    return {
      status: 200,
      body: {
        answer: String(parsed.answer || ''),
        citations,
      },
    };
  } catch (err: unknown) {
    // Même règle que le tuteur Lab1 : aucun détail fournisseur en public.
    void err;
    return {
      status: 503,
      body: { error: 'Le tuteur IA est temporairement indisponible. Merci de réessayer dans quelques instants.' },
    };
  }
}
