<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { mdInline, siteAddress, siteLink, useI18n } from '@museumwnf/viewer-core'
import {
  DATABASE_FIELDS, DATABASE_FIELD_LABELS, GLOBAL_SEARCH_API, GLOBAL_SEARCH_DATA_URL, ROW_COUNT, SEARCH_TYPES, TAG_CATEGORIES,
  isDatabaseSearch, labelOf, narrowToSite, parseDatabaseQuery, resultLinks, resultTexts, searchDataFile, searchDatabase,
  siteFilterValues, sitesBySlug, suggest, tagListFile, toDatabaseQuery,
} from '../search/globalDatabase.js'

// The global database search (search pass 6, inventory-app ADR 005 point 12):
// legacy's Database form over the one index behind search.metanull.eu. Three
// rows of a text and a field joined by AND or OR, a year range, a search
// language, filters by country, partner, dynasty and tag (each tag category a
// type-ahead), the site's scope with its widenings and the "search all MWNF"
// switch, then the results with a link to every site that shows each item.
//
// The search lives in the address (`parseDatabaseQuery` lists the keys), so a
// result list can be shared and the back button returns to it. The filter
// labels, the site list and the languages come from the search site's own
// copy of its package (`dataUrl`), never from this site's package.
//
//   scope: { site, subset?, options?: [{ key, label (a text key of the site), filter }] }
//          without `site` (the search site) there is no scope and no switch
//   pageSize: results per "More results"
//   pictures: show each result's picture (the search site)
//   namesCountry: (hit) => boolean, a site's own rule for whether a result
//          names its country (Islamic Art names none for its Jerusalem
//          records, search pass 10, S2); every result names it without one
//
// A scoped site's form offers only the countries, partners, dynasties and tags
// its own records carry (`siteFilterValues`, search pass 10, S13), the whole
// lists again once "search all MWNF" is ticked. A list the index may have cut
// short stays whole.
//
// Without a scope (the search site) the form also offers the type and the
// site filters (sites.json's filter_sites), each result names its type, and
// an address's `from` (the site the visitor came from) gives a link back.
// Those use viewer-i18n's `search` texts, which the search bundle carries.
const props = defineProps({
  scope: { type: Object, default: () => ({}) },
  pictures: { type: Boolean, default: false },
  api: { type: String, default: GLOBAL_SEARCH_API },
  dataUrl: { type: String, default: GLOBAL_SEARCH_DATA_URL },
  pageSize: { type: Number, default: 20 },
  namesCountry: { type: Function, default: null },
})

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()

const manifest = ref(null)
const sites = ref(new Map())
const filterSites = ref([])
const entities = ref({ countries: [], partners: [], dynasties: [] })
// The site's own filter values (null: unknown, or the search site).
const siteValues = ref(null)
const status = ref('idle')
const hits = ref([])
const total = ref(0)
const cache = new Map()
let controller = null

const languages = computed(() => manifest.value?.languages ?? [])
const locales = computed(() => Object.fromEntries((manifest.value?.language_details ?? []).filter((l) => l.locale).map((l) => [l.code, l.locale])))
const languageNames = computed(() => Object.fromEntries((manifest.value?.language_details ?? []).map((l) => [l.code, l.name])))
const options = computed(() => (props.scope.options ?? []).filter((o) => o?.key && o.label && o.filter))
const search = computed(() => parseDatabaseQuery(route.query, {
  languages: languages.value, sites: manifest.value ? sites.value : undefined, options: options.value.map((o) => o.key),
}))
const unscoped = computed(() => !props.scope.site)
const typeLabels = { object: 'search.type.object', monument: 'search.type.monument', detail: 'search.type.detail' }
const back = computed(() => {
  const site = unscoped.value ? sites.value.get(search.value.source) : null
  return site ? { name: site.name, href: siteAddress({ base: site.origin, path: '/' }, {}) } : null
})
const fieldKeys = Object.keys(DATABASE_FIELDS)
const rowLabels = ['catalogue.search.keywordOne', 'catalogue.search.keywordTwo', 'catalogue.search.keywordThree']
const CATEGORY_LABELS = {
  keyword: 'catalogue.field.keywords', material: 'catalogue.facet.material', type: 'catalogue.facet.type', artist: 'catalogue.facet.artist',
  dynasty: 'catalogue.facet.periodDynasty', subject: 'catalogue.facet.subject', theme: 'catalogue.facet.theme',
}

