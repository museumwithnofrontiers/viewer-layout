<script setup>
// The zoom window (exhibitions/BAR/generic_zoom.php, zoomImage.php), opened
// from an exhibition page's picture and the introduction's: the picture
// alone, centred on black, inside a white border. Its address is the page's,
// then the picture's place on it (ADR 009, `zoom.js`).
import { useBaroqueartExhibition } from './exhibition.js'
import { useZoom, useZoomPicture } from '../zoom.js'

const props = defineProps({
  theme: { type: Number, default: null },
  page: { type: Number, default: null },
  n: { type: Number, default: 1 },
  introduction: { type: Boolean, default: false },
  // Legacy's `/zoom?img=`, replaced by the new address.
  image: { type: String, default: '' },
})

const shown = useZoomPicture(props, useZoom(useBaroqueartExhibition(), { introduction: true }))
</script>

<template>
  <div class="mwnf-baroqueart-zoom">
    <img v-if="shown" :src="shown" alt="">
  </div>
</template>
