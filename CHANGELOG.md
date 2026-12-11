## 4.1.2 (2026-12-11)

### Fixed

- **A global search result's main link carries the visitor's language and the record's short id.** `GlobalDatabaseSearch` now takes the `href` of a result's name, when it links to another site, through viewer-core's `siteLink`, as it already did for the "Open in" links. Before, it used the address as written: on a `/fr/` page a result opened `…/islamicart/#/item/<uuid>` instead of `…/islamicart/#/fr/item/<short id>` (inventory-app#3079). Tests: `tests/global-database.test.js` covers both links; `tests/addresses.test.js` now also checks an `href` in a bound object (`v-bind="{ href: … }"`), which it missed.

## 4.1.1 (2026-12-11)

### Fixed

- **The record's language switcher names every language in itself.** `RecordView` now loads the package's `languages` entity on its own. Before, it read that entity without loading it, so on a route whose `meta.entities` didn't list `languages`, a language the site doesn't declare showed as its code: Baroque Art's item sheets showed "English · DE", and Sharing History's partner pages showed "DE · English · Français". A package without `languages` keeps the codes. Test: `tests/record-languages.test.js`.

## 4.1.0 (2026-12-10)

On viewer-core 5.1.0. Found by the address crawl of every site (inventory-app M19 R3, #3063).

### Changed

- **Every anchor viewer-layout renders takes its `href` through viewer-core's `siteLink`**: `SmartLink` for the content components, each other template for its own. A link to one of the sites gets the visitor's language and its record's short id. This covers a data package's `item_url` ("Also in", "On display in"), a publication's and a partner's link, a mini-site's header and footer links to its parent site, and the galleries hub link. Any other link is left as it is. A test (`tests/addresses.test.js`) fails on an anchor that doesn't.
- `@museumwnf/viewer-core` peer dependency: `^5.1.0`.

## 4.0.0 (2026-12-10)

M19, readable addresses on every site (inventory-app ADR 009, milestone #27), on viewer-core 5.0.0. A major version: the family pages' addresses change, and 3.x's redirect.

### Changed (breaking)

- **Peer dependency**: `@museumwnf/viewer-core` ^5.0.0 (the language prefix, record references, `siteAddress`).
- **DXA routes** (`standardRoutes`): `/search` → `/search/results`, `/how-to-search` → `/search/how-to`, `/partner/:id/objects` → `/partner/:id/items`, `/timeline-results` → `/timeline/results`, `/collection-results` → `/collection/results`, `/theme-gallery/:id/:subtheme?` → `/theme/:id/gallery/:subtheme?`. Names unchanged; every old path redirects with its parameters and query. The item, partner, partner-items, institution and institution-monuments routes declare `meta.refs`.
- **The period is `from`/`to`** in the DXA timeline pages, their "See Gallery" and "search this period" links, the legacy timeline-gallery redirect and `TimelineResultsView`'s year controls (`key: 'from' | 'to'`; a site's spec with `'begin'`/`'end'` needs renaming). The router still reads the old names.
- **Mini-site routes**: a page is `/theme/<theme>/<page>` (generic and Baroque Art: was `/exhibition/…`; Artistic Introduction: was `/page/…`), the old addresses redirecting. The zoom window's address is its page's, then the picture's place on it (`/theme/2/3/zoom/4`, `/introduction/zoom/2`, Sharing History's overview `/theme/2/zoom/1`); legacy's `/zoom?img=` (`zoom-legacy`) is replaced by it, or by the not-found page.
- **The global search** (`parseDatabaseQuery`, `toDatabaseQuery`): the period is `from`/`to`, the site the visitor came from `source` (it was `since`/`until` and `from`).
- **The smoke suites** (`dxa/testing`, `minisite/testing`) expect the new addresses: the language prefix on every link, a record by its reference.

### Added

- **`src/minisite/zoom.js`** (`zoomRoutes`, `useZoom`, `useZoomPicture`) and **`src/minisite/parent.js`** (`parentHref`, `parentRecordHref`, `recordSegment`): the mini-sites' zoom windows and their links to the parent site.
- **`DATABASE_QUERY_REFS`**: the global database search's route keeps its record filters' full UUIDs, which its index filters on (`meta.queryRefs`, viewer-core 5.0.0).
- A test that viewer-layout writes no address by hand (`findHandBuiltAddresses`).

### Fixed

- Every cross-site link goes through viewer-core's builder: the Galleries hub (`/galleries`), a record's home site (by short id), the mini-sites' parent site, the global search's "back to" link; the shells' own links carry the visitor's language (`localAddress`).

## 3.106.1 (2026-12-09)

### Fixed

- **`StandaloneItemSheet`**: "Add to My Collection" has its own class (`mwnf-standalone-item__add-link`), so the sites no longer count it among the back links.

## 3.106.0 (2026-12-09)