// The form's own copy, sent to the address on Go.
const form = reactive({ rows: [], since: '', until: '', searchlang: '', site: '', type: '', source: '', country: '', partner: '', dynasty: '', tags: [], all: false, options: [] })
const chosenTags = ref(new Map())
function fill(s) {
  Object.assign(form, { ...s, rows: s.rows.map((row) => ({ ...row })), tags: [...s.tags], options: [...s.options] })
}
watch(search, fill, { immediate: true })

const byLabel = (language) => (a, b) => labelOf(a, language).localeCompare(labelOf(b, language), language)
/** A filter list, narrowed to the site's own values unless all of MWNF is searched. */
const offered = (list, key) => (form.all ? list : narrowToSite(list, siteValues.value?.[key] ?? null))
const countries = computed(() => [...offered(entities.value.countries, 'countries')].sort(byLabel(locale.value)))
const dynasties = computed(() => [...offered(entities.value.dynasties, 'dynasties')].sort(byLabel(locale.value)))
const partners = computed(() => offered(entities.value.partners, 'partners').map((p) => ({ id: p.id, label: labelOf(p, locale.value), count: p.count })))

// The partner type-ahead.
const partnerText = ref('')
const partnerSuggestions = computed(() => suggest(partners.value, partnerText.value))
const partnerLabel = computed(() => partners.value.find((p) => p.id === form.partner)?.label ?? '')
function choosePartner(p) {
  form.partner = p.id
  partnerText.value = ''
}

// The tag type-ahead: a category, then what is typed, over the category's list
// in the display language (else English: a list missing there falls back).
const category = ref(TAG_CATEGORIES[0])
const tagText = ref('')
const tagList = ref([])
async function loadTags() {
  tagList.value = []
  for (const language of [...new Set([locale.value, 'en'])]) {
    const file = tagListFile(language, category.value)
    if (!file) continue
    try {
      tagList.value = (await searchDataFile(props.dataUrl, file)).tags ?? []
      return
    } catch {
      // No list in that language: try the next.
    }
  }
}
watch([category, locale], loadTags)
const tagSuggestions = computed(() => suggest(offered(tagList.value, 'tags').filter((tag) => !form.tags.includes(tag.id)), tagText.value))
function chooseTag(tag) {
  if (form.tags.length >= 10) return
  form.tags.push(tag.id)
  chosenTags.value.set(tag.id, tag.label)
  tagText.value = ''
}
function dropTag(id) {
  form.tags = form.tags.filter((tag) => tag !== id)
}
const tagLabel = (id) => chosenTags.value.get(id) ?? id

async function start() {
  try {
    const [m, s, e] = await Promise.all(['manifest.json', 'sites.json', 'filters/entities.json'].map((file) => searchDataFile(props.dataUrl, file)))
    manifest.value = m
    sites.value = sitesBySlug(s)
    filterSites.value = (Array.isArray(s?.filter_sites) ? s.filter_sites : []).filter((slug) => sites.value.has(slug)).map((slug) => sites.value.get(slug))
    entities.value = { countries: e.countries ?? [], partners: e.partners ?? [], dynasties: e.dynasties ?? [] }
    loadTags()
    if (props.scope.site) siteFilterValues(props.api, props.scope.site).then((values) => { siteValues.value = values })
  } catch {
    status.value = 'error'
  }
}
start()

async function run(offset) {
  controller?.abort()
  controller = new AbortController()
  status.value = 'loading'
  try {
    const page = await searchDatabase(props.api, search.value, {
      offset, limit: props.pageSize, scope: { ...props.scope, options: options.value }, languages: languages.value, locales: locales.value,
      signal: controller.signal, cache,
    })
    hits.value = offset ? [...hits.value, ...page.hits] : page.hits
    total.value = page.total
    status.value = 'done'
  } catch (error) {
    if (error?.name !== 'AbortError') status.value = 'error'
  }
}
watch([search, manifest], () => {
  hits.value = []
  total.value = 0
  if (manifest.value && isDatabaseSearch(search.value)) run(0)
  else if (manifest.value) status.value = 'idle'
}, { immediate: true })
onBeforeUnmount(() => controller?.abort())

function go() {
  const next = { ...form, rows: form.rows.map((row) => ({ ...row, q: row.q.trim() })) }
  router.push({ path: route.path, query: toDatabaseQuery(next) })
}
function reset() {
  router.push({ path: route.path, query: {} })
}

