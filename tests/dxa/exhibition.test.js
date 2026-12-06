import { beforeAll, describe, expect, it } from 'vitest'
import { shallowMount } from '@vue/test-utils'
import { loadEntities, useDataPackage } from '@museumwnf/viewer-core'
import ExhibitionSearchHowTo from '../../src/dxa/exhibition/SearchHowTo.vue'
import ExhibitionPartners from '../../src/dxa/exhibition/Partners.vue'
import PartnerDetail from '../../src/dxa/PartnerDetail.vue'
import { itemsLinkLabel, partnerDetail } from '../../src/dxa/exhibition/data.js'
import ExhibitionSearchResults from '../../src/dxa/exhibition/SearchResults.vue'
import ExhibitionTimelineResults from '../../src/dxa/exhibition/TimelineResults.vue'
import ExhibitionTimelineGallery from '../../src/dxa/exhibition/TimelineGallery.vue'
import ExhibitionCollectionResults from '../../src/dxa/exhibition/CollectionResults.vue'
import ExhibitionCollectionSearch from '../../src/dxa/exhibition/CollectionSearch.vue'
import ExhibitionPartnerObjects from '../../src/dxa/exhibition/PartnerObjects.vue'
import { themeSpec, aboutSpec } from '../../src/dxa/exhibition/themeSpecs.js'
import ExhibitionItemDetail from '../../src/dxa/exhibition/ItemDetail.vue'
import LegacyItemSheet from '../../src/dxa/LegacyItemSheet.vue'
import { mountPage, settle, sharedDxaTexts } from './helpers.js'

// The exhibition family's thin pages (epic inventory-app#1731, from
// the-use-of-colours-in-art/water-in-islam — byte-identical on
// `origin/main` 2026-09-20), mounted against the same fixture package as
// tests/dxa/gallery.test.js.

const partnerObjectsTexts = {
  emptyPartner: 'test.partnerObjects.emptyPartner',
  emptyInstitution: 'test.partnerObjects.emptyInstitution',
  institutionSummary: 'test.partner.monumentsInExhibition',
  partnerProfileLabel: 'test.partnerObjects.partnerProfile',
  institutionProfileLabel: 'test.partnerObjects.institutionProfile',
}

const texts = {
  ...sharedDxaTexts,
  'exhibition.partners.intro': 'Every museum and collection lending to this exhibition.',
  'exhibition.partner.noObjectsInExhibition': 'This partner holds nothing in this exhibition.',
  'exhibition.action.readMore': 'Read more',
  'exhibition.action.viewObjects': 'View objects',
  'exhibition.action.viewItems': 'View items',
  'exhibition.action.institutionHomepage': 'Institution homepage',
  'catalogue.results.seeDatabaseEntry': 'See database entry',
  'core.section.database': 'Database',
  'core.section.collection': 'Collection',
  'core.section.timeline': 'Timeline',
  'exhibition.collection.intro': 'Search this exhibition.',
  'exhibition.collection.selectCountry': 'Select Country',
  'exhibition.search.heading': 'Results of your search',
  'test.partnerObjects.emptyPartner': 'This partner holds nothing in this exhibition.',
  'test.partnerObjects.emptyInstitution': 'This institution holds nothing in this exhibition.',
  'test.partner.monumentsInExhibition': 'monument(s) in this exhibition',
  'test.partnerObjects.partnerProfile': 'Partner profile',
  'test.partnerObjects.institutionProfile': 'Institution profile',
}

beforeAll(async () => {
  await loadEntities(['items', 'partners', 'countries', 'tags', 'dynasties', 'exhibition', 'timelines', 'timeline_events'])
  const pkg = useDataPackage()
  await pkg.loadTranslations('items', 'en')
  await pkg.loadTranslations('partners', 'en')
})

describe('ExhibitionSearchHowTo', () => {
  it('renders the essay under a Back button', async () => {
    const { wrapper } = await mountPage(ExhibitionSearchHowTo, { messages: texts })
    expect(wrapper.text()).toContain('How the search operators work.')
    expect(wrapper.find('.mwnf-back-link__button').exists()).toBe(true)
  })
})

