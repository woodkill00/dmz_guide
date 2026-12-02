# Integration base and verification boundary

PR [#51](https://github.com/woodkill00/dmz_guide/pull/51) merged feature 122 into main as `a879c56a951a03bb25ad64cb39889e1c6a3e20de`. Its tested head was `a144b11831b0e918443dfbb0b1f4a1d937863c17`; base `dd47bb3d698fda96233f8f8249b2b34ccbb02c41` remained unchanged before merge. All 20 checks passed, with no bypass:

- [Repository quality](https://github.com/woodkill00/dmz_guide/actions/runs/46809106416): successful, including both operating systems, visual navigation, full browser acceptance, runtime aggregates, three-engine editor and Firefox/WebKit browser plus Studio checks.
- [Local map workspace](https://github.com/woodkill00/dmz_guide/actions/runs/46809106363): successful, including Node 22/24 and browser/accessibility checks.
- [Modal focus diagnostics](https://github.com/woodkill00/dmz_guide/actions/runs/46809106321): successful.

Local main was fast-forwarded to that merge before creating `feature/123-connected-field-reference`. The matching feature 122 CI follow-up tasks can now be closed against these actual receipts. The automatic post-merge main runs are separate executions; their status is not inferred from PR results.

This feature branch currently contains planning and verification bookkeeping. Existing test success is its integration baseline, not proof that new traits, directories, crafting or source adapters exist. Implementation tasks require their own red/green, source-admission, browser and independent-review evidence. Owner Android, recovery, audio, picture review and deferred decoder work remain deferred.
