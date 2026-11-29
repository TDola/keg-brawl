# Graph Report - keg-brawl  (2026-11-29)

## Corpus Check
- 25 files · ~7,188 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 131 nodes · 120 edges · 25 communities (8 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `23279bb0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- dependencies
- compilerOptions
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
- compilerOptions

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 13 edges
2. `keg-brawl — detailed implementation plan (DRAFT for owner review)` - 12 edges
3. `compilerOptions` - 11 edges
4. `AGENTS.md — keg-brawl (root)` - 7 edges
5. `scripts` - 5 edges
6. `keg-brawl` - 5 edges
7. `typescript-eslint` - 3 edges
8. `2. Tech stack (confirmed via web search, Nov 2026)` - 3 edges
9. `engines` - 2 edges
10. `express@^5.3.0` - 2 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (25 total, 17 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.09
Nodes (28): description, devDependencies, esbuild@^0.28.2, eslint@^10.16.0, react@^19.3.1, react-dom@^19.3.1, @types/express@^5.0.6, @types/node@^26.6.11 (+20 more)

### Community 1 - "dependencies"
Cohesion: 0.40
Nodes (5): dependencies, express@^5.3.0, socket.io@^4.8.4, express, socket.io

### Community 2 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleResolution, noEmit (+6 more)

### Community 3 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, lint, start, typecheck

### Community 6 - "keg-brawl — detailed implementation plan (DRAFT for owner review)"
Cohesion: 0.13
Nodes (14): 10. File-by-file implementation order (after plan approval), 12. Decisions & remaining items (owner-confirmed, Nov 2026), 1. Goals & non-goals, 2. Tech stack (confirmed via web search, Nov 2026), 3. Grid model, 4. State model (in memory, server-side source of truth), 5. Host flow & session key, 6. Character portraits & image handling (+6 more)

### Community 14 - "AGENTS.md — keg-brawl (root)"
Cohesion: 0.25
Nodes (7): AGENTS.md — keg-brawl (root), Folder map, Hard rules for agents, How to work here, Native TypeScript (Node 26) — how server code must be written, Run & test workflow (required — do not skip), What the project is

### Community 15 - "keg-brawl"
Cohesion: 0.33
Nodes (5): Deployment modes, keg-brawl, Run & test, Stack (planned, confirmed Nov 2026), Status

### Community 24 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, module, moduleResolution, noEmit, skipLibCheck, strict (+4 more)

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0896551724137931 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Should `keg-brawl — detailed implementation plan (DRAFT for owner review)` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._