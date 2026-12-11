import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createI18n } from '@museumwnf/viewer-core/i18n'
import {
  DATABASE_FIELDS, databaseFilter, fieldAttributes, foldText, isDatabaseSearch, labelOf, parseDatabaseQuery, resultLinks, resultTexts,
  FACET_LIMIT, narrowToSite, searchDatabase, siteFilterValues, sitesBySlug, suggest, tagListFile, toDatabaseQuery,
} from '../src/index.js'
import { StandaloneGlobalDatabaseSearch } from '../src/standalone/index.js'
import { layoutTexts } from './helpers.js'
import { settle } from './dxa/helpers.js'
// The visitor's language siteLink writes into a link. A website sets it
// through its router (connectLanguageToRouter); viewer-core does not export
// the setter, so the test reaches the module the component's siteLink reads
// (viewer-core is inlined by Vitest, so it is the same instance).
import { setAddressLanguage } from '../node_modules/@museumwnf/viewer-core/src/addresses.js'

// The global database search (search pass 6, inventory-app ADR 005 point 12):
// the query it reads from the address, the filter and requests it sends to the
// edge, and the form and results it draws.

const ISL = '61c122ac-ea86-5462-8bab-6b86138c49b2'
const EPM = '928f5e0d-53e3-5f53-b9c2-5af389c30dd4'
const TAG = 'f1111111-1111-5111-8111-111111111111'
const DYN = 'd1111111-1111-5111-8111-111111111111'
const PARTNER = 'a1111111-1111-5111-8111-111111111111'
const IA_SCOPE = { site: 'islamicart', subset: `project_id = "${ISL}"`, options: [{ key: 'epm', label: 'site.database.epm', filter: `project_id = "${EPM}"` }] }

describe('parseDatabaseQuery and toDatabaseQuery', () => {
  it('reads the rows, filters and scope from the address, dropping anything unchecked', () => {
    const search = parseDatabaseQuery(
      { q: 'bowl', in: 'material', q2: 'Cairo', in2: 'location', op2: 'OR', q3: 'x', in3: 'nonsense', from: '1500', to: '1200', searchlang: 'en',
        country: 'egy', partner: PARTNER, dynasty: 'not-a-uuid', tags: `${TAG},bad`, all: '1', opt: 'epm,other' },
      { languages: ['en', 'ar'], options: ['epm'] }
    )
    expect(search.rows).toEqual([
      { q: 'bowl', field: 'material', op: 'AND' },
      { q: 'Cairo', field: 'location', op: 'OR' },
      { q: 'x', field: 'keyword', op: 'AND' },
    ])
    expect(search).toMatchObject({ since: '1200', until: '1500', searchlang: 'en', country: 'egy', partner: PARTNER, dynasty: '', tags: [TAG], all: true, options: ['epm'] })
    expect(parseDatabaseQuery({ searchlang: 'xx', country: 'EGYPT' }, { languages: ['en'] })).toMatchObject({ searchlang: '', country: '' })
    // The way back names a site of sites.json only.
    const sites = new Set(['islamicart'])
    expect(parseDatabaseQuery({ source: 'islamicart' }, { sites })).toMatchObject({ source: 'islamicart' })
    expect(parseDatabaseQuery({ source: 'elsewhere' }, { sites })).toMatchObject({ source: '' })
    expect(parseDatabaseQuery({ source: 'https://evil.example' }, {})).toMatchObject({ source: '' })
    expect(toDatabaseQuery(parseDatabaseQuery({ q: 'a', source: 'islamicart' }, { sites }))).toEqual({ q: 'a', source: 'islamicart' })
  })

  it('writes back only what is set', () => {
    const search = parseDatabaseQuery({ q: 'bowl', q2: 'glass', in2: 'material', op2: 'OR', tags: TAG }, {})
    expect(toDatabaseQuery(search)).toEqual({ q: 'bowl', q2: 'glass', in2: 'material', op2: 'OR', tags: TAG })
    expect(isDatabaseSearch(parseDatabaseQuery({}, {}))).toBe(false)
    expect(isDatabaseSearch(parseDatabaseQuery({ country: 'egy' }, {}))).toBe(true)
  })
})

