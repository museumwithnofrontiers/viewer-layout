import {
  languageLabels, LEGACY_SITES, loadEntities, mwnfLinks, offeredLanguages, useDataPackage,
} from '@museumwnf/viewer-core'
import { itemFromUidPath as itemFromUidList, partnerFromKey as partnerFromLists } from '@museumwnf/viewer-core/legacy'
import { romanFor } from '@museumwnf/viewer-core/dxa'
import GalleryShell from './gallery/Shell.vue'
import ExhibitionShell from './exhibition/Shell.vue'
import { itemFromUidPath, loadLegacyPaths, partnerFromKey } from './gallery/data.js'
import { countries, hasTimeline, items, visiblePartners } from './exhibition/data.js'
import { standardRoutes } from './routes.js'
import { mwnfSocialLinks } from '../sections/socialLinks.js'

// A DXA site's whole declaration (inventory-app#2053/#2054). Every gallery's
// `dataset.config.js` was the same code apart from six values, and every
// exhibition's apart from seven; the site now passes those values and
// nothing else:
//
//   // src/dataset.config.js
//   import { galleryConfig } from '@museumwnf/viewer-layout/dxa'
//   export default galleryConfig({
//     datasetPackage: '@museumwnf/carpets-data',
//     siteName: 'Carpets',
//     origin: 'https://museumwithnofrontiers.github.io/carpets',
//     projectColors: { '<project id>': 'mwnf-chip--DCA', … },   // only where projectChips() cannot tell
//     noticeProjects: ['<project id>'],
//     creditsBody: 'carpets.credits.body',
//   })
//
// What a site owns beyond them — another route, a different menu — is an
// ordinary override of the returned object. Before the website mounts, a
// config reads nothing from its package but the manifest: the languages it
// offers, their labels and its name.

// A legacy URL pasted after the `#`: redirect-only, so an old address lands
// on the right page. The item's dbUid path resolves through
// `backward_compatibility`, a partner's country and legacy id through the
// partner record; the language segment is dropped, the page number moves to
// the query, and the timeline gallery's `start`/`end` path segments become
// the platform's `begin`/`end` keys.
// The colour each product wears on a record's source chip: a product by its
// site, an exhibition's project in the exhibitions' colour, a project with no
// site of its own (MWNF Galleries) in the galleries' colour.
const PRODUCT_CHIPS = {
  islamicart: 'mwnf-chip--ISLandEPM',
  baroqueart: 'mwnf-chip--DBA',
  sharinghistory: 'mwnf-chip--AWE',
  carpets: 'mwnf-chip--DCA',
  glass: 'mwnf-chip--DGA',
}
// A package from inventory-app's pass 3 names each project's colour itself
// (`manifest.projects[id].tone`): the chip for each token.
const TONE_CHIPS = {
  galleries: 'mwnf-chip--Galleries',
  isl: 'mwnf-chip--ISLandEPM',
  dba: 'mwnf-chip--DBA',
  awe: 'mwnf-chip--AWE',
  dca: 'mwnf-chip--DCA',
  dga: 'mwnf-chip--DGA',
  exh: 'mwnf-chip--EXH',
}
const EXHIBITION_SITES = new Set(LEGACY_SITES.filter((site) => site.family === 'exhibition').map((site) => site.slug))

/**
 * The source chip of every project the package names, from the site each one
 * belongs to (`manifest.projects[id].home_site`). A project the package gives
 * no `home_site` field (one exported before its exporter wrote it) gets no chip
 * here: the site's own `projectColors` names it. A project carrying `tone`
 * (pass 3) wears that token's chip. Exported for its test.
 */
