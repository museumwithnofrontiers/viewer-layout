<script setup>
import { computed, watch } from 'vue'
import { byId, loadEntities, useDataPackage, useI18n, useSiteConfig } from '@museumwnf/viewer-core'
import SmartLink from '../content/SmartLink.vue'
import TodayHighlight from './TodayHighlight.vue'
import TileGrid from './TileGrid.vue'
import { highlightRecord, inventoryPictureForDay, pickForDay, recordWithPictureForDay, useChromePicture } from './chrome.js'

// A standalone site's home page content, under the banner and the menu the
// shell draws: legacy's two columns (`diaTemplates/leftLink.php` and
// `randomText.php`) — a column of links, and the record of the day — or,
// for a site whose home is a set of pictures (Sharing History's exhibitions),
// a tile grid. From `config.standalone.home`:
//
//   home: {
//     links: [{ label: entry, to | href, external, prefix: entry, italic, title: entry, gap }],
//     highlight: {
//       list: ['4c126e80-…', …],   // the records' inventory ids, in order; or 'random': any record of
//                                  // the package with a picture of its own, the same for the whole day
//       heading: entry, alsoKnownAs: entry, action: entry, route: 'item',
//       pictures: ['random_image/DBA_new/1.jpg', …],  // chrome keys: legacy's own picture of the day, in its cycle,
//                                                     // or 'inventory': a picture of the package's own records, by the day
//       place: (record, text, country) => line,   // the place line, where the site's legacy composed its own
//     },
//     tiles: { caption: entry, items: [{ image, label: entry | text, to | href }] | () => […] },
//   }
//
// The highlight is legacy's pick: the list's line for the day of the year,
// shown with legacy's picture of the day when the site keeps them (`pictures`,
// a cycle of its own), else with the record's own first picture.
const props = defineProps({
  home: { type: Object, default: null },
})
const { t, locale } = useI18n()
const config = useSiteConfig()
const spec = computed(() => props.home ?? config.standalone?.home ?? {})

const links = computed(() => (spec.value.links ?? []).map((link) => ({
  ...link,
  label: t(link.label),
  prefix: link.prefix ? t(link.prefix) : '',
  title: link.title ? t(link.title) : undefined,
})))

// ── The record of the day ──────────────────────────────────────────────────

const highlight = computed(() => spec.value.highlight ?? null)
const pkg = useDataPackage()
const random = highlight.value?.list === 'random'
if (random || highlight.value?.list?.length) {
  loadEntities(['items', 'countries'])
  watch(locale, (language) => {
    pkg.loadTranslations('items', language)
    pkg.loadTranslations('countries', language)
  }, { immediate: true })
}
// The day's line; a line whose record the package does not carry gives way
// to the next one, so the page never shows an empty highlight; a list none of
// whose records the package carries (a site still listing legacy's lines) gives
// way to the random record. With `list: 'random'`, the day's record among the
// package's records that carry a picture of their own.
const itemsById = byId('items')
const record = computed(() =>
  random
    ? recordWithPictureForDay(itemsById.value)
    : highlightRecord(highlight.value?.list ?? [], { byId: itemsById.value }) ?? recordWithPictureForDay(itemsById.value),
)
const text = computed(() => (record.value ? pkg.tr('items', record.value.id, locale.value, 'en') : {}))
const country = computed(() => {
  const id = record.value?.country_id
  return id ? (pkg.tr('countries', id, locale.value, 'en').name ?? '') : ''
})
const place = computed(() =>
  record.value && highlight.value?.place ? highlight.value.place(record.value, text.value, country.value) : null,
)
const to = computed(() => (record.value ? { name: highlight.value.route ?? 'item', params: { id: record.value.id } } : null))
const chromePicture = useChromePicture()
const picture = computed(() => {
  const pictures = highlight.value?.pictures ?? []
  if (pictures === 'inventory') return inventoryPictureForDay(itemsById.value)
  return pictures.length ? (chromePicture(pickForDay(pictures)) ?? '') : ''
})
// The tiles: a list, or a function of the loaded data returning one.
const tileItems = computed(() => {
  const items = spec.value.tiles?.items
  return (typeof items === 'function' ? items() : items) ?? []
})
</script>

<template>
  <div class="mwnf-standalone-home">
    <ul v-if="links.length" class="mwnf-standalone-home__links">
      <li v-for="link in links" :key="link.label" :class="{ 'mwnf-standalone-home__link--gap': link.gap }">
        <SmartLink :to="link.to" :href="link.href" :external="Boolean(link.external)" :title="link.title">
          <template v-if="link.prefix">{{ `${link.prefix} ` }}</template>
          <i v-if="link.italic">{{ link.label }}</i><template v-else>{{ link.label }}</template>
        </SmartLink>
      </li>
    </ul>
    <TodayHighlight
      v-if="highlight"
      :record="record"
      :text="text"
      :country="country"
      :place="place"
      :to="to"
      :picture="picture"
      :heading="highlight.heading ?? ''"
      :also-known-as="highlight.alsoKnownAs ?? ''"
      :action="highlight.action ?? ''"
    />
    <TileGrid v-if="spec.tiles" :caption="spec.tiles.caption ?? ''" :items="tileItems" />
    <slot />
  </div>
</template>
