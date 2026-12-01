// src/http/routes.ts — Express static serving from public/ + health check (PLAN.md §9).
// Thin handlers only; no REST endpoints beyond /healthz — export/import happens over socket events.
import express from 'express';
import type { Express } from 'express';
import { fileURLToPath } from 'node:url';

// Resolved relative to this module so the server works regardless of cwd (e.g. Render, self-hosted).
const PUBLIC_DIR = fileURLToPath(new URL('../../public/', import.meta.url));

export function registerRoutes(app: Express): void {
  // Health check for Render's health checks and uptime monitoring — no other REST endpoints (PLAN.md §9).
  app.get('/healthz', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Static assets — index.html at / plus css/ and dist/bundle.js (built by esbuild).
  app.use(express.static(PUBLIC_DIR));
}
