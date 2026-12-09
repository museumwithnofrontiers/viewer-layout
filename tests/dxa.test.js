import { describe, expect, it, vi } from 'vitest'
import { exhibitionConfig, galleryConfig, standardRoutes } from '../src/dxa/index.js'
import * as content from '../src/content/index.js'
import * as views from '../src/views/index.js'
import * as dxa from '../src/dxa/index.js'
import { withLegacyTagOrder } from '../src/dxa/legacyFacets.js'

// The DXA family layer's route table and site declarations
// (inventory-app#2053/#2054/#2055). Names, paths and `meta` are pinned: a
// deep link or a legacy redirect targets them by name.

const byName = (routes) => Object.fromEntries(routes.map((route) => [route.name, route]))

describe('standardRoutes', () => {
  it('serves the pages a gallery used to carry only with pages: true', () => {
    const without = byName(standardRoutes('gallery', { creditsBody: 'carpets.credits.body' }))
    expect(without.home).toBeUndefined()
    expect(without.item).toBeUndefined()

    const routes = byName(standardRoutes('gallery', { creditsBody: 'carpets.credits.body', pages: true }))
    expect(routes.home.path).toBe('/')
    expect(routes.item.path).toBe('/item/:id')
    expect(routes.item.props({ params: { id: 'i-1' } })).toEqual({ id: 'i-1' })
    expect(routes.item.meta).toEqual({
      section: 'database',
      entities: ['gallery', 'items', 'partners', 'countries', 'languages', 'dynasties', 'glossary', 'timelines', 'timeline_events'],
      refs: { id: 'items' },
    })
    expect(routes.timeline.path).toBe('/timeline')
    // The eleven standard pages are still there, under their own names.
    expect(routes.credits.props).toEqual({ bodyKey: 'carpets.credits.body' })
    expect(routes.partner.path).toBe('/partner/:id')
  })

  it("serves an exhibition's pages, legacy's theme address included, and its credits page given its body", () => {
    const routes = byName(standardRoutes('exhibition', { pages: true, creditsBody: 'waterInIslam.credits.body' }))
    for (const name of ['home', 'about', 'themes', 'theme', 'theme-gallery', 'item', 'related', 'timeline', 'credits']) {
      expect(routes[name], name).toBeTruthy()
    }
    expect(routes.theme.path).toBe('/theme/:id/:subtheme?/:image?')
    expect(routes['theme-gallery'].path).toBe('/theme/:id/gallery/:subtheme?')
    expect(routes.related.meta.entities).toContain('related_content')
    expect(routes.credits.props).toEqual({ bodyKey: 'waterInIslam.credits.body' })

    expect(byName(standardRoutes('exhibition', { pages: true })).credits).toBeUndefined()
  })

  it("defaults the partner-objects texts to the shared entries, a site's own still winning", () => {
    const shared = byName(standardRoutes('exhibition'))
    expect(shared['partner-objects'].props.texts).toEqual({
      emptyPartner: 'exhibition.partnerObjects.emptyPartner',
      emptyInstitution: 'exhibition.partnerObjects.emptyInstitution',
      institutionSummary: 'exhibition.partner.monumentsInExhibition',
      partnerProfileLabel: 'partner.action.partnerProfile',
      institutionProfileLabel: 'exhibition.partnerObjects.institutionProfile',
    })
    const own = byName(standardRoutes('exhibition', { partnerObjects: { emptyPartner: 'site.partnerObjects.emptyPartner' } }))
    expect(own['institution-monuments'].props.texts.emptyPartner).toBe('site.partnerObjects.emptyPartner')
    expect(own['institution-monuments'].props.texts.emptyInstitution).toBe('exhibition.partnerObjects.emptyInstitution')
  })
})

