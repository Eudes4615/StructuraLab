import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vitest/config";

const frontendDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(frontendDir, "..");

// Exactly one copy of React must be bundled. In the pnpm workspace used
// locally, react/react-dom live in frontend/node_modules while
// react-router-dom and lucide-react live in the root node_modules.
// With npm (e.g. Vercel), everything is hoisted to the root node_modules.
// Pick whichever location actually exists so the alias never points to a
// missing directory, and dedupe forces every importer onto that one copy.
function existingReactDir(pkg: string): string {
  const inFrontend = path.resolve(frontendDir, "node_modules", pkg);
  if (fs.existsSync(inFrontend)) return inFrontend;
  return path.resolve(repoRoot, "node_modules", pkg);
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      react: existingReactDir("react"),
      "react-dom": existingReactDir("react-dom"),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.spec.{ts,tsx}", "src/**/*.test.{ts,tsx}"],
    clearMocks: true,
    restoreMocks: true,
  },
});