describe('ExhibitionPartners', () => {
  it('lists a partner with a working profile link', async () => {
    const { wrapper } = await mountPage(ExhibitionPartners, { messages: texts })
    await settle(() => wrapper.text().includes('Zed Museum'))
    expect(wrapper.html()).toContain('href="/partner/p1"')
  })

  // Legacy's PartnersPage since MWNF-653: the link names what the partner holds.
  it('names the items link by what the partner holds', async () => {
    const { wrapper } = await mountPage(ExhibitionPartners, { messages: texts })
    await settle(() => wrapper.text().includes('Zed Museum'))
    const row = wrapper.findAll('.mwnf-dxa-gallery-partners__partner').find((r) => r.text().includes('Zed Museum'))
    expect(row.find('.mwnf-dxa-gallery-partners__links').text()).toContain('View objects')
  })
})

describe('itemsLinkLabel', () => {
  it('reads View Objects, View Monuments, or View Items for both', () => {
    expect(itemsLinkLabel(['object'])).toBe('exhibition.action.viewObjects')
    expect(itemsLinkLabel([null])).toBe('exhibition.action.viewObjects')
    expect(itemsLinkLabel(new Set(['monument']))).toBe('exhibition.action.viewMonuments')
    expect(itemsLinkLabel(['monument', 'object'])).toBe('exhibition.action.viewItems')
    expect(itemsLinkLabel(undefined)).toBe('exhibition.action.viewObjects')
  })
})

// The exhibition's partner page: the family's shared PartnerDetail with its
// own half, as standardRoutes('exhibition') mounts it (inventory-app#2034).
describe('PartnerDetail (exhibition)', () => {
  it('renders the partner variant by default', async () => {
    const { wrapper } = await mountPage(PartnerDetail, {
      props: { id: 'p1', family: partnerDetail },
      route: '/partner/p1',
      messages: texts,
    })
    await settle(() => wrapper.text().includes('fixture'))
    expect(wrapper.text()).toContain('fixture')
    expect(wrapper.find('.mwnf-partner-panel__actions').text()).toContain('View objects')
  })

  it('heads the page with the partner name and "city, country"', async () => {
    const { wrapper } = await mountPage(PartnerDetail, {
      props: { id: 'p1', family: partnerDetail },
      route: '/partner/p1',
      messages: texts,
    })
    await settle(() => wrapper.text().includes('fixture'))
    // The shared PartnerPanel heads the page (inventory-app#2034).
    expect(wrapper.find('h1.mwnf-partner-panel__name').text()).toBe('Zed Museum')
    expect(wrapper.find('.mwnf-partner-panel__location').text()).toBe('Cairo, Egypt')
  })

  it('renders the institution variant with its own homepage label', async () => {
    const { wrapper } = await mountPage(PartnerDetail, {
      props: { id: 'p1', family: partnerDetail, variant: 'institution' },
      route: '/institution/p1',
      messages: texts,
    })
    await settle(() => wrapper.text().includes('fixture'))
    expect(wrapper.text()).toContain('fixture')
    expect(wrapper.find('h1.mwnf-partner-panel__name').text()).toBe('Zed Museum')
    // The institution's own homepage label, from the family's `labels.institution`.
    expect(wrapper.find('.mwnf-partner-panel__homepage').text()).toContain(texts['exhibition.action.institutionHomepage'])
  })
})

describe('ExhibitionSearchResults', () => {
  it('finds the fixture bowl by keyword', async () => {
    const { wrapper } = await mountPage(ExhibitionSearchResults, { route: '/search?q=bowl', messages: texts })
    await settle(() => wrapper.text().includes('Fixture'), 80)
    expect(wrapper.text()).toContain('Fixture')
  })
})

describe('ExhibitionTimelineResults', () => {
  it('mounts on the timeline-results route without error', async () => {
    const { wrapper } = await mountPage(ExhibitionTimelineResults, { route: '/timeline-results?country=eg', messages: texts })
    await settle(() => true, 5)
    expect(wrapper.exists()).toBe(true)
  })
})

describe('ExhibitionTimelineGallery', () => {
  it('mounts on the timeline gallery route', async () => {
    const { wrapper } = await mountPage(ExhibitionTimelineGallery, {
      route: '/timeline/gallery?country=eg&begin=900&end=950',
      messages: texts,
    })
    await settle(() => true, 5)
    expect(wrapper.exists()).toBe(true)
  })
})

describe('ExhibitionCollectionResults', () => {
  it('mounts on the collection-results route', async () => {
    const { wrapper } = await mountPage(ExhibitionCollectionResults, { route: '/collection-results', messages: texts })
    await settle(() => true, 5)
    expect(wrapper.exists()).toBe(true)
  })
})

