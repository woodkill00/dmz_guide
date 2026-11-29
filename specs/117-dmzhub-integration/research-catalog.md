# DMZHub public reference contract research

Scope: FR01/FR06/FR07; 2026-11-29, public guest pages, fresh ordinary headed Microsoft Edge via installed Playwright. Repository `dmz-research` helper used through its SKILL.md directly. Read-only source research; no gameplay verification, account, personal profile, exported cookies, challenge bypass, downloaded media, or production changes. Canonical source facts remain publisher reports. Existing local collection authorization does not establish redistribution rights.

## Verified capture and limits

Normal headed navigation returned HTTP200 for [items](https://dmzhub.gg/items), [printer recipes](https://dmzhub.gg/3d-printer), and [upgrades](https://dmzhub.gg/upgrades). Their raw HTML is ignored under `.local/dmzhub117/reference-research/`. Nine saved documents total approximately 1.82MiB; largest is 702,847 bytes, below 2MiB/page and 32MiB aggregate. The bounded session used fewer than20 navigations and stopped within5minutes. One initial printer navigation exceeded the30second network-idle wait; subsequent ordinary DOM-content-loaded navigation succeeded. Network-idle is unsuitable as the collector's success gate because analytics/ads may remain active.

The first session returned403 browser challenges headed “Just a moment…” for Orders, missions, weapons and manuals. A separately bounded follow-up used ordinary fresh `browser.newPage()` navigation for each exact canonical route; all four returned200 and visible main content. These newer captures supersede the corresponding challenge documents. No bypass was attempted. Printer detail and item page2 remain blocked/unverified. Current verified coverage is50 initial item records,106 recipes,9 upgrade groups/34 levels,35 weapon directory cards,6 story directory cards,34 manual records and24 Hajin Orders page summaries containing72 order summaries. Five X01 pages remain an advertised count, not fetched page records. Advertised totals cannot establish missing records by subtraction. The four follow-up captures total1,529,924 bytes; saved documents remain below32MiB aggregate and2MiB/page.

## Embedded public data

These are Next.js pages. Public records occur in inline `self.__next_f.push(...)` script payloads, not a single `__NEXT_DATA__` JSON element. Inspect script text as inert data; never execute it. Captured scripts include numeric-array JSON arguments whose string payloads contain Flight records, component props, references, and text records. Ordinary `JSON.parse` of an entire payload or each newline is insufficient for every page. A safe adapter should accept only the exact known push wrapper with JSON arguments, apply byte/depth/node bounds, and extract bounded string-aware balanced JSON arrays for explicit props, then validate each record. Do not treat arbitrary scripts/HTML as executable or recursively import referenced URLs. Current observation is a contract sample, not a guaranteed permanent API.

Useful DOM fallback/selectors are `main`, `main a[href^="/items/"]`, `main a[href^="/3d-printer/"]`, and `main button`; exclude navigation routes such as `/3d-printer/collection` and `/3d-printer/crafting-calculator` from recipe-detail links. Item category buttons show counts; `All` showed285, and Weapon Manual34. Initial item DOM contains50 record links. Accessible controls include `Show favorites only`, `Sort: Newest added`, `Filters`, and `Switch to table view`. Do not scrape footer links as records.

### Items

The record-bearing component props include `categoryIcons`, `categoryNames`, `rarityColors`, `rarityNames`, `endpoint`, `favoriteIds`, `game`, `initial`, `lastPage`.

- `game`: `dmz-mw4`.
- `endpoint`: `/items?sort=newest&per_page=50`.
- `lastPage`:6; `initial` length50. A final bounded two-navigation follow-up reached the normal listing200 and observed scroll-triggered fetch `https://api.dmzhub.gg/api/v1/items?sort=newest&per_page=50&page=2`. The actual pagination endpoint and page parameter are thus observed. That fetch failed `net::ERR_FAILED`, with no response/envelope available; the UI showed “Could not load more. Retry.” and retained50 cards. The subsequent batches and response shape remain unverified. Do not assume adding `page` to the document URL yields JSON, or claim a completed catalog from the first batch. No direct request/challenge bypass was attempted.
- Each initial record has `id`, `slug`, `name`, `description`, `category`, `rarity`, `image_url`, `value`, `max_stack`, `duration_seconds`, `where_to_find`, `season`, `season_name`, `has_printer_recipe`, `is_weapon_manual`, `seo`, `created_at`, `updated_at`.
- Nullable facts remain null. Cash value is not a requirement quantity; stack capacity is not owned inventory. `has_printer_recipe` is a source relationship flag, not blueprint ownership. `is_weapon_manual` is a type flag, not a completed challenge/unlock.
- Detail links use the source slug exactly, e.g. `/items/fire-station-storage-key`; never reconstruct slugs from labels.

### Printer recipes

The listing component has `categories`, `initial`, `rarities`, `recipes`. Its `initial` is filter state (`search`, `category`, `sort`, `favorites`, `collection`), **not** the recipe array. `recipes` contains106 distinct listing records; the visible All106 agrees for this captured source listing. The capture has all records embedded without a pagination control/lastPage prop. No independent in-game completeness is asserted.

Recipe fields: `id`, `slug`, `item`, `costs`, `items`, `requirements_complete`, `max_printable`, `availability`, `description`, `seo`, `created_at`, `updated_at`.

- `item` identifies the printed output through `id`, `slug`, `name`, `description`, `category`, `rarity`, `image_url`.
- `costs` contains crafting resources, e.g. Energy Drink has `{resource:"chemicals",amount:10}` and `{resource:"metals",amount:10}`.
- `items` contains ingredient identities (`id`, `slug`, `name`, `image_url`, `category`, `category_icon`, `rarity`) plus explicit `quantity`. Tempered Armor Vest reports Military Composites2, Ballistic Fabric4, Rigid Synthetics10.
- `requirements_complete` is a source completeness claim for that recipe; preserve it. `max_printable` can be null or numeric (3-Plate Helmet Armor Vest11); its meaning is not an output quantity or ownership flag and was not independently resolved.
- All106 captured `availability` values are null. There is no listing field for printer/map scope, output quantity, blueprint ownership, required unlock, or player progress. Do not invent these from the presence of a recipe, output rarity, maximum printable, or ingredient list. Unknown scope must prevent cross-scope auto-matching.
- Source recipe slugs can differ from names (`razon-wire-trap` for Razor Wire Trap, `stabilized-reagents-2`); preserve them and exact source links.
- Listing links to `/3d-printer/collection` and `/3d-printer/crafting-calculator` are separate UI routes; neither was captured. A detail page was blocked, so this research cannot establish additional detail-only unlock rules.

### Upgrades

Public listing props embed `groups`:9 groups,34 total levels. Groups have `id`, `slug`, `name`, `description`, `image_url`, `levels`, `seo`, `created_at`, `updated_at`.

| Group slug | Captured levels |
| --- | ---: |
| bank-upgrade |13|
| stash-item-upgrade |4|
| mia-recovery-discount |4|
| uncommon-ingredient-printing |1|
| gunsmith-upgrade |2|
| stash-weapon-upgrade |3|
| vendor-item-upgrade |2|
| epic-ingredient-printing |1|
| dog-tag-case-upgrade |4|

Levels have `id`, `level_number`, `title`, `description`, `printer_output`, `requirements`, `group`, `updated_at`. Requirements have `id`, `type`, `amount`, `item`, `resource`; observed types are `cash` and `item`. Embedded `item` provides its own id/slug/name/category/rarity and nullable numeric fields. A requirement's `amount` is the required quantity; preserve separate cash versus item requirements. The first bank level requires cash20,000. Gunsmith level2 has `printer_output:true`; do not generalize this to all printing or equate it to blueprint ownership.

The public guest DOM displays sign-in to track progress. Guest “NOT STARTED”/0% is UI default, not evidence of the user's actual saved state. Printer-unlock group descriptions report Uncommon/Epic ingredient-printing access but do not encode individual recipe blueprint ownership. There is no observed pagination for these embedded groups.

### Orders: page summaries, separate scopes

[Orders](https://dmzhub.gg/orders) embeds map metadata `{id:1,slug:"hajin",name:"Hajin",route:null,path:"/orders",pages_count:24}` and `{id:2,slug:"x01-black-site",name:"X01 Black Site",route:"x01",path:"/orders/x01",pages_count:5}`. Only the Hajin listing was fetched; X01 remains advertised coverage.

The page has24 individually embedded component props named `page`, rather than one `pages` array. Each is `{route,id,number,title,orders_count,order_summaries}`. Each order summary is `{id,slug,name,number_on_page,tasks_count}`. Example first page: route null, id1, number1, title First Orders, orders_count3; first summary id1/slug gear-up/name Gear Up/number_on_page1/tasks_count1. The24 pages contain72 summaries; these are not full objective/requirement records. Page id and page number can differ, so never construct the number from the id.

DOM selectors: `main .order-page-card` (24), inside `a.order-page-card__link[href^="/orders/pages/"]`, `.order-page-card__title`, `.order-page-card__number`. The collection wrapper is `.order-page-grid`. Exact source URL example `/orders/pages/1`. JSON-LD `mainEntity` is an ItemList with numberOfItems24 and24 `itemListElement` entries containing position/name/url, e.g. Page1 First Orders. A separate `missions` array of72 entries contains only `{id,objectives_count,kind:"order"}` and supports guest progress rendering; it is not the full objective catalog. Guest0%/not_started values are not player evidence. No details, rewards, item requirements or task text were fetched.

### Weapons and story missions: directory-only contracts

[Weapons](https://dmzhub.gg/weapons) embeds35 individual SSR card records and an application/ld+json ItemList with35 position/name/url entries, not a `weapons` record array. Reliable DOM scope: `main a.weapon-card`, name `.weapon-card__name`, class `.weapon-card__class`, exact href `/weapons/han-86` etc. A directory DTO can retain source name/link/class but must not invent stats, unlocks or manual relations from the directory.

[Story missions](https://dmzhub.gg/missions) has6 individual SSR cards and a matching JSON-LD ItemList (numberOfItems6). DOM scope: `main a.mw4-mission-card`, `.mw4-mission-card__name`, `.mw4-threat`, optional `.mw4-mission-card__place`, `.mw4-mission-card__count`; exact example `/missions/operation-critical-extraction`. Cards report3 objectives each; only the first currently displays Hajin. This is objective-count metadata, not objective text/quantities or a complete mission contract. No pagination control was observed in either captured directory. Complete directory coverage does not mean complete detail coverage.

### Manuals: explicit weapon relationship

[Manuals](https://dmzhub.gg/weapons/manuals) embeds a full `manuals` array of34 records in props `{account:null,initial:{search:"",status:null},manuals:[...]}`. Records have item-like fields `id`, `slug`, `name`, `description`, `category`, `rarity`, `image_url`, `value`, `max_stack`, `duration_seconds`, `where_to_find`, `season`, `season_name`, `is_weapon_manual`, `seo`, `created_at`, `updated_at`, plus `weapon:{id,slug,name,weapon_class}`. Example: id208, slug manual-50-gs, name Manual: .50 GS, category weapon-manual, is_weapon_manual true, weapon `{id:27,slug:"50-gs",name:".50 GS",weapon_class:"pistol"}`. Its nullable numeric/season fields remain null. Retain source item detail link `/items/manual-50-gs` and source weapon link `/weapons/50-gs` as separate relationships.

The listing introduction source-reports first extraction unlocks the weapon and third extraction unlocks War Spoils Camo, explicitly describing a personal record unverified in game. This is a shared listing report, not a per-record challenge array or proof of actual ownership/progress. Guest account null and displayed0/3 are not user progress. Do not remove another provider's melee manual from the34/35 difference. Both weapons and manuals navigation visibly mark BLUEPRINTS Soon: blueprint ownership is not supplied by this source contract.

## Collector acceptance and remaining gaps

Distinguish full embedded listing sections (recipes, upgrades, manuals), directory summaries (35 weapons,6 story missions,24 Hajin page summaries/72 order summaries), and incomplete pagination (items50/advertised285, declared6pages). Do not claim fetched X01 pages from the advertised5, or full objectives/challenges from directory counts. Access is intermittent; preserve earlier successful candidates on403/timeout and surface the affected section. The public item pagination URL is observed above, but no successful catalog JSON response/envelope was established. The unrelated `/api/v1/contributions/availability` XHR succeeded and must not be mistaken for catalog evidence.
