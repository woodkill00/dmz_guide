# Data model

SourceStatus version 1 contains generatedAt and exactly four domain rows: maps, weapons, items, upgrades. Each row has a fixed label, state (available/unavailable), nullable attempt time, scope label, bounded observations and fixed tool links. Observations use allowlisted provider IDs, stage/outcome enums, nullable nonnegative counts (added/changed/unchanged/missing) and nullable real receipt timestamps. Missing data is null, not zero. Raw source errors and prose are excluded. Counts describe their named receipt scope, never complete-game coverage.

No persistence or player data changes. Catalog file verification batches reserve the total expected bytes before launching reads, use existing per-file safety checks and compare every digest. There is no cross-call cache; changed inputs invalidate the current read or produce a different revision.

Fixed metadata lives in src/domain/source-status.mjs, without server dependencies. Each domain has records (at most six {label,href} links, empty unless a known public weapon identity resolves). Weapons resolve proposal slugs against official catalog membership and exact file identity/kind; source-only IDs never become routes. Local operational review uses the existing manager service handoff. Deadline fallback marks all domains unavailable/partial; a late in-flight read cannot start another read after abort.
