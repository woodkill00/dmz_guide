# Verification data model

## Identity and ownership

`SubjectRef = {owner, packId?, collection, recordId, mapId?, floorId?, variantId?}`. Owners are a closed enum: catalog, map-source, map-workspace, key-access, weapon-intel. No filesystem paths accepted from clients. An explicit registry maps owner to resolver/writer; unsupported kinds are read-only. A relationship subject adds stable relationship ID and endpoint refs. Labels are never IDs.

`CaseKey = subject + fieldPath + protocolId`. `fieldPath` is an owner-allowlisted semantic field, not arbitrary JSON Pointer mutation. Protocols include all supported existing fields and relationships; a full subject index allows manual verification beyond gap findings. Auto-gap case maps retain old finding IDs as aliases.

## Records

| Record                       | Essential fields                                                                                                                                                                                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Case projection              | key, subject, currentValue, sourceRefs, dependencies, binding, protocol/version, reason, reader/editor URLs, capability, spoiler policy                                                                                                                               |
| Evidence                     | id, type(source-capture/gameplay-observation), source URL/capture hash/origin refs or observation method, observedAt, capturedAt, game/mode/build-known-or-unknown, map/floor/weapon conditions, notes, image refs/roles, rights/privacy                              |
| Decision event               | id, case key/binding, previousEventId, actor(local-owner), recordedAt, workflow outcome, evidence conclusion, reason, evidence refs, protocol version, optional proposal/receipt refs                                                                                 |
| Draft/session                | revision, selected case/step, filters/sort, form values, pending evidence refs, dirty flag; domain/pack partition                                                                                                                                                     |
| Proposal                     | id, owner subject, allowlisted old/new fields, expected revision, impact/dependency fingerprint, evidence refs, field-lock preference, operation ID                                                                                                                   |
| Application receipt          | owner/operation ID, applied revision/content version, field binding, save status, reader refresh status; no inferred success                                                                                                                                          |
| Reviewed repository document | schemaVersion, stable case key/binding, selected decision/context, public evidence subset or explicit private-evidence-unavailable marker; canonicalChange is either none (no receipt) or applied (required owner receipt); no inventory/account/browser/session data |

Dates use ISO timestamps and display user timezone. Unknown build has an explicit discriminator, not an invented current version. Hashes use canonical SHA-256. Existing mission noncryptographic fingerprint is a legacy reference only.

## Independent state axes

- Workflow: pending -> in-progress -> reviewed, deferred or blocked. Resuming deferred/blocked -> in-progress. Not-applicable is a reviewed decision with required reason and eligible exclusion, not evidence.
- Evidence conclusion: unassessed / source-reported / source-corroborated / gameplay-observed / disputed / rejected / not-applicable. Gameplay observation requires dated method/context and actual direct evidence, including a documented owner observation; images optional. Unknown build constrains the label to build-unknown observation. Corroborated requires identified independent origins, otherwise source-reported.
- Freshness: current / stale / unresolved-subject; derived from dependencies, never user checkbox.
- Application: none / draft / previewed / saved / refresh-pending / refreshed / conflict / failed. Saved requires an owner receipt; gameplay conclusion does not require a correction.

An evidence conclusion summarizes the exact field in its observed context, never the whole item. Contradictory applicable evidence forces disputed even if a preferred value is proposed. Rejection records evidence against a claim; it does not prove a replacement value. Manual lock and player completion are entirely separate.

## Freshness and migration

Dependencies are typed refs with value hashes: canonical field, relationship endpoints/conditions, exact provider claim/capture, protocol rules, mode/build, registration/image/floor, graph edge geometry/direction/door/access conditions or weapon configuration. Same snapshot ID with changed bytes is not unchanged. A graph replacement checks actual segment dependencies; retaining edge ID alone does not preserve validity. Missing dependencies yield unresolved/stale, never a fresh empty value.

Legacy checked becomes reviewed/unassessed in an explicit preview; later/fill-later becomes deferred. Preserve legacy originals and source fingerprint; unknown IDs require reconciliation. No automatic evidence migration, duplicate identity creation or deletion.

Private logs are bounded and revisioned; append history until partition bound, then block additions with export/archive action. Explicit archive preserves decisions in a validated file; it does not mark archived cases verified. Repository documents refer to selected stable decisions; private source media may be unavailable to future readers and is labeled accordingly. Retired subjects retain history with replacement suggestions; no name-based rebinding.

## Domain extensions

Recipes carry station/output/input quantities/consumption/unlock conditions independently. Orders carry actual objective/substep vs reported chapter/page placement. Access edges model AND/OR/unknown key conditions and directional entrances, not concatenated strings. X01 floors use owner IDs and explicit connector endpoints; unsupported geometry cannot enter Hajin road schema. Weapon observations include known/unknown target health/armor, range units, region, trial results and timing/method uncertainty; calculated stats reference their inputs and assumptions.
