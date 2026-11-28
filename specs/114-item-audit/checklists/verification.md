# Item audit requirements checklist

**Purpose**: Independent preimplementation requirements review.
**Created**: 2026-11-28
**Feature**: [Specification](../spec.md)
**Reviewer**: `/root/review_112`

Reviewer-owned markers: `[x]` means assessed written requirements quality, not implementation completion. Implementers must not change markers.

## Scope and usability

- [x] CHK001 Are all admitted nonspoiler items separated by catalog identity and searchable category cards? [Completeness, FR01]
- [x] CHK002 Are known data, unknowns, provenance and links to actual owning records distinguished? [Clarity, FR02]
- [x] CHK003 Are absent optional fields editable while IDs and private player data remain protected? [Coverage, FR03]
- [x] CHK004 Does the plan retain the existing validated editor save boundary rather than introduce a second saver? [Consistency, FR03; Plan]
- [x] CHK005 Are narrow/enlarged text, keyboard and reachable navigation requirements present? [Nonfunctional coverage, FR05]
- [x] CHK006 Are policy authority distinct from factual verification and player writes excluded? [Safety, FR03; Spec default/manual boundary]
- [x] CHK007 Are review/convergence and tests of changed save/import behavior required? [Dependencies, Tasks T005; Plan]

## Field policy contract

- [x] CHK008 Are exact policy schema, eligible paths/defaults and deterministic review/manual merge semantics defined? [Clarity, FR04; Data model; Analysis P1]
- [x] CHK009 Are existing document compatibility, policy-only/stale revision behavior and atomic record+policy saves defined? [Edge cases, Plan/Data model; Analysis P2]
- [x] CHK010 Are configured importer ownership, shared-lock policy enforcement and malformed/stale failure boundaries explicit? [Completeness, FR04; Data model; Analysis P3]

## Notes

Independent data-model/research reanalysis closes P1–P3 in [analysis](../analysis.md). All10 requirements-quality criteria pass. Protection is scoped to the named configured TCNO repeat importer. Assessment does not certify implementation or physical/device acceptance.

Final substantive implementation/visual reassessment is recorded separately in analysis.md: I1/I2/V1 closed, no remaining substantive defect found; integration receipts retain their exact full-versus-focused scope. These requirement markers are not execution task markers.

T006 scoped delivery review found the token/cascade repair consistent with requirements:27/27 deleted root declarations independently have retained later shadowing witnesses, and the fresh complete runtime/UI-budget receipts pass. Current rendered audit/shared-card/build and exact-head CI gates remain separately tracked execution evidence.

T007 test-only selector migration independently assessed PASS: it preserves the original click/reader/editor journey and strengthens exact catalog/record checks on both audit routes. All-three-engine rerun/CI outcomes remain execution evidence; Chromium had passed at review time.

Implementation repair reassessment: the reviewer independently ran6/6 policy/audit tests and closed I1/I2 plus the fixture-decoding blocker. Final public UI/visual/full-runtime execution gates remain separate and are tracked in analysis; requirements markers are unchanged.
