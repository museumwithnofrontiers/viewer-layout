import { describe, expect, it } from 'vitest'
import { entityRef } from '@museumwnf/viewer-core'
import RelatedContent from '../../src/dxa/exhibition/RelatedContent.vue'
import { mountPage, sharedDxaTexts } from './helpers.js'

// The exhibition's related content keys its entries by their place in their
// category, never by a legacy field: the bibliography text blocks ship
// without `legacy_id` (inventory-app #2978, pass 10).

describe('exhibition RelatedContent', () => {
  it('draws every entry of a category, none carrying a legacy id', async () => {
    entityRef('related_content').value = [
      { id: 'r1', kind: 'text', category_id: 1, display_order: 0, texts: { en: 'Author A, *Book one*, 1990.' } },
      { id: 'r2', kind: 'text', category_id: 1, display_order: 0, texts: { en: 'Author B, Book two, 2001.' } },
      { id: 'r3', kind: 'link', category_id: 4, display_order: 1, url: 'https://example.org/', titles: { en: 'A link' } },
    ]
    const { wrapper } = await mountPage(RelatedContent, {
      messages: {
        ...sharedDxaTexts,
        'exhibition.relatedCategory.furtherReading': 'Further Reading',
        'exhibition.relatedCategory.otherContent': 'Other Related Content',
      },
    })
    const categories = wrapper.findAll('.mwnf-dxa-related-page__category')
    expect(categories.map((c) => c.find('.mwnf-dxa-related-page__heading').text())).toEqual(['Further Reading', 'Other Related Content'])
    const entries = categories[0].findAll('.mwnf-dxa-related-page__entry')
    expect(entries.map((e) => e.text())).toEqual(['Author A, Book one, 1990.', 'Author B, Book two, 2001.'])
    expect(categories[1].find('a').attributes('href')).toBe('https://example.org/')
  })
})
