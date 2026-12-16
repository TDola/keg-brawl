# Graph Report - keg-brawl  (2026-12-16)

## Corpus Check
- 59 files · ~36,326 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 479 nodes · 706 edges · 44 communities (34 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 19 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cc359630`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- devDependencies
- e2e-task12.mjs
- compilerOptions
- Task 01 — Verify baseline tooling
- App
- App.tsx
- keg-brawl — detailed implementation plan (DRAFT for owner review)
- constants.ts
- ImageField
- GameState
- socket.ts
- package.json
- ExportImportPanel
- AGENTS.md — keg-brawl (root)
- keg-brawl
- client/AGENTS.md
- public/AGENTS.md
- shared/AGENTS.md
- src/AGENTS.md
- game/AGENTS.md
- http/AGENTS.md
- import-export/AGENTS.md
- net/AGENTS.md
- compilerOptions
- Task 02 — Shared constants module
- Task 03 — Grid cell helpers
- Task 04 — In-memory game state + validation
- Task 05 — Import/export snapshot encode/decode + validation
- Task 06 — Socket.io wiring (session key flow, host role, events)
- Task 07 — Express routes + server entry point
- Task 08 — Client shell (index.html, CSS, grid layout)
- Task 09 — Client socket wiring + session key prompt flow
- Task 10 — Client grid rendering + drag & drop snap-to-grid
- Task 11 — Client player CRUD panel + image downscale
- Task 12 — Client turn control, dice button, log (+ session reset)
- Task 13 — Client export/import UI
- Task 14 — Manual end-to-end test checklist
- Task 15 — Docs + cleanup
- keg-brawl — agent task list
- e2e-task13.mjs
- scripts
- eslint.config.js
- typescript@^6.0.2

## God Nodes (most connected - your core abstractions)
1. `App()` - 37 edges
2. `GameState` - 27 edges
3. `setupSocketHandlers()` - 24 edges
4. `StateError` - 20 edges
5. `compilerOptions` - 13 edges
6. `compilerOptions` - 12 edges
7. `keg-brawl — detailed implementation plan` - 12 edges
8. `react` - 11 edges
9. `PlayerPanel()` - 10 edges
10. `BoardGrid()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `GameState` --references--> `Team`  [EXTRACTED]
  src/game/state.ts → shared/constants.ts
- `Character` --references--> `Team`  [EXTRACTED]
  src/game/state.ts → shared/constants.ts
- `Snapshot` --references--> `Team`  [EXTRACTED]
  src/game/state.ts → shared/constants.ts
- `App()` --calls--> `BoardGrid()`  [EXTRACTED]
  client/src/App.tsx → client/src/components/BoardGrid.tsx
- `App()` --calls--> `ExportImportPanel()`  [EXTRACTED]
  client/src/App.tsx → client/src/components/ExportImportPanel.tsx

## Import Cycles
- None detected.

## Communities (44 total, 10 thin omitted)

### Community 0 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, esbuild@^0.28.2, jest@^30.5.2, ts-jest@^29.4.0, @types/express@^5.0.6, @types/node@^26.6.11, @types/react@^19.3.3, esbuild (+5 more)

### Community 1 - "e2e-task12.mjs"
Cohesion: 0.17
Nodes (9): socket.io-client@^4.8.4, socket.io-client, afterMove, afterReset, afterRoll, guest, results, snapshots (+1 more)

### Community 2 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleResolution, noEmit (+6 more)

### Community 3 - "Task 01 — Verify baseline tooling"
Cohesion: 0.33
Nodes (5): Goal, Steps, Stop rule, Task 01 — Verify baseline tooling, Verify

### Community 4 - "App"
Cohesion: 0.07
Nodes (28): App(), adoptSocket(), handleChangeServer(), handleKeySubmit(), handlePromptSubmit(), handleRetry(), runJoinFlow(), startConnect() (+20 more)

### Community 5 - "App.tsx"
Cohesion: 0.05
Nodes (37): Phase, SessionPhase, baseCellClassName(), BoardGrid(), handleCellDrop(), BoardGridProps, cellId(), DragPayload (+29 more)

### Community 6 - "keg-brawl — detailed implementation plan (DRAFT for owner review)"
Cohesion: 0.13
Nodes (14): 10. File-by-file implementation order (after plan approval), 12. Decisions & remaining items (owner-confirmed, Nov 2026), 1. Goals & non-goals, 2. Tech stack (confirmed via web search, Nov 2026), 3. Grid model, 4. State model (in memory, server-side source of truth), 5. Host flow & session key, 6. Character portraits & image handling (+6 more)

### Community 7 - "constants.ts"
Cohesion: 0.19
Nodes (15): CELL_ID_PATTERN, EVENTS, GOAL_CELLS, GRID_COLS, GRID_ROWS, LOG_KINDS, LogKind, TEAMS (+7 more)

### Community 8 - "ImageField"
Cohesion: 0.28
Nodes (9): ImageField(), handleFile(), handleFileChange(), handlePaste(), ImageFieldProps, downscaleImage(), hasTransparency(), loadImage() (+1 more)

### Community 9 - "GameState"
Cohesion: 0.07
Nodes (41): Team, AddCharacterInput, Character, GameState, IMAGE_URL_PATTERN, LABEL_MAX_LENGTH, LogEntry, MAX_LOG_ENTRIES (+33 more)

### Community 10 - "socket.ts"
Cohesion: 0.15
Nodes (12): dependencies, express@^5.3.0, socket.io@^4.8.4, express, socket.io, PUBLIC_DIR, registerRoutes(), app (+4 more)

### Community 12 - "package.json"
Cohesion: 0.17
Nodes (11): description, react-dom@^19.3.1, @types/react-dom@^19.3.0, engines, node, name, private, type (+3 more)

### Community 13 - "ExportImportPanel"
Cohesion: 0.29
Nodes (5): ExportImportPanel(), handleImport(), handleLoadExport(), run(), ExportImportPanelProps

### Community 14 - "AGENTS.md — keg-brawl (root)"
Cohesion: 0.10
Nodes (19): AGENTS.md — keg-brawl (root), Asynchronous code (jestjs.io/docs/asynchronous), Example test (state.ts), Folder map, Hard rules for agents, How to work here, Jest 30.5 key patterns (from official docs), Matchers (jestjs.io/docs/using-matchers) (+11 more)

### Community 15 - "keg-brawl"
Cohesion: 0.33
Nodes (5): Deployment modes, keg-brawl, Run & test, Stack (planned, confirmed Nov 2026), Status

### Community 24 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, isolatedModules, module, moduleResolution, noEmit, skipLibCheck (+5 more)

### Community 25 - "Task 02 — Shared constants module"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §3, §7; AGENTS.md folder map), Stop rule, Task 02 — Shared constants module, Verify

### Community 26 - "Task 03 — Grid cell helpers"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §3, §10 step 3; AGENTS.md folder map), Stop rule, Task 03 — Grid cell helpers, Verify

### Community 27 - "Task 04 — In-memory game state + validation"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §4, §7; AGENTS.md folder map), Stop rule, Task 04 — In-memory game state + validation, Verify

### Community 28 - "Task 05 — Import/export snapshot encode/decode + validation"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §8; AGENTS.md folder map), Stop rule, Task 05 — Import/export snapshot encode/decode + validation, Verify

### Community 29 - "Task 06 — Socket.io wiring (session key flow, host role, events)"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §5, §7, §10 step 6; AGENTS.md folder map), Stop rule, Task 06 — Socket.io wiring (session key flow, host role, events), Verify

### Community 30 - "Task 07 — Express routes + server entry point"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §9, §10 step 7; AGENTS.md folder map), Stop rule, Task 07 — Express routes + server entry point, Verify

### Community 31 - "Task 08 — Client shell (index.html, CSS, grid layout)"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §10 step 8; root AGENTS.md visual reference), Stop rule, Task 08 — Client shell (index.html, CSS, grid layout), Verify

### Community 32 - "Task 09 — Client socket wiring + session key prompt flow"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §2 deployment modes, §5 host flow; AGENTS.md folder map), Stop rule, Task 09 — Client socket wiring + session key prompt flow, Verify

### Community 33 - "Task 10 — Client grid rendering + drag & drop snap-to-grid"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §7 interactions & sync model; AGENTS.md folder map), Stop rule, Task 10 — Client grid rendering + drag & drop snap-to-grid, Verify

### Community 34 - "Task 11 — Client player CRUD panel + image downscale"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §6; AGENTS.md folder map), Stop rule, Task 11 — Client player CRUD panel + image downscale, Verify

### Community 35 - "Task 12 — Client turn control, dice button, log (+ session reset)"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §7 interactions & sync model; AGENTS.md folder map), Stop rule, Task 12 — Client turn control, dice button, log (+ session reset), Verify

### Community 36 - "Task 13 — Client export/import UI"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §8; AGENTS.md folder map), Stop rule, Task 13 — Client export/import UI, Verify

### Community 37 - "Task 14 — Manual end-to-end test checklist"
Cohesion: 0.33
Nodes (5): Checklist (PLAN.md §10 step 10), Goal, Stop rule, Task 14 — Manual end-to-end test checklist, Verify / report

### Community 38 - "Task 15 — Docs + cleanup"
Cohesion: 0.33
Nodes (5): Goal, Requirements (PLAN.md §10 step 11; AGENTS.md folder map), Stop rule, Task 15 — Docs + cleanup, Verify

### Community 39 - "keg-brawl — agent task list"
Cohesion: 0.40
Nodes (4): How to work here — read this first, keg-brawl — agent task list, Rules that apply to every task, Task list (in order)

### Community 40 - "e2e-task13.mjs"
Cohesion: 0.20
Nodes (6): afterImport, guest, results, snapshots, socket, stateBeforeExport

### Community 41 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, lint, start, test, test:coverage, test:watch, typecheck

### Community 42 - "eslint.config.js"
Cohesion: 0.29
Nodes (6): eslint@^10.16.0, @stylistic/eslint-plugin@^6.0.1, typescript-eslint@^8.74.0, eslint, @stylistic/eslint-plugin, typescript-eslint

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App()` connect `App` to `ExportImportPanel`, `App.tsx`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `setupSocketHandlers()` (e.g. with `.addCharacter()` and `.checkHostKey()`) actually correct?**
  _`setupSocketHandlers()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `socket.io-client` connect `e2e-task12.mjs` to `e2e-task13.mjs`, `package.json`, `App.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `App` be split into smaller, more focused modules?**
  _Cohesion score 0.06976744186046512 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.tsx` to `ImageField`, `package.json`, `App`, `ExportImportPanel`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05480225988700565 - nodes in this community are weakly interconnected._