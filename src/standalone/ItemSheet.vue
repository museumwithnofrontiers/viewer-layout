<script setup>
import { computed, useSlots } from 'vue'
import { pictureCredits, picturesInLanguage, renderPlain, useI18n, useMyCollection } from '@museumwnf/viewer-core'
import RecordView from '../views/RecordView.vue'
import MediaGallery from '../content/MediaGallery.vue'
import RecordLanguages from '../content/RecordLanguages.vue'
import SmartLink from '../content/SmartLink.vue'
import RelatedContent from './RelatedContent.vue'
import { SEE_ALSO_LABELS, seeAlsoOf } from './seeAlso.js'
import { limitPictures } from '../views/pictureLimit.js'

// The standalone family's item sheet, `database_item.php` in its three
// columns: the way back and the pictures; the sheet; the coloured Related
// Content column. It is `RecordView` with the site's spec, laid out by the
// family's stylesheet, so the field engine, the record's languages, the
// short-description toggle, the credits and the citation stay the platform's.
//
//   spec: RecordView's spec. Its pictures move to the left column.
//   back: [{ label: entry, to | href, history: true }]   // legacy's breadcrumbs; `history` goes back one page
//   related: { heading: entry, groups: [{ heading: entry, type }],
//              download: { heading: entry, print: entry, word: entry, title: entry, wordFile: (record, language) => name },
//              seeAlso: false | { heading, travelBook, exhibitionTrail } }
//     // legacy's "See also", from the record's `travel_book` and
//     // `exhibition_trails` (seeAlso.js): drawn wherever the record has one;
//     // `false` leaves it out, an object names other entries. Its links carry
//     // the page's language, as legacy's did.
//
// Under the pictures, legacy's "Add to My Collection" (database_item.php's
// leftLink) when the site has turned My Collection on (features.myCollection,
// inventory-app #2427): the record's reference, in a new tab.
//
// Slots: `sidebar` (the site's own blocks in the Related Content column,
// after the related records), `before-sheet` and every slot RecordView hands
// to the sheet (a `custom` row's key, `after-sheet`, `source`, `after`).
const props = defineProps({
  spec: { type: Object, required: true },
  id: { type: String, required: true },
  back: { type: Array, default: () => [] },
  related: { type: Object, default: () => ({}) },
})
const { t, locale } = useI18n()
const slots = useSlots()
const myCollection = useMyCollection()

function seeAlso(record) {
  if (props.related.seeAlso === false) return null
  const labels = { ...SEE_ALSO_LABELS, ...(typeof props.related.seeAlso === 'object' ? props.related.seeAlso : {}) }
  return seeAlsoOf(record, locale.value, labels)
}

// RecordView draws no pictures here: the left column does.
const sheetSpec = computed(() => ({ ...props.spec, media: () => [] }))

function imagesOf(ctx) {
  return limitPictures(allImagesOf(ctx), props.spec.pictureLimit, ctx)
}

function allImagesOf({ record, text, language }) {
  if (props.spec.media) return props.spec.media(record, { record, text, language })
  const name = renderPlain(String(text?.name ?? record?.internal_name ?? ''))
  // Only the pictures with a row in the page's language, as legacy listed them;
  // the photographer and the copyright in the picture's own text, as legacy's
  // slider gave them (its alt), not printed under it.
  return picturesInLanguage(record?.images, language).map((image) => {
    const { photographer, copyright } = pictureCredits(image, language)
    const credit = [photographer ? `${t('record.media.photograph')}: ${photographer}` : '', copyright ? `© ${copyright}` : '']
      .filter(Boolean)
      .join(', ')
    return {
      url: image.url,
      alt: credit || image.captions?.[language] || name,
      caption: image.captions?.[language] ?? '',
    }
  })
}

const backLinks = computed(() => props.back.map((link) => ({ ...link, label: t(link.label) })))

const OWN = new Set(['header', 'before-sheet', 'related', 'sidebar', 'aside', 'source'])
const passed = computed(() => Object.keys(slots).filter((name) => !OWN.has(name)))

function goBack() {
  window.history.back()
}

// Legacy lists an item's languages by code, last first (getAvailableLang:
// `ORDER BY lang DESC`), each floated right: they read by code on the band.
const byCodeDescending = (languages) => [...languages].sort((a, b) => b.code.localeCompare(a.code))
</script>

<template>
  <RecordView :spec="sheetSpec" :id="id" class="mwnf-standalone-item">
    <template #header="{ languages, language, select }">
      <div class="mwnf-standalone-item__top">
        <RecordLanguages :languages="byCodeDescending(languages)" :language="language" :from="1" @select="select" />
      </div>
    </template>

    <template #before-sheet="ctx">
      <div class="mwnf-standalone-item__left">
        <p v-if="backLinks.length" class="mwnf-standalone-item__back">
          <template v-for="link in backLinks" :key="link.label">
            <button v-if="link.history" type="button" class="mwnf-standalone-item__back-link" @click="goBack">{{ link.label }}</button>
            <SmartLink v-else class="mwnf-standalone-item__back-link" :to="link.to" :href="link.href">{{ link.label }}</SmartLink>
          </template>
        </p>
        <MediaGallery :images="imagesOf(ctx)" :thumbs-from="1" />
        <p v-for="href in [myCollection.addUrl(ctx.record, ctx.language)].filter(Boolean)" :key="'my-collection'" class="mwnf-standalone-item__back mwnf-standalone-item__add">
          <a class="mwnf-standalone-item__back-link" :href="href" target="_blank" rel="noopener">{{ t('record.action.addToCollection') }}</a>
        </p>
      </div>
      <slot name="before-sheet" v-bind="ctx" />
    </template>

    <template #related="ctx">
      <RelatedContent
        :heading="related.heading ?? 'record.related.title'"
        :records="ctx.records"
        :groups="related.groups ?? []"
        :see-also="seeAlso(ctx.record)"
        :download="related.download ?? null"
        :word-file="related.download?.wordFile?.(ctx.record, ctx.language) ?? 'sheet.doc'"
      >
        <slot name="sidebar" v-bind="ctx" />
      </RelatedContent>
    </template>

    <!-- A site's own `source` slot, else RecordView's Source line: the MWNF
         legal notice (wave K), kept on purpose although legacy printed none. -->
    <template #source="ctx">
      <slot name="source" v-bind="ctx" />
    </template>

    <template v-for="name in passed" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps" />
    </template>
  </RecordView>
</template>
