import { describe, expect, it } from 'vitest'
import { highlightRecord, namesRecordsById } from '../src/standalone/chrome.js'
import { introductionOf, subtitleOf } from '../src/minisite/texts.js'

const A = '4c126e80-2567-5abd-9191-3d40f380e81f'
const B = '35beb34a-375b-5bd2-98d3-523a97e96b21'

describe('highlightRecord', () => {
  const byId = new Map([[A, { id: A }], [B, { id: B }]])
  const jan1 = new Date(2026, 0, 1)
  const jan2 = new Date(2026, 0, 2)

  it('reads a list of inventory ids by id, the day of the year picking the line', () => {
    expect(namesRecordsById([A, B])).toBe(true)
    expect(highlightRecord([A, B], { byId, date: jan1 })).toEqual({ id: A })
    expect(highlightRecord([A, B], { byId, date: jan2 })).toEqual({ id: B })
  })

  it('gives way to the next line when the package has no such record', () => {
    const missing = '00000000-0000-4000-8000-000000000000'
    expect(highlightRecord([missing, B], { byId, date: jan1 })).toEqual({ id: B })
    expect(highlightRecord([missing], { byId, date: jan1 })).toBeNull()
    expect(highlightRecord([], { byId })).toBeNull()
  })

  it("still reads a list kept as legacy's lines, by legacy key", () => {
    const line = 'object;ISL;uk;Mus02;6;en*1'
    expect(namesRecordsById([line])).toBe(false)
    const byLegacyKey = new Map([['mwnf3:objects:ISL:uk:Mus02:6', { id: 'legacy' }]])
    expect(highlightRecord([line], { byId, byLegacyKey, date: jan1 })).toEqual({ id: 'legacy' })
    expect(highlightRecord([line], { byId, date: jan1 })).toBeNull()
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
})