describe('databaseFilter', () => {
  const search = (query) => parseDatabaseQuery(query, { languages: ['en'], options: ['epm'] })

  it("limits a site's search to its own default subset, widened by the options ticked", () => {
    expect(databaseFilter(search({ q: 'a' }), IA_SCOPE)).toEqual(['sites.site = "islamicart"', `project_id = "${ISL}"`])
    expect(databaseFilter(search({ q: 'a', opt: 'epm' }), IA_SCOPE)).toEqual(['sites.site = "islamicart"', [`project_id = "${ISL}"`, `project_id = "${EPM}"`]])
  })

  it('searches all of MWNF when asked, and adds the filters by id with legacy\'s year rule', () => {
    expect(databaseFilter(search({ all: '1', from: '1200', to: '1300', country: 'egy', dynasty: DYN, tags: TAG, searchlang: 'en' }), IA_SCOPE)).toEqual([
      'languages = "en"', 'date_to >= 1200', 'start_date <= 1300', 'country_id = "egy"', `dynasty_ids = "${DYN}"`, `tag_ids = "${TAG}"`,
    ])
  })

  it('searches a field in every language of the package, and keyword everywhere', () => {
    expect(fieldAttributes('material', ['en', 'ar'])).toEqual(['texts.en.materials', 'texts.ar.materials'])
    expect(fieldAttributes('keyword', ['en'])).toBeNull()
    expect(DATABASE_FIELDS.other).not.toContain('keywords')
  })
})

describe('searchDatabase', () => {
  const response = (body) => ({ ok: true, json: async () => body })

  it('pages a one-row search in Meilisearch', async () => {
    const fetch = vi.fn(async () => response({ hits: [{ id: 'a' }], estimatedTotalHits: 41 }))
    const page = await searchDatabase('https://edge', parseDatabaseQuery({ q: 'bowl', in: 'name' }, {}), { languages: ['en'], fetch, offset: 20 })
    expect(page).toEqual({ hits: [{ id: 'a' }], total: 41 })
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe('https://edge/indexes/items/search')
    expect(JSON.parse(init.body)).toMatchObject({ q: 'bowl', offset: 20, limit: 20, attributesToSearchOn: ['texts.en.name', 'texts.en.names'] })
  })

  it('joins several rows left to right by their ids, then fetches the page by id', async () => {
    const rows = { bowl: ['a', 'b', 'c'], glass: ['b', 'c', 'd'], cairo: ['e'] }
    const fetch = vi.fn(async (url, init) => {
      const body = JSON.parse(init.body)
      if (body.q) return response({ hits: rows[body.q].map((id, i) => ({ id, _rankingScore: 1 - i / 10 })) })
      const ids = body.filter[0].match(/"[^"]+"/g).map((s) => s.slice(1, -1))
      return response({ hits: ids.map((id) => ({ id })) })
    })
    const cache = new Map()
    const search = parseDatabaseQuery({ q: 'bowl', q2: 'glass', q3: 'cairo', op3: 'OR' }, {})
    const page = await searchDatabase('https://edge', search, { fetch, cache, limit: 2 })
    expect(page.total).toBe(3)
    expect(page.hits.map((h) => h.id)).toEqual(['b', 'e'])
    const next = await searchDatabase('https://edge', search, { fetch, cache, limit: 2, offset: 2 })
    expect(next.hits.map((h) => h.id)).toEqual(['c'])
    // The rows' ids are asked for once, then kept between pages.
    expect(fetch.mock.calls.filter(([, init]) => JSON.parse(init.body).q).length).toBe(3)
  })
})

