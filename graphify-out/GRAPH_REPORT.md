# Graph Report - keg-brawl  (2026-11-29)

## Corpus Check
- 21 files · ~6,402 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .css 1)

## Summary
- 97 nodes · 76 edges · 24 communities (7 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7d182b6b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- devDependencies
- dependencies
- scripts
- keg-brawl — detailed implementation plan (DRAFT for owner review)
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

## God Nodes (most connected - your core abstractions)
1. `keg-brawl — detailed implementation plan (DRAFT for owner review)` - 12 edges
2. `AGENTS.md — keg-brawl (root)` - 6 edges
3. `scripts` - 4 edges
4. `keg-brawl` - 4 edges
5. `2. Tech stack (confirmed via web search, Nov 2026)` - 3 edges
6. `engines` - 2 edges
7. `TODO: placeholder — see PLAN.md and AGENTS.md before implementing` - 1 edges
8. `TODO: placeholder — see PLAN.md and AGENTS.md before implementing` - 1 edges
9. `private` - 1 edges
10. `node` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (24 total, 17 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.11
Nodes (18): description, engines, node, name, private, type, version, esbuild (+10 more)

### Community 1 - "devDependencies"
Cohesion: 0.25
Nodes (8): devDependencies, esbuild, eslint, @types/express, @types/node, @types/react, typescript, typescript-eslint

### Community 2 - "dependencies"
Cohesion: 0.40
Nodes (5): dependencies, express, react, react-dom, socket.io

### Community 3 - "scripts"
Cohesion: 0.50
Nodes (4): scripts, build, lint, start

### Community 6 - "keg-brawl — detailed implementation plan (DRAFT for owner review)"
Cohesion: 0.13
Nodes (14): 10. File-by-file implementation order (after plan approval), 12. Decisions & remaining items (owner-confirmed, Nov 2026), 1. Goals & non-goals, 2. Tech stack (confirmed via web search, Nov 2026), 3. Grid model, 4. State model (in memory, server-side source of truth), 5. Host flow & session key, 6. Character portraits & image handling (+6 more)

### Community 14 - "AGENTS.md — keg-brawl (root)"
Cohesion: 0.29
Nodes (6): AGENTS.md — keg-brawl (root), Folder map, Hard rules for agents, How to work here, Run & test workflow (required — do not skip), What the project is

### Community 15 - "keg-brawl"
Cohesion: 0.40
Nodes (4): Deployment modes, keg-brawl, Stack (planned, confirmed Nov 2026), Status

## Knowledge Gaps
- **11 isolated node(s):** `express`, `socket.io`, `react`, `react-dom`, `@types/express` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 88 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `devDependencies` connect `devDependencies` to `package.json`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **What connects `express`, `socket.io`, `react` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `keg-brawl — detailed implementation plan (DRAFT for owner review)` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._