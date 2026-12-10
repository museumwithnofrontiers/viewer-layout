<script setup>
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { routeRecordId } from '@museumwnf/viewer-core'
import LegacyPages from '../LegacyPages.vue'
import CatalogueResultsView from '../../views/CatalogueResultsView.vue'
import BackLink from '../../content/BackLink.vue'
import ObjectGrid from './ObjectGrid.vue'
import { legacyPaging, partnerById, partnerDetail, partnerRoute, tr, defaultLang, partnerObjects } from './data.js'

// The member items one partner holds, as legacy's PartnerObjects.vue
// (inventory-app#2423): Back, the partner's name and, in italics, where it
// is; legacy's tile grid (ObjectGrid.vue) beside the way to the partner's
// page; the pages above and below the grid only when there is more than
// one. The join, the sort and the pages are the composed view's, from
// `partnerObjects` (dxa/gallery/data.js), `scope` added here over the
// route's own id.
const route = useRoute()
// The partner's full UUID: the address names it by reference (ADR 009).
const partnerId = computed(() => routeRecordId(route))
const partner = computed(() => partnerById.value.get(partnerId.value) ?? null)
const spec = computed(() => ({
  ...partnerObjects,
  ...legacyPaging,
  scope: (item) => item.partner_id === partnerId.value,
}))

const view = computed(() => (partner.value ? partnerDetail.view(partner.value, tr('partners', partner.value.id, defaultLang)) : null))
const place = computed(() => [view.value?.city, view.value?.country].filter(Boolean).join(', '))
</script>

<template>
  <div v-if="partner" class="mwnf-dxa-partner-objects mwnf-dxa-gallery-objects">
    <CatalogueResultsView :spec="spec">
      <template #before>
        <BackLink />
        <div class="mwnf-dxa-gallery-objects__header">
          <p class="mwnf-dxa-gallery-objects__name" v-html="view.name"></p>
          <p v-if="place" class="mwnf-dxa-gallery-objects__place">{{ place }}</p>
        </div>
      </template>

      <template #actions="{ pageInfo, goToPage }">
        <LegacyPages family="gallery" class="mwnf-dxa-gallery-pages--top" :page-info="pageInfo" @navigate="goToPage" />
      </template>

      <template #records="{ rows }">
        <ObjectGrid :rows="rows" />
      </template>

      <!-- Legacy's lower pages span the page, under the tiles and the partner's link. -->
      <template #pagination="{ pageInfo }">
        <div v-if="pageInfo.lastPage <= 1" class="mwnf-dxa-gallery-objects__end"></div>
      </template>
      <template #after="{ pageInfo, goToPage }">
        <LegacyPages family="gallery" :page-info="pageInfo" @navigate="goToPage" />
      </template>

      <template #aside>
        <RouterLink class="mwnf-dxa-gallery-objects__profile" :to="partnerRoute(partner)"><span class="mwnf-dxa-gallery-objects__profile-arrow" aria-hidden="true">➦</span>{{ $t('partner.action.partnerProfile') }}</RouterLink>
      </template>
    </CatalogueResultsView>
  </div>
</template>
