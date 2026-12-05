# Verification boundary contracts

Design contracts, not claims that endpoints already exist. Resolve actual routes through existing author/map capability registry during implementation. No arbitrary path/file/network proxy operation is introduced.

## Read and private save

- Project subjects/cases by admitted owner, filters and cursor. Return eligible/indexed/excluded counts and `limited`, protocol version, binding and supported capabilities. Filter spoilers before any serialization/counts. Deterministic sorting and keyset cursor; duplicates suppressed by exact case identity only.
- Private `saveDraft` / `appendDecision`: typed payload plus expected partition revision. Validate bytes/schema/refs before atomic compare-and-swap; stale conflict returns current revision and retains the unsaved candidate. Never overwrite on conflict. Storage unavailable is explicit and permits bounded export.
- Private `attachImage`: decode/normalize using existing tools, enforce image/dimension/aggregate limits before commit. Do not keep partial blobs on cancellation/failure. Accept existing safe raster formats only; no SVG/HTML upload execution or arbitrary remote fetch. Original/private vs sanitized selected copy recorded separately.

## Canonical correction handoff

**No-change review save:** An unchanged confirmation, dispute, rejection, not-applicable or deferral can be saved to `content/verification/` using the bounded author document writer without invoking a canonical correction. Require current case/dependency binding, expected editorial revision and idempotent operation ID. `canonicalChange: none` never claims an applied correction to the reviewed field. An optional committed owning-editor receipt may describe a document-only or unrelated-field edit; the writer derives application from its server-recorded changed canonical fields, never from the mere presence of a receipt. Validate evidence/conclusion rules equally for this path. Stale source/field state requires comparison before a new reviewed event; drafts remain available. This path preserves review work in the repository even when no fact needs editing.

1. Resolve allowed owner + subject + field and current capability; build correction proposal and exact dependency binding. Unknown writer means read-only proposal/external editor link.
2. Existing owning editor shows readable diff, semantic/version/dependent impacts and field locks. Preview captures expected revision and impact hash. A changed dependency invalidates preview.
3. Explicit save through opt-in loopback author or map owner writer, with existing origin/host/CSRF protections and operation ID. Client requests cannot choose arbitrary files. Reuse existing path/symlink guards, writer locks and bounded validation.
4. Consume owner receipt; exact operation retries reuse receipt, operation-ID reuse with different payload fails. Lost response checks operation status. Reader refresh is separate and may fail while saved data remains valid.
5. Append reviewed editorial document referencing receipt only after verification that applied field/revision matches; retry editorial stage independently. Private evidence is not automatically promoted. No promise of atomic transactions across browser/catalog/map stores.

**Create versus update:** Missing-record proposals use `operation: create`, an explicit owner-issued candidate ID, expected owner-index revision and an absent-subject precondition. Preview duplicate candidates before acceptance; existing identity conflicts require choosing the existing subject or a justified distinct variant. Save rechecks absence and index revision under the owner lock; no upsert or name-based merge. New relationship creation validates endpoint existence and semantics. Updates use `operation: update` with existing subject revision. Receipts explicitly state create/update and final IDs; retries cannot create a second record. Unsupported create capabilities retain a proposal rather than reporting successful addition.

Repository rollback is a separate reviewed owner operation with current revision, never an undo overwrite. Static mode cannot apply repo corrections and says so before editing; private review still works. Public deployments must not expose owner author routes.

## Import/export

Versioned JSON includes explicit partitions, typed subjects, decisions/protocols, source/context metadata and image refs/hashes. No player state, account secrets or absolute filesystem paths. URLs allow https external references or registered local reader links; reject javascript/data schemes and invalid local return links. Render imported strings as text.

Before admission show added/identical/conflicting/unresolved/stale counts and excluded private references. Same event ID + different payload is conflict; identical event no-op. Validate all parts before a single partition commit; multi-partition import explicitly reports partition outcomes and never implies all-or-nothing. Unsupported schema/over-limit/quota errors preserve previous valid records. No automatic trust upgrade from imported status flags; validate evidence/context/decision rules and recompute bindings/conclusions.

**Private screenshot transfer:** Export notes downloads bounded JSON and explicitly states that it excludes image bytes. Download evidence images shows selected normalized private copies with captions/privacy warnings and downloads hash-named raster files, with individual-file fallback. Original owner files are left untouched outside this store; raw originals are never automatically exported or published. Import notes then Choose evidence images (multi-file input) validates each file against its manifest hash/role/limits before relinking. Reordered filenames cannot change identity. Missing/mismatched files remain missing, never silently cleared or counted as visual proof. Existing page self-contained bundles cover approved page media only. No browser profile or real-owner restore operation is involved.

## Source refresh

Existing configured collectors stage captures; no arbitrary site scrape from evidence URLs. Failed or missing fetch retains last valid data. Source changes produce per-field comparisons and impact cases. Locks preserve values while differences remain reviewable. Source origin/derivation grouping requires review before independent-corroboration claims. Repeated same snapshot/decision is idempotent. No source refresh silently completes cases or alters profile.