export function projectChips(manifest) {
  const chips = {}
  for (const [id, project] of Object.entries(manifest?.projects ?? {})) {
    if (project && 'tone' in project) {
      if (TONE_CHIPS[project.tone]) chips[id] = TONE_CHIPS[project.tone]
      continue
    }
    if (!project || !('home_site' in project)) continue
    const site = project.home_site
    const chip = site === null ? 'mwnf-chip--Galleries' : PRODUCT_CHIPS[site] ?? (EXHIBITION_SITES.has(site) ? 'mwnf-chip--EXH' : null)
    if (chip) chips[id] = chip
  }
  return chips
}

// A logo category's heading a site names in its own locale; null when it
// does not (the dictionary answers the entry's own name).
function ownSectionTitle(t, categoryId) {
  const key = `exhibition.sponsors.section${Number(categoryId)}`
  const text = t(key)
  return text && text !== key ? text : null
}

function timelineGalleryRedirect({ country, start, end, page }) {
  const query = { country }
  if (start !== 'any') query.begin = start
  if (end !== 'any') query.end = end
  if (Number(page) > 1) query.page = page
  return { name: 'timeline-gallery', query }
}

// A legacy address in a site's fixed list (`legacyPaths`), keyed as the
// package's `legacy_paths.json` is: an item by its uid path, its segments
// joined by "/", lowercase; a partner by "<country>/<legacy id>".
export function fixedItemId(legacyPaths, uid) {
  return legacyPaths.items?.[String(uid ?? '').split(/[/:]/).join('/').toLowerCase()] ?? null
}
export function fixedPartnerId(legacyPaths, country, legacyId) {
  return legacyPaths.partners?.[`${country}/${legacyId}`] ?? null
}

/**
 * A gallery's config. `siteName` is the fallback for a package that predates
 * `manifest.site`; `projectColors` maps a project id to one of the
 * `mwnf-chip--*` classes where projectChips() cannot tell (a site's own wins);
 * `noticeProjects` lists the projects whose sheets
 * carry the Explore-partner notice; `creditsBody` is the credits page's entry;
 * `chrome` is the site's own chrome files and `homeLogos` the home page's
 * logo strip (README, "Site chrome"). `legacyPaths` is the site's own fixed
 * list of legacy addresses (`{ items: { <legacy uid path>: id }, partners:
 * { <country>/<legacy id>: id } }`, written once from the package's
 * `legacy_paths.json`): given, the legacy routes look an address up there
 * only, and an address it doesn't list is not found.
 */
