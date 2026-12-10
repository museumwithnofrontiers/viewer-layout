<script setup>
import { computed } from 'vue'
import { localAddress, useI18n, useSection, useSiteConfig } from '@museumwnf/viewer-core'
import SiteShell from '../../components/SiteShell.vue'
import { chromeSource } from '../../chrome.js'
import { galleryBannerKey } from './chrome-table.js'
import {
  chromeImage, defaultLang, english, gallery, galleryTitleIn, itemById, labelOf, manifest, tr,
} from './data.js'

// A gallery's page chrome: the layout's `SiteShell`, composed from the
// config's `navigation` and `banner` (galleryConfig), plus what only the
// loaded gallery record can answer — the banner's image and caption, the
// gallery's title — and the MWNF mark. Each gallery carried this as its
// own `SiteShell.vue`, the same code in all 37.
//
// Legacy's galleries had no site-language switcher: the record's own
// language bar, on the item and partner pages, is the only one.
//
// A site with no gallery package of its own (the galleries hub, legacy's
// gallery 45) names its chrome in `config.galleryShell` instead; each field
// it sets wins over the package (README, "Site chrome").

// `language`, `languages` and `update:language` are viewer-core's shell
// contract: the language the application is in, the languages it offers,
// and the event that sets it.
const props = defineProps({
  language: { type: String, default: 'en' },
  languages: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:language'])

const { t, locale } = useI18n()
const siteConfig = useSiteConfig()
const links = computed(() => siteConfig.links ?? {})
const overrides = computed(() => siteConfig.galleryShell ?? {})

const section = useSection()
const isHome = computed(() => section.value === 'home')
const currentYear = new Date().getFullYear()

function named(names) {
  return names?.[locale.value] ?? names?.en ?? ''
}

// Legacy's title: the gallery's full name (data.js `galleryTitleIn`).
const galleryTitle = computed(() => galleryTitleIn(named))

// A field `config.galleryShell` names wins, an empty one meaning "no line";
// the header's title cell is an inner page's only, as legacy's was.
function override(name, fallback) {
  if (!(name in overrides.value)) return fallback()
  const value = overrides.value[name]
  return value ? t(value) : ''
}
const headerEyebrow = computed(() => (isHome.value ? '' : override('headerEyebrow', () => t('core.project.galleries'))))
const headerTitle = computed(() => (isHome.value ? '' : override('headerTitle', () => galleryTitle.value)))

// The banner: the gallery's image, captioned with the banner item's sheet.
// A `config.banner` function sees only the section and the language, never
// the loaded record, so both stay here.
const bannerImage = computed(() => (
  overrides.value.bannerImage
    ? chromeSource(siteConfig.chrome, overrides.value.bannerImage)
    // The family's table by the gallery's site (pass 12, E2g), then a
    // legacy package's own path.
    : chromeSource(siteConfig.chrome, galleryBannerKey(gallery.value?.site))
      ?? chromeImage(gallery.value?.banner_image_path, 'hi_res')
))
const bannerCaption = computed(() => {
  if (overrides.value.bannerCaption) return overrides.value.bannerCaption
  const item = itemById.value.get(gallery.value?.banner_item_id)
  if (!item) return ''
  const sheet = tr('items', item.id, defaultLang)
  return {
    name: labelOf('items', item.id),
    partner: labelOf('partners', item.partner_id),
    location: sheet.location ?? '',
    country: labelOf('countries', item.country_id),
  }
})
// Over the home banner, legacy's "Discover MWNF Galleries" line and the title.
const bannerEyebrow = computed(() => (isHome.value ? override('bannerEyebrow', () => t('gallery.banner.discoverGalleries')) : ''))
const bannerTitle = computed(() => (isHome.value ? override('bannerTitle', () => galleryTitle.value) : undefined))

// The menu's standing tip about the search bar; a site without the search
// (the hub) sets `galleryShell.notice: false`. Legacy wrote it in English on
// every language's page, naming the gallery in English (dxa-client
// NavigationComponent.vue, `VUE_APP_DXA_FULL`).
const notice = computed(() => (
  overrides.value.notice === false ? null : {
    title: t('gallery.notice.tip'),
    text: `${t('gallery.notice.searchThe')} ${galleryTitleIn(english)} ${t('gallery.notice.database')}`,
  }
))

// The header mark: the site's own logo file (`config.brand`), else the text.
const hasLogo = computed(() => Boolean(chromeSource(siteConfig.chrome, siteConfig.brand?.logo)))
</script>

<template>
  <SiteShell
    class="mwnf-dxa-gallery-shell"
    :class="{ 'mwnf-dxa-gallery-shell--home': isHome }"
    :languages="props.languages"
    :language="props.language"
    language-placement="none"
    :header-home="links.portal"
    :header-eyebrow="headerEyebrow"
    :header-title="headerTitle"
    :header-title-href="localAddress({ path: '/' })"
    :banner-image="bannerImage"
    :banner-caption="bannerCaption"
    :banner-eyebrow="bannerEyebrow"
    :banner-title="bannerTitle"
    :notice="notice"
    :footer-text="`${t('core.footer.copyright')} 2004–${currentYear}`"
    @update:language="emit('update:language', $event)"
  >
    <template v-if="!hasLogo" #brand><span class="mwnf-dxa-logo-mark">MWNF</span></template>
    <slot />
  </SiteShell>
</template>
