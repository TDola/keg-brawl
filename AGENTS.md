# AGENTS.md — keg-brawl (root)

You are working on **keg-brawl**, a very basic online grid game. Read this file first, then `PLAN.md`, before touching anything.

## What the project is

A single host controls a 3x8 grid (rows labeled 1–3 vertically, columns A–H horizontally). Everyone else watches from their browser and stays in sync with the host's changes via websockets. The full game state — including custom character images uploaded during play — can be exported to / imported from a single base64 string that can be copied out or pasted back in.

## Hard rules for agents

1. **Do not add dependencies** beyond what's listed in PLAN.md §2 (Express, socket.io + socket.io-client, React + react-dom, TypeScript/esbuild/ESLint dev tooling) or this file's Unit testing section (Jest 30.5 + ts-jest) without updating `PLAN.md` first and getting explicit approval. The goal is a small, free-hostable Node 26 app with minimal moving parts.
2. **Host authority:** only the host may mutate game state or move characters. Viewers are read-only; they receive broadcasts from the server. Never let client input bypass this — all mutations go through the server and are validated there.
3. **The plan is finalized** (see PLAN.md §12) and all planned tasks are built and tested. Do not add scope or change behavior without owner sign-off — if a task is not covered by the plan, stop and ask.
4. Keep state in memory (no database) unless the plan changes that decision. Persistence across restarts comes from base64 import/export, not a DB.
5. Node 26 is required (see `.nvmrc` and `package.json` engines). Do not downgrade or use features requiring newer majors without updating the plan.
6. Keep files small and single-purpose. One module per concern; see folder map below.
7. When you add a feature, update this file (or the relevant subfolder AGENTS.md) if it changes how agents should work in that area.
8. **You must run and test your work before calling it done** — see the Run & test workflow below. Never claim something works that you did not verify; if a check cannot be performed in your environment, say so explicitly and hand it to the owner or next agent instead of pretending it passed.
9. **Every pure module (src/game, src/import-export, shared) must have unit tests** written with Jest 30.5 before the step is marked done — and those tests must achieve **>90% coverage** (branches/functions/lines/statements). Tests must cover happy paths, edge cases, and error paths. See the Unit testing section below for Jest 30.5 patterns.
10. **Stop what you start; clean up stale servers.** If you start the service yourself to run tests (`npm start` / `node src/server.ts`), end it when you are done — do not leave a server running on port 3000 for the next agent or the owner to find. If one is already running when you arrive and looks like a leftover from another agent, you have permission to kill it before starting your own (see "Starting and stopping the service during tests" below).

## Folder map

| Path | Purpose |
| --- | --- |
| `src/server.ts` | Entry point: creates HTTP server, attaches socket.io, wires routes and game modules. Runs directly from source via Node's native TypeScript support — no build step. |
| `src/game/grid.ts` | Grid constants (rows 1–3, cols A–H) and cell-id helpers (e.g. `C2`). Pure module, no I/O. Unit-tested (`grid.test.ts`). |
| `src/game/state.ts` | In-memory game state: players (name, cell, team, low-res image), keg position, currentTurn, bounded log of moves + dice rolls; validation of host actions incl. player CRUD and D6 rolls. Pure module, no I/O. Unit-tested (`state.test.ts`). |
| `src/net/socket.ts` | socket.io wiring: client connection flow (IP/port prompt when external), session key flow, host role, event handlers calling into state.ts, broadcasts to viewers. Permissive CORS; bind 0.0.0.0 by default with `HOST` env override. |
| `src/import-export/snapshot.ts` | Base64 encode/decode of the full game state (including image data URLs, currentTurn, bounded log — NOT the session key); validation on import. Pure module. Unit-tested (`snapshot.test.ts`). |
| `src/http/routes.ts` | Express routes: static file serving from `public/`, health check (`GET /healthz`). Thin handlers delegating to game/import-export modules. |
| `client/` | React + TypeScript source for the browser app (bundled by esbuild into `public/dist/bundle.js`; imports `socket.io-client` from npm — never an external script tag / CDN reference): page shell, grid rendering with snap-to-grid drag & drop, host controls vs guest read-only view, player CRUD panel, dice button, import/export (inline panel for host; modal dialog opened from the footer for guests), auto-updating log (host: below the panels; guest: directly under the grid). Unit tests are not applicable here (DOM required) — validated via manual E2E (PLAN.md §10). |
| `public/` | Static assets served by Express: `index.html` shell, `css/style.css`, and built output in `dist/bundle.js` (generated — do not edit by hand). |
| `shared/constants.ts` | Constants shared between server and browser (grid labels, cell id format, event names). Dependency-free; imported by both sides. Unit-tested (`constants.test.ts`). |
| `tasks/` | Per-task briefs for the build (Tasks 01–15, all complete). `TASKS.md` is the index. |
| `scripts/` | Throwaway E2E verification scripts used during Tasks 12–13 (Node-only, no deps). Kept for reference. |
| `PLAN.md` | The detailed implementation plan — the source of truth for what gets built and in what order. Build it with the owner before coding. |