export function galleryConfig({
  datasetPackage, siteName, origin, projectColors = {}, noticeProjects = [], creditsBody, chrome = {}, homeLogos = [],
  legacyPaths = null,
}) {
  const { manifest } = useDataPackage()
  const languages = offeredLanguages()
  return {
    datasetPackage,
    // English is the base language of every catalogue: the site is known by
    // its English name.
    siteName: manifest.site?.names?.en ?? siteName,
    features: { entities: [] },
    languages,
    shell: GalleryShell,
    // Legacy's five sections, each entry's `section` the one its route's
    // `meta.section` carries so the active one follows `useSection()`; the
    // portal's My Collection link (no section: it never highlights); the
    // header and footer lists; the banner titles; the header search box. The
    // empty-string title is the router's catch-all, which carries no section.
    navigation: {
      languages: languageLabels(languages),
      links: [
        { section: 'about', label: 'core.nav.about', to: { name: 'about' } },
        { section: 'collection', label: 'core.nav.collection', to: { name: 'collection' } },
        { section: 'partners', label: 'core.nav.partners', to: { name: 'partners' } },
        { section: 'timeline', label: 'core.nav.timeline', to: { name: 'timeline' } },
        { section: 'credits', label: 'core.nav.credits', to: { name: 'credits' } },
        { label: 'core.nav.myCollection', href: mwnfLinks.myCollection, external: true },
      ],
      headerLinks: [
        { label: 'core.nav.home', to: { name: 'home' } },
        { label: 'gallery.nav.allGalleries', href: `${mwnfLinks.galleries}/list/1`, external: true },
      ],
      footerLinks: [
        { label: 'core.footer.aboutMwnf', href: mwnfLinks.about, external: true },
        { label: 'core.footer.contact', href: mwnfLinks.contact, external: true },
        { label: 'core.footer.legalNotice', href: mwnfLinks.legalNotice, external: true },
        { label: 'core.footer.credits', href: mwnfLinks.credits, external: true },
        { label: 'core.footer.cookies', href: mwnfLinks.cookies, external: true },
      ],
      sectionTitles: {
        collection: 'core.section.collection',
        database: 'core.section.database',
        partners: 'core.section.partners',
        timeline: 'core.section.timeline',
        about: 'core.section.about',
        credits: 'core.section.credits',
        '': 'gallery.section.error',
      },
      search: { route: 'search-results', key: 'q', placeholder: 'catalogue.search.placeholder', submitLabel: 'catalogue.search.submit', empty: 'all-objects' },
      // Legacy put the menu under the banner on the home page and above it
      // on every other page.
      placement: ({ section }) => (section === 'home' ? 'after-banner' : 'before-banner'),
      socialLinks: mwnfSocialLinks,
    },
    // What depends on the section alone; the banner's image, caption, line
    // and title depend on the loaded gallery, so the shell passes them.
    banner: {
      variant: ({ section }) => (section === 'home' ? 'strip' : 'section'),
      captionLabel: 'layout.banner.detailFrom',
      enter: ({ section, t }) => (section === 'home'
        ? { label: '»', href: '#/collection', ariaLabel: t('gallery.action.goToCollection') }
        : null),
    },
    // The site's own chrome files (inventory-app#2233 D7); the header mark is
    // legacy dxa-client's white logo, `theme/assets/logo.png`.
    chrome,
    brand: { logo: 'logo.png', alt: 'MWNF Logo' },
    homeLogos,
    // A chrome image the site doesn't supply still comes from the legacy
    // media server; the package ships the path.
    media: { legacyHost: 'https://images.museumwnf.org' },
    links: { ...mwnfLinks },
    // Derived from the package, a site's own projectColors winning.
    projectColors: { ...projectChips(manifest), ...projectColors },
    noticeProjects,
    // The site's own fixed list of legacy addresses, read by the legacy
    // routes below and by viewer-core's gallery facets (`legacyPaths.tags`,
    // a legacy facet value in an old search link).
    legacyPaths,
    // The address this build is deployed at, base path included, read by
    // `sourceUrl()` for the source credit.
    site: { origin },
    extraViews: standardRoutes('gallery', { creditsBody, pages: true }),
    legacyRoutes: [
      {
        path: '/database-item/:uid(.*)/:language',
        async resolve({ uid }) {
          if (legacyPaths) {
            const id = fixedItemId(legacyPaths, uid)
            return id ? { name: 'item', params: { id } } : null
          }
          await Promise.all([loadEntities(['items']), loadLegacyPaths?.()])
          const item = itemFromUidPath(uid)
          return item ? { name: 'item', params: { id: item.id } } : null
        },
      },
      {
        path: '/partner/:country/:id/:language',
        async resolve({ country, id }) {
          if (legacyPaths) {
            const partnerId = fixedPartnerId(legacyPaths, country, id)
            return partnerId ? { name: 'partner', params: { id: partnerId } } : null
          }
          await Promise.all([loadEntities(['partners']), loadLegacyPaths?.()])
          const partner = partnerFromKey(country, id)
          return partner ? { name: 'partner', params: { id: partner.id } } : null
        },
      },
      {
        path: '/partner-objects/:country/:id/:page',
        async resolve({ country, id, page }) {
          const query = Number(page) > 1 ? { page } : {}
          if (legacyPaths) {
            const partnerId = fixedPartnerId(legacyPaths, country, id)
            return partnerId ? { name: 'partner-objects', params: { id: partnerId }, query } : null
          }
          await Promise.all([loadEntities(['partners']), loadLegacyPaths?.()])
          const partner = partnerFromKey(country, id)
          if (!partner) return null
          return { name: 'partner-objects', params: { id: partner.id }, query }
        },
      },
      { path: '/timeline-gallery/:country/:start/:end/:page', resolve: timelineGalleryRedirect },
      { path: '/error', resolve: () => null },
    ],
  }
}