describe('results and type-ahead', () => {
  it("shows a result in the display language, else English, else its first language's record", () => {
    const hit = { languages: ['fr', 'en'], texts: { fr: { name: 'Bol', partner: ['Musée'] }, en: { name: 'Bowl', dates: ['12th c.'] } } }
    expect(resultTexts(hit, 'fr')).toMatchObject({ language: 'fr', name: 'Bol', partner: 'Musée' })
    expect(resultTexts(hit, 'ar')).toMatchObject({ language: 'en', name: 'Bowl', dates: '12th c.' })
    expect(labelOf({ labels: { fr: 'Égypte' } }, 'en')).toBe('Égypte')
  })

  it('links each result to its own site by route and to the others by their sites.json origin', () => {
    const sites = sitesBySlug({ sites: [{ slug: 'islamicart', origin: 'https://ia.example', name: 'IA' }, { slug: 'bad', origin: 'javascript:x' }, { slug: 'search', origin: 'https://s.example', name: 'S' }] })
    const hit = { sites: [{ site: 'search', path: '/item/1' }, { site: 'islamicart', path: '/objects/1' }, { site: 'bad', path: '/x' }, { site: 'islamicart', path: '//evil' }] }
    expect(resultLinks(hit, sites, 'islamicart')).toEqual([
      { site: 'islamicart', name: 'IA', route: '/objects/1', href: null },
      { site: 'search', name: 'S', route: null, href: 'https://s.example/#/item/1' },
    ])
  })

  it('suggests labels by what is typed, ignoring accents and Arabic letter forms', () => {
    const options = [{ label: 'Céramique', count: 3 }, { label: 'Lustre ceramic', count: 9 }, { label: 'إناء', count: 1 }]
    expect(suggest(options, 'cera').map((o) => o.label)).toEqual(['Céramique', 'Lustre ceramic'])
    expect(suggest(options, 'اناء').map((o) => o.label)).toEqual(['إناء'])
    expect(foldText(' Ça ')).toBe('ca')
    expect(tagListFile('en', 'material')).toBe('filters/tags-en-material.json')
    expect(tagListFile('en', '../x')).toBeNull()
  })
})

describe('siteFilterValues and narrowToSite (pass 10, S13)', () => {
  const response = (body) => ({ ok: true, json: async () => body })

  it("reads the site's own values from the index's facets, a list it may have cut short as unknown", async () => {
    const many = Object.fromEntries(Array.from({ length: FACET_LIMIT }, (_, i) => [`p${i}`, 1]))
    const fetch = vi.fn(async () => response({ hits: [], facetDistribution: { country_id: { egy: 3, pse: 0 }, dynasty_ids: {}, partner_id: many } }))
    const values = await siteFilterValues('https://edge', 'sharinghistory', { fetch })
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ q: '', limit: 0, filter: ['sites.site = "sharinghistory"'], facets: ['country_id', 'partner_id', 'dynasty_ids', 'tag_ids'] })
    expect(values.countries).toEqual(new Map([['egy', 3]]))
    expect(values.dynasties).toEqual(new Map())
    expect(values.partners).toBeNull()
    expect(values.tags).toBeNull()
  })

  it('knows nothing for a bad slug or a failed request', async () => {
    const none = { countries: null, partners: null, dynasties: null, tags: null }
    const fetch = vi.fn(async () => ({ ok: false, status: 503 }))
    expect(await siteFilterValues('https://edge', 'Bad Slug"', { fetch })).toEqual(none)
    expect(fetch).not.toHaveBeenCalled()
    expect(await siteFilterValues('https://edge', 'islamicart', { fetch })).toEqual(none)
  })

  it("narrows a list to the site's values with the site's counts, and keeps it whole when they are unknown", () => {
    const list = [{ id: 'egy', count: 9 }, { id: 'pse', count: 4 }]
    expect(narrowToSite(list, new Map([['egy', 3]]))).toEqual([{ id: 'egy', count: 3 }])
    expect(narrowToSite(list, null)).toBe(list)
  })
})

