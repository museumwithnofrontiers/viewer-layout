import { describe, expect, it } from 'vitest'
import { highlightRecord, inventoryPictureForDay, recordWithPictureForDay } from '../src/standalone/chrome.js'
import { exhibitionCreditsOf, introductionOf, introHeaderOf, subtitleOf } from '../src/minisite/texts.js'

const A = '4c126e80-2567-5abd-9191-3d40f380e81f'
const B = '35beb34a-375b-5bd2-98d3-523a97e96b21'

describe('highlightRecord', () => {
  const byId = new Map([[A, { id: A }], [B, { id: B }]])
  const jan1 = new Date(2026, 0, 1)
  const jan2 = new Date(2026, 0, 2)

  it('reads a list of inventory ids by id, the day of the year picking the line', () => {
    expect(highlightRecord([A, B], { byId, date: jan1 })).toEqual({ id: A })
    expect(highlightRecord([A, B], { byId, date: jan2 })).toEqual({ id: B })
  })

  it('gives way to the next line when the package has no such record', () => {
    const missing = '00000000-0000-4000-8000-000000000000'
    expect(highlightRecord([missing, B], { byId, date: jan1 })).toEqual({ id: B })
    expect(highlightRecord([missing], { byId, date: jan1 })).toBeNull()
    expect(highlightRecord([], { byId })).toBeNull()
  })

  it("no longer reads legacy's home_items_img.txt lines", () => {
    expect(highlightRecord(['object;ISL;uk;Mus02;6;en*1'], { byId, date: jan1 })).toBeNull()
  })
})

describe('mini-site texts', () => {
  it('reads the introduction and the subtitle under their inventory names first', () => {
    expect(introductionOf({ introduction: 'Own', extra: { intro_text: 'Legacy' } })).toBe('Own')
    expect(introductionOf({ extra: { intro_text: 'Legacy' } })).toBe('Legacy')
    expect(introductionOf({})).toBe('')
    expect(subtitleOf({ subtitle: 'Own', extra: { subtitle: 'Legacy' } })).toBe('Own')
    expect(subtitleOf({ extra: { subtitle: 'Legacy' } })).toBe('Legacy')
    expect(subtitleOf(null)).toBe('')
  })

  it('reads the intro header and the exhibition credits under their own names first', () => {
    expect(introHeaderOf({ intro_header: 'Own', extra: { intro_header: 'Legacy' } })).toBe('Own')
    expect(introHeaderOf({ extra: { intro_header: 'Legacy' } })).toBe('Legacy')
    expect(exhibitionCreditsOf({ exhibition_credits: 'Own', extra: { exhibition_credits: 'Legacy' } })).toBe('Own')
    expect(exhibitionCreditsOf({ extra: { exhibition_credits: 'Legacy' } })).toBe('Legacy')
    expect(exhibitionCreditsOf({})).toBe('')
  })
})

describe('inventoryPictureForDay', () => {
  const records = new Map([
    [B, { id: B, images: [{ url: 'b.jpg' }] }],
    ['none', { id: 'none', images: [] }],
    [A, { id: A, images: [{ url: 'a.jpg' }, { url: 'a2.jpg' }] }],
  ])

  it('picks, by the day of the year, the first picture of the records that carry one, in id order', () => {
    expect(inventoryPictureForDay(records, new Date(2026, 0, 1))).toBe('b.jpg')
    expect(inventoryPictureForDay(records, new Date(2026, 0, 2))).toBe('a.jpg')
    expect(inventoryPictureForDay([...records.values()], new Date(2026, 0, 2))).toBe('a.jpg')
    expect(inventoryPictureForDay(new Map())).toBe('')
  })

  it('gives the record itself for a random highlight (list: random), the same all day', () => {
    expect(recordWithPictureForDay(records, new Date(2026, 0, 1))?.id).toBe(B)
    expect(recordWithPictureForDay(records, new Date(2026, 0, 1, 23, 59))?.id).toBe(B)
    expect(recordWithPictureForDay(records, new Date(2026, 0, 2))?.id).toBe(A)
    expect(recordWithPictureForDay([{ id: 'none', images: [] }])).toBeNull()
  })
})