// The site's own choices an exhibition may set in its config
// (inventory-app#2727): a legacy exhibition's package carries them on its
// exhibition record, a package built from the inventory's own data does not.
// Only the keys a site sets are kept, so an absent one still falls back to the
// package.
const EXHIBITION_RUNTIME_KEYS = ['banner', 'home', 'popup', 'timeline', 'hiddenPartners']

function exhibitionRuntime(values) {
  const runtime = {}
  for (const [key, value] of Object.entries(values)) {
    if (!EXHIBITION_RUNTIME_KEYS.includes(key)) {
      // A misspelt key would otherwise fall back to the package in silence.
      console.warn(`exhibitionConfig: unknown option "${key}"`)
      continue
    }
    if (value !== undefined) runtime[key] = value
  }
  return runtime
}

/**
 * An exhibition's config: `galleryConfig`'s values, `creditsBody` the
 * credits page's entry. The partner-objects texts are the shared
 * `exhibition.partnerObjects.*` entries; `partnerObjects` still overrides them;
 * `chrome` is the site's own chrome files and `sponsorLogos` its own list of
 * sponsor logos (README, "Site chrome").
 *
 * The site's own runtime, read before the package's exhibition record
 * (README, "An exhibition's own choices"): `banner` and `home`, each
 * `{ image, item }` (a file under `theme/assets/` or an address, and the item
 * whose sheet captions it); `popup`, `{ body }` (a locale entry) or false;
 * `timeline`, 'site', 'country' or false; `hiddenPartners`, partner ids.
 * `legacyRoutes: false` leaves out the legacy redirects, for a site that never
 * had legacy addresses. `legacyPaths` is the site's own fixed list of legacy
 * addresses, as `galleryConfig`'s (`{ items: { <legacy uid path>: id },
 * partners: { <country>/<legacy id>: id }, tags: { <legacy facet value>: id },
 * themes: { <legacy theme number>: theme id } }`, written once from the
 * package): given, the legacy routes look an address up there only, and an
 * address it doesn't list is not found; viewer-core's exhibition facets read
 * its `tags` for a legacy facet value in an old search link, and the
 * collection's theme filter its `themes` for an old `?theme=` link. Left out,
 * the legacy routes read the package as before.
 */
