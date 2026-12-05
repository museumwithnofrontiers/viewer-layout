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
  const list = [...(records?.values?.() ?? records ?? [])]
    .filter((record) => record?.images?.[0]?.url)
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return pickForDay(list, date)?.images[0].url ?? ''
}

/**
 * A line of legacy's `home_items_img.txt` ("object;ISL;uk;Mus02;6;en*1": the
 * item's type, project, country, partner and number, a language, a picture
 * number) as the record's `backward_compatibility`
 * ("mwnf3:objects:ISL:uk:Mus02:6").
 */
export function legacyHomeItemKey(line) {
  const [type, ...rest] = String(line ?? '').split('*')[0].trim().split(';')
  if (!type || rest.length < 5) return ''
  return ['mwnf3', `${type}s`, ...rest.slice(0, rest.length - 1)].join(':')
}

/** An inventory id (a UUID), as a highlight list names a record in its own terms. */
const RECORD_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Whether every line of a highlight list names its record by its inventory id. */
export function namesRecordsById(list) {
  return (list ?? []).every((line) => RECORD_ID.test(String(line ?? '').trim()))
}

/**
 * The record a highlight list shows on `date`: the day's line (`pickForDay`),
 * or, when the package does not carry its record, the next line's, so the
 * page never shows an empty highlight. A line is the record's inventory id,
 * found in `byId`; or, in a list kept as legacy wrote it, a line of
 * `home_items_img.txt`, found by its legacy key in `byLegacyKey`. Null when
 * no line has a record.
 */
export function highlightRecord(list, { byId, byLegacyKey = null, date = new Date() } = {}) {
  if (!list?.length) return null
  const start = dayOfYear(date) % list.length
  for (let step = 0; step < list.length; step++) {
    const line = String(list[(start + step) % list.length] ?? '').trim()
    const found = RECORD_ID.test(line) ? byId?.get(line) : byLegacyKey?.get(legacyHomeItemKey(line))
    if (found) return found
  }
  return null
}
