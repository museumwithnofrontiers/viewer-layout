// What the standalone family's chrome reads from a site's config, as plain
// functions: a value given per language, a picture given as a key of the
// site's chrome map, and the record legacy's home page shows on a given day.
import { useSiteConfig } from '@museumwnf/viewer-core'
import { chromeSource } from '../chrome.js'

/**
 * A picture a config names: a key of the site's chrome map (its files under
 * theme/assets/, src/chrome.js) or a URL. Null when the map has no such file.
 */
export function useChromePicture() {
  const config = useSiteConfig()
  return (value) => chromeSource(config.chrome, value)
}

/**
 * A value given once or per language (`{ en: …, ar: … }`): the one for
 * `language`, else the English one, else the first.
 */
export function byLanguage(value, language) {
  if (!value || typeof value === 'string') return value ?? ''
  return value[language] ?? value.en ?? Object.values(value)[0] ?? ''
}

/** The day of the year, 0 on the 1st of January: PHP's `date('z')`. */
export function dayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 1)
  return Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86400000)
}

/**
 * The entry of `list` for `date`: legacy's day-of-year pick
 * (`class.homepage_item.inc.php`), wrapping round a list shorter than the year.
 */
export function pickForDay(list, date = new Date()) {
  if (!list?.length) return null
  return list[dayOfYear(date) % list.length]
}

/**
 * The picture of the day taken from the package itself: of the records that
 * carry a picture (`records`, a Map or a list), in id order, the day's one, as
 * its first picture's address. '' when none carries a picture.
 */
export function inventoryPictureForDay(records, date = new Date()) {
  return recordWithPictureForDay(records, date)?.images[0].url ?? ''
}

/**
 * A record of the package taken at random, the same for the whole day: of the
 * records that carry a picture of their own (`records`, a Map or a list), in
 * id order, the day's one. Null when none carries a picture. The highlight's
 * `list: 'random'`: the inventory names no featured records, so a site shows
 * any of its own.
 */
export function recordWithPictureForDay(records, date = new Date()) {
  const list = [...(records?.values?.() ?? records ?? [])]
    .filter((record) => record?.images?.[0]?.url)
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return pickForDay(list, date)
}

/**
 * The record a highlight list of inventory ids shows on `date`: the day's
 * line (`pickForDay`), or, when the package does not carry its record, the
 * next line's, so the page never shows an empty highlight. Null when no line
 * has a record.
 */
export function highlightRecord(list, { byId, date = new Date() } = {}) {
  if (!list?.length) return null
  const start = dayOfYear(date) % list.length
  for (let step = 0; step < list.length; step++) {
    const found = byId?.get(String(list[(start + step) % list.length] ?? '').trim())
    if (found) return found
  }
  return null
}
