// src/net/socket.ts — socket.io wiring: session key flow, host role, event handlers calling into state.ts, broadcasts to viewers.
// Permissive CORS is configured on the server (see src/server.ts); this module only registers handlers.
// All mutations go through GameState (src/game/state.ts) which validates them before they are applied or broadcast — never mutate state directly here.
import type { Server, Socket } from 'socket.io';
import { EVENTS } from '../../shared/constants.ts';
import { GameState, StateError } from '../game/state.ts';
import { encodeSnapshot, decodeSnapshot } from '../import-export/snapshot.ts';

// PLAN.md §5 #4 / §12 #17 — a disconnected host keeps the session in memory for 15 minutes before it is auto-wiped.
export const HOST_DISCONNECT_TIMEOUT_MS = 15 * 60 * 1000;

type Role = 'host' | 'guest';

// Ack payloads — sent back to the emitting client so it can show feedback (PLAN.md §7: reject occupied cells with feedback to the host).
export interface JoinAck {
  ok: boolean;
  role: Role;
  sessionExists: boolean; // whether a host session was live when this join happened
  error?: string; // set only on an actual rejection (e.g. wrong key) — never for plain guest joins
}
export interface MutationAck {
  ok: boolean;
  error?: string;
  data?: string; // export payload (export:request)
  value?: number; // dice result (dice:roll)
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function messageOf(err: unknown): string {
  if (err instanceof StateError || err instanceof Error) {
    return err.message;
  }
  return String(err);
}

export interface SocketOptions {
  // Injectable for tests — defaults to the PLAN.md §5 #4 / §12 #17 value (15 minutes).
  hostDisconnectTimeoutMs?: number;
}

export function setupSocketHandlers(io: Server, state: GameState, options: SocketOptions = {}): void {
  const timeoutMs = options.hostDisconnectTimeoutMs ?? HOST_DISCONNECT_TIMEOUT_MS;
  // Socket id of the current host — only that socket may mutate state (PLAN.md §7). A new valid-key joiner takes over as host.
  let hostSocketId: string | null = null;
  let autoWipeTimer: NodeJS.Timeout | null = null;

  const broadcastSnapshot = () => io.emit(EVENTS.STATE_SNAPSHOT, state.snapshot());

  const cancelAutoWipe = () => {
    if (autoWipeTimer !== null) {
      clearTimeout(autoWipeTimer);
      autoWipeTimer = null;
    }
  };

  // Host disconnected — keep the session in memory for HOST_DISCONNECT_TIMEOUT_MS, then wipe it (PLAN.md §5 #4).
  const startAutoWipe = () => {
    cancelAutoWipe();
    autoWipeTimer = setTimeout(() => {
      autoWipeTimer = null;
      state.resetSession(); // full wipe of board + portraits + keg + turn + log (PLAN.md §5 #4)
      state.clearHostSession(); // session is gone — the next joiner becomes a fresh host with their own key
      broadcastSnapshot();
    }, timeoutMs);
  };

  const respond = (ack: unknown, payload: JoinAck | MutationAck) => {
    if (typeof ack === 'function') {
      (ack as (res: JoinAck | MutationAck) => void)(payload);
    }
  };

  const isHostSocket = (socket: Socket) => socket.id === hostSocketId;

  // --- connection flow -----------------------------------------------------------

  io.on('connection', (socket) => {
    // Every client gets the current snapshot immediately — viewers render from it and stay in sync via broadcasts.
    socket.emit(EVENTS.STATE_SNAPSHOT, state.snapshot());

    socket.on(EVENTS.HOST_JOIN, (payload: unknown, ack?: unknown) => {
      const key = isObject(payload) ? payload.key : undefined;

      if (!state.hasHostSession()) {
        // No session yet — the first joiner with a valid key becomes host (PLAN.md §5 #1).
        if (typeof key !== 'string' || !key.trim()) {
          respond(ack, { ok: true, role: 'guest', sessionExists: false }); // client prompts for a key and re-emits
          return;
        }
        try {
          state.setHostSessionKey(key);
        } catch (err) {
          respond(ack, { ok: false, role: 'guest', sessionExists: false, error: messageOf(err) });
          return;
        }
        hostSocketId = socket.id;
        cancelAutoWipe();
        broadcastSnapshot(); // everyone sees the fresh state (empty board + new host identity)
        respond(ack, { ok: true, role: 'host', sessionExists: true });
        return;
      }

      // Session exists — only the correct key resumes hosting (PLAN.md §5 #3/#18). Guests cannot claim hosting with a different/new key.
      if (typeof key === 'string' && state.checkHostKey(key)) {
        hostSocketId = socket.id; // most recent valid-key joiner is the current host
        cancelAutoWipe();
        broadcastSnapshot();
        respond(ack, { ok: true, role: 'host', sessionExists: true });
        return;
      }

      // Wrong/absent key → guest (never hard-denied — PLAN.md §5 #3).
      const error = typeof key === 'string' && key.trim() ? 'Invalid session key — joined as guest' : undefined;
      respond(ack, { ok: true, role: 'guest', sessionExists: true, ...(error ? { error } : {}) });
    });

    socket.on('disconnect', () => {
      if (socket.id === hostSocketId) {
        hostSocketId = null; // no current host socket — the session stays in memory for HOST_DISCONNECT_TIMEOUT_MS
        startAutoWipe();
      }
    });

    // --- host-only mutations (validated server-side before being applied or broadcast) ----------

    socket.on(EVENTS.CHARACTER_MOVE, (payload: unknown, ack?: unknown) => {
      if (!isHostSocket(socket)) {
        respond(ack, { ok: false, error: 'host only — viewers are read-only' });
        return;
      }
      try {
        const id = isObject(payload) ? payload.id : undefined;
        const cell = isObject(payload) ? payload.cell : undefined;
        state.moveCharacter(id, cell); // throws StateError on invalid/occupied cells — feedback to the host (PLAN.md §7)
        broadcastSnapshot();
        respond(ack, { ok: true });
      } catch (err) {
        respond(ack, { ok: false, error: messageOf(err) });
      }
    });

    socket.on(EVENTS.KEG_MOVE, (payload: unknown, ack?: unknown) => {
      if (!isHostSocket(socket)) {
        respond(ack, { ok: false, error: 'host only — viewers are read-only' });
        return;
      }
      try {
        const cell = isObject(payload) ? payload.cell : undefined;
        state.moveKeg(cell); // keg is exempt from occupancy — allowed anywhere (PLAN.md §4/§7)
        broadcastSnapshot();
        respond(ack, { ok: true });
      } catch (err) {
        respond(ack, { ok: false, error: messageOf(err) });
      }
    });

    socket.on(EVENTS.PLAYER_ADD, (payload: unknown, ack?: unknown) => {
      if (!isHostSocket(socket)) {
        respond(ack, { ok: false, error: 'host only — viewers are read-only' });
        return;
      }
      try {
        state.addCharacter(isObject(payload) ? payload : {}); // validates label/image/cell/team internally
        broadcastSnapshot();
        respond(ack, { ok: true });
      } catch (err) {
        respond(ack, { ok: false, error: messageOf(err) });
      }
    });

    socket.on(EVENTS.PLAYER_UPDATE, (payload: unknown, ack?: unknown) => {
      if (!isHostSocket(socket)) {
        respond(ack, { ok: false, error: 'host only — viewers are read-only' });
        return;
      }
      try {
        const id = isObject(payload) ? payload.id : undefined;
        // Explicitly pick the updatable fields — anything else in the payload is ignored, not forwarded.
        const input = isObject(payload) ? { label: payload.label, image: payload.image, team: payload.team } : {};
        state.updateCharacter(id, input); // throws StateError on invalid/absent fields (PLAN.md §7)
        broadcastSnapshot();
        respond(ack, { ok: true });
      } catch (err) {
        respond(ack, { ok: false, error: messageOf(err) });
      }
    });

    socket.on(EVENTS.PLAYER_REMOVE, (payload: unknown, ack?: unknown) => {
      if (!isHostSocket(socket)) {
        respond(ack, { ok: false, error: 'host only — viewers are read-only' });
        return;
      }
      try {
        const id = isObject(payload) ? payload.id : undefined;
        state.removeCharacter(id); // throws StateError if the character does not exist
        broadcastSnapshot();
        respond(ack, { ok: true });
      } catch (err) {
        respond(ack, { ok: false, error: messageOf(err) });
      }
    });

    socket.on(EVENTS.TURN_SET, (payload: unknown, ack?: unknown) => {
      if (!isHostSocket(socket)) {
        respond(ack, { ok: false, error: 'host only — viewers are read-only' });
        return;
      }
      try {
        const team = isObject(payload) ? payload.team : undefined; // red | blue | null to clear (PLAN.md §7)
        state.setTurn(team);
        broadcastSnapshot();
        respond(ack, { ok: true });
      } catch (err) {
        respond(ack, { ok: false, error: messageOf(err) });
      }
    });

    socket.on(EVENTS.SESSION_RESET, (payload: unknown, ack?: unknown) => {
      if (!isHostSocket(socket)) {
        respond(ack, { ok: false, error: 'host only — viewers are read-only' });
        return;
      }
      try {
        state.resetSession(); // full wipe of board + portraits + keg + turn + log (PLAN.md §5/§12 #14) — host identity and key persist
        broadcastSnapshot();
        respond(ack, { ok: true });
      } catch (err) {
        respond(ack, { ok: false, error: messageOf(err) });
      }
    });

    socket.on(EVENTS.DICE_ROLL, (payload: unknown, ack?: unknown) => {
      if (!isHostSocket(socket)) {
        respond(ack, { ok: false, error: 'host only — viewers are read-only' });
        return;
      }
      try {
        const { value } = state.rollDice(); // server generates the result (1–6) — never client-supplied (PLAN.md §7)
        broadcastSnapshot();
        respond(ack, { ok: true, value });
      } catch (err) {
        respond(ack, { ok: false, error: messageOf(err) });
      }
    });

    // --- export / import over socket events (PLAN.md §8) ---------------------------

    socket.on(EVENTS.EXPORT_REQUEST, (payload: unknown, ack?: unknown) => {
      try {
        const data = encodeSnapshot(state.snapshot()); // anyone may export — no host gate (PLAN.md §8/§12 #13)
        respond(ack, { ok: true, data });
      } catch (err) {
        respond(ack, { ok: false, error: messageOf(err) });
      }
    });

    socket.on(EVENTS.IMPORT_SUBMIT, (payload: unknown, ack?: unknown) => {
      if (!isHostSocket(socket)) {
        respond(ack, { ok: false, error: 'host only — viewers are read-only' });
        return;
      }
      try {
        const data = isObject(payload) ? payload.data : undefined;
        const snapshot = decodeSnapshot(data); // throws StateError on invalid input — state unchanged (PLAN.md §8)
        state.importSnapshot(snapshot); // atomic replace — either everything applies or nothing does
        broadcastSnapshot();
        respond(ack, { ok: true });
      } catch (err) {
        respond(ack, { ok: false, error: messageOf(err) }); // failure leaves state unchanged — no broadcast
      }
    });
  });
}
