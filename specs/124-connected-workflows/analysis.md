# Analysis cycle — 2026-12-03

Pass1: FR001–010 traced toT004–T015; all five user journeys/edge constraints covered. Independent read-only planning review found two consistency gaps: duplicate policy for Prestige was weaker in data-model than spec, and preview/restore retention tests insufficiently explicit. Owning data-model/contracts/tasks repaired: reject repeated traitId across all51slots, explicitly test unavailable observation IDs through export/preview/restore plus corrupt/CAS guards.

Pass2 (read-only): no duplicate public tracker, source mutation, rule-cost invention, transactional outside-click commit or numeric-editor context persistence is planned. Optional extension stays within current1MiB limit,50builds and schema1readability. Single bridge keeps CAS, raw-recovery and pending draft protection. Every requirement maps to implementation and actual browser tests. No critical/high implementation blocker remains after the two repairs; final independent confirmation and post-code review remain evidence gates, not implementer-approved checklist marks.


## Implementation convergence findings

Independent code review found and implementation repaired: (1) asynchronous save/reload reopening dismissed modals; (2) actual Inventory/Track display field IDs missing from context restoration; (3) stale comparison after draft/open/preset changes and omitted accepted-rules warning. Subsequent reviews tightened failed-draft recovery after dismissal, then early reopen before success/failure completion: the bridge retains pending errors/candidates, blocks replacement and publishes completion; an open inspector projects current shared state without opening a closed one. Deliberate delayed-success/rejection fixtures cover closed and early-reopened cases.

Actual browser work also caught: preset chooser incorrectly dirtied a saved form; profile catalog context hid reference search in a collapsed toolbar; inactive-page dynamic import rejection during Firefox navigation; dashboard build ingredients needed exact shared-build focus. Repairs preserve source/selection/schema owners and keep transactional dialogs intact. Test-only readiness/hidden-fixture selector mistakes were corrected separately; development overlay iterations are not final production-build evidence. No budget or failing fixture was removed.


Final readiness convergence: disabled display fields could lose last input during navigation; scoped last values now survive loader disabling/detachment and use one stable reference version. A4second loading fixture exposed the inherited3second restore cutoff; replacement observer disconnects after restore/invalid data/trusted input/pagehide. WebKit production navigation additionally stalled leaving a reference document during top-level asynchronous personal initialization. Reproduced at Track Items navigation; non-document-blocking interactive startup and startup-disabled tree buttons fixed the isolated actual workflow. T017–T019 trace these findings. Existing native Story ordering is preserved. Historical CSS bytes/exception ledger remain unchanged; shared map CSS is imported by map entry modules, not appended to historical stylesheets.

Final independent startup review found generic startup restoration could enable tree controls before installation. Tree controls now retain initial disabled state under a tree-owned marker; only the installed controller enables them. Independent bounded re-review confirmed the finding resolved.

Convergence outcome: T004–T019 implemented and scoped verification executed. No remaining supported finding in the final bounded independent startup review. Production three-engine connected, popup and serial tree results and explicit legacy/non-green audit limits are recorded in verification.md. No remote CI or universal site-green claim.

Delivery CI finding (T020): original health helper generated optional registered reference-artwork URLs but its input validator still allowed only camo paths. All reference jobs failed before browser journeys. New regression reproduces the mismatch; repair admits only exact catalog-registered paths without changing error/status/count or performance guards.