describe('ExhibitionCollectionSearch', () => {
  it('renders the collection entrance intro and country facet', async () => {
    const { wrapper } = await mountPage(ExhibitionCollectionSearch, { messages: texts })
    await settle(() => true, 5)
    expect(wrapper.text()).toContain('Search this exhibition.')
    expect(wrapper.text()).toContain('Select Country')
  })
})

describe('ExhibitionPartnerObjects', () => {
  it("names the partner from its first record and links its profile, with no count, as legacy's page", async () => {
    const { wrapper } = await mountPage(ExhibitionPartnerObjects, {
      props: { texts: partnerObjectsTexts },
      route: '/partner/p1/objects',
      messages: texts,
    })
    await settle(() => wrapper.text().includes('Zed Museum'))
    expect(wrapper.text()).toContain('Zed Museum')
    expect(wrapper.text()).not.toContain('object(s) in this site')
    expect(wrapper.text()).toContain('Partner profile')
    expect(wrapper.html()).toContain('href="/partner/p1"')
  })

  it("links an institution's own profile", async () => {
    const { wrapper } = await mountPage(ExhibitionPartnerObjects, {
      props: { variant: 'institution', texts: partnerObjectsTexts },
      route: '/institution/p1/monuments',
      messages: texts,
    })
    await settle(() => wrapper.text().includes('Zed Museum'))
    expect(wrapper.text()).not.toContain('monument(s) in this exhibition')
    expect(wrapper.text()).toContain('Institution profile')
  })

  it('renders config.partnerObjects.emptyPartner when the partner holds nothing', async () => {
    const { wrapper } = await mountPage(ExhibitionPartnerObjects, {
      props: { texts: partnerObjectsTexts },
      route: '/partner/p3/objects',
      messages: texts,
    })
    await settle(() => wrapper.text().includes('Damascus Museum'))
    expect(wrapper.text()).toContain('This partner holds nothing in this exhibition.')
  })
})

describe('the theme page specs', () => {
  // EssayView defaults to the shared entries; the exhibitions keep their own
  // wording for the two texts that name a theme, and read the shared
  // Previous/Next, which say the same.
  it("keep the exhibitions' own strip label and panel link, and the shared Previous/Next", () => {
    for (const spec of [themeSpec, aboutSpec]) {
      expect(spec.inThisTheme).toBe('exhibition.theme.inThisTheme')
      expect(spec.seeAll).toBe('exhibition.theme.seeAllInTheme')
      expect(spec.previous).toBeUndefined()
      expect(spec.next).toBeUndefined()
    }
  })

  it("keeps the About page's pictures and drops only its tour, as legacy's About page did", () => {
    expect(aboutSpec.about()).toBe(true)
    expect(aboutSpec.aboutKeeps).toEqual(['panel'])
    expect(themeSpec.about()).toBe(false)
  })
})
describe('ExhibitionItemDetail', () => {
  // Legacy's exhibition sheet drew its related objects as the galleries' do,
  // 64px thumbnails with a tooltip beside them; without the word the sidebar
  // fell back to the results' tile grid, whose hover card does not fit its
  // column.
  it("draws legacy's Related Objects in the exhibition's word", () => {
    const wrapper = shallowMount(ExhibitionItemDetail, { props: { id: 'o1' } })
    expect(wrapper.findComponent(LegacyItemSheet).props('words').relatedObjects).toBe('exhibition.related.objects')
  })
})

// A theme is filtered by its own id; a legacy theme number in an old link is
// read through the site's own fixed list (pass 8, X19/V8), never from the
// theme's legacy key.
describe('the theme filter', () => {
  it('keys a theme on its own id', async () => {
    const { themeValue } = await import('../../src/dxa/exhibition/themeFilter.js')
    expect(themeValue({ id: 'n-1', backward_compatibility: 'mwnf3:thg_theme:50:3' })).toBe('n-1')
    expect(themeValue(null)).toBe('')
  })

  it("reads a legacy theme number through the site's legacyPaths.themes", async () => {
    const { useSiteConfig } = await import('@museumwnf/viewer-core')
    const { canonicalTheme } = await import('../../src/dxa/exhibition/themeFilter.js')
    const site = useSiteConfig()
    const before = site.legacyPaths
    site.legacyPaths = { themes: { 3: 'n-1' } }
    expect(canonicalTheme('3')).toBe('n-1')
    expect(canonicalTheme('n-1')).toBe('n-1')
    expect(canonicalTheme('99')).toBe('99')
    expect(canonicalTheme('')).toBe('')
    site.legacyPaths = null
    expect(canonicalTheme('3')).toBe('3')
    site.legacyPaths = before
  })
})