describe('galleryConfig', () => {
  const config = galleryConfig({
    datasetPackage: '@museumwnf/carpets-data',
    siteName: 'Carpets',
    origin: 'https://example.org/carpets',
    projectColors: { 'proj-a': 'mwnf-chip--DCA' },
    noticeProjects: ['proj-e'],
    creditsBody: 'carpets.credits.body',
  })

  it("holds the site's own values where the platform reads them", () => {
    expect(config.datasetPackage).toBe('@museumwnf/carpets-data')
    expect(config.site).toEqual({ origin: 'https://example.org/carpets' })
    expect(config.projectColors).toEqual({ 'proj-a': 'mwnf-chip--DCA' })
    expect(config.noticeProjects).toEqual(['proj-e'])
    expect(config.shell).toBe(dxa.GalleryShell)
  })

  it('turns My Collection on unless the site turns it off (inventory-app #2427)', () => {
    expect(config.features).toEqual({ entities: [], myCollection: true })
    const off = galleryConfig({ datasetPackage: '@museumwnf/carpets-data', siteName: 'Carpets', origin: 'https://example.org/carpets', myCollection: false })
    expect(off.features.myCollection).toBe(false)
    expect(exhibitionConfig({ datasetPackage: '@museumwnf/x-data', siteName: 'X', origin: 'https://example.org/x' }).features.myCollection).toBe(true)
    const offExhibition = exhibitionConfig({ datasetPackage: '@museumwnf/x-data', siteName: 'X', origin: 'https://example.org/x', myCollection: false })
    expect(offExhibition.features.myCollection).toBe(false)
  })

  it('declares every page, the family menu and the legacy redirects', () => {
    const routes = byName(config.extraViews)
    expect(routes.home && routes.item && routes.timeline && routes.credits).toBeTruthy()
    expect(config.navigation.links.map((link) => link.section).filter(Boolean)).toEqual(['about', 'collection', 'partners', 'timeline', 'credits'])
    expect(config.legacyRoutes.map((route) => route.path)).toEqual([
      '/database-item/:uid(.*)/:language',
      '/partner/:country/:id/:language',
      '/partner-objects/:country/:id/:page',
      '/timeline-gallery/:country/:start/:end/:page',
      '/error',
    ])
    expect(config.legacyRoutes[3].resolve({ country: 'eg', start: '900', end: 'any', page: '2' }))
      .toEqual({ name: 'timeline-gallery', query: { country: 'eg', from: '900', page: '2' } })
  })

  it("resolves legacy addresses from the site's fixed list alone when it gives one (pass 6, LP)", async () => {
    const fixed = galleryConfig({
      datasetPackage: '@museumwnf/carpets-data', siteName: 'Carpets', origin: 'https://example.org/carpets',
      legacyPaths: { items: { 'mwnf3/objects/dca/uk/mus31/19': 'item-1' }, partners: { 'uk/Mus31': 'partner-1' } },
    })
    const [item, partner, partnerObjects] = fixed.legacyRoutes
    expect(await item.resolve({ uid: 'mwnf3/objects/DCA/uk/Mus31/19' })).toEqual({ name: 'item', params: { id: 'item-1' } })
    expect(await item.resolve({ uid: 'mwnf3/objects/DCA/uk/Mus31/20' })).toBeNull()
    expect(await partner.resolve({ country: 'uk', id: 'Mus31' })).toEqual({ name: 'partner', params: { id: 'partner-1' } })
    expect(await partner.resolve({ country: 'uk', id: 'Mus99' })).toBeNull()
    expect(await partnerObjects.resolve({ country: 'uk', id: 'Mus31', page: '3' }))
      .toEqual({ name: 'partner-objects', params: { id: 'partner-1' }, query: { page: '3' } })
    expect(await partnerObjects.resolve({ country: 'uk', id: 'Mus31', page: '1' }))
      .toEqual({ name: 'partner-objects', params: { id: 'partner-1' }, query: {} })
  })

  it('resolves no legacy address without a fixed list, decoding nothing from the package (pass 10, N14)', async () => {
    const [item, partner, partnerObjects] = config.legacyRoutes
    expect(await item.resolve({ uid: 'mwnf3/objects/DCA/uk/Mus31/19' })).toBeNull()
    expect(await partner.resolve({ country: 'uk', id: 'Mus31' })).toBeNull()
    expect(await partnerObjects.resolve({ country: 'uk', id: 'Mus31', page: '2' })).toBeNull()
  })

  it("hands the site's fixed list to viewer-core, whose gallery facets read its tags (pass 6, N6)", () => {
    const legacyPaths = { items: {}, partners: {}, tags: { material_1a53: 'tag-1' } }
    const fixed = galleryConfig({ datasetPackage: '@museumwnf/carpets-data', siteName: 'Carpets', origin: 'https://example.org/carpets', legacyPaths })
    expect(fixed.legacyPaths).toBe(legacyPaths)
    expect(config.legacyPaths).toBeNull()
  })

  it("carries the site's chrome files, legacy's white mark, its menu placement and its social links", () => {
    const chrome = { '../theme/assets/logo.png': '/logo.png' }
    const homeLogos = [{ image: 'thematic_gallery/thg_logos/dga/1.jpg', href: 'https://iyog2022.org/', alt: 'glass.home.iyogLogo' }]
    const withChrome = galleryConfig({ datasetPackage: '@museumwnf/glass-data', siteName: 'Glass', origin: 'https://example.org/glass', chrome, homeLogos })
    expect(withChrome.chrome).toBe(chrome)
    expect(withChrome.homeLogos).toBe(homeLogos)
    expect(withChrome.brand.logo).toBe('logo.png')
    expect(config.chrome).toEqual({})
    expect(config.homeLogos).toEqual([])
    // Legacy put the menu under the banner on the home page only.
    expect(config.navigation.placement({ section: 'home' })).toBe('after-banner')
    expect(config.navigation.placement({ section: 'collection' })).toBe('before-banner')
    expect(config.navigation.socialLinks.map((link) => link.icon)).toEqual(['youtube', 'x', 'facebook', 'instagram', 'weibo', 'linkedin'])
  })
})

