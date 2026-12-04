// App.tsx — top-level component (Task 09): connection state machine + session key flow.
// Renders the board shell from Task 08 and shows live connection/session status. Characters, keg and log render in later tasks (10–12); this task wires the socket and the session flow only.
import { Fragment, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';
import { EVENTS, GRID_ROWS, GRID_COLS, GOAL_CELLS } from '../../shared/constants.ts';
import type { Snapshot } from './lib/snapshot.ts';
import { isSnapshot } from './lib/snapshot.ts';
import { loadStoredServerUrl, saveServerUrl, clearStoredServerUrl } from './lib/serverTarget.ts';
import ServerPrompt from './components/ServerPrompt.tsx';
import SessionKeyPrompt from './components/SessionKeyPrompt.tsx';

const PROBE_TIMEOUT_MS = 3000; // same-origin probe backstop — external hosting fails fast via connect_error (PLAN §2 #1)
const CONNECT_TIMEOUT_MS = 10000; // external target — surface failures in ~10s instead of the default 20s

type Phase =
  | { kind: 'probing' } // no stored target yet — trying same-origin first (PLAN §2 #2)
  | { kind: 'prompt'; error?: string } // need IP/port entry — show ServerPrompt
  | { kind: 'connecting'; url: string } // connecting to the chosen target
  | { kind: 'connected'; socket: Socket } // connected — session flow runs (PLAN §5)
  | { kind: 'failed'; message: string; url?: string }; // connection failed (external)

type SessionPhase =
  | { kind: 'joining' } // emitting host:join with no key
  | { kind: 'keyPrompt'; mode: 'noSession' | 'existingSession' }
  | { kind: 'host' }
  | { kind: 'guest' };

// Fixed decorative "+1" markers — roleplay only, no game logic (PLAN.md §3). Part of the static grid rendering.
const MARKER_COLS: Record<string, string> = { B: 'red', G: 'blue' }; // column letter → marker color (decorative only)

function cellId(col: string, row: string): string {
  return `${col}${row}`; // e.g. "C2" — matches CELL_ID_PATTERN in shared/constants.ts
}

function cellClassName(id: string): string {
  if (id === GOAL_CELLS.red) {
    return 'cell cell--goal-red'; // A2 — red team goal
  }
  if (id === GOAL_CELLS.blue) {
    return 'cell cell--goal-blue'; // H2 — blue team goal
  }
  return 'cell';
}

// Emit with an ack callback and a timeout so a hung server never leaves the UI stuck in "joining…".
function emitWithAck<T>(socket: Socket, event: string, payload?: unknown): Promise<T | undefined> {
  return new Promise(resolve => {
    socket.timeout(5000).emit(event, payload ?? {}, (err: Error | null, response: T | undefined) => {
      if (err || !response) {
        resolve(undefined); // timeout or no response — caller falls back to a safe default
        return;
      }
      resolve(response);
    });
  });
}

export default function App() {
  const [phase, setPhase] = useState<Phase>(() => {
    const stored = loadStoredServerUrl(); // returning users don't re-enter the target every session (PLAN §2 #1)
    return stored ? { kind: 'connecting', url: stored } : { kind: 'probing' };
  });
  const [sessionPhase, setSessionPhase] = useState<SessionPhase>({ kind: 'joining' });
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null); // stored for Tasks 10–13 — never invented client-side (PLAN §7)
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const targetUrlRef = useRef<string>(''); // display-only — the URL we connected to (never invented client-side)

  // --- connection lifecycle ---------------------------------------------------

  function teardownSocket() {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  }

  // Wire the snapshot listener + disconnect handler once per socket — runs on every connect incl. reconnects.
  function wireListeners(socket: Socket) {
    socket.on('disconnect', () => setIsConnected(false)); // transient drop — banner shows "Disconnected" (PLAN §7 sync model)
    socket.on(EVENTS.STATE_SNAPSHOT, (payload: unknown) => {
      if (isSnapshot(payload)) {
        setSnapshot(payload); // render from server snapshots only — never invent truth client-side (PLAN §7)
      }
    });
  }

  function adoptSocket(socket: Socket) {
    socketRef.current = socket;
    setPhase({ kind: 'connected', socket });
    setIsConnected(true);
    void runJoinFlow(socket); // session key flow (PLAN §5) — runs on every connect incl. reconnects
  }

  function startProbe() {
    setPhase({ kind: 'probing' });
    targetUrlRef.current = window.location.origin; // display-only — the page's own origin (PLAN §2 #2)
    const socket = io(); // same-origin probe — no URL arg → current page origin (PLAN §2 #2)
    let failed = false;
    let everConnected = false;
    const timer = setTimeout(() => fail('Connection timed out — enter the server address below'), PROBE_TIMEOUT_MS);
    function onConnect() {
      clearTimeout(timer); // runs on every connect incl. reconnects (PLAN §5 — new socket id each connection)
      everConnected = true;
      adoptSocket(socket);
    }
    function onError() {
      if (failed || everConnected) {
        return; // post-connect errors are reconnection noise — let auto-reconnect handle them
      }
      fail("Couldn't connect to this page's origin — enter the server address below");
    }
    function fail(message: string) {
      if (failed) {
        return;
      }
      failed = true;
      clearTimeout(timer);
      socket.disconnect(); // cancels any pending reconnection attempt (socket.io-client disconnect → skipReconnect)
      setPhase({ kind: 'prompt', error: message });
    }
    wireListeners(socket);
    socket.on('connect', onConnect);
    socket.on('connect_error', onError);
  }

  function startConnect(url: string) {
    teardownSocket(); // replace any previous socket (e.g. after change-server / retry)
    setPhase({ kind: 'connecting', url });
    targetUrlRef.current = url; // display-only — the URL we connected to (PLAN §2 #1)
    const socket = io(url, { timeout: CONNECT_TIMEOUT_MS }); // external target — IP/hostname + port from the prompt (PLAN §2 #1)
    let failed = false;
    let everConnected = false;
    function onConnect() {
      everConnected = true;
      adoptSocket(socket); // runs on every connect incl. reconnects (PLAN §5 — new socket id each connection)
    }
    function onError() {
      if (failed || everConnected) {
        return; // post-connect errors are reconnection noise — let auto-reconnect handle them
      }
      fail(`Could not connect to ${url} — check the address and port, or change server below`);
    }
    function fail(message: string) {
      if (failed) {
        return;
      }
      failed = true;
      socket.disconnect(); // cancels any pending reconnection attempt
      setPhase({ kind: 'failed', message, url });
    }
    wireListeners(socket);
    socket.on('connect', onConnect);
    socket.on('connect_error', onError);
  }

  // Mount — resolve the target once (PLAN §2 #1/#2): stored external target wins; otherwise try same-origin first.
  useEffect(() => {
    const stored = loadStoredServerUrl();
    if (stored) {
      startConnect(stored); // returning users don't re-enter the target every session (PLAN §2 #1)
    } else {
      startProbe(); // page served by the server itself → connect same-origin automatically (PLAN §2 #2)
    }
    return () => teardownSocket(); // unmount cleanup only — never tears down mid-session
  }, []);

  // --- session key flow (PLAN §5) ----------------------------------------------

  async function runJoinFlow(socket: Socket) {
    setSessionPhase({ kind: 'joining' });
    setSessionError(null);
    const ack = await emitWithAck<{ ok?: boolean; role?: string; sessionExists?: boolean; error?: string }>(socket, EVENTS.HOST_JOIN, {}); // no key — plain join (PLAN §5 #1/#2)
    if (!ack || !ack.ok) {
      setSessionPhase({ kind: 'guest' }); // defensive fallback — never invent hosting client-side
      return;
    }
    if (ack.role === 'host') {
      setSessionPhase({ kind: 'host' }); // defensive — empty payload should not grant host, but trust the server over local state
      return;
    }
    if (!ack.sessionExists) {
      setSessionPhase({ kind: 'keyPrompt', mode: 'noSession' }); // first joiner becomes host (PLAN §5 #1)
      return;
    }
    setSessionPhase({ kind: 'keyPrompt', mode: 'existingSession' }); // session exists — guest by default (PLAN §5 #2/#3)
  }

  async function submitKey(socket: Socket, key: string) {
    setSessionPhase({ kind: 'joining' });
    const ack = await emitWithAck<{ ok?: boolean; role?: string; sessionExists?: boolean; error?: string }>(socket, EVENTS.HOST_JOIN, { key }); // host:join with the key (PLAN §5 #1/#3)
    if (ack?.ok && ack.role === 'host') {
      setSessionError(null);
      setSessionPhase({ kind: 'host' });
      return;
    }
    // Failure — never hard-denied (PLAN §5 #3): surface the server message and re-read current state.
    const error = ack?.error ?? 'No response from server — joined as guest view';
    setSessionError(error);
    await runJoinFlow(socket); // fresh empty-payload join → renders whatever is true now (existing session prompt or guest view) with the error shown above it
  }

  function joinAsGuest() {
    setSessionError(null);
    setSessionPhase({ kind: 'guest' }); // no emit — we never claimed hosting, so nothing to undo (PLAN §5 #2/#3)
  }

  function handleKeySubmit(key: string) {
    const socket = socketRef.current;
    if (!socket) {
      return; // not connected — the prompt is only rendered while connected, so this should never happen
    }
    void submitKey(socket, key);
  }

  function handlePromptSubmit(url: string) {
    saveServerUrl(url); // returning users don't re-enter the target every session (PLAN §2 #1)
    startConnect(url);
  }

  function handleChangeServer() {
    clearStoredServerUrl();
    teardownSocket();
    setSnapshot(null);
    setSessionError(null);
    setIsConnected(false);
    setPhase({ kind: 'prompt' }); // user explicitly chose to re-enter the target — never auto-probe again
  }

  function handleRetry() {
    if (phase.kind === 'failed' && phase.url) {
      startConnect(phase.url); // retry the same target after a failure
    }
  }

  // --- render helpers -----------------------------------------------------------

  function connectionLine(): string {
    if (phase.kind === 'probing') {
      return 'Connecting…';
    }
    if (phase.kind === 'prompt') {
      return 'Not connected — enter the server address above';
    }
    if (phase.kind === 'connecting') {
      return `Connecting to ${phase.url}…`;
    }
    if (phase.kind === 'failed') {
      return phase.message;
    }
    // connected — show the target and role honestly, never invented client-side
    const url = targetUrlRef.current || 'same origin';
    const role = sessionPhase.kind === 'host' ? 'host' : sessionPhase.kind === 'guest' ? 'guest view' : 'joining…';
    return `Connected to ${url} · ${role}`;
  }

  function renderBanner() {
    if (phase.kind === 'probing') {
      return <span className="status-banner status-banner--connecting" role="status">Connecting…</span>;
    }
    if (phase.kind === 'prompt') {
      return <span className="status-banner status-banner--idle" role="status">Not connected — enter the server address below</span>;
    }
    if (phase.kind === 'connecting') {
      return <span className="status-banner status-banner--connecting" role="status">Connecting to {phase.url}…</span>;
    }
    if (phase.kind === 'failed') {
      return <span className="status-banner status-banner--error" role="alert">Connection failed</span>;
    }
    // connected — session state drives the banner
    if (!isConnected) {
      return <span className="status-banner status-banner--connecting" role="status">Disconnected — reconnecting…</span>;
    }
    switch (sessionPhase.kind) {
      case 'joining':
        return <span className="status-banner status-banner--connecting" role="status">Joining session…</span>;
      case 'keyPrompt':
        return <span className="status-banner status-banner--idle" role="status">Choose how to join below</span>;
      case 'host':
        return <span className="status-banner status-banner--host" role="status">Host — you control the board</span>;
      case 'guest':
        return <span className="status-banner status-banner--guest" role="status">Guest — read-only view{sessionError ? ` · ${sessionError}` : ''}</span>;
    }
  }

  const showChangeServer = phase.kind === 'connecting' || phase.kind === 'connected' || phase.kind === 'failed';

  // --- render -------------------------------------------------------------------

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="app-title">keg-brawl</h1>
        {renderBanner()}
      </header>

      {phase.kind === 'prompt' ? (
        <ServerPrompt error={phase.error} onSubmit={handlePromptSubmit} />
      ) : null}

      {phase.kind === 'failed' ? (
        <div className="prompt-panel prompt-panel--error" role="alert">
          <h2 className="prompt-title">Couldn&apos;t connect</h2>
          <p className="prompt-hint">{phase.message}</p>
          <div className="prompt-actions">
            {phase.url ? (
              <button type="button" className="btn btn--primary" onClick={handleRetry}>Retry</button>
            ) : null}
            <button type="button" className="btn btn--ghost" onClick={handleChangeServer}>Change server…</button>
          </div>
        </div>
      ) : null}

      {phase.kind === 'connected' && sessionPhase.kind === 'keyPrompt' ? (
        <SessionKeyPrompt mode={sessionPhase.mode} error={sessionError} onSubmit={handleKeySubmit} onJoinAsGuest={joinAsGuest} />
      ) : null}

      <main className="board-area">
        <div className="board" aria-label="keg-brawl grid — rows 1–3, columns A–H">
          {/* Column letters across the top */}
          <span />
          {GRID_COLS.map(col => (
            <div key={`letter-${col}`} className="col-letter" aria-hidden="true">{col}</div>
          ))}

          {/* Rows: row number down the left side, then its cells */}
          {GRID_ROWS.map(row => (
            <Fragment key={`row-${row}`}>
              <div className="row-number" aria-hidden="true">{row}</div>
              {GRID_COLS.map(col => {
                const id = cellId(col, row);
                const markerColor = MARKER_COLS[col]; // decorative only — never game logic
                return (
                  <div key={id} className={cellClassName(id)} data-cell={id}>
                    {markerColor ? <span className={`marker marker--${markerColor}`} aria-hidden="true">+1</span> : null}
                  </div>
                );
              })}
            </Fragment>
          ))}

          {/* Keg layer — always on top of everything (PLAN.md §4/§7). Empty until the keg is rendered from a snapshot (Task 10). */}
          <div className="keg-layer" aria-hidden="true" />
        </div>
      </main>

      <footer className="status-bar">
        <span>{connectionLine()}</span>
        {snapshot ? (
          <span className="status-line--live">Snapshot received — {snapshot.characters.length} character(s), turn: {snapshot.currentTurn ?? 'none'}</span>
        ) : null}
        {showChangeServer ? (
          <button type="button" className="btn btn--ghost btn--small" onClick={handleChangeServer}>Change server…</button>
        ) : null}
      </footer>
    </div>
  );
}