describe('StandaloneGlobalDatabaseSearch', () => {
  const texts = {
    ...layoutTexts,
    'catalogue.search.and': 'AND', 'catalogue.search.or': 'OR', 'catalogue.search.keywordOne': 'Keyword 1', 'catalogue.search.keywordTwo': 'Keyword 2',
    'catalogue.search.keywordThree': 'Keyword 3', 'catalogue.search.keywordPlaceholder': 'keyword…', 'catalogue.search.language': 'Search language',
    'catalogue.search.anyLanguage': 'Any', 'catalogue.search.overallDatabase': 'Search Overall MWNF Database', 'catalogue.search.newSearch': 'New search',
    'catalogue.search.unavailable': 'Unavailable', 'catalogue.facet.any': 'Any', 'catalogue.facet.country': 'Country', 'catalogue.facet.category': 'Category',
    'catalogue.facet.fromYear': 'From year', 'catalogue.facet.toYear': 'To year', 'catalogue.facet.periodDynasty': 'Period / Dynasty',
    'catalogue.facet.holdingInstitution': 'Holding institution', 'catalogue.facet.material': 'Material', 'catalogue.facet.type': 'Type',
    'catalogue.facet.artist': 'Artist', 'catalogue.facet.subject': 'Subject', 'catalogue.facet.theme': 'Theme', 'catalogue.filter.heading': 'Filter',
    'catalogue.field.keywords': 'Keyword(s)', 'catalogue.field.name': 'Name', 'catalogue.field.location': 'Location', 'catalogue.field.provenance': 'Provenance',
    'catalogue.field.patron': 'Patron', 'catalogue.field.artist': 'Artist', 'catalogue.field.material': 'Material', 'catalogue.field.other': 'Other',
    'catalogue.pagination.go': 'Go', 'catalogue.results.itemsFound': 'Items found', 'catalogue.results.noResultsSearch': 'No items match your search.',
    'catalogue.results.more': 'More results', 'catalogue.results.openIn': 'Open in', 'site.database.epm': 'Include <i>Explore</i>',
    'search.facet.site': 'Site', 'search.facet.allSites': 'All sites', 'search.facet.allTypes': 'All types', 'search.type.object': 'Object',
    'search.type.monument': 'Monument', 'search.type.detail': 'Detail', 'search.results.backTo': 'Back to',
  }
  let n = 0
  const files = {
    'manifest.json': { languages: ['en', 'ar'], language_details: [{ code: 'en', name: 'English', locale: 'eng' }, { code: 'ar', name: 'Arabic', locale: 'ara' }] },
    'sites.json': { sites: [{ slug: 'islamicart', origin: 'https://ia.example', name: 'Discover Islamic Art' }, { slug: 'search', origin: 'https://s.example', name: 'MWNF Search' }], filter_sites: ['islamicart', 'gone'] },
    'filters/entities.json': { countries: [{ id: 'egy', count: 2, labels: { en: 'Egypt' } }], partners: [{ id: PARTNER, count: 4, labels: { en: 'Museum of Islamic Art' } }], dynasties: [{ id: DYN, count: 1, labels: { en: 'Mamluk' } }] },
    'filters/tags-en-keyword.json': { tags: [{ id: TAG, label: 'Arabesque', count: 5 }] },
  }
  const searches = []
  // The site's own filter values the edge answers (search pass 10, S13): none
  // by default, so the whole lists are offered.
  const facetRequests = []
  let facetAnswer = {}
  // The sites a result links to, when a test names its own.
  let hitSites = null

  function stubFetch() {
    searches.length = 0
    facetRequests.length = 0
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      if (init?.method === 'POST' && JSON.parse(init.body).facets) {
        facetRequests.push(JSON.parse(init.body))
        return { ok: true, json: async () => facetAnswer }
      }
      if (init?.method === 'POST') {
        searches.push(JSON.parse(init.body))
        return { ok: true, json: async () => ({ hits: [{ id: 'x', type: 'object', picture: 'https://img.example/x.jpg', languages: ['en'], texts: { en: { name: '*Bowl* with birds', dates: ['1300'], country: 'Palestine' } }, sites: hitSites ?? [{ site: 'islamicart', path: '/objects/x' }, { site: 'search', path: '/item/x' }] }], estimatedTotalHits: 1 }) }
      }
      const file = Object.keys(files).find((f) => url.endsWith(`/${f}`))
      return file ? { ok: true, json: async () => files[file] } : { ok: false, status: 404 }
    }))
  }

  async function mountAt(query, props = { scope: IA_SCOPE }) {
    stubFetch()
    const i18n = createI18n({ locale: 'en', messages: { en: texts } })
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/database', component: { template: '<p />' } }, { path: '/objects/:id', component: { template: '<p />' } }] })
    await router.push({ path: '/database', query })
    await router.isReady()
    const wrapper = mount(StandaloneGlobalDatabaseSearch, {
      props: { ...props, api: 'https://edge', dataUrl: `https://data.example/${++n}/` },
      global: { plugins: [i18n, router] },
    })
    await settle(() => wrapper.find('.mwnf-gdb__country option + option').exists())
    return { wrapper, router }
  }

  afterEach(() => {
    vi.unstubAllGlobals()
    facetAnswer = {}
    hitSites = null
    setAddressLanguage(null)
  })

  it("offers only the site's own countries, dynasties and tags, the whole lists once all of MWNF is ticked (pass 10, S13)", async () => {
    const entities = files['filters/entities.json']
    const TAG2 = 'f2222222-2222-5222-8222-222222222222'
    files['filters/entities.json'] = { ...entities, countries: [...entities.countries, { id: 'pse', count: 9, labels: { en: 'Palestine' } }] }
    files['filters/tags-en-keyword.json'] = { tags: [{ id: TAG, label: 'Arabesque', count: 5 }, { id: TAG2, label: 'Arabic script', count: 7 }] }
    facetAnswer = { hits: [], facetDistribution: { country_id: { pse: 3 }, dynasty_ids: {}, partner_id: Object.fromEntries(Array.from({ length: 100 }, (_, i) => [`p${i}`, 1])), tag_ids: { [TAG2]: 2 } } }
    try {
      const { wrapper } = await mountAt({}, { scope: { site: 'sharinghistory' } })
      await settle(() => wrapper.find('.mwnf-gdb__country').findAll('option').length === 2 && !wrapper.find('.mwnf-gdb__dynasty').exists())
      expect(facetRequests[0]).toEqual({ q: '', limit: 0, filter: ['sites.site = "sharinghistory"'], facets: ['country_id', 'partner_id', 'dynasty_ids', 'tag_ids'] })
      expect(wrapper.find('.mwnf-gdb__country').findAll('option').map((o) => o.text())).toEqual(['Any', 'Palestine'])
      // No dynasty among the site's records: no dynasty filter.
      expect(wrapper.find('.mwnf-gdb__dynasty').exists()).toBe(false)
      // A list the index may have cut short (100 values) stays whole.
      await wrapper.find('.mwnf-gdb__partner input').setValue('islamic')
      expect(wrapper.find('.mwnf-gdb__partner .mwnf-gdb__suggestions').text()).toBe('Museum of Islamic Art (4)')
      // A tag the site's records lack is not suggested; the count is the site's.
      await settle(() => wrapper.find('.mwnf-gdb__tags input[type=search]').exists())
      await wrapper.find('.mwnf-gdb__tags input[type=search]').setValue('arab')
      await settle(() => wrapper.find('.mwnf-gdb__tags .mwnf-gdb__suggestions').exists())
      expect(wrapper.find('.mwnf-gdb__tags .mwnf-gdb__suggestions').text()).toBe('Arabic script (2)')
      await wrapper.find('.mwnf-gdb__all input').setValue(true)
      expect(wrapper.find('.mwnf-gdb__country').findAll('option').map((o) => o.text())).toEqual(['Any', 'Egypt', 'Palestine'])
      expect(wrapper.find('.mwnf-gdb__dynasty').findAll('option').map((o) => o.text())).toEqual(['Any', 'Mamluk'])
    } finally {
      files['filters/entities.json'] = entities
      files['filters/tags-en-keyword.json'] = { tags: [{ id: TAG, label: 'Arabesque', count: 5 }] }
    }
  })

  it("leaves a result's country out where the site's own rule names none (pass 10, S2)", async () => {
    const shown = await mountAt({ q: 'bowl' })
    await settle(() => shown.wrapper.find('.mwnf-gdb__result').exists())
    expect(shown.wrapper.find('.mwnf-gdb__country-name').text()).toBe('Palestine')
    const seen = []
    const namesCountry = (hit) => {
      seen.push(hit.id)
      return hit.id !== 'x'
    }
    const hidden = await mountAt({ q: 'bowl' }, { scope: IA_SCOPE, namesCountry })
    await settle(() => hidden.wrapper.find('.mwnf-gdb__result').exists())
    expect(hidden.wrapper.find('.mwnf-gdb__name').text()).toBe('Bowl with birds')
    expect(hidden.wrapper.find('.mwnf-gdb__country-name').exists()).toBe(false)
    expect(seen).toContain('x')
  })

  it("draws legacy's rows, the filters from the search site's files, the site's widening and the all-MWNF switch", async () => {
    const { wrapper } = await mountAt({})
    expect(wrapper.findAll('.mwnf-gdb__q')).toHaveLength(3)
    expect(wrapper.findAll('.mwnf-gdb__op')).toHaveLength(2)
    expect(wrapper.find('.mwnf-gdb__field').findAll('option').map((o) => o.text())).toEqual(['Keyword(s)', 'Name', 'Location', 'Provenance', 'Period / Dynasty', 'Patron', 'Artist', 'Material', 'Other'])
    expect(wrapper.find('.mwnf-gdb__country').findAll('option').map((o) => o.text())).toEqual(['Any', 'Egypt'])
    expect(wrapper.find('.mwnf-gdb__language').findAll('option').map((o) => o.text())).toEqual(['Any', 'English', 'Arabic'])
    expect(wrapper.find('.mwnf-gdb__option').html()).toContain('<i>Explore</i>')
    expect(wrapper.find('.mwnf-gdb__all').text()).toBe('Search Overall MWNF Database')
    expect(searches).toHaveLength(0)
  })

  it('writes the form to the address on Go, then searches and links each result', async () => {
    const { wrapper, router } = await mountAt({})
    await wrapper.findAll('.mwnf-gdb__q')[0].setValue(' bowl ')
    await wrapper.find('.mwnf-gdb__field').setValue('material')
    await wrapper.find('.mwnf-gdb__country select').setValue('egy')
    await wrapper.find('.mwnf-gdb__option input').setValue(true)
    await wrapper.find('form').trigger('submit')
    await settle(() => wrapper.find('.mwnf-gdb__result').exists())
    expect(router.currentRoute.value.query).toEqual({ q: 'bowl', in: 'material', country: 'egy', opt: 'epm' })
    expect(searches[0]).toMatchObject({
      q: 'bowl',
      attributesToSearchOn: ['texts.en.materials', 'texts.ar.materials'],
      filter: ['sites.site = "islamicart"', [`project_id = "${ISL}"`, `project_id = "${EPM}"`], 'country_id = "egy"'],
    })
    expect(wrapper.find('.mwnf-gdb__count').text()).toBe('Items found: 1')
    expect(wrapper.find('.mwnf-gdb__name').attributes('href')).toBe('/objects/x')
    // A name keeps its Markdown as written; the result renders it (S11).
    expect(wrapper.find('.mwnf-gdb__name').html()).toContain('<em>Bowl</em> with birds')
    expect(wrapper.find('.mwnf-gdb__links a').attributes('href')).toBe('https://s.example/#/item/x')
    // A site's own search shows no type, no site filter, no picture and no way back.
    expect(wrapper.find('.mwnf-gdb__type').exists()).toBe(false)
    expect(wrapper.find('.mwnf-gdb__picture').exists()).toBe(false)
  })

  it('on the search site (no scope): the type and site filters, the way back, the type and the picture', async () => {
    const { wrapper, router } = await mountAt({ q: 'bowl', source: 'islamicart', site: 'islamicart' }, { scope: {}, pictures: true })
    await settle(() => wrapper.find('.mwnf-gdb__result').exists())
    expect(wrapper.find('.mwnf-gdb__back a').attributes('href')).toBe('https://ia.example/#/')
    expect(wrapper.find('.mwnf-gdb__back').text()).toBe('Back to Discover Islamic Art')
    expect(wrapper.find('.mwnf-gdb__site').findAll('option').map((o) => o.text())).toEqual(['All sites', 'Discover Islamic Art'])
    expect(wrapper.find('.mwnf-gdb__type').findAll('option').map((o) => o.text())).toEqual(['All types', 'Object', 'Monument', 'Detail'])
    expect(wrapper.find('.mwnf-gdb__scope').exists()).toBe(false)
    expect(searches[0].filter).toEqual(['sites.site = "islamicart"'])
    expect(wrapper.find('.mwnf-gdb__type-name').text()).toBe('Object')
    expect(wrapper.find('.mwnf-gdb__picture').attributes('src')).toBe('https://img.example/x.jpg')
    expect(wrapper.find('.mwnf-gdb__name').attributes('href')).toBe('https://ia.example/#/objects/x')
    await wrapper.find('.mwnf-gdb__type select').setValue('monument')
    await wrapper.find('form').trigger('submit')
    await settle(() => router.currentRoute.value.query.type)
    expect(router.currentRoute.value.query).toEqual({ q: 'bowl', site: 'islamicart', type: 'monument', source: 'islamicart' })
  })

  it("links a result's main link and its \"Open in\" links in the visitor's language, the record by short id (ADR 009, inventory-app#3079)", async () => {
    const UUID = '5759d9cd-8272-5ef6-8d47-591a7af392bc'
    const sitesFile = files['sites.json']
    files['sites.json'] = { sites: [
      { slug: 'islamicart', origin: 'https://museumwithnofrontiers.github.io/islamicart', name: 'Discover Islamic Art' },
      { slug: 'baroqueart', origin: 'https://museumwithnofrontiers.github.io/baroqueart', name: 'Discover Baroque Art' },
      { slug: 'other', origin: 'https://other.example', name: 'Other' },
    ] }
    hitSites = [{ site: 'islamicart', path: `/item/${UUID}` }, { site: 'baroqueart', path: `/item/${UUID}` }, { site: 'other', path: `/item/${UUID}` }]
    setAddressLanguage('fr')
    try {
      const { wrapper } = await mountAt({ q: 'bowl' }, { scope: {} })
      await settle(() => wrapper.find('.mwnf-gdb__result').exists())
      expect(wrapper.find('.mwnf-gdb__name').attributes('href')).toBe('https://museumwithnofrontiers.github.io/islamicart/#/fr/item/7af392bc')
      // A link to an address that is not one of the sites is left as written.
      expect(wrapper.findAll('.mwnf-gdb__links a').map((a) => a.attributes('href'))).toEqual([
        'https://museumwithnofrontiers.github.io/baroqueart/#/fr/item/7af392bc',
        `https://other.example/#/item/${UUID}`,
      ])
    } finally {
      files['sites.json'] = sitesFile
    }
  })

  it('offers the partners and the tags of a category as a type-ahead', async () => {
    const { wrapper, router } = await mountAt({})
    await wrapper.find('.mwnf-gdb__partner input').setValue('islamic')
    expect(wrapper.find('.mwnf-gdb__partner .mwnf-gdb__suggestions').text()).toBe('Museum of Islamic Art (4)')
    await wrapper.find('.mwnf-gdb__partner .mwnf-gdb__suggestions button').trigger('click')
    await settle(() => wrapper.find('.mwnf-gdb__tags input[type=search]').exists())
    await wrapper.find('.mwnf-gdb__tags input[type=search]').setValue('arab')
    await settle(() => wrapper.find('.mwnf-gdb__tags .mwnf-gdb__suggestions').exists())
    await wrapper.find('.mwnf-gdb__tags .mwnf-gdb__suggestions button').trigger('click')
    expect(wrapper.find('.mwnf-gdb__tags .mwnf-gdb__chosen').text()).toContain('Arabesque')
    await wrapper.find('form').trigger('submit')
    await settle(() => searches.length > 0)
    expect(router.currentRoute.value.query).toEqual({ partner: PARTNER, tags: TAG })
    expect(searches[0].filter).toEqual(['sites.site = "islamicart"', `project_id = "${ISL}"`, `partner_id = "${PARTNER}"`, `tag_ids = "${TAG}"`])
  })

  it('searches all of MWNF from the address, and says when the search is unavailable', async () => {
    const { wrapper } = await mountAt({ q: 'bowl', all: '1' })
    await settle(() => searches.length > 0)
    expect(searches[0].filter).toEqual([])
    expect(wrapper.find('.mwnf-gdb__all input').element.checked).toBe(true)
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503 })))
    const failed = mount(StandaloneGlobalDatabaseSearch, {
      props: { scope: IA_SCOPE, dataUrl: `https://data.example/${++n}/` },
      global: { plugins: [createI18n({ locale: 'en', messages: { en: texts } }), createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: { template: '<p />' } }] })] },
    })
    await settle(() => failed.find('.mwnf-gdb__error').exists())
    expect(failed.find('.mwnf-gdb__error').text()).toBe('Unavailable')
  })
})