describe('exhibitionConfig', () => {
  const config = exhibitionConfig({
    datasetPackage: '@museumwnf/water-in-islam-data',
    siteName: 'Water in Islam',
    origin: 'https://example.org/water-in-islam',
    projectColors: { 'proj-a': 'mwnf-chip--EXH' },
    noticeProjects: [],
    creditsBody: 'waterInIslam.credits.body',
  })

  it("declares the exhibition's pages, its credits page, its shell and its institution redirects", () => {
    const routes = byName(config.extraViews)
    expect(routes.theme && routes.about && routes.related && routes.credits).toBeTruthy()
    expect(config.shell).toBe(dxa.ExhibitionShell)
    expect(config.legacyRoutes.map((route) => route.path)).toContain('/institution-monuments/:country/:id/:page')
  })

  it("carries the site's chrome files, legacy's black mark, the menu above the banner and the social links", () => {
    expect(config.chrome).toEqual({})
    expect(config.brand.logo).toBe('logo_black.png')
    expect(config.navigation.placement).toBe('before-banner')
    expect(config.navigation.socialLinks).toHaveLength(6)
  })

  it('offers the Timeline menu entry only when the exhibition has a chronology', () => {
    const timeline = config.navigation.links.find((link) => link.section === 'timeline')
    expect(typeof timeline.when).toBe('function')
  })

  it('buckets the sponsor logos by legacy category, the header category apart', () => {
    const t = (key) => key
    const groups = config.logos.sponsorGroups([
      { category_id: 0, alt: 'Header' },
      { category_id: 2, alt: 'B', display_order: 2 },
      { category_id: 1, alt: 'A' },
      { category_id: 2, alt: 'C', display_order: 1 },
      { category_id: 3, alt: 'hidden', visible: false },
    ], t)
    expect(groups.map((group) => group.title)).toEqual(['exhibition.sponsors.patronage', 'exhibition.sponsors.support'])
    expect(groups[1].sponsors.map((sponsor) => sponsor.name)).toEqual(['C', 'B'])
  })

  it("carries the site's own runtime only where it sets it, and no legacy redirects on request (inventory-app#2727)", () => {
    expect(config.exhibition).toEqual({})
    const own = exhibitionConfig({
      datasetPackage: '@museumwnf/pilot-data',
      siteName: 'Pilot',
      origin: 'https://example.org/pilot',
      creditsBody: 'pilot.credits.body',
      legacyRoutes: false,
      banner: { image: 'banner.jpg', item: 'item-1' },
      home: { item: 'item-2' },
      popup: false,
      timeline: 'site',
      hiddenPartners: ['partner-1'],
    })
    expect(own.legacyRoutes).toEqual([])
    expect(own.exhibition).toEqual({
      banner: { image: 'banner.jpg', item: 'item-1' },
      home: { item: 'item-2' },
      popup: false,
      timeline: 'site',
      hiddenPartners: ['partner-1'],
    })
  })

  it("resolves legacy addresses from the site's fixed list alone when it gives one, and carries it (pass 6)", async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const legacyPaths = {
      items: { 'mwnf3/objects/epm/eg/mus01/5': 'item-1' },
      partners: { 'eg/Mus01': 'partner-1', 'eg/Mon02': 'partner-2' },
      tags: { 42: 'tag-1' },
    }
    const fixed = exhibitionConfig({
      datasetPackage: '@museumwnf/water-in-islam-data', siteName: 'Water in Islam', origin: 'https://example.org/water-in-islam',
      legacyPaths,
    })
    // Not a runtime value: no unknown-option warning, nothing in `exhibition`.
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
    expect(fixed.exhibition).toEqual({})
    expect(fixed.legacyPaths).toBe(legacyPaths)
    expect(config.legacyPaths).toBeNull()
    const route = Object.fromEntries(fixed.legacyRoutes.map((r) => [r.path.split('/')[1], r]))
    expect(await route['database-item'].resolve({ uid: 'mwnf3/objects/EPM/eg/Mus01/5' })).toEqual({ name: 'item', params: { id: 'item-1' } })
    expect(await route['database-item'].resolve({ uid: 'mwnf3/objects/EPM/eg/Mus01/6' })).toBeNull()
    expect(await route.partner.resolve({ country: 'eg', id: 'Mus01' })).toEqual({ name: 'partner', params: { id: 'partner-1' } })
    expect(await route.partner.resolve({ country: 'eg', id: 'Mus99' })).toBeNull()
    expect(await route['partner-objects'].resolve({ country: 'eg', id: 'Mus01', page: '3' }))
      .toEqual({ name: 'partner-objects', params: { id: 'partner-1' }, query: { page: '3' } })
    expect(await route['partner-objects'].resolve({ country: 'eg', id: 'Mus01', page: '1' }))
      .toEqual({ name: 'partner-objects', params: { id: 'partner-1' }, query: {} })
    expect(await route['partner-objects'].resolve({ country: 'eg', id: 'Mus99', page: '1' })).toBeNull()
    expect(await route.institution.resolve({ country: 'eg', id: 'Mon02' })).toEqual({ name: 'institution', params: { id: 'partner-2' } })
    expect(await route.institution.resolve({ country: 'eg', id: 'Mon99' })).toBeNull()
    expect(await route['institution-monuments'].resolve({ country: 'eg', id: 'Mon02', page: '2' }))
      .toEqual({ name: 'institution-monuments', params: { id: 'partner-2' }, query: { page: '2' } })
    expect(await route['institution-monuments'].resolve({ country: 'eg', id: 'Mon99', page: '2' })).toBeNull()
  })

  it('resolves no legacy address without a fixed list: the package is never read for one', async () => {
    const route = Object.fromEntries(config.legacyRoutes.map((r) => [r.path.split('/')[1], r]))
    expect(await route['database-item'].resolve({ uid: 'mwnf3/objects/EPM/eg/Mus01/5' })).toBeNull()
    expect(await route.partner.resolve({ country: 'eg', id: 'Mus01' })).toBeNull()
    expect(await route.institution.resolve({ country: 'eg', id: 'Mon02' })).toBeNull()
  })

  it("names categories 3 and 4 as the site's locale does, else by the category's own name", () => {
    const own = { 'exhibition.sponsors.section3': 'In association with' }
    const t = (key) => own[key] ?? key
    const groups = config.logos.sponsorGroups([
      { category_id: 3, category: 'Footer 3', alt: 'A' },
      { category_id: 4, category: 'Footer 4', alt: 'B' },
    ], t)
    expect(groups.map((group) => group.title)).toEqual(['In association with', 'Footer 4'])
  })
})

