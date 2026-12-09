// The shared database search over the global search (inventory-app ADR 005,
// point 12; search pass 6). Islamic Art, Baroque Art, Sharing History and the
// search site all search the one index behind search.metanull.eu, with
// legacy's Database form: up to three rows of a text and a field, joined by
// AND or OR, a year range, a search language, filters by country, partner,
// dynasty and tag, and a scope (one site, a part of it, or all of MWNF).
//
// Plain JavaScript, no Vue and no viewer-core, so the package root, a
// website's tests and the search site can all import it. Every request is a
// `POST <api>/indexes/items/search`: the edge answers nothing else.

/** The searched item types. */
export const SEARCH_TYPES = ['object', 'monument', 'detail']

/**
 * Legacy's Database form fields (database.php), each the `texts.<language>.`
 * fields it searches; `keyword` searches every searchable field, as legacy's
 * keyword searched every column. Location also searches the country's name,
 * as legacy matched country names there.
 */
export const DATABASE_FIELDS = Object.freeze({
  keyword: null,
  name: ['name', 'names'],
  location: ['location', 'country'],
  provenance: ['provenance'],
  dynasty: ['dynasty'],
  patron: ['patron'],
  artist: ['artist'],
  material: ['materials'],
  other: ['description', 'short_description', 'history', 'type', 'holder', 'dates', 'production_place', 'tags'],
})

/** Each field's label in viewer-i18n's `catalogue` namespace. */
export const DATABASE_FIELD_LABELS = Object.freeze({
  keyword: 'catalogue.field.keywords',
  name: 'catalogue.field.name',
  location: 'catalogue.field.location',
  provenance: 'catalogue.field.provenance',
  dynasty: 'catalogue.facet.periodDynasty',
  patron: 'catalogue.field.patron',
  artist: 'catalogue.field.artist',
  material: 'catalogue.field.material',
  other: 'catalogue.field.other',
})

/** The tag categories a search can filter by, as the package's filters/ files name them. */
export const TAG_CATEGORIES = ['keyword', 'material', 'type', 'artist', 'dynasty', 'subject', 'theme']

/** The rows of the form. */
export const ROW_COUNT = 3

/** How many ids one row contributes to an AND or OR: the index's maxTotalHits. */
export const ROW_LIMIT = 1000

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const COUNTRY = /^[a-z]{3}$/
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const LANGUAGE = /^[a-z]{2}$/
const YEAR = /^-?\d{1,6}$/
const KEY = /^[a-z0-9-]{1,40}$/

const first = (value) => (Array.isArray(value) ? value[0] : value)
const text = (value) => (typeof first(value) === 'string' ? first(value) : '')
const year = (value) => {
  const v = text(value).trim()
  return YEAR.test(v) ? String(Number(v) || 0) : ''
}
const list = (value) => (Array.isArray(value) ? value : typeof value === 'string' && value ? value.split(',') : []).filter((v) => typeof v === 'string')

/**
 * The search a route's query asks for, every value checked against a closed
 * list or a pattern: anything else is dropped, never echoed.
 *
 *   q, in            the first row (in: a DATABASE_FIELDS key)
 *   q2, in2, op2     the second row and its join (AND | OR)
 *   q3, in3, op3     the third
 *   since, until     years
 *   searchlang       a package language
 *   country, partner, dynasty   one id each
 *   tags             tag ids, comma-separated
 *   site, type       the search site's site and type filters
 *   from             the site a visitor came from (the search site's way back)
 *   all              "1": search all of MWNF, not only this site
 *   opt              a site's widenings, comma-separated keys
 *
 * @param {Record<string, unknown>} query the router's `route.query`
 * @param {{ languages?: string[], sites?: Map<string, unknown> | Set<string>, options?: string[] }} [lists]
 */
