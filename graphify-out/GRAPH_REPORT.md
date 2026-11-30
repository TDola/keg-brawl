# Graph Report - keg-brawl  (2026-11-30)

## Corpus Check
- 41 files · ~15,963 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 285 nodes · 330 edges · 38 communities (25 shown, 13 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d2206e27`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- scripts
- compilerOptions
- Task 01 — Verify baseline tooling
- keg-brawl — detailed implementation plan (DRAFT for owner review)
- constants.ts
- GameState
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

## God Nodes (most connected - your core abstractions)
1. `GameState` - 21 edges
2. `StateError` - 16 edges
3. `compilerOptions` - 13 edges
4. `keg-brawl — detailed implementation plan` - 12 edges
5. `compilerOptions` - 11 edges
6. `validateSnapshot()` - 8 edges
7. `AGENTS.md — keg-brawl (root)` - 8 edges
8. `Team` - 7 edges
9. `isValidCellId()` - 7 edges
10. `scripts` - 6 edges

## Surprising Connections (you probably didn't know these)
- `Character` --references--> `Team`  [EXTRACTED]
  src/game/state.ts → shared/constants.ts
- `GameState` --references--> `Team`  [EXTRACTED]
  src/game/state.ts → shared/constants.ts
- `Snapshot` --references--> `Team`  [EXTRACTED]
  src/game/state.ts → shared/constants.ts
- `requireCell()` --calls--> `isValidCellId()`  [EXTRACTED]
  src/game/state.ts → src/game/grid.ts
- `validateCharacter()` --calls--> `isValidCellId()`  [EXTRACTED]
  src/import-export/snapshot.ts → src/game/grid.ts

## Import Cycles
- None detected.

## Communities (38 total, 13 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.08
Nodes (35): dependencies, express@^5.3.0, socket.io@^4.8.4, description, devDependencies, esbuild@^0.28.2, eslint@^10.16.0, react@^19.3.1 (+27 more)

### Community 1 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, lint, lint-fix, start, typecheck

### Community 2 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleResolution, noEmit (+6 more)

### Community 3 - "Task 01 — Verify baseline tooling"
Cohesion: 0.33
Nodes (5): Goal, Steps, Stop rule, Task 01 — Verify baseline tooling, Verify

### Community 6 - "keg-brawl — detailed implementation plan (DRAFT for owner review)"
Cohesion: 0.13
Nodes (14): 10. File-by-file implementation order (after plan approval), 12. Decisions & remaining items (owner-confirmed, Nov 2026), 1. Goals & non-goals, 2. Tech stack (confirmed via web search, Nov 2026), 3. Grid model, 4. State model (in memory, server-side source of truth), 5. Host flow & session key, 6. Character portraits & image handling (+6 more)

### Community 7 - "constants.ts"
Cohesion: 0.16
Nodes (14): CELL_ID_PATTERN, EVENTS, GOAL_CELLS, GRID_COLS, GRID_ROWS, LOG_KINDS, LogKind, TEAMS (+6 more)

### Community 9 - "GameState"
Cohesion: 0.10
Nodes (25): Team, isValidCellId(), AddCharacterInput, Character, GameState, IMAGE_URL_PATTERN, LABEL_MAX_LENGTH, LogEntry (+17 more)

### Community 14 - "AGENTS.md — keg-brawl (root)"
Cohesion: 0.22
Nodes (8): AGENTS.md — keg-brawl (root), Folder map, Hard rules for agents, How to work here, Native TypeScript (Node 26) — how server code must be written, Run & test workflow (required — do not skip), Visual reference (rough design — not authoritative), What the project is

### Community 15 - "keg-brawl"
Cohesion: 0.33
Nodes (5): Deployment modes, keg-brawl, Run & test, Stack (planned, confirmed Nov 2026), Status

### Community 24 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, module, moduleResolution, noEmit, skipLibCheck, strict (+4 more)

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

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07657657657657657 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Should `keg-brawl — detailed implementation plan (DRAFT for owner review)` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Should `GameState` be split into smaller, more focused modules?**
  _Cohesion score 0.09528214616096208 - nodes in this community are weakly interconnected._