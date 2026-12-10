<script setup>
// The zoom window (zoom.php), opened from an item panel's picture or the
// introduction's: the picture alone. Its address is the page's, then the
// picture's place on it (ADR 009, `zoom.js`).
import { SHARINGHISTORY_ZOOM, useSharingHistoryExhibition } from './exhibition.js'
import { useZoom, useZoomPicture } from '../zoom.js'

const props = defineProps({
  theme: { type: Number, default: null },
  page: { type: Number, default: null },
  n: { type: Number, default: 1 },
  introduction: { type: Boolean, default: false },
  // Legacy's `/zoom?img=`, replaced by the new address.
  image: { type: String, default: '' },
})

const shown = useZoomPicture(props, useZoom(useSharingHistoryExhibition(), SHARINGHISTORY_ZOOM))
</script>

<template>
  <img v-if="shown" :src="shown" alt="">
</template>