My Collection (inventory-app #2427): on for every gallery and exhibition, and on the standalone item sheet.

### Added

- **`StandaloneItemSheet`**: "Add to My Collection" under the pictures, where legacy's `database_item.php` had it, when the site turns My Collection on (`features: { myCollection: true }`): Discover Islamic Art, Discover Baroque Art and Sharing History.

### Changed

- **`galleryConfig()`** and **`exhibitionConfig()`**: `myCollection` is now `true` by default, so every gallery and exhibition item sheet shows "Add to My Collection", as legacy's did. `myCollection: false` turns it off for one site.

## 3.105.0 (2026-12-09)

My Collection (inventory-app #2427): the item sheets' "Add to My Collection" link adds the record to the new My Collection site, on the sites that turn it on.

### Added

- **`galleryConfig({ myCollection })`** and **`exhibitionConfig({ myCollection })`**: `true` sets `features.myCollection`; off by default.

### Changed

- **"Add to My Collection"** on `ItemDetailView` (the source block) and `LegacyItemSheet`: the link is viewer-core's `useMyCollection().addUrl(record, language)`, `<my collection>#/add?site=<slug>&id=<uuid>&lang=<code>`, in a new tab. It shows only when the site has turned My Collection on, and never for an id that is not an inventory UUID. It no longer links to legacy's `mycollection/index.php`, which added nothing.
- **Peer range** `@museumwnf/viewer-core`: `^4.1.0`, for `useMyCollection`. Every site is on viewer-core 4.

## 3.104.0 (2026-12-08)

V5/OA3: works with viewer-core 4, which no longer rewrites drawn links at run time.

### Changed

- **Peer range** `@museumwnf/viewer-core`: `^2.24.0 || ^3.0.0 || ^4.0.0`. The tests run against 4.0.0.
- **All galleries** (the DXA gallery menu) and **See more galleries** (a gallery's home) link to the galleries hub's route (`${mwnfLinks.galleries}/#/list/1`, `/#/list`): viewer-core 4's `mwnfLinks.galleries` is the new hub, and nothing rewrites the old path any more.
- **The related database's name** on an item sheet is matched on the product sites `mwnfLinks` names, so the new addresses the exporters write (`…/islamicart/#/database`) show Discover Islamic Art, Baroque Art or Sharing History again instead of the project's name.

## 3.103.0 (2026-12-07)

Pass 12 (LK/V14): works with viewer-core 3.

### Changed

- **Peer range** `@museumwnf/viewer-core`: `^2.24.0 || ^3.0.0`. viewer-core 3.0.0 removes `useLegacySearch` and the `legacyRecordId` export, neither of which the layout uses; `collate` is unchanged. The tests run against 3.0.0.

## 3.102.0 (2026-12-07)

Pass 12: the galleries draw their banners and sibling tiles from the family's own table.

### Added

- **The galleries' chrome table** (`src/dxa/gallery/chrome-table.js`, E2g): each gallery site's banner and the tile its siblings show it with, by the site's slug (the package's `site`), at the legacy folder every gallery site already keeps under `theme/assets/chrome/thematic_gallery/thg_galleries/<n>/`. The gallery shell's banner reads it after `galleryShell.bannerImage`, the home page's sibling tiles before the package's `image_path`; a package's own paths stay the fallback, so the inventory can stop shipping them.

### Tests

- The gallery shell draws its banner from the table by the gallery's site.

## 3.101.0 (2026-12-07)

Pass 12: an exhibition site may name its banner and home pictures without their items.

### Changed

- **`exhibitionConfig({ banner, home })`**: `item` is optional. Without it, the package's `banner_item_id` / `homepage_item_id` (the collection's cover item, set in the panel) captions the picture, and gives it when the site names no `image` either. The six DXA exhibitions move their banner, home picture and popup notice from the inventory's instance files into their own config this way (inventory-app pass 12, E2b/E3).

### Tests

- The exhibition shell captions a site's own banner with the package's item.

## 3.100.0 (2026-12-07)

Pass 10: the database search takes a site's no-country rule (S2) and offers the site's own filter values (S13); the galleries' legacy redirects decode nothing from the package (N14).

### Added

- **`StandaloneGlobalDatabaseSearch`'s `namesCountry`** (S2): `(hit) => boolean`, a site's own rule for whether a result names its country; a result it answers false for shows no country. Islamic Art passes its Jerusalem rule (`src/no-country.json`), where legacy named no country. Without it every result names its country, as before.
- **Scoped filter values** (S13): a scoped site's form (`scope.site`) offers only the countries, partners, dynasties and tags its own records carry — the items whose `sites` name the site, read from the index's facets (`siteFilterValues`, `narrowToSite`, new exports of `search/globalDatabase.js`), with the site's counts. The dynasty filter is left out when the site's records have none. Ticking "search all MWNF" offers the whole lists again. A list the index may have cut short (`FACET_LIMIT`, Meilisearch's default 100 values per facet) stays whole, as before: today Sharing History's partners and every site's tags.

### Changed

- **`galleryConfig`**'s legacy item, partner and partner-objects redirects read the site's `legacyPaths` only (N14). Without it no legacy address resolves; the gallery data layer's `itemFromUidPath` / `partnerFromKey` / `loadLegacyPaths` (`legacy_paths.json`) are no longer called, and `dxa/gallery/data.js` no longer re-exports them (viewer-core 2.39.0 removes them). Every gallery site passes `legacyPaths`; the template has no legacy addresses.

### Tests

- The exhibition RelatedContent draws every entry with no `legacy_id` (inventory-app #2978): it keys an entry by its place in its category.
- The gallery item sheet's "Overall MWNF Database" link is checked against viewer-core's `mwnfLinks.overallDatabase` (the global search from viewer-core 2.39.0, pass 10 OD), not a fixed legacy address.

## 3.99.0 (2026-12-06)

DXA exhibitions pass 8 (E1): the exhibitions' legacy redirects read only the site's fixed list.

### Changed

- **`exhibitionConfig`**'s legacy item, partner, partner-objects, institution and institution-monuments redirects look an address up in the site's `legacyPaths` only. Without it, no legacy address resolves; the package's legacy keys (items' and partners' `backward_compatibility`) are no longer decoded. Every exhibition site passes `legacyPaths`.

## 3.98.0 (2026-12-06)

DXA galleries pass 8: the galleries' "On display in" lists read no legacy order or legacy host.

### Changed

- **`galleryExhibitionSections`** breaks a tie by the reference's `order` only; an older package's `legacy_order` is no longer read.
- **`galleryReferenceHref`** links to `item_url`, else the site slug's address; it never falls back to `legacy_host` (every gallery package ships `item_url` and `site` on every reference).

## 3.97.0 (2026-12-06)

Search pass 8: the database search component renders a name as written (S11) and carries what the search site needs, so the search site can use it (S10). Additive: a site that passes a scope sees no change but the rendered name.

### Changed

- **`StandaloneGlobalDatabaseSearch` renders a result's name with viewer-core's `mdInline`**: a name holds its Markdown as written (`*Washing of the Feet*`), which was shown with its asterisks.

### Added

- **Without a scope (the search site)**: a Type filter (object, monument, detail) and a Site filter (sites.json's `filter_sites`, each known to sites.json), each result's type, and a link back to the site named by the address's `from` (a slug of sites.json; nothing else). These read viewer-i18n's `search` texts (`search.facet.*`, `search.type.*`, `search.results.backTo`), which the search bundle carries.
- **`pictures` prop** (default `false`): shows each result's picture, an https address only.
- **`parseDatabaseQuery` / `toDatabaseQuery` read and write `from`**, checked against the sites given, as `site`.

## 3.96.0 (2026-12-06)

DXA exhibitions pass 8: the DXA layouts no longer read a record's `backward_compatibility` (Inventory Principles: no logic reads it).

### Changed

- **Exhibition collection theme filter keyed by the theme's id** (V8): `?theme=<id>&subtheme=<id>`. A legacy theme number in an old link is read through the site's own `legacyPaths.themes` (`{ <legacy theme number>: theme id }`, X19); without a list it selects nothing. `legacyThemeId` is replaced by `themeValue` and `canonicalTheme`.
- **Partner badges take the colour the package names** (V4): `partnerBadge` and `exhibitionPartnerBadge` read `own_project.tone` only (every gallery package since inventory-app pass 3 and every exhibition package since pass 6 ships it); the project-code table is removed.
- **`exhibitionPartnerBadge(partner, isInstitution)`** (V11): an institution's role is read by the rule the caller passes, the exhibition data layer's `isInstitution` (viewer-core 2.34.0: the partner's type and its own project's home site); without it, a partner typed an institution. The exhibition partners page passes it.
- **Exhibition list order** breaks a tie on `sort_key` only; the legacy-key comparison is removed (every exhibition package since pass 6 ships `sort_key`).

## 3.95.0 (2026-12-06)

DXA exhibitions pass 6: an exhibition's legacy redirects and facets read the site's own fixed list of old addresses, as the galleries' do (3.89.0, 3.94.0). Additive: a site without the list redirects as before.

### Added

- **`exhibitionConfig({ legacyPaths })`**: an exhibition's own fixed list of its legacy addresses (`{ items: { <uid path>: id }, partners: { <country>/<legacy id>: id }, tags: { <legacy tag id>: id } }`), written once from the package. Given, the `/database-item`, `/partner`, `/partner-objects`, `/institution` and `/institution-monuments` redirects look an address up there only (`fixedItemId`, `fixedPartnerId`), and an address it doesn't list is not found; the records' legacy keys are not read. It is not a runtime option (no unknown-option warning, nothing in `config.exhibition`). The config carries it as `legacyPaths` (`null` without one): viewer-core 2.33.0's exhibition facets read its `tags` so an old search link (`?type=42`) still filters.

### Changed

- **`describeExhibitionSmoke` reads the item's own `notice`**: the Explore-partner notice check uses the item's boolean `notice` when the package ships it, else `noticeProjects`, which now defaults to `[]` so a site may omit it.

## 3.94.0 (2026-12-05)

### Added

- **`galleryConfig` carries `legacyPaths`** (pass 6, N6): the site's fixed list is on the config (`useSiteConfig().legacyPaths`), `null` without one. viewer-core 2.32.0's gallery facets read its `tags` (legacy tag id → tag id) so an old search link (`?material=material_1a53`) still filters.

## 3.93.0 (2026-12-05)

Discover Baroque Art pass 6: a random record of the day, and its mini-sites read only what their packages name. Every other family renders as before. A Discover Baroque Art mini-site upgrading needs its data package exported from inventory-app#2911 on (named texts, `show_country` on every item, `title_placeholder`).

### Added

- **A random record of the day**: a standalone home's `highlight.list: 'random'` shows one of the package's records that carry a picture of their own, the same for the whole day (in id order, by the day of the year): `recordWithPictureForDay` (`standalone/chrome.js`). The inventory names no featured records, so a site shows any of its own.

### Removed

- **Highlight lists in legacy's lines**: `highlight.list` reads inventory ids only; `legacyHomeItemKey` and `namesRecordsById` are gone, and the home builds no index on `backward_compatibility`. A list none of whose records the package carries (legacy's lines among them) gives way to the random record of the day, so the home never shows an empty highlight. Only Discover Baroque Art kept its list as `home_items_img.txt` lines; it moves to `'random'`.
- **Discover Baroque Art mini-sites' legacy fallbacks**: the place line prints the country unless the item's `show_country` is false (`BAROQUEART_NO_COUNTRY` is gone); a title is hidden only when the package flags it (`title_placeholder`), no longer by pattern; the introduction and credits are read from `intro_text`, `intro_header` and `exhibition_credits`, no longer from `extra`.

## 3.92.0 (2026-12-05)

Global search pass 6: one database search for every site that searches (inventory-app ADR 005, point 12). Additive: nothing existing changes; a site switches by routing its Database page to the new component.

### Added

- **`StandaloneGlobalDatabaseSearch`** (`@museumwnf/viewer-layout/standalone`): legacy's Database form over the global search at search.metanull.eu. Three rows of a text and a field (keyword, name, location, provenance, dynasty, patron, artist, material, other) joined left to right by AND or OR; a year range with legacy's rule; a search language; filters by country, dynasty, partner (type-ahead) and tag (a category, then a type-ahead over its list); the site's scope (`scope: { site, subset, options }`: Islamic Art's project by default, the Exhibition Partner Museums a widening the visitor ticks) and the "Search Overall MWNF Database" switch; results in the display language (else English, else the first language that has the record), linked to this site by route and to every other site that shows the item. The search lives in the address, so a result list can be shared. Every request is the edge's one search route.
- **The query, filter and result functions without Vue**, from the package root: `parseDatabaseQuery`, `toDatabaseQuery`, `databaseFilter`, `searchDatabase`, `fieldAttributes`, `resultTexts`, `resultLinks`, `sitesBySlug`, `labelOf`, `suggest`, `foldText`, `searchDataFile`, `tagListFile`, and the constants `DATABASE_FIELDS`, `DATABASE_FIELD_LABELS`, `TAG_CATEGORIES`, `SEARCH_TYPES`, `GLOBAL_SEARCH_API`, `GLOBAL_SEARCH_DATA_URL` (`src/search/globalDatabase.js`). The filter labels, `sites.json` and `manifest.json` are read from the search site's `data/` folder (`@museumwnf/search-data` 2.0.0), never from a site's own package.
- Texts: the `catalogue` namespace of `@museumwnf/viewer-i18n` 7.1.0.

## 3.91.0 (2026-12-05)

Exhibition pass 6: the exhibition sites read the fields inventory-app pass 6 ships. Additive: a package without the new fields reads as before.

### Added

- **Exhibition sites read pass 6 fields from the package** (inventory-app pass 6, dxa-exhibition packages), as the galleries do:
  - `sort_key`: the exhibition's `legacyOrder` breaks a tie by it when both records carry one, else by the legacy key.
  - `own_project.tone`: `exhibitionPartnerBadge` takes the partner's project colour from it when the package names one, else from the project's legacy code.
  - `item_url` / `url`: the item sheet's "On display in" links (`ItemDetailView`, helper `placeHref`) go to the item's page the package ships, else the page's own address, else the legacy host; a spec's `onDisplayIn.href` still wins.
  - related content with no language: the exhibition's Related content page reads a link's texts under `und` after the page's language and English.

## 3.90.0 (2026-12-05)

Sharing History pass 6: a mini-site's menu lists the parent's Historical Profiles the package names, and the Sharing History pages read only the package's ready-made fields. Every other family renders as before.

### Added

- **`parentProfiles(profiles, parent, own)`** (`./minisite`): the footer menu's Historical Profiles from `manifest.site.parent.profiles` (sharinghistory-data pass 6), each named by its country and leading to its first page, by name. `sharinghistoryMinisiteConfig` uses it; a site's own `profiles` list is read only while its package has none.

### Changed

- **A partner logo leads to its own `link`**: `partnerLinks` (legacy address → parent page) is no longer read; a site's `minisite.json` names each logo's page itself.
- **No legacy fallbacks on the Sharing History pages** (packages from sharinghistory-data pass 3 on): the slots are the package's `slots` only, the caption's place line its `caption_place` only, the home quote the text's `subtitle`, the windows' texts `curated_by` and `cover_caption`; nothing is read from `extra` or composed.
- **The mini-site smoke test** (`describeMinisiteSmoke`) no longer asks a Sharing History site for its own `profiles`.

## 3.89.0 (2026-12-05)

Thematic galleries pass 6: a gallery's legacy redirects read the site's own fixed list of old addresses. Additive: a site without the list redirects as before.

### Added

- **`galleryConfig({ legacyPaths })`**: a gallery's own fixed list of its legacy addresses (`{ items: { <uid path>: id }, partners: { <country>/<legacy id>: id } }`), written once from the package's `legacy_paths.json` (Inventory Principles: old addresses are redirected from a fixed list kept in the site). Given, the item, partner and partner-objects redirects look an address up there only, and an address it doesn't list is not found; the package's file and the records' legacy keys are not read. `fixedItemId`, `fixedPartnerId` (`dxa/config.js`).

## 3.88.0 (2026-12-05)

Thematic galleries pass 6: the item sheet's "On display in" names each gallery and exhibition in the visitor's language. Additive: a package without `names` renders as before.

### Changed

- **"On display in" titles**: a `gallery_references` entry's `names` (`{ language: title }`, inventory-app#2908) gives the title in the sheet's language, else in English, else the entry's `name` as before. The lists are sorted by the title shown (`dxa/ItemDetailView.vue`).

## 3.87.0 (2026-12-05)

Discover Islamic Art pass 6: a site names its own rules, the package's own records give the picture of the day, and the exhibition credits are read under their own name. Additive: an older package, a site without the new settings and every other family render as before.

### Added

- **Picture of the day from the package**: a standalone home's `highlight.pictures: 'inventory'` shows, by the day of the year, the first picture of one of the package's own records (those that carry a picture, in id order) in place of legacy's own picture files: `inventoryPictureForDay` (`standalone/chrome.js`).
- **No-country list by inventory id**: a Discover Islamic Art mini-site's `noCountry` may list items by id (`{ partners: [id], items: [id] }`); a listed item's place line names no country. `ISLAMICART_NO_COUNTRY` stays the fallback for a site that names none.

### Changed

- **A Discover Islamic Art mini-site's intro header and exhibition credits** (exhibitions and the Artistic Introduction) are read under their own names first (`intro_header`, `exhibition_credits` on the collection's text), else from `extra` as before: `introHeaderOf`, `exhibitionCreditsOf` (`minisite/texts.js`).

## 3.86.0 (2026-12-05)

A Discover Islamic Art package from inventory-app pass 3 (inventory-app#2880) ships the home highlights as inventory ids, the exhibition texts under their own names and the parent site's address. Additive: an older package, and every other family, renders as before.

### Changed

- **The standalone home's highlight** reads a `highlight.list` of inventory ids by id. A list still written as legacy's `home_items_img.txt` lines is found by legacy key, as before; the legacy-key index is built only for such a list. The rule is exported as `highlightRecord` and `namesRecordsById` (`standalone/chrome.js`).
- **A Discover Islamic Art mini-site's introduction and subtitle** (exhibitions and the Artistic Introduction) are read under their inventory names first (`introduction`, `subtitle` on the collection's text), else from `intro_text`, `extra.intro_text` and `extra.subtitle` as before: `introductionOf`, `subtitleOf` (`minisite/texts.js`).
- **The parent site's address** of a Discover Islamic Art mini-site and of the Artistic Introduction is the package's `manifest.site.parent.url` (`packageParent()`, now also exported from `./minisite`), else worked out from the mini-site's own address as before.

## 3.85.0 (2026-12-05)

Additive: a package without the new fields reads as before.

### Added

- **Gallery sites read pass 3 fields** (inventory-app pass 3, dxa-gallery packages): `projectChips()` wears a project's `tone` chip; `partnerBadge()` takes `own_project.tone`; the item sheet's Source link and outside related tiles use `source_url` and `related_items[].url` (`src/dxa/homeLinks.js`); the gallery legacy routes load `legacy_paths.json` through viewer-core ≥2.29's `loadLegacyPaths()`.

### Fixed

- **Timeline popout**: no "full search" link on a site without the route it names (the galleries hub has no `timeline-results`; it logged a vue-router error).

## 3.84.0 (2026-12-05)

A Sharing History mini-site package from inventory-app pass 3 (inventory-app#2884) ships what the mini-site's pages worked out: each page's picture slots, each caption's place line and the exhibition texts under their own names. Mini-site families also get neutral names. Additive: an older package, an older family code and every other family render as before.

### Changed

- **Family names**: a mini-site family is named `islamicart`, `baroqueart`, `sharinghistory` or `artintro`. The earlier codes `ISL`, `BAR`, `SH` and `GAI` still read as their family (`FAMILY_CODES`, `src/minisite/exhibition.js`). `familyOf()` returns the neutral name, and `LABELS` is keyed by both.
- **Picture slots** on a Sharing History exhibition page come from the collection's `slots` (indexes into its `items`) when the package ships them. Otherwise they are worked out from the placements, as before.
- **A caption's place line** on a Sharing History page is the text's `caption_place` when present. Otherwise it is composed from the holder, location and countries, as before.
- **The home page's quote** reads the exhibition text's `subtitle`, else `extra.subtitle`. **The curators and cover windows** read `curated_by` and `cover_caption`, else the text's `extra`.

## 3.83.0 (2026-12-05)

A Discover Baroque Art mini-site package from inventory-app pass 3 (inventory-app#2882) ships what the mini-site's pages worked out: the parent site's address, each record's `show_country`, the exhibition texts under their own names and a flag on the importer's placeholder titles. Additive: an older package, and every other family, renders as before.

### Changed

- **The parent site's address** of a Discover Baroque Art mini-site (its header, menu, record sheets and curators' pages) is the package's `manifest.site.parent.url`, exported as `packageParent()` (`src/minisite/config.js`). Without one it is worked out from the mini-site's own address, as before.
- **A caption's country** on a Discover Baroque Art exhibition page follows the record's `show_country` when the package ships it; legacy's Jerusalem rule (`noCountry`) applies only without it.
- **The introduction and the home page's credits** of a Discover Baroque Art mini-site read the collection text's `intro_text`, `intro_header` and `exhibition_credits`, else the text's `extra`.
- **Placeholder titles**: a collection text with `title_placeholder` shows no title; without the flag, the importer's "Theme 5" pattern is still recognised.
- **The mini-site smoke suite** (`./minisite/testing`) takes the family from the site's config when minisite.json names none, and checks legacy's address only where minisite.json keeps it. A mini-site's minisite.json can drop `family` and `legacy`.

## 3.82.0 (2026-12-05)

A gallery or hub package from inventory-app pass 3 ships each "On display in" exhibition reference with its page address and its place in the list. Additive: an older package renders as before.

### Changed

- **"On display in → Exhibition(s)"** on a DXA item sheet links the `url` each `exhibition_references` entry carries, else builds the address from the site slug as before. Online exhibitions of one title keep the order the package ships (`order`, from the collections' Display order) instead of legacy's item id (`legacy_order`), which only an older package without `order` still uses (`src/dxa/gallery/onDisplay.js`).

## 3.81.0 (2026-12-04)

A gallery package from inventory-app's pass 1 ships each "On display in" gallery's link ready. Additive: an older package renders as before.

### Changed

- **"On display in → Galleries"** on a DXA item sheet links the `item_url` the package's `gallery_references` carries, the item's page on that gallery's site (not `url`, the site's home page). Without one, the link is built from the site slug, else the legacy host, as before. The rule is exported as `galleryReferenceHref` (`src/dxa/gallery/onDisplay.js`).

## 3.80.2 (2026-12-04)

### Fixed

- **A Sharing History mini-site's timeline links** in Related content open the main site's timeline results filtered: the political context as `?theme=pc` and the exhibition's thematic timeline as `?theme=<id>`, the parameter the main site reads. Before, they used `?collection=`, which it ignores, so both links listed every event.

## 3.80.1 (2026-12-01)

### Fixed

- **The DXA smoke suite** (`./dxa/testing`) proves the partner profile on an institution when the exhibition has no museum among its partners. Before, an exhibition whose partners are all institutions (publishers, archives) failed that test.

## 3.80.0 (2026-12-01)

An exhibition site built from the inventory's own data (inventory-app#2727, plan step 4): its package carries no legacy key and none of the site's own choices, which the site now sets in its config. Additive: a legacy exhibition renders as before. Needs `@museumwnf/viewer-core` 2.24.0.

### Added

- **`exhibitionConfig`** takes the site's own choices, each read before the package's exhibition record: `home` and `banner` (`{ image, item }`), `popup` (`{ body }`, a locale entry, or `false`), `timeline` (`'site'`, `'country'` or `false`) and `hiddenPartners`. They are on the config as `config.exhibition`. An unknown key is reported in the console.
- **`legacyRoutes: false`** in `exhibitionConfig` leaves out the legacy redirects.
- README: "An exhibition's own choices".

### Changed

- **The theme filter** of the collection pages keys a theme with no legacy key on its own id. Before, every such theme matched an empty filter, and the results came out empty.
- **A theme's gallery** shows the theme's own pictures when it has no sub-themes. No legacy theme has pictures without sub-themes.
- **Related content** groups an entry by its `category`, the link type, when it has no `category_id`: further reading and catalogues under Further reading, any other link under Other content.
- **The DXA smoke suite** (`./dxa/testing`) reads the site's own hidden partners, proves the partner map on a partner with coordinates, the theme gallery on the first theme with pictures, a chip only for a project the package places (`home_site`), and the legacy redirects only on a site that declares them and records that carry legacy keys.

## 3.79.0 (2026-11-25)

A mini-site reads its exhibition's credits under the key the data packages give them since inventory-app#2795. A site upgrading needs a data package exported from that change on.

### Changed

- **The exhibition's credits** on a mini-site (the credits window, Discover Baroque Art's home band, the Artistic Introduction's home) are read from `extra.exhibition_credits`, the credit's category since inventory-app#2795, instead of `extra.credits`. The packages ship both keys until every site reads the new one.

## 3.78.0 (2026-11-15)

A DXA item sheet's related monuments drawn apart from its related objects, under a heading of their own (inventory-app#2611). A site upgrading needs `@museumwnf/viewer-i18n` 6.20.0 for the heading.

### Changed

- **Related Objects** on a gallery's and an exhibition's item sheet holds only the related objects, as legacy's DXA client drew them. The related monuments, which legacy's API returned but its client never drew, follow under **Related Monuments** (`gallery.related.monuments` / `exhibition.related.monuments`), as Discover Islamic Art's legacy sheet drew them: the same thumbnails, tooltips and links. An entry's `type` (data packages exported from inventory-app#2611 on) says which; an older entry takes its record's type in the package, else counts as an object.
- **A related item's tooltip** names it without its closing full stop ("Column capital, Jordan"), as legacy's client took it off.
- **`ItemDetailView`**: a spec's `related.monumentsHeading` draws the `objectTiles` whose `kind` is `monument` in a second Related Objects block, after the first. **`LegacyItemSheet`**: `words.relatedMonuments` sets it; each tile carries its `kind`.
- **The DXA smoke suite** (`./dxa/testing`) expects the two blocks, each with its own heading and tiles.

## 3.77.0 (2026-11-14)

An exhibition's partner pages in legacy's words since MWNF-653, and the Books and Travels pages out of this package (appearance review 2026-11-14, findings E1 and C1). A site upgrading needs `@museumwnf/viewer-i18n` 6.19.0 for the exhibition texts.

### Changed

- **An exhibition's partner items link** reads "View Objects", "View Monuments", or "View Items" for a partner holding both, on the Partners page and the partner's page, as legacy's exhibitions client has since 12 November 2026 (`exhibition.action.viewObjects` / `.viewMonuments` / `.viewItems`). It reads what the partner holds in the exhibition, not its type: a Sharing History partner is an institution holding objects. The map's line is viewer-i18n 6.19.0's "Partner on Google Maps".
- **`PartnerDetail`**: a family's `labels.<variant>.objects` may be a function of the partner record returning the entry name.

### Removed

- **`./publications` and `./travels`**: the Books and Travels sites keep their pages in their own repositories, on Explore's model (museumwithnofrontiers/publications#11, museumwithnofrontiers/travels#11), and no site imports these entries any more. Their styles leave `style.css` with them.
## 3.76.1 (2026-11-14)

A site that upgrades gets it with no change of its own.

### Fixed

- **An itinerary's gallery** draws its thumbnails 30px square again. 3.76.0 sized them, but the base `img { max-width: 100% }` resolved against the shrink-to-fit button and collapsed each picture to its 2px frame. The frame now sits outside the picture, as legacy's did.

## 3.76.0 (2026-11-14)

What the appearance comparison of the Books and Travels sites with legacy found. A site that upgrades gets it with no change of its own.

### Added

- **`editionsByYear`** (`/publications`): a book's editions newest year first, then in their order, as legacy's book API read them.

### Fixed

- **A book's page** opens on its newest edition and lists the editions newest year first, as legacy did (`orderBy('publish_year', 'desc')`). It opened on the package's first edition: *Andalusian Morocco* showed its 2000 print edition, without an ISBN, instead of the 2010 paperback.
- **The Books home page** keeps six books per category band, and 5, 4, 3, 2 or 1 as the window narrows past 1349, 1124, 899, 699 and 474px, as legacy's `assignBooks` did. It showed a category's whole first page on a wide screen, and three on a phone.
- **A book's tile** on the home and category pages takes its texts in the book's main language. An Arabic-only book (the *MWNF Educational Guide*) drew a tile without a title or subtitle, because only the English and page-language texts were loaded.
- **An itinerary's gallery** draws its thumbnails as legacy did: every picture 30px square in a 1px gold frame, 5px apart. They kept each picture's proportions.
## 3.75.1 (2026-11-14)

An exhibition's item sheet draws its related objects as legacy's. A site that upgrades gets it with no change of its own; it reads `exhibition.related.objects` of `@museumwnf/viewer-i18n` 6.18.0.

### Fixed

- **An exhibition's item sheet** draws its related objects in the Related Content column as legacy's exhibition sheet did, and as a gallery's does: 64px thumbnails under "Related Objects", those outside the package too, each with its tooltip on hover (the name, the country, why it is related), on black at 16px. It drew the results' tile grid there instead, whose card on hover did not fit the column: its text wrapped a word a line under two scrollbars.
- **`describeExhibitionSmoke`** checks the related objects as `describeGallerySmoke` does, and both check that the sidebar draws no tile grid.

## 3.75.0 (2026-11-13)

The global search's box (inventory-app M15, ADR 005), off by default: no site changes until it sets `globalSearch`. Needs `@museumwnf/viewer-core` 2.23.0 and the `layout.globalSearch.*` texts of `@museumwnf/viewer-i18n` 6.18.0.

### Added

- **`GlobalSearchBox`**: a search form that sends the visitor to the global search with the text, the page's language and the site's slug (viewer-core's `globalSearchUrl()`). It renders only when the site's `dataset.config.js` sets `globalSearch`.
- **`AppHeader`** shows it in its tools when the site turned it on. A site with a header of its own (the `header` slot) places `GlobalSearchBox` where it wants.

## 3.74.1 (2026-11-13)

What the parity comparison of the two new sites found (inventory-app#2511). A site that upgrades gets it with no change of its own.

### Fixed

- **`editionText`** (Publications) reads a version's own texts as legacy's book API named them: "About this book" is `description2`, "More about this book" `description1`; they were swapped. A version's own empty text (`''`, which the importer now keeps where legacy's version row had none) stays empty instead of showing the book's.
- **`PublicationPage`** prints a version's page, image and plan counts as legacy wrote them when that is more than a number (`texts.count_images`: "868 + a DVD with 55,000 supplementary digital images"); `editionText` returns them as `pages`, `images` and `plans`.
- **`TravelsShell`** leaves Algeria out of the Exhibition Trails menu, as legacy's hand-written menu did; the home's country select and the project page still list its trail. `MENU_HIDDEN_COUNTRIES`, `countryCode` and `inMenu` are exported.
## 3.74.0 (2026-11-13)

Legacy's "See also" on the products' item sheets (inventory-app#2538). A site that upgrades draws it with no change of its own; it needs `@museumwnf/viewer-i18n` 6.17.0 for its three entries.

### Added

- **`StandaloneItemSheet`** draws legacy's "See also" at the foot of the Related Content column, after the site's `sidebar` blocks and before the download links, wherever the record has a link: Discover Islamic Art's "Related MWNF Travel Book" (`travel_book`, the Travel Book of the item's country, its page on the Publications site in the page's language as legacy's `/book/<id>/<lang>`, in a window of its own) and Discover Baroque Art's exhibition trails (`exhibition_trails`, each "<title> - <subtitle>" under "Virtual Visit Exhibition Trail", its page on the Travels site in the page's language). `related.seeAlso: false` leaves it out; an object names other entries.
- **`RelatedContent`** takes the block as `seeAlso`; **`seeAlsoOf`**, **`trailTitle`** and **`SEE_ALSO_LABELS`** build it.

## 3.73.0 (2026-11-13)

The pages of two new standalone sites, as legacy's (inventory-app#2515, #2542, #2543). Nothing a site does today changes.

### Added

- **`@museumwnf/viewer-layout/publications`**: legacy books.museumwnf.org — `PublicationsShell` (the header, the category menu, the search panel, the portal footer), `PublicationsHome` (a band per category), `PublicationsCategory` (`/category/:category`, twelve a page), `PublicationsResults` (`/results`, the search in the query, every field ANDed as legacy's book API did) and `PublicationPage` (`/publication/:id/:language?`: the book's languages, the current version with its cover, its sample and credits PDFs at the package's `/doc` URLs, its texts, and the list of its editions). The labels of a book's page are read in the version's language, English where legacy had none. `publicationsConfig()` is a site's whole declaration, `publicationsRoutes()` its routes; the rules (tiles, categories, the search) are exported as functions.
- **`@museumwnf/viewer-layout/travels`**: the Exhibition Trails of legacy travels.museumwnf.org — `TravelsShell`, `TravelsHome` (the country and theme selects), `TravelsTrails` (`/trails?country=` / `?project=`), `TravelsTrail` (`/trail/:id?tab=`: its itineraries, description, curators and photographers, and its book linked to the Publications site in the page's language) and `TravelsItinerary` (`/itinerary/:id?tab=`: its description, its image gallery, the previous and next itinerary). `travelsConfig()` and `travelsRoutes()` declare a site.
- The fixture package carries a small Publications and Travels data set for the tests.
## 3.72.1 (2026-11-12)

### Fixed

- **`describeExhibitionSmoke`** checks each project's chip on `config.projectColors`, the chips the site draws (derived from the package, the site's own `projectColors` winning), instead of the table the site passed. The exhibition packages now carry `home_site` (inventory-app#2510), so an exhibition can drop its table as the galleries did; a `projectColors` still passed is ignored.

## 3.72.0 (2026-11-12)

### Added

- **`texts` on `StandaloneTimelineEntrance` and `StandaloneHistoricalCrossRef`**: a product's label set by name (`texts="islamicart"`). The component reads its labels and alerts from that set's `tl.*`, `db.go` and `hcr.*` entries, so a page no longer maps each one (shared-code review R8). `labels` and `alerts` a page passes still win.

## 3.71.0 (2026-11-12)

What every mini-site, gallery and exhibition copied by hand, done once here (shared-code review, inventory-app `tmp/shared-code-review-2026-11`). Nothing a site does today changes; requires `@museumwnf/viewer-core` 2.21.0.

### Added

- **Mini-site config factories**: `minisiteConfig`, `artintroConfig`, `baroqueartMinisiteConfig` and `sharinghistoryMinisiteConfig` build a whole mini-site's declaration from its data package, address, chrome and `minisite.json`, as `galleryConfig` does for a gallery. The family's no-country rule and Word document title are the defaults; `minisite.json` may set its own. `parentSite(origin, product)` gives the parent product's address next to the site's own.
- **`describeMinisiteSmoke`** (`@museumwnf/viewer-layout/minisite/testing`): each family's smoke test, written once, the chrome check (`checkChromeSources`) included.
- **`projectChips(manifest)`**: a record's source chip from the project's site (`home_site`). `galleryConfig` and `exhibitionConfig` derive the chips with it; a site's own `projectColors` still wins.

### Changed

- **`CatalogueResultsView`** draws viewer-core's `useCatalogueResults` engine instead of carrying its own copy. Its spec, slots and markup are unchanged.

## 3.70.1 (2026-11-09)

Found re-measuring M13's final comparison with live legacy (inventory-app#2491).

### Fixed

- **An exhibition's theme page** marks glossary terms where legacy's ThemeComponent did: a sub-theme's quote, a theme's and About's presentation, and always the selected picture's contextual description. The other text is no longer marked, and neither is the welcome notice. The marked terms are underlined, with a pointer and the contrast colour on hover. The selected picture's name is drawn in the contrast colour, and its "See Database entry" link is always underlined, as the deployed client draws them (live, and the Hijaz demo).
- **A gallery's colours** follow what the live site draws:
  - Text is black.
  - About's and Credits' links are the browser's link blue (`#0000ee`). Legacy wrote those texts through `v-html`, which its scoped link styles never reach.
  - The banner caption is white at 80% on every banner, the section banner's included.
  - The pager's disabled buttons use the browser's disabled grey.
  - Back is bold, as BackComponent sets it.

## 3.70.0 (2026-11-09)

An exhibition's Partners page as the updated Hijaz Railway demo shows it (inventory-app#2491). `@museumwnf/viewer-core` 2.20.0 drops a partner with no text in any language from the list, as the demo does.

### Changed

- **An mwnf3 institution's badge** (`exhibitionPartnerBadge`) carries its own project's name on that project's colour, as a museum's does, followed by its role in the exhibition's own project: "Discover Islamic Art" alone, "The Hijaz Railway Partner", "Water in Islam Partner". The status-only institution badge and its `mwnf-dxa-partner-badge--institution` colour are gone.

## 3.69.0 (2026-11-09)

An exhibition's Partners page and item tiles as legacy's demo shows them since MWNF-621 (inventory-app#2491). Reads `@museumwnf/viewer-i18n` 6.16.0's `exhibition.partners.statusAssociated`, `exhibition.partners.statusFurtherAssociated` and `exhibition.results.for`; `@museumwnf/viewer-core` 2.19.0 routes a Sharing History partner to the partner pages and draws the monument sheet.

### Changed

- **An exhibition's partner badge** (`exhibitionPartnerBadge`) is legacy's `statusLabel`: a museum or a Sharing History partner carries its project's name and its role there, "Partner" (a project partner or any partner of the exhibition), "Associated", "Further associated", or no role. An mwnf3 institution carries only its role in the exhibition's own project, and no badge without one; "Partner Institution (Monuments)" and "Affiliate Institution (Monuments)" are no longer drawn.
- **An exhibition's item tile** writes "for" with the exhibition's own entry (it read the galleries', which an exhibition's dictionary lacks), and prints no date on a monument: legacy's tile read the object's date, which a monument has not.
## 3.68.1 (2026-11-08)

Found re-measuring M13's final comparison with live legacy (inventory-app#2491).

### Fixed

- **A gallery's item sheet** draws its related objects once, in the Related Content sidebar, as legacy's. A grid of those in the gallery was also drawn under the citation, "Related Items" before 3.68.0 and "Related Objects" since: `ItemDetailView` filled RecordView's `related` slot with nothing, and Vue draws a slot's fallback when it renders nothing. RecordView's `related` spec takes `inline: false` now, which hands the rows to the slots without drawing its own block; `ItemDetailView` sets it. The gallery smoke suite checks that the sheet draws no grid of its own.

## 3.68.0 (2026-11-08)

A gallery's Related Objects as legacy's (inventory-app#2491). Reads `@museumwnf/viewer-i18n` 6.15.0's `gallery.related.objects`.

### Changed

- **A gallery's item sheet** draws every related object as legacy's Related Objects did (dxa-client's `DatabaseItem.vue`): a 64px thumbnail each, those in the gallery and those elsewhere alike, under "Related Objects", with a tooltip beside it (its name, its country, why it is related) from 975px up. One in the gallery opens here; one elsewhere opens on its project's site in a new tab. The sheet showed only the related objects in the gallery, larger and 3 a row, and named each of the others "not in this gallery". The packages carry the name, country and picture of a related object outside the gallery from the dxa-gallery exporter (inventory-app#2493). Legacy's tooltip named the sheet's own object on every thumbnail; this one names the related object. The gallery smoke suite checks the thumbnails.

### Added

- **`RelatedObjects`** (`dxa/RelatedObjects.vue`) and `ItemDetailView`'s `related.objectTiles({ record, inPackage, references, ctx })`, which draws it in place of the grid and the reference list. `LegacyItemSheet` passes it when its words name `relatedObjects` (a gallery).
## 3.67.1 (2026-11-08)

Found in M13's final comparison with live legacy (inventory-app#2491).

### Fixed

- **An exhibition's partners list** badges a Sharing History partner by its project ("*Sharing History* Partner"), as legacy's `/partners` did. The package types it as an institution, so it took the badge of a monument's institution ("Affiliate Institution (Monuments)"). Only a record of legacy's institutions table, the source of its `/institutions`, takes that badge now: `exhibitionPartnerBadge` (`dxa/partnerBadge.js`).
## 3.67.0 (2026-11-07)

Found in M13's final comparison of every page type with live legacy (inventory-app#2491). Reads `@museumwnf/viewer-i18n` 6.13.0's `gallery.pages.first`/`previous`/`next`/`last` and 6.14.0's `exhibition.sheet.relatedAudioVideos`.

### Added

- **An exhibition's "Related Audio/Videos"** on its theme pages and its About page, as legacy's ThemeComponent: the page's own audio and video in the page's language (a theme's or a sub-theme's `media` in `themes.json`, the exhibition's own in `exhibition.json` on About), each its title linked with its description under it, on the contrast colour; the heading names what there is. The packages carry them from the dxa-exhibition exporter that ships them (inventory-app#2492). The About smoke test checks the list where the package has one.
- **`LegacyPages`** (`@museumwnf/viewer-layout/dxa`): legacy's pages of records, the same `PagesComponent` in both DXA clients, which was the exhibitions' own `Pages.vue`. Its `family` prop (`exhibition` by default, or `gallery`) names its words (`<family>.pages.*`) and its classes (`mwnf-dxa-<family>-pages`).

### Changed

- **A gallery's pages of records** (collection results, partner objects, search results, timeline gallery) use legacy's pager above and below the tiles: "<< First < Previous 1 2 … Next > Last >>", centred, 16px, underlined, the current page bold, with no page box. They drew the platform's pager with buttons and a "Page _ / N Go" box. The gallery smoke suite looks for `.mwnf-dxa-gallery-pages`.
- **A gallery's header** centres its title on the page, whatever the widths of the mark and the tools beside it, in legacy's 30.4px regular weight. It sat about 35px to the left, at 28px bold.
- **A gallery's menu** gives each entry an equal share of the bar, whatever the number of entries: the hub's four filled only two thirds of the bar. The current page's entry keeps its tab's shade, as legacy's: it was darkened.
- **A gallery's section banner** as legacy's SubBanner: the title in 30.4px regular weight on its normal line, 10px above and below it (it was bold on a taller line), the band 50px at least, the caption's two lines on their normal height. The caption stays at the band's end on a page with no title, such as the hub's galleries list, where it moved to the start.
- **A gallery's pages of records** span the page above and below the tiles and the column beside them, centred, as legacy's.
- **An exhibition's theme bar** names the theme with its numeral, as legacy's deployed client does ("IV ▪ Islam in China"). The exhibition smoke suite checks it.

### Fixed

- **An exhibition's About page** marks its glossary terms, as its theme pages do. Its route did not load the glossary records, which the terms are matched against.

## 3.66.1 (2026-11-07)

### Fixed

- **The DXA smoke suites** check the item sheet's related-database and Artistic Introduction links as the installed viewer-core draws them. From 2.18.0 on, a link to a legacy site that has a new one goes to the new site (inventory-app#2482); before that, as stored. A site's tests pass with either.

## 3.66.0 (2026-11-07)

Found in Epic B's recheck of Islamic Art, Baroque Art and Sharing History against legacy (inventory-app#2404).

### Added

- **The standalone banner's picture position**, `--mwnf-standalone-banner-position` (default `center`, as before). Legacy's three products set the picture with the `background` shorthand (`.banner-image`), so it sits at its top left: their tokens give `0 0`.
- **The standalone footer's icons from the left**, `--mwnf-standalone-footer-social-left` (default `auto`) and `--mwnf-standalone-footer-social-direction` (default `inherit`). Islamic Art's Arabic sheet anchors them 65px from the left, still left to right (`style_ar.css` `.socialIcons`). Anchored at both sides, as that sheet does on a phone, the icons are centred between them, as legacy's inline icons in its centred footer.

Nothing changes on a site that sets none of them.

## 3.65.1 (2026-11-06)

### Fixed

- **A gallery's home** draws its "Featured Partners" from every partner of the gallery, three at random on each visit, as legacy's dxa-api `/partners/featured` did. It drew only the partners flagged for the portal (`featured`), so a gallery with none flagged, such as Historical Cars, showed no carousel at all (inventory-app#2405).
- The gallery smoke suite checks the carousel holds up to three partners.

## 3.65.0 (2026-11-06)

Reads `@museumwnf/viewer-i18n` 6.12.0's `gallery.partner.homepage`, `.viewObjects` and `.mapLabel`.

### Changed

- **A gallery's partner profile** is legacy's (dxa-client PartnerProfile.vue, inventory-app#2423): the exhibitions' template in the gallery's colours. The languages on the dark band, the chosen one on the light colour; Back bold with its icon; the name at 110% and the place bold and italic; About · Contact · Logo and "Go to the Partner's homepage" in one pill on the light colour, "View Objects" in another; the picture cropped to 325px with a thumbnail for each; Google's map under "Museum on Google Maps", the page's whole width; no source credit. Below 1200px the pill takes two centred rows, below 725px everything stacks, below 600px the gutter is 30px. Measured equal to legacy on Ceramics at 1366, 900 and 390px, but for the icons' few pixels and the languages' order, which legacy takes from its database's storage order (a `GROUP_CONCAT` with no `ORDER BY`).
- **Both families' partner profile** keeps legacy's 30px gutter below 600px (it was 20px), the map spanning the page over it.
- The gallery smoke suite checks the profile as legacy's.

## 3.64.0 (2026-11-06)

Reads `@museumwnf/viewer-i18n` 6.11.0: `gallery.related.audio`/`videos` and `exhibition.sheet.relatedAudio`/`relatedVideos` (6.10.0), `gallery.notice.searchThe`/`database` and `gallery.collection.introBeforeName`/`introAfterName` (6.11.0). Found in C1's live check of Historical Cars and Glass against legacy (inventory-app#2423).

### Changed

- **The galleries' and exhibitions' item sheet** heads a record's audio "Related Audio" and its videos "Related Videos", each entry a ↗ line, as legacy's sheet does, in place of one "Audio / Video" section. `ItemDetailView`'s related spec takes `mediaHeadings: { audio, video }`; without it, the section stays as it was.
- **The galleries' menu tip** is legacy's English sentence naming the gallery ("… to search the Historical Cars database."), and **the collection entrance's text** names it too, in italics ("start exploring the *Historical Cars* database"): the gallery's English full name (`galleryTitleIn` in `dxa/gallery/data.js`, legacy's `VUE_APP_DXA_FULL`) between two entries.
- **The collection entrance's and results page's tag lists** (type, dynasty, subject, material) come in dxa-api's order, PHP's byte order, capitals first ("SUV" before "Sedan Chair"), on the galleries and the exhibitions (`dxa/legacyFacets.js`). The countries keep their order.
- The family smoke suite checks a record's videos under "Related Videos" and the collection text naming the gallery.

## 3.63.1 (2026-11-06)

### Fixed

- **An exhibition's partner profile** prints the partner's place in the profile's own text colour, as legacy does. It took the site's muted colour, which Arts in Dialogue sets to yellow for text on its green page, so it printed yellow on white. Found by the parity tool's new layout gate (inventory-app#2379).

## 3.63.0 (2026-11-06)

The exhibitions' pages as legacy's exhibitions client (inventory-app#2379), measured equal to legacy on With Brush and Qalam (and on The Use of Colours in Art for the timeline) at 1366, with the 900 and 390px steps. Reads `@museumwnf/viewer-i18n` 6.9.0's `exhibition.*` entries, and the exhibition packages' `exhibition_references` and partners' `own_project` (inventory-app#2479; a package without them lists no exhibitions under "On display in" and draws no partner badge).

### Changed

- **The exhibition shell**: the header as legacy's (the logo at its own size, "A MWNF Online Exhibition" centred, gone below 1200px; the links " | " apart; the search box and its outlined button), the menu's 28px rows four to a row below 1200px, the page backdrop (the home picture under the main colour), the home's split banner, the bottom band, the logo strip and the footer; below 600px the header stays at the top with the logo, the stacked links and a magnifier opening the search under it, and the menu folds into a drawer behind the hamburger. The section banner names the theme ("Theme I ▪ Subtheme 2", "▪ Overview", "▪ Gallery") with the banner picture's record as its caption, and the welcome window is legacy's.
- **The theme page** (`dxa/exhibition/Theme.vue`, About too) is legacy's ThemeComponent: the thumbnail band with its arrows and the "Add/Hide Related Works" switch, the picture with its hover zoom and lightbox and its details, the theme's bar, title, quote, presentation, related works and relation text, the tour and "In This Theme". A related work the visitor chose stays chosen when only the address's query changes.
- **The themes page**, **a theme's gallery**, **the related content** and **the credits** are legacy's pages.
- **The collection entrance and results**: "Filter by:" over the theme (About, then each theme with its numeral), country, type, material and dates, going straight to the results; the results' "Collection | <choices>" and "<n> result(s) out of <total> items", the tile grid with the theme and sub-theme filter and "Filter further by:", twenty a page in legacy's order, legacy's pager above and below; below 500px the filters behind a pen.
- **The search results** are legacy's page: the record in focus beside two columns of results, the search box with Search and Reset, "Search Term Tips", legacy's empty result; `all-items` is the exhibitions' empty search. **The search tips** at 20px in their column.
- **The item sheet** is the galleries' legacy sheet (now `dxa/LegacyItemSheet.vue`, shared by both families) in the exhibition's words and colours; under "On display in", this exhibition's own pages open on this site.
- **The partners list** is the galleries' legacy list in the exhibition's sizes and colours, an institution badged "Partner/Affiliate Institution (Monuments)"; **the partner page** has legacy's pills, pictures, text and Google map under "Museum on Google Maps"; **a partner's items** are legacy's page.
- **The timeline entrance, results and gallery** are legacy's pages (A.D./B.C., the search band, the events beside their years, See Gallery, See Timeline).
- **Both families' item sheet**: a thumbnail for a single picture too, the photographer and copyright only in its tooltip, the language band for a record in one language, a language the build does not declare named in itself, the notice as italic text, and the related database named by its site ("Discover Islamic Art" for an Explore Islamic Art Collections record), as legacy.

### Added

- **`dxa/exhibition/Pages.vue`**: legacy's exhibition pager.
- **`MediaGallery`** `creditCaption`; **`RecordView`** `spec.mediaThumbsFrom`, `spec.mediaCreditCaption`; **`PartnerPanel`** `media`.
- **`PartnerDetail`**: a family's `className`, `media` and `legacyMap`.
- **`TimelineResultsView`**: the `form` slot on the results page, a `gallery` and a `pagination` slot, and the page's `rows` in every slot.
- **`AppHeader`**: a search toggle, shown by a family that folds the box away on a phone.
- **`dxa/gallery/onDisplay.js`**: `galleryExhibitionSections(record, lang, ownSite)`.
- **The exhibition logo strip**: a site names logo categories 3 and 4 in its own locale (`exhibition.sponsors.section3`, `.section4`), as legacy's footer_logo_section_3/4.

### Testing

- The exhibition smoke suite checks the pages as legacy's: a site's own tests that read the old composed views' markup need the same update.

## 3.62.0 (2026-11-06)

The galleries' "On display in" exhibitions and collection pages as legacy's (inventory-app#2423), measured equal to legacy on Ceramics at 1366, 900 and 390. Reads the gallery packages' `exhibition_references` (inventory-app#2478; a package without them shows galleries only, as before) and `@museumwnf/viewer-i18n` 6.8.0's `gallery.collection.*` entries.

### Changed

- **The gallery item sheet's "On display in"**: under "Exhibition(s)", a mini-site's pages under its project in italics ("The Muslim West | *Settlements and Domestic Life*", in English in every language, as legacy), then each online exhibition's title in italics over its "Theme | *sub-theme*" lines, in the page's language where the exhibition has it, else English, alphabetical without "a", "an", "the"; each line links to the page of our site that shows the item. The lines with no gap, 10px between the exhibitions and the galleries.
- **The gallery item sheet's lines** keep the font's normal height, as legacy's (it is rounded to the screen's pixels, so no fixed figure matches every screen); the arrows (↗, ➤, ➦) come from a symbol font held within that line (`mwnf-arrows`), so a line with an arrow is no taller.
- **The gallery collection entrance** (`dxa/gallery/CollectionSearch.vue`) is legacy's page: "Filter by:" over 300px dropdowns 10px apart, each opening on its name ("Select Country", "Type", …, "Start Date", "End Date") and going straight to the results, the dates side by side, the text beside them on white; no artist list, which legacy's had not; legacy's three narrower steps.
- **The gallery collection results**: Back, "Collection | **<choices>**" (joined with " & ", dates "(Start)"/"(End)", else "All Objects" or "No Results") and "<n> result(s) out of <total> objects"; the tiles in 78% beside legacy's 22% column ("Filter by:" until a filter is set, then "Filter further by:", 225px dropdowns at 90%, the dates one under the other, the round "Reset filters", which shows every object again, and "Timeline for this Search"); no artist list; the years in legacy's "A.D."/"B.C."; legacy's steps at 1199, 974, 849 and 599px.
- **The gallery tile grid** below 975px keeps legacy's 15px between rows.

### Added

- **`OnDisplayIn`**: a group's `sections` (`[{ caption, links }]`), each under its caption.
- **`ItemDetailView`**: `spec.related.onDisplayIn.exhibitions(record, ctx)`, the exhibitions as the family lists them.
- **`dxa/gallery/onDisplay.js`**: `galleryExhibitionSections(record, lang)`.

### Testing

- The gallery smoke suite checks an item's exhibition lines, legacy's collection entrance (dropdowns opening on their names, the dates) and reads the results' count from legacy's line.

## 3.61.0 (2026-11-05)

The galleries' item sheet as legacy's DatabaseItem.vue (inventory-app#2423), measured equal to legacy on Ceramics at 1366, 900 and 390. Needs `@museumwnf/viewer-core` 2.17.0 (`siblingSiteUrl`, `projectLinks().homeSite`) and reads `@museumwnf/viewer-i18n` 6.7.0's gallery sheet entries.

### Changed

- **The gallery item sheet** (`dxa/gallery/ItemDetail.vue`):
  - the language band on the gallery's dark tone, the languages at its right, the current one on the light tone; Back bold in a 60px band;
  - the pictures 39.4% wide, 60px thumbnails 10px apart, and under them legacy's "Source (<home site>)" and "Add to My Collection" links, where the chip line above the sheet was;
  - bold labels, each value indented under its label;
  - the holding museum a link to the partner's page, with no "About …" line;
  - "View Short Description" bold, legacy's words;
  - under the sheet, legacy's "Citation of this web page:", the sentence with its project in italics and the record's address, the credits as "Prepared by: …" lines, "MWNF Working Number: …", and the Source box on the record's project colour (`projectColors`), no "Source:" line of the page's own;
  - the record's address is its page on its project's home site (`manifest.projects`' `home_site`, a sibling of this site), or this page when the project has none of its own;
  - the sidebar's lines at the font's own height, its description in the headings' colour, "Glossary", "Islamic Dynasties / Period" as a plain line, entries with legacy's arrow and no marker;
  - "On display in" lists every gallery the item is in, this one included, as "MWNF Galleries", each linked to the record on that gallery's site;
  - from 974px the sidebar goes under the sheet, from 724px the pictures go above the fields, from 599px the margins narrow to 30px, as legacy's.
- **The gallery menu**: entries at legacy's 28px, the notice under them at its text's own line — the banner now starts where legacy's did, on every gallery page.

### Added

- **`RecordView`**: an `after-media` slot, wrapped with the pictures in `.mwnf-record__media`; a `credits` slot receiving the credits, working number and citation; `spec.shortDescriptionLabels` (`{ view, hide }`); `spec.sourceCredit: false`.
- **`RecordSheet`**: `toggleLabels`.
- **`ItemDetailView`**: `spec.related.glossaryLabels`, `.dynastiesHeading`, `.onDisplayIn.href(ref, record)`, `.onDisplayIn.exhibitionsHeading`, `.onDisplayIn.galleriesHeading`.
- **`--theme-text`** (gallery palette): legacy's `text-color`, the medium-dark tone in nine galleries, for the sidebar's headings; `--mwnf-dxa-languages-background`.

### Testing

- The gallery smoke suite checks legacy's links under the pictures, the citation's project, the Source box's colour and address (home site, or this page), and no page source line.
## 3.60.0 (2026-11-05)

The galleries' Partners, About, Credits, How to search and Timeline pages as legacy's (inventory-app#2423), each measured equal to legacy on Ceramics at 1366 and 390.

### Changed

- **The gallery partner list** is legacy's PartnersPage.vue:
  - a white page: Back and the country-order toggle on one line;
  - the introduction and the countries in a centred column, each country a band in the gallery's page colour;
  - each partner: the name and city, its project badge ("Discover Islamic Art Partner", "Sharing History Affiliate", on the project's colour, from the package's `own_project`), Read more · View objects (View objects only for a partner holding something), the logo on the right;
  - no object count, which legacy never printed.
- **A gallery's About, Credits and How to search** (`dxa/gallery/TextPage.vue`): a white panel, Back at its top left, the text in a centred column, each page placing them as legacy's did. The Credits keep legacy's two blank lines where it had two (viewer-core 2.16.0's `blank-lines`). Back goes through history, as legacy's did.
- **A gallery's lists of objects** — collection results, search results, the timeline gallery and a partner's objects — draw legacy's ObjectGrid (`dxa/gallery/ObjectGrid.vue`): four 175px frames a row, the card a tile opens on hover (the name, date, holder, place, "for *project*", See Database Entry >), a list below 975px; twenty a page.
- **A partner's objects page** is legacy's PartnerObjects.vue: Back, the name and the italic place, the grid beside Partner Profile, the pages only when there is more than one, no count. Measured equal to legacy at 1366, its order and its hover card included.
- **A gallery's Timeline entrance** is legacy's TimelinePage.vue: "Select a Country" then "All Countries", the start and end dates side by side, and a round Go that checks what legacy's checked. Beside it, the introduction, its paragraphs 15px apart, on a white panel.
- **The gallery family loads Roboto Condensed upright only**, as legacy did: its italics are the upright face slanted, as wide as legacy's.
- **Back's arrow** is its own element (`.mwnf-back-link__arrow`). In a gallery it takes the place of legacy's icon: 20px wide, 4px from the label, and as tall as the text.

### Changed (the gallery smoke suite, `dxa/testing`)

- It checks the pages above as legacy's: legacy's tiles (`.mwnf-dxa-grid__entry`), the text pages, the Timeline entrance's Go, the partners list without a count.
- A first page of tiles holds twenty, or every object when there are fewer; the suite counts that itself, so a site's `collection.tiles`, `timeline.galleryTiles` and `partner.tiles` are no longer read (they counted the old nine a page). Nothing to change in a site.

### Added

- `PartnerListView`'s `tiebreak`: the second sort key for two rows of the same name.
- `TimelineResultsView`'s entrance `form` slot, for a family that draws its own form.
- `eraWords` on `TimelineResultsView` (an event's dates) and `SearchFormView` (the year lists): a family's own era words. The galleries read legacy's "A.D." and "B.C." (viewer-core 2.16.0's `GALLERY_ERA_WORDS`, viewer-i18n 6.6.0). Needs viewer-core 2.16.0.

### Fixed

- **The timeline's year lists** run to the latest end year, as legacy's did (they stopped at the latest start year).
- **A gallery's collection entrance** has its from/to year lists again: they had stayed empty, with no entity to build them from.

## 3.59.0 (2026-11-04)

### Added

- **A Sharing History mini-site's own partner logos** (`minisite.logos`, `[{ image, link, tip }]`): the home page's band draws the site's files under theme/assets/, each with legacy's link and its tooltip (280px wide, as legacy's `ddrivetip`), in place of the package's logo images, which leave the data packages (inventory-app#2463). A site that lists none still draws the package's. `sharinghistoryHomeLogos` is the rule.
## 3.58.0 (2026-11-04)

### Changed

- **The ways back** (`.mwnf-standalone-item__back`) are spaced as legacy's: a 12px arrow before each link's text (it was 14px), 15px after each link, the last one's included, then the space before the next one (`--mwnf-standalone-back-space`, 4px, the width of a space in legacy's column font). The trailing 15px decides where the line wraps, as on legacy: Islamic Art's Arabic Sponsors page puts its third link on a second line on a phone, as legacy does.
- The partner profile's ways back follow the same rule. `--mwnf-standalone-partner-back-gap` is gone.

### Fixed

- **A monument's special features** start 10px lower, under the margin of the paragraph legacy's `.specials` follows: Baroque Art's monument sheet now matches legacy down to its Source line at 1366.

### Added

- **A glossary term's underline** on the item sheet takes a style and an offset (`--mwnf-sheet-term-underline-style`, dotted; `--mwnf-sheet-term-underline-offset`, 0.125em), for a site whose legacy drew its terms as plain underlined links (Islamic Art: solid, the link's own colour).
## 3.57.3 (2026-11-03)

### Fixed

- **No page wider than the window**, measured on every compared page of Islamic Art, Baroque Art and Sharing History at 1366 and 390:
  - right-to-left pages: the partner list's toggle rule and the partner page's full-width map took physical offsets that pushed them off the left edge; both are logical now;
  - addresses break rather than widen a phone's page: the Source line's link, the credits' citation, a text page's links, a sponsor's link;
  - on a phone a credited person's biography spans the credits from their left edge (a hidden box still widened the page).
## 3.57.2 (2026-11-03)

### Fixed

- **`StandalonePagination`**: the page numbers are 14px, as legacy's (it sized only Previous and Next, 16px).
## 3.57.1 (2026-11-03)

### Fixed

- **The phone mode's item sheet** keeps legacy's 12px indent under each label: legacy's values hold their padding at every width (`--mwnf-standalone-phone-sheet-value-indent`, now 12px). The credits keep none, as on desktop.
## 3.57.0 (2026-11-03)

### Changed

- **Sponsors** (`StandaloneSponsorList`):
  - a sponsor's remarks are italic through every paragraph, as legacy's single `<i>`, with a blank line (22px) between paragraphs;
  - up to 750px the stacked columns keep legacy's spacing: 15px under the back link, the heading full width with 10px under it, rows without a margin of their own, 15px under the text and the logo, and legacy's empty paragraph for a sponsor without a name;
  - the page closes with the section's 24px (`--mwnf-standalone-phone-sp-bottom`).
## 3.56.0 (2026-11-03)

### Changed

- **The phone mode's partner items and timeline gallery** (`mwnf-standalone-pmi`, up to 750px), as legacy's `pm_*_items.php` and `hcr_gallery.php`:
  - the side column (Partner Profile, See Timeline) is hidden, as legacy's `hidden_xs`;
  - the tiles' column keeps its 15px over the pager;
  - the page closes with the section's 24px (`--mwnf-standalone-phone-pmi-bottom`);
  - on a partner's page the place follows the name with no gap.
- **The phone mode's timeline results**: rows 5px apart up to 750px (legacy's `section.timeline_content_area .row`).
- **Back links** wrap on their 22px lines with no space between, as legacy's.
## 3.55.0 (2026-11-03)

### Added

- **A monument's special features as legacy's `.specials`** on the standalone item page:
  - the heading a coloured label as wide as its words (`--mwnf-standalone-specials-heading-*`);
  - each feature's name a label of the sheet over its description, indented as a value;
  - its pictures at legacy's thumbnail size, out in the empty column before the sheet and top-aligned with the feature (`--mwnf-standalone-specials-pictures-width`). On a phone, where legacy's box falls off the screen, they follow the text.
- **`RecordView`'s `after-<section>` slots**: content right after one of the sheet's sections, such as a monument's special features after its dating method.
- **`StandaloneTextPage`'s `narrow`**: legacy's col-md-8 column inside the col-md-9.
- Tokens: `--mwnf-standalone-pc-strong-weight`, `--mwnf-standalone-highlight-action-color`, `--mwnf-standalone-tlr-bottom`, `--mwnf-standalone-page-*`, `--mwnf-standalone-phone-page-padding`.

### Changed

- **Text pages** (`StandaloneTextPage`) as legacy's centred Bootstrap column: 16px text on 22px lines, a blank line between paragraphs, headings 19px and entries' names 15px with legacy's spacing. Below 992px the text takes the full width; on a phone it keeps the space of legacy's stacked columns.
- **An item's languages** in the item sheet's band are in legacy's order: by code, last first.
- **The timeline entrance**, the timeline results' bodies and the Collections entrance's bold words have legacy's spacing and weight.
- **`StandalonePagination`** with a single page keeps legacy's empty listing and its 30px.
- **`OnDisplayIn`**'s subheadings render inline Markdown.
## 3.54.0 (2026-11-03)

### Added

- **`StandalonePartnersEntrance`**: legacy's `partners.php`, the Partners entrance of Islamic Art and Baroque Art.
  - Each project is a row: its name on the site's picture box, then a blank line, "About" on the right and the project's links.
  - "About" opens the project's text over the dimmed page, halfway down the links. It closes from its ×, a click on the page, or Escape.
  - Columns as legacy's Bootstrap rows at every width. In Arabic the layout stays left to right, as legacy's does.
  - Tokens: `--mwnf-standalone-pe-*` (the picture, the text's colours, the space under the rows).
- `--mwnf-standalone-banner-title-padding-rtl`: the banner title's padding on a right-to-left page from 768px. Legacy's Arabic titles keep their distance from the right edge.

## 3.53.0 (2026-11-03)

### Added

- **The phone mode's home page** (below 750px): the links and the record of the day span legacy's 90.3% container, the links 15px under its top and 14px over the record. Below 540px the record's picture spans the column, 15px over its words (`--mwnf-standalone-phone-home-*`, `--mwnf-standalone-phone-highlight-*`).
- **The phone mode's band** (below 768px): its columns one under another, as legacy's `col-xs-12`; each site's padding, words and logos are tokens (`--mwnf-standalone-phone-sponsors-*`).
- **A partner page's map on a phone** (below 750px): its heading 16px, 10px over the map; the profile keeps 30px under it, and the map's heading comes a site's depth under that (`--mwnf-standalone-phone-partner-map-offset`, `--mwnf-standalone-phone-partner-body-bottom`).
- `--mwnf-standalone-partner-map-gap` and `--mwnf-standalone-partner-map-extra`: the space between a partner's map heading and the map, and more of it for a site with an empty paragraph there.

## 3.52.0 (2026-11-03)

### Added

- **The phone mode's Database form** (database.php's own form below 750px):
  - each row is its join (38px), its keyword box to the middle, then "in" and the category;
  - the dates and the language follow a row's pitch under them;
  - Go comes next, with the complete listing beside it or under it;
  - each site's spacing is a token (`--mwnf-standalone-phone-db-*`).
- **The phone mode's Database results**: each record across the column, 15px under the one before; the refine band stacked, with the two buttons a space apart (below 750px); 21px under the heading.
- **The phone mode's Collections entrance**: each heading 5px over what it heads; "About" a site's depth under the lists (`--mwnf-standalone-phone-pc-about-gap`, `--mwnf-standalone-phone-pc-bottom`).
- `--mwnf-standalone-db-padding-bottom` and `--mwnf-standalone-pc-padding-bottom`: the space under the Database form and the Collections entrance.

### Changed

- A standalone page ends with its footer, as legacy's do: a short page no longer stretches to push the footer to the window's foot.
- The Collections entrance's text separates its paragraphs, and ends, with a blank line, as legacy's two `<br/>`s.
## 3.51.0 (2026-11-02)

### Added

- **The phone mode's results list** (legacy's `.pc_listing_content` below 750px):
  - each result under the one before: its picture in a 162px frame, its words under it over a rule, and 34px before the next;
  - the count on its own line under the heading;
  - each site's way as tokens: `--mwnf-standalone-phone-results-frame-width`, `-panel-display`, `-rule`, `-date-gap`, `-see-offset`, `-gap`, and `--mwnf-standalone-phone-pcr-heading-gap`. Sharing History's are the defaults;
  - a partner's objects keep legacy's blank line over the holder.

### Changed

- Below 992px a partner's objects page sets its heading across the row, as legacy's `col-md-8` does.
## 3.50.0 (2026-11-02)

### Added

- **The phone mode's partner page**, legacy's pm_partner.php:
  - below 768px:
    - the back links in rows 22px apart, the heading 35px under them;
    - the tabs, the pictures and the words 5px further in than the page;
    - the pictures 15px under "View Objects";
    - the words `--mwnf-standalone-phone-partner-text-offset` under the thumbnails;
    - `--mwnf-standalone-phone-partner-items: none` hides "View Objects", as Sharing History's legacy does;
  - below 750px, the name in 16px (`--mwnf-standalone-phone-partner-name-weight`);
  - below 620px, each tab a pill of its own, in rows, with a light shadow (`--mwnf-standalone-phone-pill`, `--mwnf-standalone-phone-pill-active`).

## 3.49.0 (2026-11-02)

### Added

- **The standalone footer's frame as tokens**:
  - `--mwnf-standalone-footer-border`, the rule over it;
  - `--mwnf-standalone-home-footer-room` (default 50px), the home page's room
    under the footer line, and `--mwnf-standalone-home-footer-margin`
    (default 0), room under the footer in the page's colour, Sharing
    History's;
  - the icons' place, `--mwnf-standalone-footer-social-top` and `-right`;
  - their spacing, `--mwnf-standalone-footer-social-margin` (default 5px),
    and `--mwnf-standalone-inner-footer-social-margin` for the inner pages,
    where Islamic Art and Baroque Art set them 3px apart.
- **The phone mode's footer**, legacy's: 33px above and below the words,
  17px from the sides, the icons at its foot 5px up and 10px from the right,
  and on the home page 70px of room under the words. Each value is a
  `--mwnf-standalone-phone-footer-*` token, with
  `--mwnf-standalone-phone-home-footer-room`.

### Changed

- The standalone footer draws no rule over it by default; legacy's Islamic
  Art and Baroque Art footers have none.

## 3.48.0 (2026-11-02)

### Added

- **The phone drawer's rows**: `--mwnf-standalone-phone-drawer-row` and
  `--mwnf-standalone-phone-drawer-row-alt` (default transparent), each
  entry's ground and every other one's — Islamic Art's and Baroque Art's
  drawers alternate their rows.
## 3.47.0 (2026-11-02)

### Added

- **The phone mode's partner list**: each country one column, as legacy's
  phone page — its name, its partners, "See Associated …", then those it
  opens.
- **The phone mode's timeline results** (hcr_result.php below 768px): each
  list under its label across the band, the two headings five and seven
  twelfths of the width, an event's date and words 5px further in.
## 3.46.0 (2026-11-02)

### Added

- **The standalone family's phone mode** (below 768px), legacy's MWNF phone
  frame, which the three sites share:
  - a 54px header: the logo, the heading small in the middle, the two links
    stacked at the right;
  - an 80px banner with its title 24px over its strip;
  - the menu button over the header's left edge, opening the links as a
    270px drawer from the left over a dark backdrop, each entry's own links
    folded behind a chevron, and "×" beside the drawer.

  Every value is a `--mwnf-standalone-phone-*` token (tokens.reference.css).
  The defaults are Sharing History's. `--mwnf-standalone-phone-tiles-columns`
  (default 2) sets the tiles across a row (Sharing History's home: 1);
  `--mwnf-standalone-phone-sheet-value-indent` (default 0) the item sheet
  values' indent under their labels; `--mwnf-standalone-phone-related-margin`
  (default 0) Related Content's margin under the sheet.
- **`--mwnf-standalone-related-heading-transform`** (default `uppercase`):
  Related Content's heading case. Sharing History's legacy draws it as
  written (`none`).
- **`AppNavigation`'s drawer parts**, hidden unless a family's stylesheet
  shows them:
  - a fold button after each entry that has links of its own (`aria-label`
    the entry, `aria-expanded`), marking the entry
    `mwnf-nav__item--unfolded`;
  - a backdrop while the links are open, which closes them on a click.

## 3.45.0 (2026-11-02)

### Added

- **`StandaloneTimelineResults`' `#media` slot** (given `row`): fills the
  date's column under the date, for a product's pictures of the event
  (Sharing History's picture, its caption and its numbered thumbnails).
- **`related.links`**: the Related column's links in their order, each
  `{ label, to | href, title, target }` (Sharing History's switch between
  the political and thematic timelines, the gallery in a new window, the
  historical profile and About the Historical Background).
- **`timelineDocument`'s three columns**: with `heads: { date, country,
  theme }` and each row's `theme`, the Word file lists the date, the
  country and the theme over the description across them (Sharing
  History's export_hcr_content.php). The heading's first part is bold up
  to its first "|" or "/".
- **A timeline list's `disabled`**: the list shows its value but cannot be
  changed (Sharing History's Theme on the political timeline).

## 3.44.0 (2026-11-02)

### Added

- **A page's own banner title**: a route's `meta.bannerTitle` (an entry
  name) titles the inner band in place of its section's
  `sectionTitles` entry. Sharing History's Collections results are
  "Collections" under the section "Permanent Collection".
- **`--mwnf-standalone-banner-title-background`** and
  **`--mwnf-standalone-banner-title-line-height`**: the band title's own
  strip and line (Sharing History's white words on a dark strip). The title
  now runs across the band.
- **`--mwnf-standalone-results-cell-width`** and
  **`--mwnf-standalone-results-cell-padding`**: the result tiles in quarters
  of the row (as before), or one after another (Sharing History's).
- **`StandaloneDatabaseForm`'s years** may be `{ value, label }` as well as
  years: Sharing History's lists send 0 for "Before 1800" and 2100 for
  "After 1930". **`--mwnf-standalone-db-padding-top`**: the space above
  the form (18px, legacy's line break; Sharing History's had none).

## 3.43.0 (2026-11-02)

### Added

- **`StandaloneHistoricalCrossRef`**: legacy's Historical Cross Referencing
  window (`hcr.php`, "Timeline for this item"), drawn inside
  `StandaloneWindow` at legacy's 790 by 600:
  - the years: fourteen half-centuries around the period, the period's own
    underlined, over legacy's dashed rule;
  - on the left, the country and time-range lists and the item (picture,
    name, date and dynasty, holder, place);
  - on the right, the country and period over that country's events, on
    alternating rows.
  - The website gives the lists, the item and the events.
  - New tokens: `--mwnf-standalone-hcr-scale`, `-dash`, `-date-color`,
    `-text-color`, `-image-width`, `-image-height` and `-image-ground`.
- **`StandaloneWindow`**:
  - a `before` slot between the band and the scrolling article;
  - `--mwnf-standalone-window-heading-weight` and
    `--mwnf-standalone-window-article` (the article's own ground);
  - legacy's 20px top in windows 750 to 990px wide.

## 3.42.0 (2026-11-02)

### Added

- **`StandaloneTimelineEntrance`**: legacy's `hcr_home.php`. It has the
  country list, the start and end dates side by side, and Go, in the middle
  third of the page.
  - Go checks what legacy's script checked and says it in legacy's alerts.
  - The lists, the words and the alerts are the website's.
- **`StandaloneTimelineResults`**: legacy's `hcr_result.php`.
  - The coloured band under the banner says the search in words and holds
    its three lists, which search again on change.
  - Then the way back, the Date and Country | Description headings, one
    row per event, and legacy's pages.
  - Beside them, the Related Content column, whose colour runs to the
    page's right edge: "See Gallery", then the downloads. "As PDF" is the
    browser's print. "As Word (text only)" writes every event of the search
    as legacy's `export_hcr_content.php` did.
  - Arabic keeps legacy's layout: the band right to left, the rest left to
    right, and each event's row right to left.
  - New tokens: `--mwnf-standalone-tlr-band`, `-band-color`,
    `-band-weight`, `-label-weight`, `-select-border`, `-heading-color`,
    `-strip`, `-strip-color`, `-strip-weight`, `-related`,
    `-related-color`, `-related-heading-weight`, `-link-weight`,
    `-download-weight` and `-bullet`. Go and the entrance's button use the
    Database entrance's `--mwnf-standalone-db-go-*` tokens.
- **`timelineDocument()`** in `wordExport.js`: the Word file of a timeline
  search.

## 3.41.0 (2026-11-02)

### Added

- **`StandaloneDatabaseForm`**: the standalone family's Database entrance,
  as legacy's `database.php` drew it. It has three keyword rows, each in a
  category, the second and third joined by "and"/"or", then the century
  range, the search language, Go, and the link to the portal's complete
  listing. Legacy's Bootstrap columns become a grid with legacy's row
  heights, mirrored right to left.
  - The website supplies the words, the fields, the years and the
    languages. Go emits what was entered, and the website writes its query.
  - Two slots: `aside` for the last column's link (Islamic Art's Glossary &
    Spelling) and `options` for a row under the language (its Explore
    opt-in).
  - New tokens: `--mwnf-standalone-db-rows`, `-options-rows`,
    `-heading-color`, `-keyword-color`, `-go-background`, `-go-border`,
    `-go-hover-background`, `-go-hover-border` and `-listing-indent`.

## 3.40.0 (2026-11-02)

### Added

- **`StandaloneSponsorList`**: the standalone family's Sponsors page, as
  legacy's `atrium_sponsor_detail.php` drew it. It has the way back and the
  list's heading, then one Bootstrap row per sponsor: name, web address
  (linked as `http://<web>`), remarks in italics and logo. Rows with a
  `label` (Baroque Art's local list) get legacy's label column. Arabic keeps
  the English layout, left to right, as legacy did. The rows are the
  website's own files, never the inventory's. New tokens:
  `--mwnf-standalone-sp-back-color`, `--mwnf-standalone-sp-heading-color`,
  `--mwnf-standalone-sp-text-color` and `--mwnf-standalone-sp-link-color`.

## 3.39.0 (2026-11-02)

### Added

- **The home page's tiles as Sharing History's legacy drew them**, by
  tokens: the band's reach past the content's sides, fixed-width tiles and
  the gap between them, two corner marks over each picture
  (`--mwnf-standalone-tiles-frame`), the caption's alignment and padding
  with its words on a strip of their own (size, weight, case, background),
  and the name band's padding, size, style, weight, line height and
  alignment (`--mwnf-standalone-tiles-*`). Unset, drawn as before; the
  caption's words now sit in a `span` of their own.

## 3.38.0 (2026-11-02)

### Added

- **`--mwnf-standalone-related-heading-weight` and
  `--mwnf-standalone-download-weight`**: the Related Content column's
  heading and Download weights (legacy Sharing History's 500 and 400).
  Unset, drawn as before.

## 3.37.0 (2026-11-02)

### Added

- **`StandalonePartnerPage`'s `languages`**: `(record, code) => boolean`,
  whether the band offers that language. Legacy's pm_partner.php offered
  the languages whose text had a description; a product passes that rule.
- **The partner profile's pill colours and weight**
  (`--mwnf-standalone-pill-color`, `-muted`, `-weight`, `-separator`), the
  space between its ways back (`--mwnf-standalone-partner-back-gap`), and
  the record band's weight (`--mwnf-standalone-language-weight`). Unset,
  they are drawn as before.

### Changed

- **The partner profile's band shows a single language too**, as legacy's
  did (its item sheet already did).

## 3.36.0 (2026-11-02)

### Added

- **`--mwnf-standalone-highlight-width`, `--mwnf-standalone-highlight-color`
  and `--mwnf-standalone-sponsors-line-height`**: the home page's record
  of the day at its widest (legacy Discover Baroque Art's 775px, picture
  and text together), its text colour, and the sponsor band's line height.
  Unset, both are drawn as before.

## 3.35.0 (2026-11-02)

Published by mistake from 3.34.0's commit: the same package as 3.34.0.
The changes meant for it are 3.36.0's.

## 3.34.0 (2026-11-02)

### Added

- **The Permanent Collection entrance's layout, `mwnf-standalone-pc`**:
  legacy's `pc_entrance.php`, shared by the products (Islamic Art drew it
  in its own stylesheet): "Sort by" and the site's lists in col-md-3,
  "About" and legacy's text in col-md-6, legacy's grey lists. A site's
  view sets the class and draws `__lists` and `__about`.

## 3.33.0 (2026-11-02)

### Added

- **A header that hangs from the top, as legacy's**:
  `--mwnf-standalone-header-align` (`center`, or `start`) and the logo's,
  the heading's and the links' distances from the top
  (`--mwnf-standalone-header-brand-offset`, `-title-offset`,
  `-tools-offset`); the heading's line height; the logo's width; the
  language list's size, padding and colours
  (`--mwnf-standalone-language-select-*`). Unset, the header is drawn as
  before.

### Fixed

- **The header heading's colour has a token of its own,
  `--mwnf-standalone-header-title-color`**: the partner profile's headings
  (3.20.0) share `--mwnf-standalone-heading-color`, so a site that coloured
  them recoloured its header too. It falls back to the shared token.

## 3.32.0 (2026-11-02)

### Added

- **`StandalonePartnerList`, legacy's `pm_partner_list.php`**, shared by
  the products (Islamic Art drew it as a site view): the way back, the
  headings over the two halves, one row a group. Museums: the group beside
  the "See Associated Museums" band, which opens that group's associated
  museums and closes any other. Institutions: the group its own title,
  every one open at first, its partners in col-md-6 and their associated
  ones in col-md-5. `--mwnf-standalone-pl-*` colour the page and
  `--mwnf-standalone-accordion-closed`/`-open` are the band's arrow.

## 3.31.0 (2026-11-02)

### Added

- **The search results as legacy's `database_results.php`**, shared by the
  products: `StandaloneResultsList` draws the records two to a row, each
  its picture in a 154 by 122 frame beside the name and place and the date
  in italics, with col-md-3's preview of the first record, or of the one
  whose picture or words are hovered (it stays in view while the page
  scrolls). `StandaloneRefine` is the "Refine your search" band across the
  page under the banner: a word in a field searched within the results,
  and New Search. A site's view sets `mwnf-standalone-dbr` beside
  `mwnf-standalone-pcr`; legacy's Arabic page kept the English layout, as
  this one does. `--mwnf-standalone-refine-*` colour the band and its
  buttons.

## 3.30.0 (2026-11-02)

### Added

- **A partner's objects page's layout, `mwnf-standalone-pmi`**: legacy's
  `pm_museum_items.php` on the results page's layout, shared by the
  products (Islamic Art drew it in its own stylesheet): a heading of the
  partner's name and its italic place, the tiles without the cells'
  gutter, "Partner Profile" at the top of the side column. A site's view
  sets it beside `mwnf-standalone-pcr`.

## 3.29.0 (2026-11-02)

### Added

- **A standalone results page's layout, `mwnf-standalone-pcr`**: legacy's
  `pclist_all.php` around the result tiles, shared by the three products
  (Islamic Art drew it in its own stylesheet): the way back, the heading
  naming the selection with its count, col-lg-10 for the tiles and
  col-lg-2 for the "Change your selection" panel and the related content,
  the pages under both. A site's results view sets the class on its
  `CatalogueResultsView` and draws these parts in its slots;
  `--mwnf-standalone-select-arrow` is the date lists' arrow.

## 3.28.0 (2026-11-02)

Needs `@museumwnf/viewer-core` 2.14.0 (`tIn`).

### Added

- **`RecordView`'s `labelsInRecordLanguage`**: the sheet's labels, its
  credits, its citation heading and its working number's label in the
  language the record is shown in, as legacy's `db_GetTERM` printed them,
  rather than the site's. Discover Baroque Art's interface is English, its
  Czech sheet Czech. The context a spec's functions receive carries
  `tIn(key)`, a text in the record's language, for a site's own citation.
- **`--mwnf-standalone-related-bullet`**: the arrow before the Related
  Content column's links, where it differs from the sheet's (Discover
  Baroque Art's column draws it white on blue). It falls back to
  `--mwnf-standalone-bullet`.
- **`RecordLanguages`' `from`**: the number of languages from which the
  band is drawn (2 by default). The standalone item sheet draws it for one,
  as legacy's sheet did.

### Changed

- **The standalone item sheet keeps a picture's photographer and copyright
  in its alternative text**, as legacy's slider did, rather than printing
  them under the thumbnails.

## 3.27.0 (2026-11-02)

### Added

- **"As Word (text only)" on the standalone item sheet**, legacy's
  `export.php`: the related column's `download.word` offers the sheet's
  texts as a `.doc` file (an HTML page Word opens, in legacy's styles),
  each label a heading and each value a paragraph, without the pictures,
  the related content, the page's controls or its links.
  `download.title` titles it and `download.wordFile(record, language)`
  names it (legacy: the record's key and language, `;` as `_`).

## 3.26.1 (2026-11-02)

### Fixed

- **The standalone item sheet's columns are legacy's Bootstrap columns**:
  col-md-4, col-md-5 and col-md-3 of a row one gap wider than the
  container. The middle column was 7.5px too narrow, so a long value could
  wrap one line more than legacy's. A product whose Related Content column
  sets `--mwnf-standalone-related-margin` to reach legacy's `.col-lg-3` now
  sets it symmetrically (Islamic Art: `0 -15px`).
- **The sheet's sections follow its rows as legacy's did**: 10px under the
  last value, where the sheet's own bottom margin added 20px.
- **"View Short Description" stands 10px under the description**, as
  legacy's link under its paragraph.

## 3.26.0 (2026-11-02)

Needs `@museumwnf/viewer-core` 2.13.0 (`collate`).

### Added

- **Legacy's windows on the standalone sites**: a route marked `meta.bare`
  is drawn alone by `StandaloneShell`, without the chrome, and
  `StandaloneWindow` draws legacy's `#hcr_timeline` window: the heading in
  its band over the product's picture, the round × that closes it, the
  scrolling article. Its colours and picture are the
  `--mwnf-standalone-window-*` tokens.
- **`StandaloneGlossarySpelling`**: legacy's Glossary & Spelling window
  (`glossarysearch.php`). The first letters of a term bring the spellings
  they start in the site's language; a pick shows the term's definition and
  every spelling the database knows it by, in all languages. Legacy's own
  suggestions never arrived (its script read a POST its autocomplete sent
  as a GET); this window does what the scripts were written to do.

## 3.25.1 (2026-11-01)

### Fixed

- **The standalone item sheet draws a single picture's thumbnail**, as
  legacy's sheet did (its picture viewer always drew the strip).
  `MediaGallery` takes `thumbsFrom`, the number of images from which it
  draws the thumbnails (2 by default, as before).

## 3.25.0 (2026-11-01)

### Added

- **The standalone Related Content column's place and colour**:
  `--mwnf-standalone-related-margin` sets it out of its grid column (legacy's
  `.col-lg-3` in a row wider than the container); `-reach-top` and
  `-reach-right` carry its colour up to the band and out to the right, drawn
  behind it without widening the page.

### Fixed

- **The column is as tall as what it holds**, as legacy's, not the record's
  height.
- **Its spacing is legacy's**: 22px paragraph lines with no margin, the
  heading 14px and "Related objects" 3px over what follows, the dynasties
  16px under the links, the exhibitions' heading 10px over its list and the
  galleries' on theirs, Download a line and 15px under the galleries.
- **Related records are whole pictures**, no larger than
  `--mwnf-standalone-related-thumb-size` (now 70px), centred on 20px lines,
  10px apart and 5px over the next line, no longer cropped squares.

## 3.24.2 (2026-11-01)

### Fixed

- **A biography is rendered as the Markdown it is**: inline, its line
  breaks kept and its HTML escaped, as every other record text. It printed
  the Markdown's own marks (`*Tiraz*`) where legacy set the word in italics.

## 3.24.1 (2026-11-01)

### Fixed

- **The biography box starts where the name ends**, as legacy's tooltip,
  and keeps its own colour rather than the name's. The name that opens it
  takes `--mwnf-credits-person-color` and `-decoration` (legacy Islamic
  Art: the sheet's link blue, underlined); the box's bold name
  `--mwnf-credits-biography-heading-weight`.

## 3.24.0 (2026-11-01)

### Added

- **Credited people with their biography**: `RecordView`'s
  `creditPeople: { entity: 'authors' }` prints each person a translation
  credits (`credit_ids`) from their own record: the name (its Arabic
  spelling on an Arabic sheet) and, where the record has one in the
  sheet's language, the biography in a box over the name, under the pointer
  or the keyboard's focus, the name in bold first, as legacy Islamic Art's
  `su_tooltip`. A person the package does not carry leaves the joined line.
  Tokens `--mwnf-credits-biography-*` set the box.

## 3.23.0 (2026-11-01)

### Added

- **`RecordView`'s `citation.format(ctx, { permalink, year })`**: a site
  whose legacy worded its citation its own way composes it, as HTML it has
  escaped itself (`RecordCredits`' new `citationHtml`). Islamic Art's
  legacy cites the writers, the name without its ending period, a phrase
  per language and project, the year, then the address in italics.

## 3.22.1 (2026-11-01)

### Fixed

- **The Arabic standalone item sheet and partner profile keep legacy's
  columns**: the pictures on the left, Related Content (or the open tab) on
  the right; only their texts run right to left, each in its own column.
  The profile's place keeps to the left and its tab pill on the left with
  its tabs right to left, as legacy's.
- **The band of a record's languages** stays on the right in Arabic: the
  item sheet lists them from the left in the page's order, the partner
  profile in the English order, as legacy's two pages did.

## 3.22.0 (2026-11-01)

### Added

- **The standalone item sheet's picture size**: `--mwnf-standalone-item-picture-width`
  and `--mwnf-standalone-item-picture-height` keep the picture at its own
  proportions within a product's box (Islamic Art's legacy "medium"
  rendition: 320×240), on no ground; `--mwnf-standalone-item-thumb-size`,
  `-thumb-gap` and `-thumb-margin` set the thumbnails. The defaults keep
  the column's width and today's thumbnails.

## 3.21.2 (2026-11-01)

### Fixed

- **`SearchFormView` writes the search language as `searchlanguage`**
  (viewer-core 2.12's `SEARCH_LANGUAGE_KEY`), no longer `lang`, which
  switched the whole website to the language picked to search in.

## 3.21.1 (2026-11-01)

### Fixed

- **The standalone footer's 50px under its line** is the home page's only,
  as legacy's: its inner pages' footers have none.

## 3.21.0 (2026-11-01)

### Added

- **The standalone home's place line, the site's own**: `home.highlight.place`
  `(record, text, country) => line` replaces "location, country" where a
  site's legacy composed it otherwise (Islamic Art adds the province).
- **Home tokens**: `--mwnf-standalone-home-links-inset`,
  `--mwnf-standalone-home-links-line-height`, `--mwnf-standalone-home-links-gap`,
  `--mwnf-standalone-highlight-line-height` and
  `--mwnf-standalone-highlight-paragraph-gap`, for legacy's indents, lines
  and gaps.

### Fixed

- **The standalone footer** is legacy's `p.cookie_footer` and
  `#social-media`, shared by the three products: the links and the
  copyright on one centred line, "&nbsp;|&nbsp;" between them, 14px on
  24px, the social icons at the content's right edge on that line, 50px
  under it. `--mwnf-standalone-footer-weight` sets the line's weight.

## 3.20.0 (2026-11-01)

### Added

- **`StandalonePartnerPage`** (`@museumwnf/viewer-layout/standalone`):
  the standalone family's partner profile, legacy's `pm_partner.php`, which
  Discover Islamic Art, Discover Baroque Art and Sharing History share. The
  ways back; the name over "city, country" in italics; the About | Contact |
  Logo | homepage pill beside the pill to the partner's items; the pictures
  beside the open tab; for a museum with coordinates, the map across the
  page under its heading. A product passes its view-model, ways back, items
  link and words (`labels`); `about`, `bands`, `map` and `links` cover
  legacy's own rules. Two tokens: `--mwnf-standalone-pill` and
  `--mwnf-standalone-heading-color`.
- **`PartnerMap`'s `provider: 'google'`**: Google's keyless embed in its
  hybrid view at the record's zoom, in the page's `language`, without the
  map's own title or link, as legacy's partner profile drew it
  (inventory-app#2414). OpenStreetMap stays the default.

### Fixed

- **The standalone band of a record's languages** runs across the page
  straight under the banner, its words in legacy's order (the first one
  listed on the right), 26px high, 20px over the content, on the item sheet
  as on the partner profile.
- **The item sheet** runs from the band down without the composed views'
  16px gaps; its sheet opens with its first label 28px under the way back,
  as legacy's.

## 3.19.0 (2026-11-01)

### Added

- **`StandaloneResultsGrid`** (`@museumwnf/viewer-layout/standalone`):
  legacy's `pc_all` result tiles, four to a row: each record's picture in
  a 230×160 frame, and under the pointer (or the keyboard's focus) a panel
  with the picture again, the name, the record's lines, the holder, the
  location and the "See" link. On a phone the panel stands beside the
  picture. Two tokens: `--mwnf-standalone-results-border` and
  `--mwnf-standalone-results-panel`.
- **`CatalogueResultsView`'s `records` slot**: a website draws the page's
  rows itself (the slot receives the rows, the empty flag and the usual
  slot props); the default stays the list or grid.
- **`StandalonePagination`**: legacy's `page_listing`, "Previous", the
  page numbers in blocks of twenty, then "Next", centred, with legacy's
  arrows (`--mwnf-standalone-back-arrow`, `--mwnf-standalone-bullet`);
  the ends are plain words on the first and the last page.
- **`CatalogueResultsView`'s `pagination` slot**: a website draws the
  pages' links itself, or elsewhere on the page (an empty slot draws none).

## 3.18.1 (2026-11-01)

### Fixed

- **The standalone menu band** is legacy's 28px (its links set no line
  height), not 34px, and no entry is coloured as the current section:
  legacy's menu marked none, only the hovered one.

## 3.18.0 (2026-11-01)

### Added

- **`RecordView`'s short description after a section**: when
  `spec.shortDescriptionAfter` names a section and no row (the standalone
  sites print the description as a section), its toggle follows that
  section (`ShortDescription`), as legacy's "View Short Description" did.
- **`spec.workingNumberLabel`**: the entry naming the working number
  (default `sheet.field.workingNumber`), so a site can print its own word.
- **Standalone tokens** for the item sheet's colours
  (`--mwnf-standalone-sheet-label-color`, `-value-color`, `-link-color`),
  the Download picture (`--mwnf-standalone-download-icon`) and the record's
  language band (`--mwnf-standalone-language-bar`, `-language-color`,
  `-language-active`).
- `RecordCredits` marks its two headings (`--credits`, `--citation`).

### Changed

- **The standalone item sheet is drawn as legacy's `database_item.php`**
  (style_inside.css): labels, values, sections, credits and citation in
  16px/22px Roboto, labels weight 500 over values indented under them; the
  citation first, then each credit "Label Name" on its line, then the
  working number, with no Credits heading; no Source line (a site's own
  `source` slot still draws one); Related Content's links, dynasty,
  exhibitions (in italics), galleries and Download behind the product's
  arrow and download pictures; the record's languages as legacy's band.
  The words, colons included, are the product's own.

## 3.17.1 (2026-11-01)

### Fixed

- **The working number's label and value run together** on every item sheet
  ("MWNF working numberUK1 69"): `RecordCredits` drew them on separate
  template lines, which Vue's whitespace condensing joined. A space now
  parts them, as legacy did.

## 3.17.0 (2026-10-31)

### Added

- **Mini-site tokens for what legacy placed or spaced on its own**, read by
  `./minisite` with the old value as fallback, so a theme without them draws
  as before: `--minisite-home-title-right` and
  `--minisite-home-description-right` (minisite.css,
  minisite-baroqueart.css), a home title or description placed from the
  right as Reformation, Crusader and Women did; `--minisite-intro-padding-top`
  (both), where the introduction's text starts, which each Baroque Art
  exhibition set; `--minisite-partners-tab-padding-right`
  (minisite-baroqueart.css), the space after the curators' column.

### Fixed

- **The introduction's picture column** (Discover Islamic Art and Discover
  Baroque Art) widens to its widest picture, as legacy's table cell did, and
  the text column gives up the difference: the pictures no longer sit 40px
  right of legacy's or overflow the frame. Discover Islamic Art draws the
  empty title above the text, whose margin legacy kept.
- **Discover Baroque Art's introduction**: paragraphs a blank line apart and
  pictures at legacy's spacing (no margin above, 30px below).
- **Discover Islamic Art's home band**: the curators' logos are spaced as
  legacy spaced them (inline, a space either side of each spacer), and
  "This exhibition is curated by" takes the page's link colour where the
  exhibition set none for the band.
- **Sharing History's mini-sites**: at phone width the home quotation no
  longer runs over the theme menu, the footer menu wraps entry by entry
  without covering the footer, and closed dropdowns no longer widen the page
  past the screen; "Previous page" is a link, as on legacy; "See Database
  entry for this item" is in the caption's type, not bold.
- **Discover Baroque Art's home band**: the curated-by line takes legacy's
  line height (its themes no longer carry a line height legacy's own font
  shorthand reset), so the curators' columns sit at legacy's height.

## 3.16.0 (2026-10-30)

### Removed

- **The Discover Baroque Art branches of Discover Islamic Art's mini-site
  pages**, deprecated in 3.15.0: every Discover Baroque Art site is now on its
  own pages (`./minisite/baroqueart/`). `minisiteNavigation()` and
  `minisiteSettings()` take no `family` (no Baroque Art menu, footer link or
  band, no `partnerListHref`); the home page draws no Baroque Art band or home
  picture; the introduction opens no zoom; the exhibition page prints no
  artist or material line; `slotsOf` reads no detail views; `placementCaption`
  and `withFirstView` take no `family`; `curatorLabel` reads no `place`;
  `detailViewCaption` and `WINDOWS.introZoom` are gone (Discover Baroque
  Art's are `baroqueartDetailViewCaption` and `BAROQUEART_WINDOWS`); the
  shell's `menuSeparator` is gone (Discover Islamic Art's menu always had its
  bars); minisite.css styles no Baroque Art band or home picture. Discover
  Islamic Art's exhibitions and the Artistic Introduction draw exactly as
  before.

## 3.15.0 (2026-10-30)

### Added

- **Discover Baroque Art's mini-sites, a product of their own**
  (`./minisite`, ./minisite/baroqueart/): their own frame
  (`BaroqueartShell`), home page with the band crediting the curators and the
  designer and the home picture (`BaroqueartHome`), introduction whose
  pictures open the zoom (`BaroqueartIntroduction`), exhibition pages with the
  artist and material lines and the detail views (`BaroqueartPage`) and zoom
  window (`BaroqueartZoom`); their caption rules (`baroqueartCaption`,
  `baroqueartDetailViewCaption`, `baroqueartWithFirstView`,
  `baroqueartSlotsOf`, `baroqueartIntroCaption`, `baroqueartCuratorLabel`,
  `BAROQUEART_NO_COUNTRY`); and their declaration (`baroqueartRoutes()`,
  `baroqueartNavigation()`, `baroqueartSettings()`, `baroqueartMenu()`). Their
  stylesheet, minisite-baroqueart.css, styles only their own classes
  (`mwnf-baroqueart-*`) and reads the same `--minisite-*` tokens, so a
  site's theme/tokens.css stays as it is. They draw what the Discover Islamic
  Art pages drew for `family: 'BAR'`, element for element.

### Deprecated

- `family: 'BAR'` on `minisiteNavigation()` and `minisiteSettings()`, and the
  Discover Baroque Art branches of the Discover Islamic Art pages and rules
  (`detailViewCaption`, a placement's `details` in `slotsOf`, the `family`
  argument of `placementCaption` and `withFirstView`, `curatorLabel`'s
  `place`). They go in the next release, once every Discover Baroque Art site
  is on its own pages. `baroqueartMenu()` now comes from ./minisite/baroqueart/.

## 3.14.0 (2026-10-30)

### Added

- **Discover Islamic Art's Artistic Introduction** (`./minisite`,
  ./minisite/artintro/): one site of its own, in the frame of Discover
  Islamic Art's virtual exhibitions, on pages of its own (gai/). Its home
  page (`ArtIntroHome`) draws the title, the subtitle, the text and the
  credits over legacy's picture, the menu of its themes in two columns, and
  the links to MWNF's social media; a page (`ArtIntroPage`) draws the way
  back, the theme's title and its pages, the quote and the text, and beside
  them the item on show, its caption, its views and its sheet's link, with
  a 4:3 thumbnail per item under it. Its captions follow Discover Islamic
  Art's exhibition rules; the zoom window is the exhibitions'. A site
  declares it with `artintroRoutes()`, `artintroNavigation()` (the MWNF
  portal and the parent site's home in the header, no menu over the footer)
  and `artintroSettings()` (`family` "GAI"). Its label set is viewer-i18n's
  `minisiteArtIntro` (`LABELS.GAI`). Its stylesheet
  (minisite-artintro.css) reads every value from `--minisite-*` tokens,
  the exhibitions' where legacy styled the same selector, and
  `--minisite-artintro-*` for its own.

### Changed

- The mini-site frame draws no menu over the footer when `navigation.menu`
  is empty, and no tooltip on the logo when `logoTip` is empty.
- The footer's height and the header links' margin read
  `--minisite-footer-height` and `--minisite-header-back-margin`, defaulting
  to the exhibitions' values: a site whose stylesheet set its own draws them.
- `PLACEHOLDER_TITLE` also matches the importer's Artistic Introduction
  placeholders ("Artintro Page 15"): legacy printed no title there.

## 3.13.2 (2026-10-29)

### Fixed

- **A Sharing History page draws every record of a shared position.**
  Legacy's image table gives two records the same position now and then, and
  legacy drew a thumbnail for each. The mini-site drew one and showed the
  other as its related view. Each main view is now a slot of its own, with
  the position's other views as its related ones (`sharinghistorySlotsOf`).
  International Exhibitions has two such pages, Music, Literature, Dance and
  Fashion one.
- **A Sharing History title's Markdown no longer shows as text.** The home
  menu renders a theme's or a subtheme's italics, as legacy's menu printed
  them; the page's name, its lists of themes and subthemes and the
  introduction's print the title with them stripped, as legacy's pages did.
  Music, Literature, Dance and Fashion has such a title.

## 3.13.1 (2026-10-29)

### Fixed

- **Sharing History's mini-sites list only titled themes and subthemes**, as
  legacy's LoadListByExId and LoadListByThId did (an inner join on their
  names): a theme with no title in the page language — none of them, in
  English — or a subtheme with none in the page language is not a page.
  Economy and Trade has such a theme. `sharinghistoryListedThemes`,
  `sharinghistoryListedSubthemes`; the composable's `subthemesOf`.
- The 3.13.0 notes named the caption rule `sharinghistoryPlacementCaption`;
  it is exported as `sharinghistoryCaption`.

## 3.13.0 (2026-10-29)

Sharing History's mini-sites (museumwithnofrontiers/inventory-app#2393).
Reads viewer-i18n 6.4's `minisiteSharingHistory` bundle. Additive: Discover
Islamic Art's and Discover Baroque Art's mini-sites do not change.

### Added

- **Sharing History's mini-site pages**, in `./minisite`, a family of their
  own (legacy's `exhibitions/AWE/`), compared page by page with legacy's
  Travelling: `SharingHistoryShell` (the Sharing History frame: the header
  with About, Home and the portal, the text-size buttons over a page of text,
  the menu over the footer with the parent's country profiles),
  `SharingHistoryHome` (the home picture with the title and the quote, the
  theme menu, Related Content, the band with the windows and the partners'
  logos), the introduction (the exhibition's pictures, first five, with the
  zoom), a theme's overview and its subthemes (the thumbnails, the quote and
  the text, More about, the item panel with its Related views), Further
  Reading (the language tabs, Close, the bibliography in the order the data
  keeps), and the curators, cover-image and zoom windows. Routes, navigation
  and settings: `sharinghistoryRoutes`, `sharinghistoryNavigation`,
  `sharinghistorySettings`; legacy's rules: `sharinghistorySlotsOf` (a view
  only when the curator approved its relation, a position only with its main
  view), `sharinghistoryPlacementCaption`, `sharinghistoryRelatedLinks` (the
  gallery narrowed to the page's theme and subtheme), `sharinghistoryReadingOrder`.
  Themed by `--sh-*` tokens (`minisite-sharinghistory.css`). Exported under
  `SharingHistory*` / `sharinghistory*` names, apart from the other families'.
- `LABELS.SH`: the family's label set, `minisiteSharingHistory`.

### Fixed

- The README's mini-site section printed literal `\n` in one paragraph.

## 3.12.1 (2026-10-29)

### Fixed

- **Mini-sites: a detail view with no picture of its own shows the page's
  picture at its position**, as legacy showed the "Awaiting Image"
  placeholder there (inventory-app#2390); it showed the first view's picture.
  `slotsOf()` in `./minisite`'s rules.

## 3.12.0 (2026-10-29)

Discover Baroque Art's mini-sites (museumwithnofrontiers/inventory-app#2390).
Reads viewer-i18n 6.3's `minisiteBaroque` bundle. A Discover Islamic Art
mini-site changes only by the three fixes below, each now drawn as legacy did.

### Fixed

- **Mini-sites: the menu over the footer and the footer are legacy's height.**
  viewer-core's base stylesheet counts padding inside a box's height
  (`border-box`), which legacy's stylesheets did not: both bars were drawn
  shorter than legacy's. They are drawn `content-box` again.
- **Mini-sites: a caption's justification is bold**, as legacy's
  `showDetail()` wrote it; the caption's font shorthand had reset it.
- **Mini-sites: the introduction's pictures keep legacy's 180px column**
  (`IntroPageTableTD2`); a long caption widened it and narrowed the text.

### Added

- **Families.** `minisiteSettings({ family })` and
  `minisiteNavigation({ family })`: "ISL" (the default) or "BAR", Discover
  Baroque Art's exhibitions (exhibitions/BAR/generic_*.php). Each family reads
  a label set of its own (`LABELS`, `labelSet()`; `texts` to name another):
  every page reads its labels through it.
- **Baroque Art's captions**: the artist and material lines under the place,
  the page's own text first, else an object's artist or a monument's
  architects and the record's materials; a placement's detail views
  (`details`) are its views, each with its own picture, captioned from its
  own text, the first view's, then the monument detail it shows
  (`detailViewCaption()`, class.exhibition.inc.php's rules).
- **Baroque Art's home band**: "Exhibition curated by" and the exhibition's
  credits, the cooperation line and its link to the partner institutions
  (`partnerListHref`, the parent site's list by default), each curator named
  over its logo with the city and country legacy printed (`place`,
  `country`), and the designer (`design`), styled by the `--minisite-partners-*`
  tokens its stylesheet set.
- **Baroque Art's frame**: its menu (`baroqueartMenu()`: no Artistic
  Introduction, Exhibitions leads to the exhibition's home, no bars between
  links: `menuSeparator`), the footer's language-policy link, and the logo's
  tooltip in the family's labels (`logoTip`).
- **Baroque Art's pages**: the home picture (`banner`) placed against the
  footer by the `--minisite-banner-*` tokens, the home menu placed from the
  right (`--minisite-home-menu-right`), the titles' alignment
  (`--minisite-intro-title-align`, `--minisite-exhibition-title-align`), the
  introduction's pictures opening in the zoom window (zoomImage.php), and a
  view that never takes the first view's detail name, which legacy wrote as a
  space (`withFirstView(mine, first, family)`).

## 3.11.2 (2026-10-27)

### Fixed

- **Mini-sites: no "More information" for a photo legacy placed with no record.**
  Legacy's `showDetail()` linked the view's record, or the first view's
  (`Detail.ref_item || Detail0.ref_item`), and nothing when neither had one. A
  custom exhibition photo placed with no record is now an item of its own, a
  picture with no parent (inventory-app#2359), which has no sheet.
  `sheetItemId(slot, index, itemOf)` in `./minisite`'s rules.

## 3.11.1 (2026-10-27)

### Fixed

- **Mini-sites: a view without a picture shows the first view's**, as legacy's
  `showDetail()` did (`Detail.picture || Detail0.picture`): an exhibition page
  showed no picture there (The Muslim West, Defence, the Castle of Moura's third
  view). `viewPicture(slot, index)` in `./minisite`'s rules.

## 3.11.0 (2026-10-27)

The mini-sites: legacy's virtual exhibitions, each a website of its own
(museumwithnofrontiers/inventory-app#2359). Additive. Reads viewer-i18n 6.2's
`minisite` bundle.

### Added

- **`@museumwnf/viewer-layout/minisite`**, the mini-site family layer: the
  frame (`MinisiteShell`), the home page, the introduction, the exhibition
  page, and legacy's credits, map and zoom windows; legacy's caption, view and
  page-order rules as plain functions (`placementCaption`, `introCaption`,
  `slotsOf`, `readingOrder`, `pageWithNeighbours`, `cleanText`); and what a
  site declares, built once (`minisiteRoutes`, `minisiteNavigation`,
  `minisiteSettings`). Its stylesheet is scoped to its own classes and reads
  `--minisite-*` tokens, every value an exhibition's legacy stylesheet set.
## 3.10.0 (unreleased)

Part of the legacy-parity check of 2026-10-25 (museumwithnofrontiers/inventory-app#2338). Needs
viewer-core 2.10.

### Changed

- The record sheet (`RecordView`, the standalone `ItemSheet`) shows only the pictures with a
  row in the page's language (`picturesInLanguage`), as every legacy sheet listed them; a
  package without per-picture `languages` shows them all, as before.
- A sheet spec with `creditNames` prints each credited person from the package's
  `credit_names` (`creditLine`: "Firstname LASTNAME", as the galleries did), in the credits
  and the citation.
- `AppBanner`'s caption reads `{ name, holder, location, province, country }` (`partner` is
  still read as the holder). The exhibition shell captions an item with its own holding museum,
  never its partner, and adds the province on every page but the home page, as legacy did.

## 3.9.0 (2026-10-25)

- Picture caps per site (`pictureLimit`), the artist line per language, videos in the page's
  language, the featured partners' text decoded and three of them shown (#121).
## 3.8.0 (2026-10-22)

Part of the legacy-parity story museumwithnofrontiers/inventory-app#2233. Optional: a package
without the new field renders as before.

### Changed

- `SpecialFeatures` prints a feature's artist line from its translation's `artist`, as that
  language prints it (Markdown, so its line breaks survive), and falls back to the feature's
  `artist_names`. Those merge every language's line, so a Baroque Art special feature showed
  each artist once per spelling (museumwithnofrontiers/inventory-app#2332 ships the line).
## 3.7.0 (2026-10-21)

Part of the legacy-parity story museumwithnofrontiers/inventory-app#2233: what
Sharing History's legacy home page and menu need to be drawn as legacy drew
them, and the picture of the day legacy shows on Islamic Art and Baroque Art.
Every addition is optional; a site that declares none of it renders as before.

### Added

- The menu's entries take `children` (an array, or a function returning one):
  links that drop down under the entry, on hover or keyboard focus, and sit
  open under it on a narrow screen. A link's label may be `text`, a name in the
  page's words from the data package, in place of an entry name (`label`).
- `standalone.subheading`: a line under the inner pages' heading. `standalone.banner.homeTitle` / `homeText`: legacy's words over the home
  page's picture, its title in italics (Sharing History's `bannerText.php`).
- `standalone.home.tiles.items` may be a function of the loaded data, and a
  tile's `text`, a name from the data package, stands in for `label`.
- `standalone.home.highlight.pictures`: legacy's own picture of the day
  (`random_image/<site>/<n>.jpg`), picked in its own cycle by the day of the
  year, in place of the record's first picture.
- `StandaloneShell` passes a site's own `#sponsors` and `#footer` slots through, in place of `standalone.sponsors` and the configured footer.
- Tokens for the drop-down (`--mwnf-nav-sublink*`) and for the home banner's
  text (`--mwnf-standalone-home-banner-*`), in `tokens.reference.css`.

## 3.6.0 (2026-10-21)

Part of the legacy-parity story museumwithnofrontiers/inventory-app#2233. Rule
of 2026-10-21: a site displays a value only where legacy displayed it. Legacy
showed a picture's caption and credits in the page's language only. Needs
@museumwnf/viewer-core 2.8.0 (`pictureCredits`).

### Changed

- `RecordView` and `StandaloneItemSheet`, the default picture list: the
  caption in the record's language only, never the English one, and the
  photographer and copyright in it too (`pictureCredits`, from the packages'
  per-language `photographers` / `copyrights`).

### Added

- `RecordView`'s context carries `translations(entity)`: one entity's rows in
  the record's language and no other, for a value legacy printed in that
  language only, such as a dynasty's name. `tr` still falls back to English.

## 3.5.0 (2026-10-20)

The standalone family: Discover Islamic Art, Discover Baroque Art and Sharing
History, whose layouts match legacy's (museumwithnofrontiers/inventory-app#2233,
decision D1). Islamic Art adopts it first; Baroque Art and Sharing History follow.

### Added

- `@museumwnf/viewer-layout/standalone`, the standalone family layer, beside
  `/dxa`:
  - `StandaloneShell`: `SiteShell` with legacy's chrome, read from
    `config.standalone` on 3.4.0's site chrome contract (`chrome`, `brand`,
    `navigation.placement`, `navigation.socialLinks`) — the logo per language
    and a print-only logo, the inner pages' centred heading and "Portal |
    Home" links, the home page's picture banner, the inner pages' titled band,
    the band above the footer, the copyright line with the year, and a
    one-language option with no switcher. Pictures are keys of the site's
    chrome map.
  - `StandaloneHome` and `TodayHighlight`: the side links and legacy's
    "Today's highlight", the record of the day from legacy's own list, or a
    tile grid.
  - `StandaloneItemSheet` and `RelatedContent`: `RecordView` in legacy's three
    columns — the way back and the pictures, the sheet with its
    short-description toggle, the coloured Related Content column with the
    related records by type, the site's own blocks and Download.
  - `StandaloneTextPage`: a text page in legacy's centred column, with an
    optional drop cap, a "→" link and Print.
  - `StandaloneSponsors`, `StandaloneSubNav`, `StandaloneTileGrid`,
    `StandaloneSlider`: the band in columns of text, logos and links; and
    Sharing History's tab strip, picture tiles and slider.
  - `byLanguage`, `dayOfYear`, `pickForDay`, `legacyHomeItemKey`.
- The family's stylesheet, scoped to `.mwnf-standalone` and shipped in
  `style.css`; its `--mwnf-standalone-*` tokens in `tokens.reference.css`.
  No other site changes.

### Changed

- The `@museumwnf/viewer-core` peer range is `^2.6.0` (the record of the day
  prints its lines with `removeEndingPoint`). Every website already installs
  2.6.0.

## 3.4.0 (2026-10-20)

The gallery and exhibition families, and the shared header and footer,
back to legacy's layout (museumwithnofrontiers/inventory-app#2233, sections
2–4). Every change is additive for a site that supplies nothing new: it
renders as it did on 3.3, apart from the fixes below.

### Added

- **A site's own chrome files** (D7): `config.chrome`, the map
  `import.meta.glob('../theme/assets/**/*.{jpg,jpeg,png,gif,svg}', { eager: true, query: '?url', import: 'default' })`
  builds, keyed by the path under `theme/assets/`. `chromeAsset`,
  `chromePicture` and `chromeSource` (package root) read it. The DXA
  families read `logo.png` / `logo_black.png`, `dia.jpg`, `dba.jpg`,
  `sh.jpg`, `world.png`, and `chrome/<legacy path>` for every picture the
  package names by its legacy path (banners, the exhibition home image, the
  sibling-gallery tiles), falling back to `media.legacyHost` (README, "Site
  chrome").
- **The logo image** (A2): `config.brand = { logo, alt }` (SiteShell), drawn
  in the header's brand cell (AppHeader `brand-logo`, PageShell
  `header-brand-logo`). `galleryConfig` sets legacy's white `logo.png`,
  `exhibitionConfig` the black `logo_black.png`; without the file the
  "MWNF" text mark stays.
- **The menu above the banner** (S6): PageShell `navigation-placement`
  (`'after-banner'`, the default, or `'before-banner'`), SiteShell
  `config.navigation.placement` (a value or a function of the section). The
  galleries put it under the banner on the home page and above it elsewhere,
  the exhibitions above it on every page, as legacy did.
- **The social-network links** (T1): AppFooter `social`, PageShell
  `footer-social`, SiteShell `config.navigation.socialLinks`, opt-in for any
  site; `mwnfSocialLinks` (package root) is legacy's six, with Font Awesome
  Free's brand icons inlined (CC BY 4.0). Both DXA configs set them.
- Glass's home logo strip: `galleryConfig({ homeLogos })`, under viewer-i18n's
  `gallery.home.logosLabel`.
- `config.galleryShell` (`headerEyebrow`, `headerTitle`, `bannerEyebrow`,
  `bannerTitle`, `bannerImage`, `bannerCaption`): the gallery shell's chrome
  for a site without a gallery package, the galleries hub.
- RecordView's `aside` slot also gets `records` and `outside`, the related
  rows the `related` slot gets.
- `SocialLinks` (package root, prop `links`): the footer's icon links on their
  own, for a site that writes its own `#footer`.
- PageShell `language-placement="none"`: no site-language switcher.
- `config.footer.rightsHolder: true` (SiteShell): the rights-holder line, now
  opt-in (below).
- `exhibitionConfig({ sponsorLogos })`: an exhibition's own list of sponsor
  logos (`[{ image, href, alt, category_id, display_order }]`); and
  `withSitePictures(html, resolve)`, which redraws a popup notice's pictures
  from the site's own copies.
- `config.galleryShell.notice: false` drops the menu's search tip (the hub).

### Changed

- **The gallery's title is legacy's** (S5): the gallery's own project name
  where it is one ("Discover Carpet Art", "Discover Glass Art"), the
  gallery's name elsewhere, on the home banner and in the header of every
  other page; "Discover MWNF Galleries" is back over the home title (the
  config's `banner.eyebrow` never reached the banner, which SiteShell
  doesn't read).
- **The item sheet's related content is legacy's sidebar** (S7): the
  `related` block is drawn in RecordView's side column, at the right edge
  from under the language band, in the family's light tone (galleries) or
  contrast colour (exhibitions); the photos and the sheet keep legacy's
  40/60 split beside it. The labels are bold in the text colour, each
  followed by legacy's colon (drawn by the family stylesheet: the texts carry
  no punctuation).
- **The item sheet's labels are legacy's** (S7): a field labelled
  `sheet.field.<name>` reads `sheet.dxa.<name>` instead when the installed
  viewer-i18n has it ("Name of Object", "How Object was obtained": legacy's
  "Galleries common" words, which its galleries and exhibitions both read).
  A dictionary without those entries keeps today's labels, so this release
  and viewer-i18n's can land in either order.
- **The record's internal key is never shown** (S7): the
  `backward_compatibility` line under the source database, and the same key
  as an outside reference's fallback name, are gone. The family smoke test
  checks that no item sheet prints `mwnf3:`.
- Featured Partners (S4): white on the gallery's medium tone, legacy's
  centred picture-and-text box, and legacy's "Read more >>" and "View objects
  >>" links in place of one link over the whole card.
- The home's "Visit MWNF Galleries" tiles name the gallery in capitals on a
  dark band over the picture (S8), from legacy's `zoom` size; "Other Virtual
  Museums" sits beside them and shows legacy's picture banners when the site
  supplies `dia.jpg` / `dba.jpg` / `sh.jpg` (A3; `SiblingGalleries`'
  `museums[].image`), the flat blocks without them.
- The partner page has legacy's 50px side gutter (S9).
- The exhibition header's "A MWNF Online Exhibition" is bold, in the
  contrast colour, outlined by legacy's dark shadow (S10).
- An exhibition's home banner is legacy's composed `homepage_image_path`
  (`home_image.jpg`), captioned with the home item (A4); every other page
  keeps the banner.
- An exhibition's About page shows the About theme's pictures and their
  captions beside the text (A8; `aboutSpec.aboutKeeps: ['panel']`). The
  popup notice centres its text and keeps its pictures to legacy's width;
  legacy's popup pictures had no visible caption, only their title tooltip,
  which the package keeps.

- **The language switchers are legacy's** (Pascal, 2026-10-20): the
  galleries have none, only the record's own bar on the item and partner
  pages; the exhibitions have legacy's small header select, the codes in
  capitals, plus the record's bar.
- **The footer is legacy's on every SiteShell site** (Pascal, 2026-10-20):
  MWNF's five portal links and "© Museum With No Frontiers (MWNF)
  2004–<year>" by default, `config.navigation.footerLinks` and a `footer-text`
  still replacing them; the rights-holder line ("Content © Museum With No
  Frontiers, used under …") no longer shows unless `config.footer.rightsHolder`.
  The family smoke test checks legacy's footer instead of the attribution.
- **An exhibition's sponsor logos are the site's** (Pascal, 2026-10-20): the
  package's `logos[]` draw `chrome/<legacy_path>`, else legacy's media host,
  never the inventory's `image_url`; `sponsorLogos` replaces the list.
- `config.galleryShell`: an empty field means no line, and the header fields
  apply on inner pages only.

### Fixed

- AppBanner's `section` strip shows its caption ("Detail from …", the
  partner, the place) at the end of the title band (S6). It was drawn
  inside the picture, where the strip's own rule hid it.
- A section whose slot appears after the first render shows: every section
  decided whether to render from `useSlots()` inside a `computed`, which the
  slots object never invalidates; it now decides at render.

## 3.3.0 (2026-10-05)

The display review's fixes (museumwithnofrontiers/inventory-app#2197).

### Fixed

- The partner page's "View objects" button (`.mwnf-button` in
  `PartnerPanel`'s actions) keeps the button's colours. The panel's link rule,
  an element and a class, outranked the button's class and painted its text
  in the link colour over the button's background.
- The sponsor popup's paragraph, image and link rules apply. They used
  `:deep()`, which exists only in a component's scoped style; in this global
  stylesheet the browser dropped them.

### Changed

- **Every link reads one colour, `--mwnf-link-text`**, and
  `--mwnf-link-hover-text` where it changes under the pointer. A component
  whose links a site may want different has its own token falling back to
  them: `--mwnf-back-link-color`, `--mwnf-link-list-link-color` and
  `--mwnf-card-accordion-child-hover-color` (new), `--mwnf-partner-link-color`
  and `--mwnf-dxa-item-link` (now falling back to the link colour, not the
  accent).
- **`--mwnf-color-accent` colours no text.** It stays the surface colour
  (active backgrounds, rules). The prose, sheet, map, related-content and
  partner links, the Back link and the skip link took it before; a theme that
  paints its menu or bands in its accent, as the exhibitions do, hid them. A
  site that wants its links in its accent sets `--mwnf-link-text` to it.
- The partner list's disclosure triangle takes the group heading's colour
  (`--mwnf-partner-list-group-marker-color` to set another).
- The orphan `.mwnf-partner-list__name` / `__meta` rules and their two tokens
  go: no component has rendered those classes since the rows moved onto
  `PartnerPanel`'s.

### Added

- `@museumwnf/viewer-layout/dxa/gallery.css` and `/dxa/exhibition.css`, each
  family's stylesheet: its fonts, page reset, 1350px page column and menu,
  and its theme as a function of the palette (a gallery's five legacy
  colours, an exhibition's six). A site imports it between `style.css` and
  its own `theme/tokens.css`, which then holds the palette and what differs
  from the family.
- `@museumwnf/viewer-layout/dxa/testing`: `describeGallerySmoke` and
  `describeExhibitionSmoke`, the family's smoke test, which a site runs with
  its own config, texts, package and picks.
- `CatalogueResultsView`'s `boxed: true` (the results in the site's content
  box: the panel's frame, a gap under the filters, narrow year fields) and
  `RecordView`'s `spaced: true` (a gap under the pictures and the sheet): the
  two looks the virtual museums restyled with `:deep()`.

## 3.2.2 (2026-09-28)

Found while building the galleries hub (museumwithnofrontiers/inventory-app#2116,
milestone M11).

### Fixed

- `SmartLink` treats a `to` that is an absolute address (`https://…`,
  `mailto:…`) as a plain anchor, never as a route. Under a router it used to
  hand such a string to `RouterLink`, which read it as a path inside the site:
  every DXA site's sibling-galleries strip, whose links are each gallery's
  `legacy_host`, pointed at `#/https://…` — the site's own not-found page.
  Route locations and relative paths are unchanged.

## 3.2.1 (2026-09-26)

Part of M10 epic 8 (museumwithnofrontiers/inventory-app#2019), story
museumwithnofrontiers/inventory-app#2062. Requires `@museumwnf/viewer-i18n`
5.1.0 (the two entries it names).

### Fixed (`/dxa`)

- The partner-objects page's profile link reads `partner.action.partnerProfile`
  and the banner's caption reads `layout.banner.detailFrom`, in place of
  `gallery.action.partnerProfile` / `exhibition.partnerObjects.partnerProfile`
  and `gallery.banner.detailFrom` / `exhibition.media.detailFrom`, the last
  family pairs that said the same thing under two names. Every text reads as it
  did.
## 3.2.0 (2026-09-26)

Part of M10 epic 8 (museumwithnofrontiers/inventory-app#2019), story
museumwithnofrontiers/inventory-app#2064.

### Changed

- `TimelineResultsView` labels its country and date controls with the shared
  `catalogue.facet.selectCountry`, `.startDate` and `.endDate` by default, in
  place of `timeline.form.selectCountry`, `.startDate` and `.endDate`, which
  said the same in every language but capitalised the English ("Start Date").
  The timeline form now reads "Start date", as the search forms do. A
  control's own `label` or `placeholder` still wins.
## 3.1.1 (2026-09-26)

Part of M10 epic 8 (museumwithnofrontiers/inventory-app#2019), story
museumwithnofrontiers/inventory-app#2062. Requires `@museumwnf/viewer-i18n`
4.6.1 (the German of the entry it names).

### Fixed (`/dxa`)

- The footer's legal-notice link reads the shared `core.footer.legalNotice` in
  place of `gallery.footer.legalNotice` / `exhibition.footer.legalNotice`,
  which said the same and which 3.1.0 left behind. Every text reads as it did.
## 3.1.0 (2026-09-26)

Part of M10 epic 8 (museumwithnofrontiers/inventory-app#2019), stories
museumwithnofrontiers/inventory-app#2061 and #2062. Requires
`@museumwnf/viewer-i18n` 4.5.0 (the shared entries it names).

### Changed

- `EssayView` defaults its texts to shared entries every bundle carries,
  instead of the exhibitions' `exhibition.theme.*`, which the gallery bundle
  does not carry: `previous`/`next` → `core.pagination.previous`/`.next`,
  `inThisTheme` (the strip's label) → `core.nav.inThisSection`, `seeAll` (the
  panel's link to the selected record) → `catalogue.results.seeDatabaseEntry`.
  A spec's own names still win. The exhibition family's theme page names its
  own `exhibition.theme.inThisTheme` and `.seeAllInTheme`, so the exhibitions
  read what they did.
- The DXA family layer (`/dxa`: the site config, the pages, the shells) reads
  the shared entries in place of the `gallery.*`/`exhibition.*` twins that
  said the same: the menu (`core.nav.*`), the footer (`core.footer.*`), the
  section titles (`core.section.*`), the related block (`record.related.*`),
  the search placeholder (`catalogue.search.placeholder`) and the "See
  Database Entry" links (`catalogue.results.seeDatabaseEntry`); the
  exhibition theme page's Previous/Next read `core.pagination.*`. Every text
  reads as it did but one: a gallery's French footer link reads legacy's own
  "Contacter" where it read "Contact". A website that overloads one of the old
  names in its own texts overloads the new one instead — none did at this
  release.
## 3.0.0 (2026-09-25)

Part of M10 epic 6 (museumwithnofrontiers/inventory-app#2017), story
museumwithnofrontiers/inventory-app#2058: the moved components exist only under
`/dxa`. Every DXA site moved onto the family pages with 2.18.0, and no
website imports any of the names below; package-ci builds and tests all 46
against this release.

### Removed

- The `/content` aliases of the family-only blocks: `FeaturedPartners`,
  `SiblingGalleries`, `PopupLogo`, `PictureGallery`, `PictureNarrative`.
- The `/views` alias `RecordSheetView`.
- `GalleryPartnerProfile` and `ExhibitionPartnerProfile` (`/dxa`), the
  family's partner page under its old names.

### Migration

- A family-only block: import it from `@museumwnf/viewer-layout/dxa`, under
  the same name.
- `RecordSheetView` → `ItemDetailView` from `@museumwnf/viewer-layout/dxa`,
  the same props and slots.
- `GalleryPartnerProfile` / `ExhibitionPartnerProfile` → `PartnerDetail` with
  `family: galleryPartnerDetail` / `exhibitionPartnerDetail` (and `variant`
  for an institution), as `standardRoutes` registers it.
## 2.18.0 (2026-09-25)

Part of M10 epic 6 (museumwithnofrontiers/inventory-app#2017), stories
museumwithnofrontiers/inventory-app#2052, #2053, #2054 and #2055. Requires
`@museumwnf/viewer-core` 2.3.0 (the family item-page specs and the
exhibition themes) and `@museumwnf/viewer-i18n` 4.3.0
(`partner.list.featured`, `exhibition.partnerObjects.*`).

### Added (`/dxa`)

- **The pages each DXA site carried itself.** They were the same code on
  every site of a family.
  - Galleries: `GalleryHome`, `GalleryItemDetail`, `GalleryTimeline`.
  - Exhibitions: `ExhibitionHome`, `ExhibitionAbout`, `ExhibitionThemes`,
    `ExhibitionTheme`, `ExhibitionThemeGallery`, `ExhibitionItemDetail`,
    `ExhibitionRelatedContent`, `ExhibitionTimeline`, plus the theme pages'
    specs (`exhibitionThemeSpec`, `exhibitionAboutSpec`, `themeNodeRoute`).
- **The two shells,** `GalleryShell` and `ExhibitionShell`.
- **`galleryConfig(values)` and `exhibitionConfig(values)`:** a DXA site's
  whole declaration from the few values its own `dataset.config.js` differed
  by: the package, name, origin, project chips, notice projects and credits
  entry.
- **`standardRoutes(family, { pages: true })`** also serves the pages above,
  under the names, paths and `meta` the sites registered. An exhibition gets
  its credits page given `creditsBody`. `partnerObjects` defaults to the
  shared `exhibition.partnerObjects.*` entries, so a site no longer passes it.
- **The item page's two-column layout** (`.mwnf-dxa-item`) and the theme
  pages' styles are in `dxa.css`. The item page's ground is
  `--mwnf-dxa-item-background` (white, a gallery's item page on its tinted
  page) and its sheet links `--mwnf-dxa-item-link` (the accent), both of
  which an exhibition sets to its own. The theme pages read an exhibition's
  theme colours as tokens: `--mwnf-dxa-theme-background`, `-text`,
  `-contrast`, `-contrast-text`, `-main`.
- **`mwnf-chip--Explore`** (`--mwnf-project-Explore`, legacy's `#006950`): the
  chip of a record no project claims.

### Changed

- **The family-only blocks and composed view moved to `/dxa`:**
  `FeaturedPartners`, `SiblingGalleries`, `PopupLogo`, `PictureGallery`,
  `PictureNarrative`, and `RecordSheetView`, now `ItemDetailView`. `/content`
  and `/views` keep the old names as deprecated aliases until the next major.
- **`FeaturedPartners`' heading** defaults to `partner.list.featured`. The old
  default, `partner.featured`, was an entry that never existed.
- **The `DGA` chip is legacy's Glass Art blue, `#0059bf`.** It was grey
  (`#263238`), the Galleries colour, on every gallery and exhibition.
- **The `ISLandEPM` chip's text is black,** as in legacy.
- `peerDependencies`: `@museumwnf/viewer-core` `^2.3.0`.
- CI: viewer-workflows v1.9.0.
## 2.17.0 (2026-09-25)

Part of M10 epic 5 (museumwithnofrontiers/inventory-app#2016), stories
museumwithnofrontiers/inventory-app#2038, #2039 and #2040.

### Added

- `BackLink` `variant="bar"`: the products' back bar. A link carrying
  `.mwnf-back-bar` (and `.mwnf-back-bar--link`), addressed to the fallback so
  it also opens in a new tab, with an `arrow` before the label (`←` by
  default) and a default slot that replaces the label. Token:
  `--mwnf-back-bar-margin`.
- Item-page blocks in `/content`. The three standalone item pages and
  `RecordSheetView` each drew their own version.
  - `SpecialFeatures`: a monument's sub-details, as the data package embeds
    them on it (`details`). Each has its name, location, dates, artists, a
    description with the record's glossary terms, and its pictures.
  - `RelatedMedia`: a record's audio and video. With `language`, only that
    language's entries when there are any.
  - `OnDisplayIn`: the exhibitions, chapters and galleries that show a
    record, in groups. A route links inside the site; an external address is
    marked ↗; a name with no address is plain text, followed by
    `pendingLabel` when given.
  - Tokens: `--mwnf-special-features-*`, `--mwnf-related-media-*`,
    `--mwnf-on-display-*`.
- `HomeView`, for the standalone home pages (#2040):
  - `featured.filter`: the records the pick may show. It needs
    `@museumwnf/viewer-core` 2.2.0, whose `useFeaturedRecord` takes it.
  - `panels`: the welcome and the record on display as `.mwnf-panel` boxes.

### Changed

- `BackLink` goes back only when the previous page is one of this website's
  own (vue-router's `history.state.back`). Otherwise it goes to its fallback,
  so a visitor who arrived from another site stays on this one. With no
  fallback it still goes back through whatever history the tab has, as
  before.
- `RecordSheetView` draws its audio/video section with `RelatedMedia` and its
  on-display-in groups with `OnDisplayIn`. The section's heading and its
  links are unchanged; the lines carry the blocks' classes instead of
  `.mwnf-sheet-related__line`, `__subheading` and `__unresolved`.
## 2.16.0 (2026-09-25)

Part of M10 epic 4 (museumwithnofrontiers/inventory-app#2015), stories
museumwithnofrontiers/inventory-app#2032, #2033 and #2034. Requires
`@museumwnf/viewer-core` 2.1.0 (`partnerView()`) and `@museumwnf/viewer-i18n`
4.2.0 (`partner.action.*`).

### Added

- `PartnerPanel` (`/content`): one partner, wherever it appears, rendered from
  viewer-core's `partnerView()` view-model.
  - `line`: a list's row.
  - `summary`: the line under an item's holder text, or a page's heading.
  - `full`: the partner page. The About · Contact · Logo tabs by default
    (decision D2), or `layout: 'sections'`; the homepage link, the pictures
    beside the open panel, the map below.
  - `show` switches parts off; `heading` sets the name's level; labels are
    entry names with shared defaults.
  - Slots: `badge`, `meta`, `actions`, `after`.
  - Tokens: `--mwnf-partner-*`, listed in `tokens.reference.css`.
- `PartnerDetail` (`/dxa`): the partner page of both DXA families (decision
  D4), on `RecordView` and the `full` panel. Each family's own half is its
  `partnerDetail` (exported as `galleryPartnerDetail` /
  `exhibitionPartnerDetail`), which `standardRoutes` passes as `family`.
- `PartnerListView`'s spec: `objectsRoute`, `actions` and `emptyLabel`, for
  the line's View objects link, its Read more · View objects links and the
  "no objects" line. The `row` slot also receives `view`.
- `FeaturedPartners`: a `partners` prop taking `partnerView()` view-models,
  next to `records`.

### Changed

- `PartnerListView`'s default row is `PartnerPanel`'s `line`. A `spec.record`
  row is still honoured: its shape is lifted into the view-model. The row's
  parts carry the panel's classes (`.mwnf-partner-panel__name`, `__logo`,
  `__count`) instead of `.mwnf-partner-list__name`, `__logo`, `__meta`. The
  list's own wrappers (`__row`, `__row-block`, `__children`, `__group*`) are
  unchanged.
- `RecordSheetView`'s `museum` block shows the item's holder text, then the
  partner as the `summary` panel: "About {name}, {city}, {country}", linked
  through `spec.museum.route` (decision D3). `spec.museum.label` is no longer
  read. A partner the package does not carry leaves the holder text alone.
- The DXA partner pages (`GalleryPartnerProfile`, `ExhibitionPartnerProfile`)
  are `PartnerDetail`, kept under their old export names until the major
  release of inventory-app#2017. The family partner lists render their rows as
  `line` panels, and the partner-objects pages head with the `summary`.
  `dxa.css` maps the family's colours onto the panel's tokens, and drops the
  rules of the markup it replaced.

### Fixed

- The gallery partner page showed its photos twice. They now show once, in
  the panel.
- DXA partner picture captions were always empty: they read a `captions` map
  the package never carries. They now read `alt_text`.
- The partner's own fax shows in the contact block. No page showed it before.
- `PartnerMap`'s frame title names the partner ("Map of {name}"). It used to
  interpolate the name into a text, which texts never allow, so the name was
  dropped.
# Changelog

## 2.15.2 (2026-09-25)

Part of M10 epic 1 (museumwithnofrontiers/inventory-app#2012), story
museumwithnofrontiers/inventory-app#2024.

### Fixed

- `dxa/exhibition/PartnerProfile.vue` shows the partner's name and
  "city, country" at the top of the page, as the gallery profile and the
  legacy exhibition client do. The location joins only what is present, so a
  partner without a city or a country shows no stray comma. The institution
  variant gets the same header.

## 2.15.1 (2026-09-20)

Part of the #1727 cleanup wave, story
`#1727 cleanup: viewer-layout accepts viewer-core 2 (viewer-layout)`.

### Changed

- `peerDependencies["@museumwnf/viewer-core"]` widened from `^1.16.0` to
  `^1.16.0 || ^2.0.0`. The next viewer-core major removes only the
  deprecated legacy project API (`PROJECT_ENTRIES`, `PROJECT_FAMILIES`,
  `projectFamily`, `projectName`, `useProjectName`), which this package
  does not use (confirmed by `git grep` over `src`/`tests`/`README.md`/
  `docs`), so the wider range is a safe, additive step ahead of that
  major landing.

## 2.15.0 (2026-09-20)

Part of the DXA family pages epic (museumwithnofrontiers/inventory-app#1731,
package side, part 2), story
`#1731 package side: DXA family pages and standardRoutes ship from viewer-layout/dxa`.

### Added

- `@museumwnf/viewer-layout/dxa`, a new sub-path entry: the gallery/
  exhibition thin pages confirmed byte-identical within each DXA site pair
  on `origin/main` 2026-09-20 (carpets/amulets — 11 gallery pages;
  the-use-of-colours-in-art/water-in-islam — 9 exhibition pages), built
  from `@museumwnf/viewer-core/dxa`'s composables (1.16.0), plus
  `standardRoutes(family, config)` — a `RouteRecord[]` factory a site
  spreads into its `dataset.config.js`'s `extraViews`. Route names and
  paths are pinned to exactly what carpets'/colours' own `dataset.config.js`
  register today, so adopting the factory keeps every existing deep link
  working. `config` carries only the handful of genuine per-site strings
  the scouting confirmed (`creditsBody` for the gallery family;
  `partnerObjects: { emptyPartner, emptyInstitution, institutionSummary,
  partnerProfileLabel, institutionProfileLabel }` for the exhibition
  family's `PartnerObjects`/`InstitutionMonuments` shape) — every other
  text is a literal shared entry, read by `npx viewer-i18n-check`.
  `standardRoutes('exhibition', config)` also registers the `institution`/
  `institution-monuments` routes against the same `PartnerProfile`/
  `PartnerObjects` components with `props: { variant: 'institution' }` — no
  separate component. `About`/`ThemeGallery`/`Themes`/`RelatedContent` stay
  out of the exhibition family for now, blocked on the Theme epic
  (inventory-app#1729); the exhibition family's `/credits` route is not
  promoted either — colours/water-in-islam never had a `Credits.vue`, only
  a one-line `TextPageView` call over a local `creditsSpec`. Full
  page-by-page detail in `docs/slot-catalogue.md`'s new "DXA family pages"
  section.
- `src/styles/dxa.css`, imported from `src/dxa/index.js`: every `<style
  scoped>` block the 20 source `.vue` files carried, moved out over
  `--mwnf-*` tokens (two new ones added to `tokens.reference.css`:
  `--mwnf-dxa-heading-color`, `--mwnf-dxa-band-background`) instead of the
  sites' own `--theme-*`/`--link-blue`/`--background-color` names — no
  `<style>` block under `src/dxa`, matching the existing rule for
  `src/{content,sections,views,components}`.

### Changed

- `peerDependencies`/`devDependencies` on `@museumwnf/viewer-core` bumped
  to `^1.16.0` (from `^1.15.0`) — the DXA pages import
  `@museumwnf/viewer-core/dxa`.

### Fixed

- `RecordSheetView`'s related block: an outside reference's chip now shows
  the project's name (`useProjects().label(ref.project_id)`), falling back
  to the stub's `backward_compatibility` code only when `project_id` is
  absent — no longer the raw legacy `project_key`. `related_items` stubs
  have carried `project_id` since every data package republished
  2026-09-20 (inventory-app#1807).
  Fixes museumwithnofrontiers/inventory-app#1827.

### Removed

- `RecordView`'s citation no longer falls back to viewer-core's deprecated
  `projectName(record.project_key, t)` for a data package predating
  inventory-app#1727 phase 2 — no such package exists any more (every site
  republished 2026-09-20). The citation now reads only
  `useProjects().label(spec.citation.project ?? record.project_id)`,
  omitting the project name (rather than printing a legacy key) when
  `label()` returns null. viewer-layout no longer imports any of
  viewer-core's deprecated project API (`projectName`, `useProjectName`,
  `projectFamily`, `PROJECT_ENTRIES`, `PROJECT_FAMILIES`) — the
  precondition for viewer-core's next major.
  Fixes museumwithnofrontiers/inventory-app#1840.
  Part of museumwithnofrontiers/inventory-app#1727.

## 2.14.0 (2026-09-19)

Part of the exhibition Theme view epic (museumwithnofrontiers/inventory-app#1729),
package-side story #1811, and the DXA-item-sheet epic
(museumwithnofrontiers/inventory-app#1728).

### Added

- `PictureGallery` and `PictureNarrative`, two new `/content` components
  decomposed out of the DXA exhibition family's `Theme.vue` (453 lines,
  byte-identical between the-use-of-colours-in-art and water-in-islam):
  `PictureGallery` is the curated-picture side panel + thumbnail strip
  (with the "Add related works" toggle), `PictureNarrative` is the
  narrative body below it — the selected picture's own curated text plus
  its related pictures, forward and backward, including links that cross a
  theme boundary. See `docs/theme-components.md` for the full decomposition
  rationale and what a site's own `Theme.vue` shrinks to. Migrating
  the-use-of-colours-in-art and water-in-islam onto them is a follow-up,
  per-site story.
- New composed view `RecordSheetView`, built on `RecordView`: the DXA
  gallery/exhibition item sheet, with an optional `dataGetter` prop —
  `(id) => record | null | undefined` — for the one behavioural difference
  between the two shapes: an exhibition ships one build per language and an
  id the data package carries can still be missing from this build's
  language subset, which `RecordView`'s own package-wide "not found" gate
  does not catch. A gallery passes no `dataGetter` and gets exactly
  `RecordView`'s own record gate.
- `RecordSheetView` now also owns every block that was byte-identical within
  carpets/amulets and within the-use-of-colours-in-art/water-in-islam, and
  near-identical across the two pairs: the source-database/collection block
  and its chip (`spec.sourceDatabase`), the Explore-partner notice
  (`spec.notice`), the holding-museum row (`spec.museum`), and the whole
  related-content block — the outside-reference chips, the Artistic
  Introduction/related-database/overall-database links, the on-display-in
  list, the audio/video section, the glossary tool, the dynasty popouts, the
  timeline popout (new content component `TimelineLookup`), and the print
  action (`spec.related.*`, documented in full in `docs/slot-catalogue.md`).
  Every block still renders through a slot with this view's own content as
  the default — `before-sheet`, `museum` and `related` — so a site keeps the
  ability to override any one of them; every other `RecordView` slot
  (`header` among them) still forwards straight through, unmodified. This
  view carries no project UUID, no site name and no legacy key of its own —
  the one `// TODO(#1727)` in the related block's outside-reference chip
  names a platform gap instead of working around it. `useProjects()` (peer
  `@museumwnf/viewer-core` ^1.15.0) is read directly for a project's name
  and its related-database/artistic-introduction links.
  Exported from `@museumwnf/viewer-layout/views` (`TimelineLookup` also from
  `@museumwnf/viewer-layout/content`), ready for carpets, amulets, the-use-
  of-colours-in-art and water-in-islam to replace their local
  `ItemSheet.vue` with — under 40 lines each, a `spec` (mostly built in the
  site's own `composables/sheet.js`), `id`, and the `header` slot; see the
  two adoption examples at the end of `RecordSheetView`'s entry in
  `docs/slot-catalogue.md` (site migration is a separate story per site).

## 2.13.0 (2026-09-19)

Part of the project-knowledge epic (museumwithnofrontiers/inventory-app#1727),
viewer-layout half of phase 3.

### Changed

- `RecordView`'s citation now reads the project name from the data package's
  `manifest.projects` (via `@museumwnf/viewer-core`'s `useProjects()`),
  honouring an explicit `spec.citation.project` id first, and falling back to
  the deprecated `projectName(record.project_key, t)` only for a data package
  that predates inventory-app#1727 phase 2. `peerDependencies`/
  `devDependencies` now require `@museumwnf/viewer-core ^1.15.0` (the first
  version exporting `useProjects`).

## 2.12.0

Part of the M1 npmjs-publishing epic (metanull/inventory-app#1721). Requires
`@museumwnf/viewer-core` 1.14.0 (the first version published to npmjs).

### Changed

- Package renamed `@metanull/viewer-layout` → `@museumwnf/viewer-layout` and
  publishing moves to npmjs (`registry.npmjs.org`) via trusted publishing
  (OIDC), replacing GitHub Packages for all future versions. The last
  `@metanull/viewer-layout` version stays published, frozen, on GitHub
  Packages. `peerDependencies`/`devDependencies` now point at
  `@museumwnf/viewer-core ^1.14.0`. `publishConfig.registry` now points at
  npmjs; `release.yml` passes `registry: npmjs` to
  `package-release.yml@v1.6.0`.
- Added a project `.npmrc` scoping `@museumwnf:registry` to npmjs. Without
  it, `npm ci` in this repo's own CI would try to resolve
  `@museumwnf/viewer-core` through `package-ci.yml`'s `@metanull`-scoped
  GitHub Packages default and fail with a 404 — see the comment in `.npmrc`.
- `ci.yml`'s `package-ci.yml` pin moves to `v1.6.1`, which alias-installs a
  renaming PR's tarball under both the new and the pre-rename name in the
  downstream site matrix — without it, every site (still importing
  `@metanull/viewer-layout`) would silently build against the last
  published version instead of this PR's code (metanull/viewer-workflows#17).

## 2.11.2

Docs only, no code change (metanull/inventory-app#1732): `docs/designer-contract.md` (the four ownership roles — components, tokens/CSS, site designer, translator — and the token → overrides.css → slot → own-view decision ladder) and `docs/slot-catalogue.md` (every prop and slot of `PageShell`, `SiteShell` and the nine composed views, plus a one-line purpose for every `/content` component), both linked from the README. Written from and cross-checked against `main`'s actual source and `website-template`'s scaffold — no new prop, slot or mechanism.

## 2.11.1

Fix: `SiteShell`'s header and footer links now render translated labels even when the root spreads raw navigation attributes (the `config.navigation` fields with entry name labels) from viewer-core's `AppRoot`. Disabled automatic attribute fallthrough via `defineOptions({ inheritAttrs: false })` and explicitly bind translated computed props so they reach `PageShell`, not the untranslated entry names.

## 2.11.0

Wave K of epic #1692 (metanull/viewer-layout#52): the source credit the MWNF notice asks for, composed from `@metanull/viewer-core` 1.13.0's `useSiteRights()`/`sourceUrl()` and `@metanull/viewer-i18n` 2.5.0's `record.source.*` entries. Additive; a site with no `site.origin` and a package with no `rights` block renders exactly as 2.10.0.

- `SourceCredit` (`@metanull/viewer-layout/content`): the "Source: `<address>`" line, from `sourceUrl(route)` — nothing until the website declares `site.origin`. Rendered under `RecordView`'s citation and in `EssayView`'s `after` area by default, both overridable by a named slot (`source` on `RecordView`, `after` on `EssayView`).
- `RecordView`'s citation permalink now reads `sourceUrl(currentRoute)` instead of composing one from `window.location` — the browser-local guess a copied-out citation could not resolve. `citation.permalink: false` keeps disabling it; an explicit string keeps winning.
- `SiteShell`'s footer renders the rights holder's attribution and a `record.source.termsOfUse` link to `termsUrl` once the loaded package's `manifest.rights` names a holder (`useSiteRights()`); `footerText` stays, and a package with no `rights` block leaves the footer unchanged. Plumbed through `PageShell`'s new `footer-attribution-*`/`footer-terms-*` props and `AppFooter`'s matching ones, so a website driving `PageShell` directly can set the same attribution without `SiteShell`.
- Raises the `@metanull/viewer-core` peer/dev dependency to `^1.13.0`.

## 2.10.0

- `SiteShell` (#42): a config-driven `PageShell` — `config.navigation`, `config.logos` and `config.banner` (through `useSiteConfig()`/`useSection()`) replace the menu, header/footer links, search submit, banner caption and section-title map, and the exhibitions' logo bucketing that seven site shells rebuilt by hand. Exported from `@metanull/viewer-layout/components`, not the package root, for the same reason the composed views are (it reads `@metanull/viewer-core` itself).
- Content classes (#43): `.mwnf-panel`, `.mwnf-heading` with `--page` and `--label` variants, `.mwnf-form-table`, `.mwnf-button` / `--secondary`, `.mwnf-select`, `.mwnf-back-bar`, `.mwnf-chip` with `--<family>` variants reading project-colour tokens, `.mwnf-popout`, `.mwnf-loader` and `.mwnf-link` — shared utility classes extracted from the legacy sites' own CSS, behind a complete token set for customization per website.
- Fix: `PartnerMap`'s defaults now name entries the shared `partner` section carries: `mapTitleEntry: 'partner.map.map'`, `mapOfEntry: 'partner.map.mapOf'`, `openMapLinkEntry: 'partner.map.openInOpenStreetMap'` (viewer-i18n 2.4.0).

## 2.9.3

- Fix: `TextPageView` now passes a string body to `I18nText` using its required `keypath` prop, not `entry-name`.

## 2.9.2

- Fix: `TimelineResultsView`'s entrance now offers bucketed year selects with the full data range, not the rightly-empty entrance event list.

## 2.9.1

- Fix: `TimelineResultsView` now passes the plain helpers context to `event()`, matching the other two callers (`collections` and `options`).

## 2.9.0

Wave I of epic #1692 (composed views and content components): `TimelineEventList` and `TimelineResultsView`, `PartnerListView`, `SearchFormView`, `GlossaryTool`, `DynastyPopout` and `DynastyList`, and the five promoted partner components. Additive; every export of 2.8.0 is unchanged.

- `TimelineEventList` and `TimelineResultsView` (#54): the seven sites'
  hand-written Timeline pages — none importing `FacetSelect`/`FilterPanel`,
  each with its own query mirroring and its own rows — as one engine over
  viewer-core's `useTimelineEvents`. `TimelineResultsView`'s spec covers all
  three axes (the worldwide country merge, an exhibition's own narrative
  chronology, Sharing History's exhibition split) and both legacy pages per
  site: `entrance: true` renders the form alone, with validation, navigating
  to a target route; `entrance: false` (default) is the results, with the
  filter panel, the summary, pagination, and DXA's "See gallery" cross-link
  over an item predicate the site supplies. `TimelineEventList` renders the
  per-event rows the results page and a slot both need — a date, a caption,
  a Markdown description, an image/item strip and per-event actions such as
  the standalone sites' "View items from this period". The `begin` and `end`
  controls accept an optional `options` prop: an array or function yielding
  `[{ value, label }]` buckets (century strings like "1500–1599" for DXA
  sites); without it, a free-year number input.
- `PartnerListView` (#55): the partner list as a spec over viewer-core's
  `groupByCountry`/`partnerHierarchy` — islamicart's and sharinghistory's
  country accordion with main/associated tiers, and the DXA family's open
  groups with no tiers and an A-Z/Z-A toggle, one declaration apart
  (`group.tier`, `variant`, `orderToggle`). `nested` renders an associated
  partner under its own parent instead of the flat tier column, for a family
  that wants legacy's original nesting back. Slots `before`, `group-heading`,
  `row`, `after`.
- `SearchFormView` (#56), over `FilterPanel`/`FacetSelect` and viewer-core's `useFacets`, `centuryPresets`, `yearBuckets` and `useSearchLanguage`: legacy's three search entrances — `Database`'s keyword rows, `CollectionSearch`'s facet column, `PcEntrance`'s one-filter-at-a-time radio — as one spec, over `mode: 'rows' | 'facets' | 'radio'`.
- `GlossaryTool` (#57): the search box four item sheets and a theme page each wrote
  for themselves, over viewer-core's `searchGlossary` — an input, the hit
  list, the chosen definition as Markdown, collapsed behind a native
  `<details>` toggle (keyboard-usable for free, as `SectionCards`'
  accordion variant already is). `DynastyPopout`: the other fifty repeated
  lines, one dynasty's name, also known as, area, AH/AD dates and history,
  the same toggle; islamicart's dynasty cards and its dynasty sheet fold
  into the same shape (decision D5). `DynastyList` renders one popout per
  dynasty of a record, `RelatedRecords`'s shape.
- Five components promoted from the DXA and exhibition sites to the shared package (#58):
  - `PartnerMap` — an OpenStreetMap embed for a partner's location, centred and zoomed from
    the record's coordinates; the title and "map of X" label are catalogue entries.
  - `FeaturedPartners` — a carousel of featured partner records, one showing at a time,
    rotated on a timer, with bullet controls.
  - `SiblingGalleries` — two blocks of gallery tiles and MWNF virtual museum links; galleries
    may be unresolved (no link); the site builds the arrays from its data and provides the
    museums' labels and links.
  - `PopupLogo` — a dismissible fixed modal for sponsor logos or notices, with Markdown
    rendering by default or opt-in raw HTML.
  - `BackLink` — a "back" navigation link that uses browser history when available, with a
    fallback route.

## 2.8.0

Five more gaps, found by `EssayView`, `LinkListView` and `SectionCards`'s
next two site adoptions (metanull/sharinghistory#50, metanull/water-in-islam#42,
both merged; metanull/islamicart#57, open) over metanull/viewer-layout#34/#47/#49.
Additive; every export of 2.7.0 is unchanged.

- `EssayView`'s `tabs` accepts `'children'` alongside the existing `true`/
  `'siblings'` (unchanged, the node's own siblings): a theme page whose tab
  strip is its chapters, not its neighboring themes.
- `EssayView` now reads `spec.entity` — already a spec key, for the items
  grid — as the tree's own translations entity when `spec.tree` carries none
  of its own (`spec.tree.entity`/`.themes`), falling back to `'collections'`
  as before. Fixes a pre-built tree (a site's own `useCollectionTree()`
  result, handed to `EssayView` as `spec.tree`) silently reading the wrong
  entity for every node's title/quote/body.
- `EssayView`'s `numbering: 'roman' | 'decimal'` counts a node among its true
  siblings — found through `tree.parents(id)` — instead of `tree.root`'s
  children, which a themes-package tree (`root` is always `null`) has none
  of; every top-level theme numbered "I" before this. A themes tree now
  numbers its top-level themes I, II, III, same as any other.
- `EssayView`'s `about(node)` may return `{ panel?, navigation? }` instead of
  a plain boolean, keeping the named piece instead of dropping it; the
  spec-wide `aboutKeeps: ['panel' | 'navigation']` does the same across every
  about page in one spec. A plain `true`/`false` return is unchanged — both
  still dropped.
- `LinkListView`'s `label` and `note` render as inline Markdown (through
  `mdInline`) instead of plain interpolated text — a bibliography entry's
  italicised title survives instead of being stripped. New slots `before`,
  `group` (given `{ group }`; the default renders the heading and its links —
  replace it entirely for a citation list, which is not link-shaped) and
  `after`.
- `SectionCards`' `title` and `description` render as inline Markdown
  (`mdInline`, no block elements) instead of plain text.

## 2.7.0

Four `EssayView` gaps found by its first site adoption (metanull/islamicart#57,
over metanull/viewer-layout#34/#47's `EssayView`): the spec could not reach a
nested translation field, `TextPageView`'s function body had no context to
render a per-record text with, the item grid's caption carried no meta lines
of its own, and a panel with alternate images had no notion of a selected
*variant* — only a selected item, so a "detail" close-up swapped the picture
without swapping its caption. Additive; every export of 2.6.0 is unchanged.

- `EssayView`'s `quote`/`body` accept a dotted path (`'extra.intro_text'`)
  into the node's translation, or a function `(ctx) => Markdown` of the base
  context (`{ node, text, language, tree, t, tr }`), alongside the existing
  flat field name.
- `TextPageView`'s function `body` is now called with `{ t, tr, language }` —
  the same shape `EssayView`'s spec functions read — instead of an empty
  object, so a static page can render a per-record text; fixes a latent bug
  where a function body threw (`md` was read off `useI18n()`, which never
  carried it).
- `EssayView`'s `items.meta(item, ctx) => [string]` and `items.badge(item,
  ctx) => string` add caption lines and a badge to the item grid, the same
  contract `RecordGrid` already renders.
- `EssayView`'s `panel.variants(item, ctx)` now returns
  `[{ id, image, alt, caption: { title, justification, fields } }]`: a full
  caption per variant, not just an image. The view keeps a `selectedVariant`
  (the item's own picture by default) and a thumbnail strip under the panel
  to switch it, swapping the image, title, Markdown justification and fields
  together; `panel.fields` stays as the fallback when a variant carries none
  of its own. `selectedVariant`/`selectVariant` are exposed in every slot's
  context alongside `selected`/`select`. `--mwnf-view-essay-variant-*`
  tokens style the strip, in the reference file.

## 2.6.0

`EssayView` (metanull/viewer-layout#34), the largest piece of the shared-pages
epic: a narrative essay over one node of a collection tree, which seven
pages across four sites become — islamicart's `ExhibitionTheme` and
`ArtIntroTheme`, baroqueart's `ExhibitionTheme`, sharinghistory's
`ExhibitionTheme`, `ExhibitionChapter` and `HistoricalBackgroundCountry`,
and the DXA family's `Theme`. Additive; every export of 2.5.0 is unchanged.

- A fourth composed view, from `@metanull/viewer-layout/views`: `tree` (a
  `useCollectionTree` result, built by the site, or a `{ purpose, childType }`
  / `{ themes }` declaration the view builds one from), a quote and a prose
  body with the glossary, a thumbnail-driven picture panel or a plain
  `RecordGrid`, previous/next over the tree (`navigation: 'tree'` crosses a
  branch boundary — decision D2 — `'siblings'` stays inside the parent), a
  tab strip of sibling pages, a breadcrumb, an `about(node)` mode for a
  tree's own introduction page, and roman/decimal numbering. Slots for what
  is not shared by every page — `justifications` for sharinghistory's
  curator/partner pair, `thumbnails` for the DXA related-works toggle — so
  no page is special-cased in the view itself.
- `--mwnf-view-essay-*` tokens for the essay's arrangement, in the reference
  file; the two-column body, the aside width and the status/back tokens are
  shared with `RecordView`'s.
- Peer and dev dependency `@metanull/viewer-core` ^1.10.0: the view reads
  1.10's `useCollectionTree` (`root`, `byId`, `children`, `parents`,
  `breadcrumb`, `itemsUnder`, `containing`, `walk`, `previous`/`next`, the
  `themes.json` adapter) and `glossaryTermsForText`, for a node with no
  `glossary_ids` column of its own to read.
- `SectionCards`: new `variant` prop (`'cards' | 'rows' | 'covers' | 'accordion'`)
  selects the presentation of the cards. The default `'cards'` is unchanged.
  `'rows'` renders cards in a flex layout with an image on the left, text on
  the right, and the image fades in on hover. `'covers'` displays each card as
  a cropped image with the title and number as text overlay. `'accordion'`
  creates collapsible sections, each with optional `children` subsections; the
  `number` (formatted by the caller as Roman or decimal) precedes the title.
  Tokens documented in `tokens.reference.css`.
- `.mwnf-prose` — readable text styling for essay pages: comfortable measure,
  paragraph spacing, list and link styling all on documented tokens.
- `LinkListView` (in `/views`): a page of categorized links. The spec declares
  groups statically or computed dynamically, each with a heading and links that
  may carry optional notes; an optional back link and title; groups with no links
  are filtered out. Texts are entry names.
- `TextPageView` (in `/views`): a simple page with optional heading and body text
  (rendered as a Markdown entry or a function returning Markdown), styled through
  `.mwnf-prose`. An optional back link that is true for history back, false for
  hidden, or `{ label, to | href }`. Texts are entry names.

## 2.5.0

Two more control kinds `CatalogueResultsView` asked for. Additive.

- `type: 'query'` — a text input bound to `filters[key]`, submitting on Enter
  in `apply` mode and on change in `immediate` mode, the same as `'year'`:
  the keyword-search results pages (three `DatabaseResults.vue`, four
  `SearchResults.vue`) narrow on a term that is not a facet, and could not
  become a spec without one.
- `type: 'checkbox'` — a labelled checkbox writing `'1'` or `''` into
  `filters[key]`: islamicart's Permanent Collection Explore page filters on
  a boolean, which neither existing control kind expressed.

## 2.4.1

What the DXA family's adoption asked for. Additive.

- `CatalogueResultsView`: every slot also receives `goToPage`, so a website
  can compose the filter panel itself — in the aside, where the galleries
  put it — and turn the pages from a second pagination above the tiles.
- `RecordView`: the `related` slot also receives `records` (the rows the
  spec made) and `outside` (the related records the package does not
  carry), so a website can surround the related block with its own without
  computing the relation again.

## 2.4.0

Two hooks the first site adoptions of the composed views asked for.
Additive.

- `CatalogueResultsView`: `spec.narrow(list, filters, helpers)` — a site rule
  over the whole list, applied after `scope`, the facets and `match` and
  before the date rule. A keyword index answers a list, not a predicate per
  record; this is where a results page that also searches hands the engine
  its hits.
- `RecordView`: the context every slot receives gains `languages` (the
  record's, labelled) and `select`, so a `header` of the site's own — a
  type badge, a timeline link — can still offer the record's languages.

## 2.3.0

Wave E of the shared-pages epic (metanull/inventory-app#1691), the composed
views (viewer-core#50 decided they live here: they are made of this
package's components, and viewer-core does not depend on the layout).
Additive; every export of 2.2.0 is unchanged.

- A third entry point, `@metanull/viewer-layout/views` — and only there, not
  from the package root: the views import `@metanull/viewer-core` itself,
  whose entry point carries `.vue` files, and a website's test runner loads
  this package natively while inlining viewer-core, so a root import would
  fail on the first `.vue` in every website's tests (which is what the
  downstream check of this release caught). A website that names the views
  inlines this package too. `HomeView` (the welcome, the section cards and
  the record on display, from `config.home`), `CatalogueResultsView` (the
  filters in the URL, the options, the date rule, the order, the pages, the
  rows and the summary, from a spec) and `RecordView` (the record's language
  and loads, the sheet, the sections, the credits, the citation, the related
  records and the glossary popover, from a spec). Each keeps slots for what
  only one website has, and a website whose page is not this shape writes
  its own on the same components.
- `--mwnf-view-*` tokens for the arrangement of a composed page, in the
  reference file.
- Peer dependency `@metanull/viewer-core` ^1.8.0: the views read the
  engine of wave B. The build externalizes `@metanull/viewer-core` as it
  already did `@metanull/viewer-core/i18n`; the tests stand a fixture data
  package behind `@inventory-data`, as a website stands its own.

## 2.2.0

Wave C of the shared-pages epic (metanull/inventory-app#1691): the content
components — what renders inside a page, from props. Additive; every export
of 2.1.0 is unchanged. The texts these read are in every bundle of
`@metanull/viewer-i18n` from 1.7.0.

- A second entry point, `@metanull/viewer-layout/content` (#23), for a page
  that composes a list and a pagination without carrying the shell; the
  same components are exported from the package too. One stylesheet for
  both. Their tokens — `--mwnf-card-*`, `--mwnf-featured-*`, `--mwnf-list-*`,
  `--mwnf-grid-*`, `--mwnf-pagination-*`, `--mwnf-filter-*`, `--mwnf-facet-*`,
  `--mwnf-summary-*`, `--mwnf-languages-*`, `--mwnf-sheet-*`, `--mwnf-credits-*`,
  `--mwnf-media-*`, `--mwnf-popover-*` — are in `tokens.reference.css`, and a
  test now fails when a stylesheet reads a token the reference does not
  document.
- `SectionCards` and `FeaturedRecord` (#24): a landing page's cards and its
  spotlight, which three websites carried with the same hundred lines of CSS.
- `RecordList` and `RecordGrid` (#25): records as rows (the standalone row)
  and as tiles with a hover card (the DXA grid), over one record contract —
  `{ id, image, imageAlt, name, meta, badge, href | to }` — so a page swaps
  one for the other by changing a component name.
- `Pagination`, `FacetSelect`, `FilterPanel`, `ResultsSummary` (#26): one
  pagination for the five that existed, a labelled facet select, the panel
  in its two legacy shapes (`apply` and `immediate`), and a summary that
  renders every count beside its label.
- `RecordLanguages`, `RecordSheet`, `SheetSection`, `RecordCredits`,
  `RelatedRecords` (#27): the sheet in its two legacy layouts (table and
  list) with the short-description toggle built in and a slot per custom
  row, and the blocks around it.
- `MediaGallery` and `GlossaryPopover` (#28): one image gallery with
  thumbnails and a lightbox (and a `row` variant for the standalone sites'
  flat row until they adopt the gallery — decision D4), and one glossary
  popover. Escape closes both and focus returns to what opened them.
- Links: an `href` the website's router produced, as everywhere in this
  package; a route location (`to`) is honoured through the application's
  `RouterLink` when it registered one. Nothing here imports vue-router.

## 2.1.0

The alignment pass (metanull/inventory-app#1683): `PageShell` covers the
needs of all seven websites from props, so no website rebuilds a section in
a slot. Additive — every prop and slot of 2.0.0 still works. Requires
`@metanull/viewer-core` 1.6.0, whose `/i18n` entry point exports the
Markdown renderers the banner headline goes through, and the `layout.nav.menu`
entry of `@metanull/viewer-i18n` 1.6.0.

- `AppHeader` (#18): `home` and a `brand` slot or text for the mark;
  `eyebrow` above the title and `titleHref`; `logos` with `logosTitle`;
  `links`; `search` rendering a search form that emits `search(term)`; the
  language switcher in the header as `select` or `buttons`. On `PageShell`:
  `headerHome`, `headerBrand`, the `header-brand` slot, `headerEyebrow`,
  `headerTitleHref`, `headerLogos`, `headerLogosTitle`, `headerLinks`,
  `search`, `languagePlacement`, `languageStyle`.
- `AppNavigation` (#19): the links fold behind a menu button on a narrow
  screen (`layout.nav.menu`), closing again when one is followed; `notice`
  renders a standing bar under the links; `external` links open in a new
  window. On `PageShell`: `notice`.
- `AppFooter` and `AppSponsors` (#20): `links` beside the footer text;
  `groups` of sponsors under headings, next to the flat `sponsors`. On
  `PageShell`: `footerLinks`, `sponsorGroups`.
- `AppBanner` (#21): `variant` `strip`, `split` or `section`, with `caption`
  (a string or `{ name, partner, location, country }`), `captionLabel`,
  `eyebrow`, `title`, `titleHref`, `subtitle`, `headline` (Markdown, rendered
  through viewer-core), `enter`, `strapline`; `AppHyperlinks` `variant`
  `tiles` with `subtitle` and `titleHref`. On `PageShell`: `bannerVariant`
  and the matching `banner*` props, `hyperlinksVariant`,
  `hyperlinksSubtitle`, `hyperlinksTitleHref`.
- Tokens for every new colour, spacing and size, listed in
  `tokens.reference.css`.

## 2.0.0

Breaking. A website adopting this must be on `@metanull/viewer-core` 1.2.1 or
later — 1.1.0 does not declare the `/i18n` entry point this reads its texts
through, and 1.2.0 keys them on a symbol that is not shared when that entry
point is loaded as a second copy of the module — and must supply the five
`layout.*` entries, which it does by receiving the `layout` namespace of
`@metanull/viewer-i18n`.

- `vue-i18n` is gone. The layout reads its texts through
  `@metanull/viewer-core/i18n`, now a peer dependency.
- **Removed: the `layoutMessages` export and the bundled English defaults.**
  The layout no longer carries texts. Its five entries are published in the
  `layout` namespace of `@metanull/viewer-i18n`, so they are translated in the
  same place, by the same people, as every other text on the platform —
  instead of being an export each website had to remember to merge.
- The entries are renamed to the platform's three-part grammar:
  `layout.skipToContent` → `layout.nav.skipToContent`, `layout.navigationLabel`
  → `layout.nav.label`, `layout.languageLabel` → `layout.language.label`,
  `layout.hyperlinksLabel` → `layout.hyperlinks.label`, `layout.sponsorsLabel`
  → `layout.sponsors.label`.

## 0.1.0 — 2026-08-24

- Initial release: `PageShell` composing seven optional, token-styled sections
  (`AppHeader`, `AppBanner`, `AppNavigation`, `AppContent`, `AppHyperlinks`,
  `AppSponsors`, `AppFooter`), `--mwnf-*` token styling with
  `tokens.reference.css`, vue-i18n `layout.*` chrome strings with bundled
  English defaults (`layoutMessages`).
