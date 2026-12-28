import { createApiApp } from '../server.ts';

// Vercel serverless entry point.
// The Express app created by createApiApp() exposes:
//   GET  /api/health   -> { status: "ok", tutorConfigured: boolean }
//   POST /api/tutor    -> Lab 1 AI tutor (uses GEMINI_API_KEY from env)
//   GET  /health, POST /simulate, POST /tutor/ask (contract v1.0)
// vercel.json rewrites /api/*, /health, /simulate and /tutor/* to this
// function; every other path is served the built SPA from frontend/dist.
//
// GEMINI_API_KEY must be configured in Vercel:
//   Project Settings > Environment Variables > GEMINI_API_KEY
// Never commit a real key to GitHub.
export default createApiApp();
