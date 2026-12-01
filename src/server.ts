// src/server.ts — entry point: creates the HTTP server, attaches socket.io, wires routes and game modules.
// Runs directly from source via Node 26's native TypeScript support — no build step (PLAN.md §2).
import { createServer } from 'node:http';
import express from 'express';
import { Server } from 'socket.io';
import { GameState } from './game/state.ts';
import { setupSocketHandlers } from './net/socket.ts';
import { registerRoutes } from './http/routes.ts';

// PORT comes from the environment (Render sets its own); default 3000 locally. HOST defaults to 0.0.0.0 —
// required for self-hosting behind port forwarding (PLAN.md §2 deployment modes).
const rawPort = process.env.PORT ?? '3000';
const PORT = Number(rawPort);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error(`Invalid PORT "${rawPort}" — expected an integer between 1 and 65535`);
  process.exit(1);
}
const HOST = process.env.HOST ?? '0.0.0.0';

const app = express();
app.disable('x-powered-by');
registerRoutes(app); // static serving from public/ + GET /healthz (PLAN.md §9)

const server = createServer(app);
// Permissive CORS — anyone with the client can connect (deliberate, PLAN.md §2/§12 #11).
const io = new Server(server, { cors: { origin: '*' } });

const state = new GameState(); // in-memory only — no database (PLAN.md §1)
setupSocketHandlers(io, state); // session key flow, host role, event handlers → broadcasts to viewers

server.listen(PORT, HOST, () => {
  console.log(`keg-brawl listening on http://${HOST}:${PORT}`);
});