describe('withLegacyTagOrder', () => {
  it("sorts a tag list as dxa-api's PHP sort(), capitals first, and leaves the countries alone", () => {
    const facets = withLegacyTagOrder({ country: { field: 'country_id' }, type: { field: 'type', sort: 'label' } })
    expect(facets.country).toEqual({ field: 'country_id' })
    const labels = ['Sleigh', 'SUV', 'Sedan Chair', 'Racing Car'].map((label) => ({ value: label, label }))
    expect(labels.sort(facets.type.sort).map((option) => option.label)).toEqual(['Racing Car', 'SUV', 'Sedan Chair', 'Sleigh'])
  })
})

describe('the family-only blocks (inventory-app#2055)', () => {
  it('live under /dxa only (the aliases went in 3.0.0, inventory-app#2058)', () => {
    for (const name of ['FeaturedPartners', 'SiblingGalleries', 'PopupLogo', 'PictureGallery', 'PictureNarrative']) {
      expect(dxa[name], name).toBeTruthy()
      expect(content[name], name).toBeUndefined()
    }
    expect(dxa.ItemDetailView).toBeTruthy()
    expect(views.RecordSheetView).toBeUndefined()
    expect(dxa.GalleryPartnerProfile).toBeUndefined()
    expect(dxa.ExhibitionPartnerProfile).toBeUndefined()
  })
})
