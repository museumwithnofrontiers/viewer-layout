<script setup>
// Legacy's two windows over an exhibition: its curators (credits.php) and its
// cover image (coverImage.php), each the exhibition's title, a heading and
// the exhibition's own text (`curated_by`, `cover_caption`).
import { computed } from 'vue'
import { useSharingHistoryExhibition } from './exhibition.js'

const props = defineProps({
  // "curators" or "coverImage".
  kind: { type: String, required: true },
})

const { data, label, root, text, title } = useSharingHistoryExhibition()
// Each text under its own name: the `curated_by` credit, the `cover_caption` column.
const FIELDS = { curators: 'curated_by', coverImage: 'cover_caption' }
const body = computed(() => {
  if (!root.value) return ''
  return data.md(text(root.value.id)[FIELDS[props.kind]] ?? '')
})
</script>

<template>
  <div>
    <h3>{{ title }}</h3>
    <p>{{ label(`windows.${kind}`) }}</p><br>
    <!-- eslint-disable-next-line vue/no-v-html -- the exhibition's own Markdown, rendered and escaped by viewer-core -->
    <div v-html="body" />
  </div>
</template>
