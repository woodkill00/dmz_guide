# Research and decisions

Public-menu review performed2026-12-01; source observations, not in-game verification. No logged-in DMZHub functionality was tested. Prior permissions cover data collection; source117's source/media policy remains in effect. Original images remain local until reviewed redistribution/attribution is resolved.

| DMZHub destination | Existing equivalent | Decision |
|---|---|---|
| Dashboard | Home dashboard | Reuse; add only useful new-reference/build/change summaries |
| DMZ Maps | Hajin/X01/Safe/Loot maps | Preserve integrations; contextual reference links, no extra map copy |
| Locations `/locations` | Native locations/maps, per-record reader and map highlights | Improve dedicated directory/discovery/typed relations |
| Story Missions `/missions` | Six story identities/progress under Orders | Direct submenu/discovery and content audit, not a second tracker |
| Orders `/orders` | Hajin24/X01 five page directory | Coverage reconciliation only; retain source/variable-placement distinctions |
| Items `/items` | Inventory/item reference/audit/Quick collect | Reuse existing IDs and owner correction locks |
| Keys `/keys` | Hajin/X01 keys/dependencies/inventory/map | Reconcile supported gaps; no second key stash |
| 3D Printer recipes `/3d-printer` | FOB recipes plus separate X01 recipes | Keep scopes distinct |
| Recipe Collection `/3d-printer/collection` | Existing blueprint ownership | Compare field semantics; rare and non-ownable ingredient rules win over category assumptions |
| Upgrades `/upgrades` | Existing completion/demand/prerequisites | Reuse; reviewed content changes only |
| Crafting Calculator `/3d-printer/crafting-calculator` | Existing planning math/X01 packing | New compact craftable-now and jointly allocated multi-output trial |
| Loot Tracker `/loot-tracker` | Want to build, named plans, Quick collect | Improve linked goals and sanitized file import/export; no second inventory |
| Camo Tracker | Existing unified weapon/camo state | Preserve and link; no duplication |
| Stash Analyzer `/stash-analyzer` | Existing Field Desk screenshot import | Recognition exists; retain deferred owner testing, no screen capture |
| Traits `/traits` | No dedicated builder | New sourced directory, validation/builds and run-plan linking |
| Weapons `/weapons` | Unified weapon workspace | Reconcile missing data only |
| Weapon Manuals `/weapons/manuals` | Manual ownership and0–3 extraction counter | Preserve existing state and dashboard |
| Blueprints (Soon) | Existing acquisition reference | Source availability gap, not evidence of missing gameplay capability |
| Bosses `/bosses` | LT/commander tracking and details | Reconcile/enrich roster and linked intelligence |
| Operators `/operators` | No dedicated directory | New operators/skins/ownership and trait links |
| Vehicles `/vehicles` | Map transport markers, no dedicated directory | New reference and contextual map links |
| Guides & News | Existing guides/source review/weapon updates | Add reviewed affected-goal changes, avoid speculative news scraping |
| Contributors | Existing source/community/contribution docs | Attribution link coverage; public submissions/moderation deferred |
| Sign-in/sync, mobile stores, language selector | Local profiles; Android test deferred | Explicit future capabilities, no account/native app/translation rollout |

Page-level details support these decisions: traits advertises tree/build constraints; operators links skins and reported bonuses; vehicles distinguishes control status; locations connects POIs with their entities; the calculator describes independent per-recipe affordability rather than simultaneous allocation. Our proposed joint trial must explicitly handle that shared-stock difference. Recipe Collection lists Rare entries; this is not permission to overwrite owner-established recipe-ownership rules. No game catalog completeness is inferred from any displayed total.

Primary inspected pages: https://dmzhub.gg/ ; https://dmzhub.gg/traits ; https://dmzhub.gg/operators ; https://dmzhub.gg/vehicles ; https://dmzhub.gg/locations ; https://dmzhub.gg/missions ; https://dmzhub.gg/3d-printer/crafting-calculator ; https://dmzhub.gg/3d-printer/collection ; https://dmzhub.gg/loot-tracker ; https://dmzhub.gg/stash-analyzer ; https://dmzhub.gg/bosses . Parser contracts for new sections remain a bounded discovery task, not a guessed API endpoint.

Pre-branch refresh: the public homepage still exposes every ledgered menu family, including Operators, Vehicles and Traits. Traits has an interactive builder and searchable trait directory; Vehicles distinguishes controllable and non-player-controlled transport. The crafting calculator explicitly evaluates recipes independently, so its displayed maxima cannot be added together as a joint-stock promise. The Operators page could not be retrieved by the web reader on this refresh; retain the earlier observation and mark fresh operator parsing/admission unverified. These observations confirm scope only and admit no new game records, numerical rules or images.


Static baseline inspection on2026-12-02: official-starter contains13canonical location files, all Hajin and without precise coordinates. These establish a list/read/edit starting point, not complete map/X01 coverage. Existing interactive-map source data is a separate owner. T005 must resolve proven map-area/floor bindings through that owner (or keep explicit unplaced/source-only state); real X01/positive placement acceptance requires reviewed admission, never invented coordinates or synthetic population.