export function parseDatabaseQuery(query = {}, { languages = [], sites, options = [] } = {}) {
  const rows = []
  for (let n = 1; n <= ROW_COUNT; n++) {
    const suffix = n === 1 ? '' : String(n)
    const field = text(query[`in${suffix}`])
    rows.push({
      q: text(query[`q${suffix}`]).slice(0, 200),
      field: Object.hasOwn(DATABASE_FIELDS, field) ? field : 'keyword',
      op: n === 1 ? 'AND' : text(query[`op${suffix}`]) === 'OR' ? 'OR' : 'AND',
    })
  }
  // ADR 009: the period is `from`/`to`, the site the visitor came from
  // `source` (the router reads the old since/until/from and replaces them).
  let since = year(query.from)
  let until = year(query.to)
  if (since && until && Number(since) > Number(until)) [since, until] = [until, since]
  const searchlang = text(query.searchlang)
  const site = text(query.site)
  const type = text(query.type)
  const source = text(query.source)
  const country = text(query.country)
  const partner = text(query.partner)
  const dynasty = text(query.dynasty)
  return {
    rows,
    since,
    until,
    searchlang: LANGUAGE.test(searchlang) && languages.includes(searchlang) ? searchlang : '',
    site: SLUG.test(site) && (!sites || sites.has(site)) ? site : '',
    type: SEARCH_TYPES.includes(type) ? type : '',
    source: SLUG.test(source) && (!sites || sites.has(source)) ? source : '',
    country: COUNTRY.test(country) ? country : '',
    partner: UUID.test(partner) ? partner : '',
    dynasty: UUID.test(dynasty) ? dynasty : '',
    tags: [...new Set(list(query.tags).filter((id) => UUID.test(id)))].slice(0, 10),
    all: text(query.all) === '1',
    options: [...new Set(list(query.opt).filter((key) => KEY.test(key) && options.includes(key)))],
  }
}

/**
 * The global database search's route keeps these filters' full UUIDs, which
 * its index filters on (ADR 009 names a record by its short id elsewhere):
 * `meta: { ..., queryRefs: DATABASE_QUERY_REFS }` on every route that draws it.
 */
export const DATABASE_QUERY_REFS = Object.freeze({ partner: null, dynasty: null, tags: null })

/** The query to put back in the address for a search: only what is set. */
export function toDatabaseQuery(search) {
  const out = {}
  search.rows.forEach((row, i) => {
    const suffix = i === 0 ? '' : String(i + 1)
    if (!row.q) return
    out[`q${suffix}`] = row.q
    if (row.field !== 'keyword') out[`in${suffix}`] = row.field
    if (i > 0 && row.op === 'OR') out[`op${suffix}`] = 'OR'
  })
  if (search.since) out.from = search.since
  if (search.until) out.to = search.until
  for (const key of ['searchlang', 'site', 'type', 'source', 'country', 'partner', 'dynasty']) if (search[key]) out[key] = search[key]
  if (search.tags.length) out.tags = search.tags.join(',')
  if (search.all) out.all = '1'
  if (search.options.length) out.opt = search.options.join(',')
  return out
}

/** Whether a search asks for anything: a row's text or a filter. */
export function isDatabaseSearch(search) {
  return search.rows.some((row) => row.q) || Boolean(search.country || search.partner || search.dynasty || search.tags.length || search.since || search.until || search.type || search.site)
}

/**
 * A site's scope, from its config: its slug, an optional default subset (a
 * filter the site's own search starts from: Islamic Art's project) and the
 * widenings a visitor can tick (Islamic Art's Exhibition Partner Museums),
 * each a filter added as an alternative to the default.
 *
 *   { site: 'islamicart',
 *     subset: 'project_id = "<ISL>"',
 *     options: [{ key: 'epm', label: '<text key>', filter: 'project_id = "<EPM>"' }] }
 *
 * @typedef {{ site?: string, subset?: string, options?: { key: string, label: string, filter: string }[] }} DatabaseScope
 */

/**
 * The Meilisearch filter of a search: an array of conditions joined by AND, a
 * nested array being an OR. Built only from checked values and the site's own
 * config.
 *
 * @param {ReturnType<typeof parseDatabaseQuery>} search
 * @param {DatabaseScope} [scope]
 * @returns {(string | string[])[]}
 */
export function databaseFilter(search, scope = {}) {
  const filters = []
  if (!search.all && scope.site) {
    filters.push(`sites.site = "${scope.site}"`)
    if (scope.subset) {
      const ticked = (scope.options ?? []).filter((o) => search.options.includes(o.key)).map((o) => o.filter)
      filters.push(ticked.length ? [scope.subset, ...ticked] : scope.subset)
    }
  }
  if (search.searchlang) filters.push(`languages = "${search.searchlang}"`)
  if (search.site) filters.push(`sites.site = "${search.site}"`)
  if (search.type) filters.push(`type = "${search.type}"`)
  // Legacy's year rule (database_results.php): the item's dates meet the range.
  if (search.since) filters.push(`date_to >= ${search.since}`)
  if (search.until) filters.push(`start_date <= ${search.until}`)
  if (search.country) filters.push(`country_id = "${search.country}"`)
  if (search.partner) filters.push(`partner_id = "${search.partner}"`)
  if (search.dynasty) filters.push(`dynasty_ids = "${search.dynasty}"`)
  for (const tag of search.tags) filters.push(`tag_ids = "${tag}"`)
  return filters
}

