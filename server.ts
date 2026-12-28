import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { executeSimulationContract, makeErrorEnvelope, extractSimulationId } from './server/beamContract.ts';
import {
  handleContractTutorAsk,
  handleLab1TutorRequest,
  loadScientificSheets,
} from './server/tutorService.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const scientificSheets = loadScientificSheets(__dirname);

export function createApiApp(): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // Malformed JSON -> HTTP 400 per contracts/api.md
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      if (req.path === '/api/tutor') {
        res.status(400).json({ error: 'Malformed JSON payload.' });
        return;
      }
      res.status(400).json(
        makeErrorEnvelope(extractSimulationId(null), 'INVALID_REQUEST', 'Corps JSON syntaxiquement invalide.'),
      );
      return;
    }
    next(err);
  });

  // Contract v1.0 endpoints
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.post('/simulate', (req, res) => {
    const outcome = executeSimulationContract(req.body);
    res.status(outcome.httpStatus).json(outcome.body);
  });

  app.post('/tutor/ask', async (req, res) => {
    const outcome = await handleContractTutorAsk(req.body, scientificSheets);
    res.status(outcome.status).json(outcome.body);
  });

  // Lab 1 AI Tutor & API health endpoints
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      tutorConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/tutor', async (req, res) => {
    const outcome = await handleLab1TutorRequest(req.body);
    res.status(outcome.status).json(outcome.body);
  });

  return app;
}

async function startServer() {
  const app = createApiApp();
  const frontendDir = path.resolve(__dirname, 'frontend');

  if (!isProduction) {
    const frontendRequire = createRequire(path.join(frontendDir, 'package.json'));
    const viteEntry = frontendRequire.resolve('vite');
    const viteMod = (await import(pathToFileURL(viteEntry).href)) as {
      createServer: (opts: {
        root: string;
        configFile: string;
        server: { middlewareMode: boolean };
        appType: 'spa';
      }) => Promise<{ middlewares: express.RequestHandler }>;
    };
    const vite = await viteMod.createServer({
      root: frontendDir,
      configFile: path.join(frontendDir, 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(frontendDir, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StructuraLab server listening on http://0.0.0.0:${PORT}`);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startServer().catch((err) => {
    console.error('Failed to start StructuraLab server:', err);
    process.exit(1);
  });
}