export function exhibitionConfig({
  datasetPackage, siteName, origin, projectColors = {}, noticeProjects = [], creditsBody, partnerObjects, chrome = {},
  sponsorLogos, legacyRoutes = true, legacyPaths = null, ...runtimeValues
}) {
  const { manifest } = useDataPackage()
  const languages = offeredLanguages()
  const partnerFromExhibitionKey = async (country, id) => {
    await loadEntities(['exhibition', 'partners', 'countries'])
    return partnerFromLists(visiblePartners.value, countries.value, country, id)
  }
  // The partner a legacy partner address names: the site's fixed list's
  // entry when the site gives one (and only that), else the package's.
  const legacyPartnerId = async (country, id) => {
    if (legacyPaths) return fixedPartnerId(legacyPaths, country, id)
    return (await partnerFromExhibitionKey(country, id))?.id ?? null
  }
  return {
    datasetPackage,
    siteName: manifest.site?.names?.en ?? siteName,
    features: { entities: [] },
    languages,
    shell: ExhibitionShell,
    // Legacy's NavigationComponent, one for one, with "related content" at
    // /related. Timeline is dropped when the exhibition reports neither
    // chronology: the flags gate the entry, not the data.
    navigation: {
      // Legacy's header select names each language by its code, in capitals.
      languages: languages.map((code) => ({ code, label: String(code).toUpperCase() })),
      links: [
        { section: 'about', label: 'core.nav.about', to: { name: 'about' } },
        { section: 'themes', label: 'exhibition.nav.themes', to: { name: 'themes' } },
        { section: 'collection', label: 'core.nav.collection', to: { name: 'collection' } },
        { section: 'partners', label: 'core.nav.partners', to: { name: 'partners' } },
        { section: 'timeline', label: 'core.nav.timeline', to: { name: 'timeline' }, when: () => hasTimeline.value },
        { section: 'related', label: 'record.related.title', to: { name: 'related' } },
        { section: 'credits', label: 'core.nav.credits', to: { name: 'credits' } },
        { label: 'core.nav.myCollection', href: mwnfLinks.myCollection, external: true },
      ],
      headerLinks: [
        { label: 'core.nav.home', to: { name: 'home' } },
        { label: 'core.footer.aboutMwnf', href: mwnfLinks.about, external: true },
      ],
      footerLinks: [
        { label: 'core.footer.aboutMwnf', href: mwnfLinks.about, external: true },
        { label: 'core.footer.contact', href: mwnfLinks.contact, external: true },
        { label: 'core.footer.legalNotice', href: mwnfLinks.legalNotice, external: true },
        { label: 'core.footer.credits', href: mwnfLinks.credits, external: true },
        { label: 'core.footer.cookies', href: mwnfLinks.cookies, external: true },
      ],
      // Every section page but Home, which the shell titles from the
      // exhibition record.
      sectionTitles: {
        themes: 'exhibition.section.themes',
        collection: 'core.section.collection',
        database: 'core.section.database',
        partners: 'core.section.partners',
        related: 'record.related.title',
        timeline: 'core.section.timeline',
        about: 'core.section.about',
        credits: 'core.section.credits',
      },
      // `all-items` is the exhibitions' legacy sentinel for an empty search,
      // and the value the results page matches on.
      search: { route: 'search-results', key: 'q', placeholder: 'catalogue.search.placeholder', submitLabel: 'catalogue.search.submit', empty: 'all-items' },
      // Legacy's exhibitions put the menu above the banner on every page.
      placement: 'before-banner',
      socialLinks: mwnfSocialLinks,
    },
    banner: {
      variant: ({ section }) => (section === 'home' ? 'split' : 'section'),
      // Legacy's SubBanner over a theme page: "Theme I ▪ Subtheme 1" when the
      // address names a sub-theme (its gallery's too), else "▪ Gallery" on a
      // theme's gallery and "▪ Overview" on its own page, the numeral the
      // address's own (inventory-app#2379). Anywhere else the section's title.
      title: ({ route, t }) => {
        if (route?.name !== 'theme' && route?.name !== 'theme-gallery') return ''
        const id = Number(route.params.id)
        if (!Number.isInteger(id) || id < 1) return ''
        const head = `${t('exhibition.theme.romanLabel')} ${romanFor(id + 1)}`
        const sub = route.params.subtheme
        if (sub && sub !== 'overview') return `${head} ▪ ${t('exhibition.theme.subthemeLabel')} ${sub}`
        if (route.name === 'theme-gallery') return `${head} ▪ ${t('exhibition.theme.galleryLabel')}`
        return `${head} ▪ ${t('exhibition.theme.overview')}`
      },
    },
    // The site's own chrome files (inventory-app#2233 D7); the header mark is
    // legacy exhibitions-client's black logo, `theme/assets/logo_black.png`.
    chrome,
    brand: { logo: 'logo_black.png', alt: 'MWNF Logo' },
    // The sponsors' logos, when the site lists its own; left out, the
    // package's list draws the site's files (README, "Site chrome").
    sponsorLogos,
    // Legacy's header shows category 0 ("Header") beside the MWNF mark and
    // leaves the other categories to the footer strip, each under its
    // exhibition's own heading (legacy's footer_logo_section_<n>). Categories
    // 1 and 2 have shared words a site may word its own way; 3 and 4 held
    // legacy placeholders, so a site that fills them names them in its own
    // locale (`exhibition.sponsors.section3`, `.section4`), else the
    // category's own name stands.
    logos: {
      header: (logo) => Number(logo.category_id) === 0 && logo.visible !== false,
      headerTitle: 'exhibition.sponsors.coOrganisers',
      sponsorGroups: (logos, t) => {
        const byCategory = new Map()
        for (const logo of logos) {
          if (logo.visible === false) continue
          if (Number(logo.category_id) === 0) continue
          const key = logo.category_id ?? 0
          const bucket = byCategory.get(key)
          if (bucket) bucket.push(logo)
          else byCategory.set(key, [logo])
        }
        return [...byCategory.entries()]
          .sort((a, b) => a[0] - b[0])
          .map(([categoryId, group]) => ({
            title: Number(categoryId) === 1 ? t('exhibition.sponsors.patronage')
              : Number(categoryId) === 2 ? t('exhibition.sponsors.support')
                : ownSectionTitle(t, categoryId) ?? (group[0].category ?? ''),
            sponsors: [...group]
              .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
              .map((logo) => ({ name: logo.alt, href: logo.href, logo: logo.image })),
          }))
      },
    },
    // The chrome images and related-content documents live on the legacy
    // media server; the package ships the path.
    media: { legacyHost: 'https://images.museumwnf.org' },
    links: { ...mwnfLinks },
    // Derived from the package, a site's own projectColors winning.
    projectColors: { ...projectChips(manifest), ...projectColors },
    noticeProjects,
    // The site's own fixed list of legacy addresses, read by the legacy
    // routes below and by viewer-core's exhibition facets (`legacyPaths.tags`,
    // a legacy facet value in an old search link).
    legacyPaths,
    site: { origin },
    exhibition: exhibitionRuntime(runtimeValues),
    extraViews: standardRoutes('exhibition', { creditsBody, partnerObjects, pages: true }),
    legacyRoutes: legacyRoutes === false ? [] : [
      {
        path: '/database-item/:uid(.*)/:language',
        async resolve({ uid }) {
          if (legacyPaths) {
            const id = fixedItemId(legacyPaths, uid)
            return id ? { name: 'item', params: { id } } : null
          }
          await loadEntities(['items'])
          const item = itemFromUidList(items.value, uid)
          return item ? { name: 'item', params: { id: item.id } } : null
        },
      },
      {
        path: '/partner/:country/:id/:language',
        async resolve({ country, id }) {
          const partnerId = await legacyPartnerId(country, id)
          return partnerId ? { name: 'partner', params: { id: partnerId } } : null
        },
      },
      {
        path: '/partner-objects/:country/:id/:page',
        async resolve({ country, id, page }) {
          const partnerId = await legacyPartnerId(country, id)
          if (!partnerId) return null
          return { name: 'partner-objects', params: { id: partnerId }, query: Number(page) > 1 ? { page } : {} }
        },
      },
      {
        path: '/institution/:country/:id/:language',
        async resolve({ country, id }) {
          const partnerId = await legacyPartnerId(country, id)
          return partnerId ? { name: 'institution', params: { id: partnerId } } : null
        },
      },
      {
        path: '/institution-monuments/:country/:id/:page',
        async resolve({ country, id, page }) {
          const partnerId = await legacyPartnerId(country, id)
          if (!partnerId) return null
          return { name: 'institution-monuments', params: { id: partnerId }, query: Number(page) > 1 ? { page } : {} }
        },
      },
      { path: '/timeline-gallery/:country/:start/:end/:page', resolve: timelineGalleryRedirect },
      { path: '/error', resolve: () => null },
    ],
  }
}