/** A result's texts, its country left out where the site's own rule names none. */
function shownTexts(hit) {
  const texts = resultTexts(hit, locale.value)
  return props.namesCountry && !props.namesCountry(hit) ? { ...texts, country: '' } : texts
}
const results = computed(() => hits.value.map((hit) => ({
  id: hit.id,
  texts: shownTexts(hit),
  type: typeLabels[hit.type] ?? '',
  picture: props.pictures && typeof hit.picture === 'string' && hit.picture.startsWith('https://') ? hit.picture : '',
  links: resultLinks(hit, sites.value, props.scope.site),
})))
const more = computed(() => status.value === 'done' && hits.value.length < total.value)
</script>

<template>
  <section class="mwnf-gdb">
    <p v-if="back" class="mwnf-gdb__back"><a :href="siteLink(back.href)">{{ t('search.results.backTo') }} {{ back.name }}</a></p>
    <form class="mwnf-gdb__form" @submit.prevent="go">
      <fieldset class="mwnf-gdb__rows">
        <div v-for="(row, index) in form.rows.slice(0, ROW_COUNT)" :key="index" class="mwnf-gdb__row">
          <select v-if="index" v-model="row.op" class="mwnf-gdb__op" :aria-label="`${t('catalogue.search.and')} / ${t('catalogue.search.or')}`">
            <option value="AND">{{ t('catalogue.search.and') }}</option>
            <option value="OR">{{ t('catalogue.search.or') }}</option>
          </select>
          <input v-model="row.q" type="search" class="mwnf-gdb__q" maxlength="200" :aria-label="t(rowLabels[index])" :placeholder="t('catalogue.search.keywordPlaceholder')" />
          <select v-model="row.field" class="mwnf-gdb__field" :aria-label="t('catalogue.facet.category')">
            <option v-for="field in fieldKeys" :key="field" :value="field">{{ t(DATABASE_FIELD_LABELS[field]) }}</option>
          </select>
        </div>
      </fieldset>

      <fieldset class="mwnf-gdb__filters">
        <legend>{{ t('catalogue.filter.heading') }}</legend>
        <label class="mwnf-gdb__since">
          <span>{{ t('catalogue.facet.fromYear') }}</span>
          <input v-model="form.since" type="number" step="1" inputmode="numeric" />
        </label>
        <label class="mwnf-gdb__until">
          <span>{{ t('catalogue.facet.toYear') }}</span>
          <input v-model="form.until" type="number" step="1" inputmode="numeric" />
        </label>
        <label class="mwnf-gdb__language">
          <span>{{ t('catalogue.search.language') }}</span>
          <select v-model="form.searchlang">
            <option value="">{{ t('catalogue.search.anyLanguage') }}</option>
            <option v-for="code in languages" :key="code" :value="code">{{ languageNames[code] ?? code }}</option>
          </select>
        </label>
        <template v-if="unscoped">
          <label class="mwnf-gdb__type">
            <span>{{ t('catalogue.facet.type') }}</span>
            <select v-model="form.type">
              <option value="">{{ t('search.facet.allTypes') }}</option>
              <option v-for="type in SEARCH_TYPES" :key="type" :value="type">{{ t(typeLabels[type]) }}</option>
            </select>
          </label>
          <label class="mwnf-gdb__site">
            <span>{{ t('search.facet.site') }}</span>
            <select v-model="form.site">
              <option value="">{{ t('search.facet.allSites') }}</option>
              <option v-for="site in filterSites" :key="site.slug" :value="site.slug">{{ site.name }}</option>
            </select>
          </label>
        </template>
        <label class="mwnf-gdb__country">
          <span>{{ t('catalogue.facet.country') }}</span>
          <select v-model="form.country">
            <option value="">{{ t('catalogue.facet.any') }}</option>
            <option v-for="c in countries" :key="c.id" :value="c.id">{{ labelOf(c, locale) }}</option>
          </select>
        </label>
        <label v-if="dynasties.length || form.dynasty" class="mwnf-gdb__dynasty">
          <span>{{ t('catalogue.facet.periodDynasty') }}</span>
          <select v-model="form.dynasty">
            <option value="">{{ t('catalogue.facet.any') }}</option>
            <option v-for="d in dynasties" :key="d.id" :value="d.id">{{ labelOf(d, locale) }}</option>
          </select>
        </label>
        <div class="mwnf-gdb__partner">
          <label>
            <span>{{ t('catalogue.facet.holdingInstitution') }}</span>
            <input v-model="partnerText" type="search" autocomplete="off" />
          </label>
          <ul v-if="partnerSuggestions.length" class="mwnf-gdb__suggestions">
            <li v-for="p in partnerSuggestions" :key="p.id"><button type="button" @click="choosePartner(p)">{{ p.label }} ({{ p.count }})</button></li>
          </ul>
          <p v-if="form.partner" class="mwnf-gdb__chosen">
            <span>{{ partnerLabel || form.partner }}</span>
            <button type="button" :aria-label="t('core.action.reset')" @click="form.partner = ''">×</button>
          </p>
        </div>
        <div class="mwnf-gdb__tags">
          <label>
            <span>{{ t('catalogue.facet.category') }}</span>
            <select v-model="category">
              <option v-for="c in TAG_CATEGORIES" :key="c" :value="c">{{ t(CATEGORY_LABELS[c]) }}</option>
            </select>
          </label>
          <input v-model="tagText" type="search" autocomplete="off" :aria-label="t(CATEGORY_LABELS[category])" />
          <ul v-if="tagSuggestions.length" class="mwnf-gdb__suggestions">
            <li v-for="tag in tagSuggestions" :key="tag.id"><button type="button" @click="chooseTag(tag)">{{ tag.label }} ({{ tag.count }})</button></li>
          </ul>
          <p v-for="id in form.tags" :key="id" class="mwnf-gdb__chosen">
            <span>{{ tagLabel(id) }}</span>
            <button type="button" :aria-label="t('core.action.reset')" @click="dropTag(id)">×</button>
          </p>
        </div>
      </fieldset>

      <fieldset v-if="scope.site" class="mwnf-gdb__scope">
        <label v-for="option in options" :key="option.key" class="mwnf-gdb__option">
          <input v-model="form.options" type="checkbox" :value="option.key" :disabled="form.all" />
          <span v-html="t(option.label)"></span>
        </label>
        <label class="mwnf-gdb__all">
          <input v-model="form.all" type="checkbox" />
          <span>{{ t('catalogue.search.overallDatabase') }}</span>
        </label>
      </fieldset>

      <p class="mwnf-gdb__actions">
        <button type="submit">{{ t('catalogue.pagination.go') }}</button>
        <button type="button" @click="reset">{{ t('catalogue.search.newSearch') }}</button>
      </p>
    </form>

    <p v-if="status === 'error'" class="mwnf-gdb__error" role="alert">{{ t('catalogue.search.unavailable') }}</p>
    <template v-else-if="status !== 'idle'">
      <p class="mwnf-gdb__count" aria-live="polite">
        <template v-if="status === 'done' && total === 0">{{ t('catalogue.results.noResultsSearch') }}</template>
        <template v-else-if="total">{{ t('catalogue.results.itemsFound') }}: {{ total }}</template>
      </p>
      <ol class="mwnf-gdb__results">
        <li v-for="result in results" :key="result.id" class="mwnf-gdb__result" :lang="result.texts.language">
          <img v-if="result.picture" class="mwnf-gdb__picture" :src="result.picture" alt="" loading="lazy" />
          <component
            :is="result.links[0]?.route ? 'RouterLink' : result.links[0] ? 'a' : 'span'"
            class="mwnf-gdb__name"
            v-bind="result.links[0]?.route ? { to: result.links[0].route } : result.links[0] ? { href: siteLink(result.links[0].href) } : {}"
            v-html="mdInline(result.texts.name)"
          ></component>
          <span v-if="unscoped && result.type" class="mwnf-gdb__type-name">{{ t(result.type) }}</span>
          <span v-if="result.texts.dates" class="mwnf-gdb__dates">{{ result.texts.dates }}</span>
          <span v-if="result.texts.partner" class="mwnf-gdb__partner-name">{{ result.texts.partner }}</span>
          <span v-if="result.texts.country" class="mwnf-gdb__country-name">{{ result.texts.country }}</span>
          <span v-if="result.links.length > 1" class="mwnf-gdb__links">
            {{ t('catalogue.results.openIn') }}
            <template v-for="link in result.links.slice(1)" :key="link.site">
              <RouterLink v-if="link.route" :to="link.route">{{ link.name }}</RouterLink>
              <a v-else :href="siteLink(link.href)">{{ link.name }}</a>
            </template>
          </span>
        </li>
      </ol>
      <p v-if="more" class="mwnf-gdb__more"><button type="button" @click="run(hits.length)">{{ t('catalogue.results.more') }}</button></p>
    </template>
  </section>
</template>
