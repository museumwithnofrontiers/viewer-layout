import { describe, expect, it } from 'vitest'
import { placeHref } from '../../src/dxa/placeHref.js'

describe('placeHref (the item sheet\'s "On display in" links)', () => {
  it("links to the item's page the package ships, else the page's address, else the legacy host", () => {
    expect(placeHref({ item_url: 'https://a.example.org/#/item/1', url: 'https://a.example.org/', legacy_host: 'https://old.example.org' }))
      .toBe('https://a.example.org/#/item/1')
    expect(placeHref({ url: 'https://b.example.org/#/theme/2', legacy_host: 'https://old.example.org' })).toBe('https://b.example.org/#/theme/2')
    expect(placeHref({ item_url: null, url: null, legacy_host: 'https://old.example.org' })).toBe('https://old.example.org')
    expect(placeHref({ name: 'Pending' })).toBe('')
    expect(placeHref(null)).toBe('')
  })
})
