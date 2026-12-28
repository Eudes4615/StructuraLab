import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '1mb' }));

const geminiApiKey = process.env.GEMINI_API_KEY;
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

interface TutorRequestBody {
  question?: string;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
  contextSummary?: string;
  citedDocument?: { title: string; code: string; excerpt: string } | null;
}

app.post('/api/tutor', async (req, res) => {
  try {
    const body = (req.body || {}) as TutorRequestBody;
    const question = typeof body.question === 'string' ? body.question.trim() : '';

    if (!question) {
      res.status(400).json({ error: 'Please provide a question for the AI Scientific Tutor.' });
      return;
    }

    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable live AI Scientific Tutor explanations.',
      });
      return;
    }

    const systemInstruction = [
      'You are the AI Scientific Tutor inside StructuraLab, a structural mechanics and multi-physics engineering workbench.',
      'Your role is strictly pedagogical interpretation — NEVER claim to replace the deterministic FEA solver.',
      'Cite the exact verified numerical values supplied in the solver context below whenever referencing moments (Mz), shears (Vy), axial forces (N), reactions, deflection (δ), Von Mises stress (σvM), utilization, or buckling factor (λcr).',
      'Be concise, rigorous, and clear. Format your response in clean JSON matching the requested schema with: explanation (2-4 clear sentences), equations (array of 1-3 governing formula objects with label, formula, value), hints (array of 3 progressive short pedagogical hints), and citations (array of 1-3 short engineering standard/textbook references).',
      '',
      '=== VERIFIED DETERMINISTIC SOLVER CONTEXT ===',
      body.contextSummary || 'No active solver context provided.',
      body.citedDocument
        ? `\n=== ATTACHED LIBRARY REFERENCE ===\n${body.citedDocument.code} — ${body.citedDocument.title}\n${body.citedDocument.excerpt}`
        : '',
    ].join('\n');

    const recentTurns = Array.isArray(body.history)
      ? body.history.slice(-6).map((m) => ({
          type: 'user_input' as const,
          content: [{ type: 'text' as const, text: `${m.role === 'user' ? 'Student' : 'Prior Tutor Summary'}: ${m.text}` }],
        }))
      : [];

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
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
            hints: {
              type: 'array',
              items: { type: 'string' },
            },
            citations: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['explanation', 'equations', 'hints', 'citations'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '';
    if (!rawText) {
      res.status(502).json({ error: 'Empty response received from the AI service.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({
      explanation: String(parsed.explanation || ''),
      equations: Array.isArray(parsed.equations) ? parsed.equations.slice(0, 4) : [],
      hints: Array.isArray(parsed.hints) ? parsed.hints.slice(0, 3) : [],
      citations: Array.isArray(parsed.citations) ? parsed.citations.slice(0, 4) : [],
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected server error while querying AI Scientific Tutor.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', tutorConfigured: Boolean(ai) });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StructuraLab server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
