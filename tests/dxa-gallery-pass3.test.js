import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useSiteConfig } from '@museumwnf/viewer-core'
import { projectChips } from '../src/dxa/index.js'
import { partnerBadge } from '../src/dxa/partnerBadge.js'
import { recordHomeUrl, relatedHomeHref } from '../src/dxa/homeLinks.js'

// inventory-app pass 3: a gallery package names each project's tone itself,
// so the chip and the partner badge no longer read a legacy project code.

describe('projectChips with the package tone', () => {
  it("wears the tone's chip, whatever the home site says, and none for a null tone", () => {
    const manifest = {
      projects: {
        epm: { home_site: 'islamicart', tone: 'isl' },
        own: { home_site: null, tone: 'galleries' },
        exh: { home_site: 'the-hijaz-railway', tone: 'exh' },
        dca: { home_site: 'somewhere-new', tone: 'dca' },
        none: { home_site: 'somewhere-else', tone: null },
        older: { home_site: 'baroqueart' },
      },
    }
    expect(projectChips(manifest)).toEqual({
      epm: 'mwnf-chip--ISLandEPM',
      own: 'mwnf-chip--Galleries',
      exh: 'mwnf-chip--EXH',
      dca: 'mwnf-chip--DCA',
      older: 'mwnf-chip--DBA',
    })
  })
})

describe('partnerBadge with the package tone', () => {
  it("takes the own project's tone, and never reads the project's legacy key (pass 8, V4)", () => {
    const withTone = { own_project: { name: 'Explore', level: 'partner', tone: 'isl', backward_compatibility: 'mwnf3:projects:BAR' } }
    expect(partnerBadge(withTone)).toEqual({ name: 'Explore', status: 'gallery.partners.statusPartner', tone: 'isl' })
    const nullTone = { own_project: { name: 'Elsewhere', level: 'affiliate', tone: null } }
    expect(partnerBadge(nullTone).tone).toBe('')
    const older = { own_project: { name: 'Baroque', level: 'partner', backward_compatibility: 'mwnf3:projects:BAR' } }
    expect(partnerBadge(older).tone).toBe('')
    const olderExhibition = { own_project: { name: 'Hijaz', exhibition: true, backward_compatibility: 'mwnf3:projects:EXHIJAZ' } }
    expect(partnerBadge(olderExhibition).tone).toBe('')
  })
})

describe('item sheet home links', () => {
  const site = useSiteConfig()
  beforeEach(() => { site.site = { origin: 'https://example.org/ceramics' } })
  afterEach(() => { delete site.site })

  it("links the record's source_url, else none, when the package ships one", () => {
    expect(recordHomeUrl({ id: 'i', source_url: 'https://example.org/islamicart/#/item/i' }, { homeSite: 'baroqueart' }))
      .toBe('https://example.org/islamicart/#/item/i')
    expect(recordHomeUrl({ id: 'i', source_url: null }, { homeSite: 'baroqueart', siteKey: 'ceramics' })).toBeNull()
  })

  it("builds the address from the project's home site for an older package", () => {
    expect(recordHomeUrl({ id: 'i' }, { homeSite: 'islamicart', siteKey: 'ceramics' })).toBe('https://example.org/islamicart/#/item/i')
    expect(recordHomeUrl({ id: 'i' }, { homeSite: 'ceramics', siteKey: 'ceramics' })).toBeNull()
    expect(recordHomeUrl({ id: 'i' }, { homeSite: null, siteKey: 'ceramics' })).toBeNull()
  })

  it("links an outside related item's url, else builds it for an older package", () => {
    expect(relatedHomeHref({ id: 'r', url: 'https://example.org/glass/#/item/r' }, 'islamicart')).toBe('https://example.org/glass/#/item/r')
    expect(relatedHomeHref({ id: 'r', url: null }, 'islamicart')).toBe('')
    expect(relatedHomeHref({ id: 'r' }, 'islamicart')).toBe('https://example.org/islamicart/#/item/r')
    expect(relatedHomeHref({ id: 'r' }, null)).toBe('')
  })
})
