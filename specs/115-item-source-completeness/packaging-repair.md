# Packaging input inventory repair — 2026-11-29

## Assessment and scope

The fresh full JavaScript runtime suite passed1,271/1,271. The actual static packager then rejected the current build with `Build source inventory changed; rebuild before packaging.` The Node build identity includes `content/references/item-sources-20261128.json`, while the Python packager omitted it from its matching source inventory. A comparison using the actual packager's source enumeration proved exactly that one missing input and no extra input.

The scope is matching that declared build input, not changing content, owner review, image collection, publication rights or player state. Append the same optional metadata path to the existing Python source inventory. Keep source-set equality, per-file hashes, byte/path bounds and previous archive preservation unchanged. It is an input only, not an additional archive payload file.

## Reproduction and verification

- Original real command:`py -3 scripts/package-release.py`; exit1 with the source-inventory error. Log:`test-results/delivery-115/package-before.log`.
- New public-interface regression:`py -3 -m unittest discover -s tests -p test_release_server.py -k test_packager_tracks_item_receipt -v`; failed before repair with that identical error. It packages an isolated synthetic build whose identity explicitly includes the receipt.
- The repaired test must also reject same-size receipt edits and missing receipts, preserve the prior archive byte-for-byte on those failures, and exclude synthetic `.local` pictures/backups and the raw reference input from ZIP members. It reuses all existing actual packager negative assertions without weakening them.
- Run the complete release-server/packaging diagnostics, fresh guide build, actual packager and clean extraction verifier after repair. Record executed results in delivery.md and have the focused diff reviewed independently.

Analysis: the optional-path condition mirrors the build's existing fixture boundary. A receipt present when built is still required by exact inventory/hash equality; missing/extra/changed input remains an error. A fictional build without the receipt remains supported. No source inventory or identity check is disabled, and no new private file is read or published.

## Executed results

The full release-server suite passed9/9 and packaging diagnostics passed10/10. Independent review also executed the new regression successfully. The first repaired actual package and clean extraction passed for2,648 payload files. A later topology performance repair changes build identity; its refreshed package/extraction and final archive hash belong in delivery.md. The regression retains same-size/missing-input rejection, prior-archive preservation and private-cache exclusion.
