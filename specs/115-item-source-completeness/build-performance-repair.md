# Build deadline repair — 2026-11-29

## Reproduction and diagnosis

Full Python discovery ran85 cases:84 passed, while independent release reproducibility exceeded its original60-second Node build deadline. The unchanged isolated reproduction repeated the timeout (`reproducibility-retry.log`), so resource contention alone is not established as the cause. No deadline or assertion is being extended.

Actual build CPU profiling (`cpu-summary.json`, ignored) measured57.76seconds, including25.61seconds idle and repeated URL parsing/linear route scans in `buildSiteTopology`. A separate ordinary build took63.2seconds during the first delivery checks. The graph builder repeatedly scanned all route nodes and reconstructed companion URLs for many anchors, including validation-only shell links.

## Scoped repair and verification plan

After the existing node inventory is fixed, build first-match indexes for exact companion hrefs, companion origin/path fallbacks, directory paths and map paths. Preserve original resolution precedence and query/fragment behavior. Shell anchors still resolve and report issues, but need no temporary output edge allocation. No public graph field, route, source fact, profile value, CSS/JSON budget or validation guard changes.

Existing topology/limit tests passed10/10 immediately after the repair. Capture the prior generated graph and require byte-for-byte equality after a real rebuild. Then run the original independent-build/ZIP reproducibility case unchanged, plus affected build/topology/browser checks as appropriate. Preserve before-failure/profile evidence and record actual timing/results in delivery.md. Independent review must assess the lookup equivalence and unchanged guards before completion.

## Executed measurements

The real indexed build completed in49.6716103seconds. Its12,277,828-byte production topology is byte-for-byte identical to the captured prior graph. Independent review passed10/10 topology/budget tests and compared old/current graph generation across100 destinations with five URL variants each in contextual-plus-shell and shell-only fixtures; outputs matched. The original reproducibility test file and its60/180-second deadlines remain unchanged. Its final result and refreshed packaging receipt belong in delivery.md; these measurements alone do not establish that gate.

The unchanged original reproducibility test then passed1/1 in507.064seconds (`reproducibility-indexed.log`): two independent source copies build/package to byte-identical ZIPs with canonical member metadata; a subsequent source change changes the member hashes and ZIP. All three builds retained the60-second limit and all three packager subprocesses retained180seconds. This closes the reproduced Python failure through scoped rerun; the earlier85-case invocation remains84 passed/one error, not a retroactively passing run.