## Visual reference (rough design — not authoritative)

`samples/` contains two sample images of the grid, included as a rough visual target for the client:
- `samples/grid empty sample.png` — bare board: black background around the grid; column letters A–H across the top and row numbers 1–3 down the left side; white cells except **A2 (red)** and **H2 (blue)** as team goals; red "+1" markers in column B (rows 1–3) and blue "+1" markers in column G (rows 1–3) — fixed decorative drawings for roleplay purposes only, not game logic; keg drawn as a brown circle at E2.
- `samples/grid with portraits and keg.png` — same board with character portraits placed (e.g. A1, B2, D3, E1, H2); portraits render larger than the cells they occupy and overlap neighbouring cells; the keg still renders on top at E2.

These images are a **rough design reference only** — PLAN.md remains the source of truth for behavior. The "+1" markers are fixed decorative drawings on the grid for roleplay purposes; they carry no game logic (no scoring, validation, or effects) and must not be wired into any rules. Anything else in the samples beyond what PLAN.md specifies (e.g. portraits overflowing cell boundaries) is illustrative and must not be implemented as-is without owner confirmation. The plan's required behaviors still apply: thick red/blue team borders with glow for the active turn's team, keg always on top, snap-to-grid placement, one character per cell (keg exempt).

## Run & test workflow (required — do not skip)

**You must be able to run and see what you are building before calling a step done. This is mandatory, not optional.** Build in small steps and test after each one:

1. `npm install` — installs dependencies from package.json (Express + socket.io at runtime; React, socket.io-client, esbuild/TypeScript/ESLint as dev tooling). Requires Node 26+ (see `.nvmrc` / engines). If this fails, fix it before doing anything else.
2. `npm run build` — bundles the client with esbuild into `public/dist/bundle.js`. The server needs **no** build step: Node 26 runs TypeScript directly (see Native TypeScript below). If this fails, fix it before doing anything else.
3. `npm start` — runs the server from source at `http://localhost:3000` (default port; Render sets its own `PORT`). The app is then available in a browser or via curl.
4. Verify by actually running it:
   - `curl http://localhost:3000/healthz` should return a 200 JSON health response (once implemented — until then, expect connection refused; that's expected pre-implementation).
   - Open the app in a browser at `http://localhost:3000` and check what you built visually if possible. **If no browser is available to you, say so explicitly** rather than claiming it works — use curl/node scripts for HTTP checks instead (e.g. fetch `/healthz`, fetch `/index.html`, confirm the bundle loads).
   - If something can't be verified in your environment (e.g. visual browser check), state that plainly and hand the verification to the owner or next agent instead of pretending it passed.
5. `npm run typecheck` — runs `tsc --noEmit` for both server/shared and client code; must pass before you call a step done. Fix errors, don't suppress them without approval.
6. `npm run lint` — must pass before you call a step done. Fix lint errors, don't suppress them without approval.
7. `npm run test` — runs Jest unit tests for pure modules (src/game, src/import-export, shared); must pass before you call a step done. Also run `npm run test:coverage` and confirm **>90% coverage** for the modified module(s). See the Unit testing section below for how to write tests. Fix failures, don't skip them.
8. Test each change against the manual end-to-end checklist in PLAN.md §10 (host join → CRUD → move → keg over portraits → turn glow → dice roll + log entry → refresh as host with key re-entry → guest sync → export/import round trip).

**Small steps:** implement one planned step at a time, run/test after each, then move on. Do not batch multiple untested changes together. If you get stuck, stop and report rather than pushing forward with broken code.

### Starting and stopping the service during tests

- **If you start the service yourself** — `npm start` or `node src/server.ts` — **stop it when you are done** with testing. Kill your own process before finishing; do not leave a stray server running on port 3000 (or whatever `PORT` is set to) for the next agent or the owner to find.
- **If the service is already running** when you arrive — e.g. something responds at `http://localhost:3000/healthz`, or a process like `node src/server.ts` / `npm start` is listening on port 3000 — it may be a leftover from another agent. **You have permission to kill it** and start fresh, in case another agent left it running by mistake. Check what's actually listening first (e.g. `lsof -i :3000` or `ps aux | grep 'src/server.ts'`); if it looks like this project's server, stop it before starting your own.

## Headless browser verification (Flatpak Brave on this system)

Brave is installed here as a **Flatpak**. Headless instances give real visual/DOM verification without adding any dependencies (Node ≥ 26 ships a native WebSocket client, enough to speak CDP):

```bash
# one instance per role; separate profile dir + debug port per instance
brave-browser --headless --no-sandbox --disable-gpu --hide-scrollbars \
  --user-data-dir=/tmp/kb-h1 --remote-debugging-port=9222 --window-size=1456,900 http://localhost:3000 &
brave-browser --headless --no-sandbox --disable-gpu --hide-scrollbars \
  --user-data-dir=/tmp/kb-g1 --remote-debugging-port=9223 --window-size=1456,900 http://localhost:3000 &
```

Drive them from a throwaway Node script (no npm deps): `fetch('http://127.0.0.1:<port>/json')` → pick the `type: "page"` target → open its `webSocketDebuggerUrl` → `Runtime.evaluate` for DOM assertions, `Page.captureScreenshot` for images, `Input.dispatchKeyEvent` (Esc) / `Input.dispatchMouseEvent` (backdrop clicks) for interaction.

Gotchas learned the hard way on this system:

- **The Flatpak sandbox gives each instance a private `/tmp`** — `--screenshot=/tmp/x.png` silently produces nothing on the real filesystem. Capture via CDP (`Page.captureScreenshot` returns base64) and let the *Node* process (host filesystem) write the file, e.g. under `$HOME`.
- `--headless=new` produced no screenshot on Brave 159; plain `--headless` worked. `--no-sandbox` is required.
- Never kill with `pkill -f "src/server.ts"` — the pattern matches the invoking shell's own command line and kills your own command (exit 143). Use `pgrep -f "kb-[hg]1"` (bracket trick) or check `ss -ltnp` by port, then kill by PID.
- The session flow gates the host UI: on a **fresh** server the first client sees the session-key prompt and becomes host only after submitting a key (PLAN §5 #1); a second client gets “Join as guest instead”. After `location.reload()` the host view needs the key re-entered (existing-session mode starts collapsed). Verification scripts must account for this or they wait forever for a host panel that never renders.
- Clean up when done: kill the headless instances and the dev server; leave ports 3000 / 9222 / 9223 free for the next agent.

## Native TypeScript (Node 26) — how server code must be written

The server runs directly from `src/**/*.ts` via Node's built-in type stripping — there is no compile step and no `dist/` output for the server. Consequences:

- Relative imports in server code **must include the explicit file extension**, e.g. `import { ... } from './game/state.ts'` (not `'./game/state'`). Node requires it at runtime; tsc typechecks it via `allowImportingTsExtensions`.
- Only **erasable TypeScript syntax** is allowed: no enums, namespaces with runtime code, parameter properties, or import aliases — these need JavaScript code generation and will crash at startup (`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`). `tsc --noEmit` enforces this via `erasableSyntaxOnly`; keep it on.
- Use `import type { ... } from '...'` for type-only imports — plain value imports of types crash at runtime (`verbatimModuleSyntax` is on and will flag them).
- The client is **not** run by Node: it stays bundled with esbuild into `public/dist/bundle.js`, which Express serves as a static asset. Keep JSX in the client only — Node's type stripping does not support `.tsx` files. Never import client code from server code.
- Shared constants live in `shared/constants.ts` and are imported by both sides; keep them dependency-free, erasable-syntax-only, and free of runtime imports (no Node or DOM APIs) so they work on both platforms.

## Unit testing with Jest 30.5 (required)

**Every pure module must have unit tests achieving >90% coverage (branches/functions/lines/statements) before the step is marked done.** Pure modules = no I/O, no network, no file system — just pure functions that transform data. These are:
- `src/game/grid.ts` — cell helpers, validation
- `src/game/state.ts` — state mutations, validation, D6 rolls
- `src/import-export/snapshot.ts` — encode/decode, schema validation
- `shared/constants.ts` — (minimal, but if it grows, test it)

**Do NOT unit-test these with Jest** — use manual E2E testing (PLAN.md §10) instead:
- `src/server.ts` — HTTP server creation (requires OS-level ports)
- `src/net/socket.ts` — socket.io connections (requires real sockets)
- `src/http/routes.ts` — Express routes (requires HTTP server)
- `client/` — React components (require DOM / browser APIs)

### Running tests

```bash
npm run test            # run all unit tests once
npm run test:watch      # watch mode — re-run on file changes
npm run test:coverage   # run with coverage report (requirement: >90% — see checklist below)
```

### Test file conventions

- Test files live **next to the source file** they test, named `<filename>.test.ts`. Examples:
  - `src/game/grid.test.ts` tests `src/game/grid.ts`
  - `src/game/state.test.ts` tests `src/game/state.ts`
  - `src/import-export/snapshot.test.ts` tests `src/import-export/snapshot.ts`
  - `shared/constants.test.ts` tests `shared/constants.ts`
- Use `describe` / `test` blocks to organize tests.
- Import Jest globals from `@jest/globals` for full type safety:
  ```ts
  import { describe, expect, test } from '@jest/globals';
  ```

### Jest 30.5 key patterns (from official docs)

#### Matchers (jestjs.io/docs/using-matchers)

Jest matchers are chained off `expect(...)` and come in several families:

**Equality:**
- `.toBe(value)` — strict equality (`===`), use for primitives and exact object identity
- `.toEqual(value)` — deep equality, use for objects, arrays, plain data
- `.toStrictEqual(value)` — like `toEqual` but also checks `undefined` keys and exact type match for primitives

**Truthiness:**
- `.toBeTruthy()` — `if` evaluates as true
- `.toBeFalsy()` — `if` evaluates as false
- `.toBeNull()` / `.toBeUndefined()` / `.toBeNaN()`

**Numbers:**
- `.toBeCloseTo(number, numDigits?)` — floating point comparison
- `.toBeGreaterThan(number)` / `.toBeGreaterThanOrEqual(number)`
- `.toBeLessThan(number)` / `.toBeLessThanOrEqual(number)`
- `.toBePositive()` / `.toBeNegative()`

**Strings:**
- `.toMatch(regexp | string)` — regex or substring matching
- `.toContain(item)` — array or string contains

**Exceptions:**
- `.toThrow(error?)` — function throws
- `.toThrowErrorMatchingSnapshot()` / `.toMatchSnapshot()` — snapshot testing (use sparingly)

**Asynchronous matchers** (see Asynchronous section below):
- `.resolves` — unwrap a fulfilled promise: `await expect(promise).resolves.toEqual(...)`
- `.rejects` — unwrap a rejected promise: `await expect(promise).rejects.toThrow(...)`

#### Asynchronous code (jestjs.io/docs/asynchronous)

**Callbacks:** use the `done` callback (older style):
```ts
test('completes asynchronously', (done) => {
  asyncOperation((err, result) => {
    expect(err).toBeNull();
    expect(result).toEqual(expectedValue);
    done();
  });
});
```

**Promises — preferred style with async/await:**
```ts
test('async operation resolves', async () => {
  const result = await someAsyncFunction();
  expect(result).toEqual(expectedValue);
});
```

**Promise matchers** (Jest 30.5):
```ts
// Unwrap a fulfilled promise
await expect(promiseThatResolves).resolves.toEqual('success');
await expect(promiseThatResolves).resolves.not.toBeNull();

// Unwrap a rejected promise
await expect(promiseThatRejects).rejects.toThrow('error message');
await expect(promiseThatRejects).rejects.toThrowSpecificError(MyError);
```

**Note:** when using `async/await` in test functions, the test *is* the async operation — no `done` callback needed. The test waits for the promise to resolve/reject before finishing.

**Timeouts:** async tests default to 10s (`testTimeout` in config). Override per-test:
```ts
test('slow async operation', async () => {
  // Jest 30.5 — pass a third option for timeout override
}, 30_000); // 30 seconds
```

#### Setup and teardown (jestjs.io/docs/setup-teardown)

**Per-test (inside each test):**
```ts
test('each test gets fresh state', () => {
  const state = createFreshState();
  // no shared state between tests
});
```

**Per-describe-block (before/after each test in a block):**
```ts
describe('state mutations', () => {
  let state: GameState;

  beforeEach(() => {
    state = createFreshState();  // fresh state for each test
  });

  afterAll(() => {
    // cleanup after all tests in this block (e.g. close DB connections)
  });

  test('adds a player', () => {
    expect(state.characters).toEqual([]);
    addPlayer(state, samplePlayer);
    expect(state.characters).toHaveLength(1);
  });
});
```

**Per-file (runs once before/after all tests):**
```ts
beforeAll(() => {
  // expensive setup runs once (e.g. build large fixtures)
});

afterAll(() => {
  // one-time teardown
});
```

**Important for keg-brawl:** Pure modules have no side effects, so you typically only need `beforeEach` to create fresh state per test. Avoid shared mutable state across tests.

#### Mock functions (jestjs.io/docs/mock-functions)

Since pure modules should have no I/O, mocking is rarely needed for unit tests. However, when testing code that *calls* other pure modules, use mocks to isolate behavior:

```ts
import { jest } from '@jest/globals';

// Create a mock function
const mockFn = jest.fn();
mockFn.mockReturnValue(42);
mockFn.mockImplementation(() => 'dynamic');
mockFn.mockRejectedValue(new Error('boom'));

// Assert it was called
expect(mockFn).toHaveBeenCalledTimes(1);
expect(mockFn).toHaveBeenCalledWith('expectedArg');
expect(mockFn).toHaveBeenLastCalledWith('lastArg');
expect(mockFn).toHaveBeenNthCalledWith(2, 'secondCallArg');
```

**Spying** on existing functions (use judiciously):
```ts
const spy = jest.spyOn(someModule, 'someFunction');
spy.mockImplementation((...args) => ['mocked', ...args]);
// ... test code ...
expect(spy).toHaveBeenCalledWith('expected');
spy.mockRestore();  // restore original after test
```

**Important:** Never mock pure module internals — test pure functions directly. Only mock I/O-layer functions (socket calls, HTTP requests) when testing integration points.

### Testing checklist (before calling a step done)

1. **Write tests alongside the implementation** — not after. Tests go in `<module>.test.ts` next to the source file.
2. **Test happy paths** — valid inputs produce expected outputs.
3. **Test edge cases** — empty arrays, null values, invalid cell ids, max-length logs, invalid base64.
4. **Test error paths** — invalid inputs throw or return errors as designed.
5. **Run `npm run test`** — all tests must pass before marking a step done.
6. **Run `npm run test:coverage`** — confirm **>90% coverage** for the modified module(s). There is no lower-coverage exception; if you cannot reach it, fix the tests or report the gap — do not accept it silently.
7. **Do NOT mock pure modules** — test them directly. Only mock I/O-layer functions (socket calls, HTTP requests) when testing integration points.
8. **Keep tests deterministic** — no random data unless seeded; no time-dependency unless mocked.

### Example test (state.ts)

```ts
import { describe, expect, test } from '@jest/globals';
import { createInitialState, addPlayer, validateCell } from './state.ts';

describe('grid helpers', () => {
  test('validates correct cell ids', () => {
    expect(validateCell('A1')).toBe(true);
    expect(validateCell('H3')).toBe(true);
    expect(validateCell('Z9')).toBe(false);
    expect(validateCell('')).toBe(false);
  });
});

describe('state mutations', () => {
  let state: GameState;

  beforeEach(() => {
    state = createInitialState();
  });

  test('starts with no characters', () => {
    expect(state.characters).toEqual([]);
  });

  test('adds a player and broadcasts snapshot', () => {
    const player = {
      id: 'char_test',
      label: 'Test',
      cell: 'C2',
      team: 'red' as const,
      image: 'data:image/png;base64,abc',
    };
    addPlayer(state, player);
    expect(state.characters).toHaveLength(1);
    expect(state.characters[0].label).toBe('Test');
  });

  test('rejects player on occupied cell', () => {
    const p1 = { id: 'char_1', label: 'A', cell: 'C2', team: 'red' as const, image: '' };
    const p2 = { id: 'char_2', label: 'B', cell: 'C2', team: 'blue' as const, image: '' };
    addPlayer(state, p1);
    const result = addPlayer(state, p2);  // returns error or throws
    expect(result).toBeInstanceOf(Error);
  });
});
```

## How to work here

- Start from `PLAN.md`; if a task is not covered by the plan, stop and ask rather than inventing scope.
- Implement one planned step at a time. Keep changes small and reviewable.
- After implementing, update the relevant AGENTS.md / PLAN.md notes so future agents inherit accurate context.
- **Write unit tests alongside implementation** — see the Unit testing section above. Tests must pass before a step is marked done.