/**
 * The attributes a row searches, in every language of the package; null
 * searches every searchable attribute.
 *
 * @param {string} field a DATABASE_FIELDS key
 * @param {string[]} languages the package's languages
 */
export function fieldAttributes(field, languages) {
  const fields = DATABASE_FIELDS[field]
  if (!fields) return null
  return languages.flatMap((l) => fields.map((f) => `texts.${l}.${f}`))
}

async function post(api, body, { fetch: fetchImpl = fetch, signal } = {}) {
  const response = await fetchImpl(`${api}/indexes/items/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
  if (!response.ok) throw new Error(`search answered ${response.status}`)
  return response.json()
}

/**
 * The ids a search of several rows finds, in order: each row's ids (at most
 * ROW_LIMIT), joined left to right by AND (both) or OR (either), ordered by
 * the best ranking score any row gave them, then by id.
 */
async function rowIds(api, rows, base, { languages, locale, ...options }) {
  const results = await Promise.all(
    rows.map((row) => {
      const attributes = fieldAttributes(row.field, languages)
      return post(api, {
        q: row.q,
        limit: ROW_LIMIT,
        matchingStrategy: 'all',
        attributesToRetrieve: ['id'],
        showRankingScore: true,
        filter: base,
        ...(attributes ? { attributesToSearchOn: attributes } : {}),
        ...(locale ? { locales: [locale] } : {}),
      }, options)
    })
  )
  const scores = new Map()
  let ids = null
  results.forEach((result, i) => {
    const found = new Set()
    for (const hit of Array.isArray(result?.hits) ? result.hits : []) {
      if (typeof hit?.id !== 'string') continue
      found.add(hit.id)
      scores.set(hit.id, Math.max(scores.get(hit.id) ?? 0, Number(hit._rankingScore) || 0))
    }
    if (ids === null) ids = found
    else if (rows[i].op === 'OR') ids = new Set([...ids, ...found])
    else ids = new Set([...ids].filter((id) => found.has(id)))
  })
  return [...(ids ?? [])].sort((a, b) => scores.get(b) - scores.get(a) || (a < b ? -1 : a > b ? 1 : 0))
}

/**
 * One page of a database search.
 *
 * @param {string} api the edge's address, no trailing slash
 * @param {ReturnType<typeof parseDatabaseQuery>} search checked values
 * @param {{ offset?: number, limit?: number, scope?: DatabaseScope, languages?: string[], locales?: Record<string, string>,
 *   fetch?: typeof fetch, signal?: AbortSignal, cache?: Map<string, string[]> }} [options]
 *   languages: the package's; locales: each language's search locale (manifest language_details);
 *   cache: keeps a several-row search's ids between pages
 * @returns {Promise<{ hits: object[], total: number }>}
 */
export async function searchDatabase(api, search, { offset = 0, limit = 20, scope = {}, languages = [], locales = {}, fetch: fetchImpl, signal, cache } = {}) {
  const options = { fetch: fetchImpl, signal }
  const base = databaseFilter(search, scope)
  const rows = search.rows.filter((row) => row.q)
  const locale = search.searchlang ? locales[search.searchlang] : undefined
  if (rows.length <= 1) {
    const row = rows[0] ?? { q: '', field: 'keyword' }
    const attributes = fieldAttributes(row.field, languages)
    const result = await post(api, {
      q: row.q,
      offset,
      limit,
      matchingStrategy: 'all',
      filter: base,
      ...(attributes ? { attributesToSearchOn: attributes } : {}),
      ...(locale ? { locales: [locale] } : {}),
    }, options)
    return { hits: Array.isArray(result?.hits) ? result.hits : [], total: Number(result?.estimatedTotalHits ?? 0) }
  }
  // The first row's join is never read: rows join left to right from the second.
  rows[0] = { ...rows[0], op: 'AND' }
  const key = JSON.stringify([rows, base])
  let ids = cache?.get(key)
  if (!ids) {
    ids = await rowIds(api, rows, base, { languages, locale, ...options })
    cache?.clear()
    cache?.set(key, ids)
  }
  const page = ids.slice(offset, offset + limit)
  if (page.length === 0) return { hits: [], total: ids.length }
  const result = await post(api, { q: '', limit: page.length, filter: [`id IN [${page.map((id) => `"${id}"`).join(', ')}]`] }, options)
  const byId = new Map((Array.isArray(result?.hits) ? result.hits : []).map((hit) => [hit.id, hit]))
  return { hits: page.map((id) => byId.get(id)).filter(Boolean), total: ids.length }
}

/**
 * The most values the index returns for one facet (Meilisearch's
 * `maxValuesPerFacet`, left at its default by the items index's settings). A
 * facet returning this many may have been cut short.
 */
export const FACET_LIMIT = 100

const SITE_FACETS = { countries: 'country_id', partners: 'partner_id', dynasties: 'dynasty_ids', tags: 'tag_ids' }

/**
 * The filter values a site's own records carry (search pass 10, S13): for
 * each of countries, partners, dynasties and tags, a Map of id → how many of
 * the site's items have it, from the items whose `sites` name the site (the
 * search payload's site slugs). A list the index may have cut short (as many
 * values as FACET_LIMIT) is null: the caller then offers the whole list, as
 * before. Null for all four when the request fails.
 *
 * @param {string} api the edge's address
 * @param {string} site a site slug
 * @param {{ fetch?: typeof fetch, signal?: AbortSignal }} [options]
 * @returns {Promise<{ countries: Map<string, number> | null, partners: Map<string, number> | null, dynasties: Map<string, number> | null, tags: Map<string, number> | null }>}
 */
export async function siteFilterValues(api, site, options = {}) {
  const none = Object.fromEntries(Object.keys(SITE_FACETS).map((key) => [key, null]))
  if (!SLUG.test(site ?? '')) return none
  let result
  try {
    result = await post(api, { q: '', limit: 0, filter: [`sites.site = "${site}"`], facets: Object.values(SITE_FACETS) }, options)
  } catch {
    return none
  }
  const distribution = result?.facetDistribution
  if (!distribution || typeof distribution !== 'object') return none
  return Object.fromEntries(Object.entries(SITE_FACETS).map(([key, attribute]) => {
    const values = distribution[attribute]
    if (!values || typeof values !== 'object') return [key, null]
    const entries = Object.entries(values).filter(([, count]) => Number(count) > 0)
    return [key, entries.length >= FACET_LIMIT ? null : new Map(entries.map(([id, count]) => [id, Number(count)]))]
  }))
}

/**
 * A filter list narrowed to a site's own values (`siteFilterValues`), each
 * entry counting the site's items; the list as it is when the values are
 * unknown (null).
 *
 * @template {{ id: string, count?: number }} T
 * @param {T[]} list
 * @param {Map<string, number> | null} values
 * @returns {T[]}
 */
export function narrowToSite(list, values) {
  if (!values) return list
  return list.filter((entry) => values.has(entry.id)).map((entry) => ({ ...entry, count: values.get(entry.id) }))
}

/**
 * What a result shows in a language: the whole record in that language when
 * it has a name there, else in English, else in the first language that has
 * one (the platform's runtime fallback; the package chooses nothing).
 */
export function resultTexts(hit, language) {
  const texts = hit?.texts ?? {}
  const pick = texts[language]?.name ? language : texts.en?.name ? 'en' : (hit?.languages ?? []).find((l) => texts[l]?.name)
  const t = pick ? texts[pick] : null
  return {
    language: pick ?? language,
    name: t?.name ?? '',
    partner: t?.partner?.[0] ?? '',
    dates: t?.dates?.[0] ?? '',
    country: t?.country ?? '',
  }
}

/** A filter record's name in a language: that one, else English, else its first (the whole-record fallback). */
export function labelOf(entity, language) {
  const labels = entity?.labels ?? {}
  return labels[language] ?? labels.en ?? Object.values(labels)[0] ?? ''
}

/**
 * Text as the type-ahead compares it: lowercase, without accents, Arabic
 * diacritics and tatweel, its alef, ya and ta marbuta forms made one.
 */
export function foldText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ًͯ-ٰٟـ]/g, '')
    .replace(/[آأإٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .trim()
}

/**
 * The type-ahead's suggestions: the labels that hold what was typed, those
 * that start with it first, then those with a word that starts with it, each
 * group by how many items have it.
 *
 * @template {{ label: string, count: number }} T
 * @param {T[]} options
 * @param {string} typed
 * @param {number} [max]
 * @returns {T[]}
 */
export function suggest(options, typed, max = 10) {
  const q = foldText(typed)
  if (!q) return []
  const ranked = []
  for (const option of options) {
    const label = foldText(option.label)
    const at = label.indexOf(q)
    if (at < 0) continue
    const rank = at === 0 ? 0 : /[\s\-/(،,]/.test(label.charAt(at - 1)) ? 1 : 2
    ranked.push({ option, rank })
  }
  ranked.sort((a, b) => a.rank - b.rank || b.option.count - a.option.count || a.option.label.localeCompare(b.option.label))
  return ranked.slice(0, max).map((r) => r.option)
}

/** The global search's edge: it answers `POST /indexes/items/search` and `/health` only. */
export const GLOBAL_SEARCH_API = 'https://search.metanull.eu'

/**
 * Where the search site publishes its package's files for the other sites
 * (`<search site>/data/`): sites.json, manifest.json and filters/.
 */
export const GLOBAL_SEARCH_DATA_URL = 'https://museumwithnofrontiers.github.io/search/data/'

/**
 * Reads one of the search package's files from where the search site
 * publishes them, once per address.
 *
 * @param {string} dataUrl ends with `/`
 * @param {string} file e.g. `filters/entities.json`
 * @param {{ fetch?: typeof fetch, cache?: Map<string, Promise<unknown>> }} [options]
 */
export function searchDataFile(dataUrl, file, { fetch: fetchImpl = fetch, cache = DATA_CACHE } = {}) {
  const url = `${dataUrl}${file}`
  if (!cache.has(url)) {
    cache.set(
      url,
      fetchImpl(url).then((response) => {
        if (!response.ok) throw new Error(`${file}: ${response.status}`)
        return response.json()
      }).catch((error) => {
        cache.delete(url)
        throw error
      })
    )
  }
  return cache.get(url)
}

const DATA_CACHE = new Map()

/** A tag list's file in the package: `filters/tags-<language>-<category>.json`. */
export function tagListFile(language, category) {
  return LANGUAGE.test(language) && TAG_CATEGORIES.includes(category) ? `filters/tags-${language}-${category}.json` : null
}

/**
 * A result's links, own site first: a link to a page of this site is its
 * route (the site's router opens it); a link to another site is its address,
 * taken only when it is that site's origin from sites.json plus the route.
 *
 * @param {{ sites?: { site: string, path: string, name?: string, url?: string }[] }} hit
 * @param {Map<string, { origin: string, name: string }>} sites sites.json by slug
 * @param {string} [own] this site's slug
 * @returns {{ site: string, name: string, route: string | null, href: string | null }[]}
 */
export function resultLinks(hit, sites, own) {
  const out = []
  for (const link of Array.isArray(hit?.sites) ? hit.sites : []) {
    if (typeof link?.site !== 'string' || typeof link.path !== 'string' || !link.path.startsWith('/') || link.path.startsWith('//')) continue
    const site = sites.get(link.site)
    const name = typeof link.name === 'string' && link.name ? link.name : site?.name ?? link.site
    if (own && link.site === own) out.unshift({ site: link.site, name, route: link.path, href: null })
    else if (site) {
      const href = `${site.origin}/#${link.path}`
      if (link.url === undefined || link.url === href) out.push({ site: link.site, name, route: null, href })
    }
  }
  return out
}

/** sites.json's sites by slug, keeping only well-formed entries. */
export function sitesBySlug(sitesFile) {
  const index = new Map()
  for (const site of Array.isArray(sitesFile?.sites) ? sitesFile.sites : []) {
    if (typeof site?.slug !== 'string' || !SLUG.test(site.slug)) continue
    if (typeof site.origin !== 'string' || !/^https:\/\/[^/?#@\s]+(\/[^/?#\s]+)*$/.test(site.origin)) continue
    index.set(site.slug, site)
  }
  return index
}
