// A mini-site's exhibition, read the one way every website reads records:
// through viewer-core's data layer. The exhibition is one collection — its
// themes under it, their pages under them — and the items its pages place;
// the data package names it in `manifest.site.root_collection_id`.
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  glossaryEntries, glossaryTermsFor, removeEndingPoint, useCatalogue, useCollectionTree, useDataPackage, useI18n,
  useSiteConfig,
} from '@museumwnf/viewer-core'
import { chromeSource } from '../chrome.js'
import { introCaption, pageWithNeighbours, placementCaption, PLACEHOLDER_TITLE, readingOrder, slotsOf, withFirstView } from './rules.js'

/**
 * The mini-site families by their neutral names, and the earlier codes a
 * site's settings may still give (`ISL`, `BAR`, `SH`, `GAI`, named after
 * legacy projects): each code reads as its family.
 */
export const FAMILY_CODES = Object.freeze({ ISL: 'islamicart', BAR: 'baroqueart', SH: 'sharinghistory', GAI: 'artintro' })

/**
 * The label set each family's mini-sites read (viewer-i18n): Discover Islamic
 * Art's exhibitions', Discover Baroque Art's and Sharing History's, each
 * named for its own pages, and the Artistic Introduction's. Under the
 * family's neutral name and its earlier code alike.
 */
export const LABELS = {
  islamicart: 'minisite',
  baroqueart: 'minisiteBaroque',
  sharinghistory: 'minisiteSharingHistory',
  artintro: 'minisiteArtIntro',
  ISL: 'minisite',
  BAR: 'minisiteBaroque',
  SH: 'minisiteSharingHistory',
  GAI: 'minisiteArtIntro',
}

/**
 * The family a site's settings name (`minisite.family`), by its neutral name:
 * Discover Islamic Art's unless another. An earlier code reads as its family.
 */
export function familyOf(settings) {
  const family = settings?.family ?? 'islamicart'
  return FAMILY_CODES[family] ?? family
}

/** The label set a site reads: its settings' own (`minisite.texts`), else its family's. */
export function labelSet(settings) {
  return settings?.texts ?? LABELS[familyOf(settings)] ?? LABELS.islamicart
}

const TRANSLATED = ['collections', 'items', 'countries', 'partners', 'glossary']

let shared = null
/** The catalogue and the exhibition's tree, made once per application. */
export function exhibitionData() {
  if (!shared) {
    const pkg = useDataPackage()
    shared = {
      pkg,
      data: useCatalogue({ eager: TRANSLATED, glossary: false }),
      tree: useCollectionTree({ rootId: pkg.manifest.site?.root_collection_id, entity: 'collections' }),
    }
  }
  return shared
}

/** The routes a mini-site's views read, as `sectionMeta()` takes them. */
export const EXHIBITION_ENTITIES = ['collections', 'items', 'countries', 'glossary']

/**
 * The exhibition as the page language shows it. Called in a view's setup: it
 * loads that language's texts (and English, which an item's own texts fall
 * back to, as legacy's Item::LoadLang did) whenever the language changes.
 */
export function useExhibition() {
  const { pkg, data, tree } = exhibitionData()
  const { locale, t } = useI18n()
  const config = useSiteConfig()
  const settings = config.minisite ?? {}
  const texts = labelSet(settings)
  const label = (key) => t(`${texts}.${key}`)
  const router = useRouter()
  const lang = computed(() => locale.value)

  watch(lang, (code) => Promise.all(TRANSLATED.flatMap((e) => [pkg.loadTranslations(e, code), pkg.loadTranslations(e, 'en')])), {
    immediate: true,
  })

  const root = tree.root
  const themes = computed(() => (root.value ? tree.children(root.value.id) : []))
  const pages = computed(() => readingOrder(themes.value, tree.children))

  /**
   * A collection's own texts in the page language: legacy printed nothing
   * where it had none — nor where the importer wrote a placeholder title.
   */
  function text(id) {
    const own = pkg.translations('collections', lang.value)[id] ?? {}
    return PLACEHOLDER_TITLE.test(own.title ?? '') ? { ...own, title: '' } : own
  }

  const countryName = (item) =>
    item?.country_id ? removeEndingPoint(data.tr('countries', item.country_id, lang.value).name ?? '') : ''

  function captionInput(entry) {
    return {
      item: data.itemById.value.get(entry.id),
      own: data.tr('items', entry.id, lang.value),
      caption: entry.caption?.[lang.value] ?? {},
      countryName,
      noCountry: settings.noCountry,
    }
  }

  /**
   * A view's caption as legacy printed it: from its placement, each field the
   * first view's where its own is empty (showDetail()).
   */
  function viewCaption(slot, index) {
    const of = (variant) => placementCaption(captionInput(variant.entry))
    const mine = slot?.variants[index]
    if (!mine) return null
    return withFirstView(of(mine), of(slot.variants[0]))
  }

  /** The glossary terms a collection's text links in the page language, as the renderers take them. */
  function glossaryFor(id) {
    const ids = text(id).glossary_ids ?? []
    if (ids.length === 0) return []
    return glossaryEntries(
      glossaryTermsFor({ glossary_ids: ids }, lang.value, { translations: pkg.translations, byId: data.index('glossary').value }),
    )
  }

  /** A picture of the site's frame, by its path under theme/assets/; `{lang}` stands for the page language. */
  function picture(path) {
    return path ? chromeSource(config.chrome, String(path).replace('{lang}', lang.value)) : null
  }

  /** A route of this website as an address, for the windows legacy opened. */
  function href(route) {
    return new URL(router.resolve({ ...route, query: { ...route.query, lang: lang.value } }).href, window.location.href).href
  }

  return {
    t,
    label,
    lang,
    data,
    root,
    themes,
    pages,
    text,
    settings,
    picture,
    href,
    glossaryFor,
    pageAt: (theme, page) => pageWithNeighbours(pages.value, theme, page),
    slots: slotsOf,
    placementCaption: (entry) => placementCaption(captionInput(entry)),
    viewCaption,
    introCaption: (entry) => introCaption(captionInput(entry)),
    title: computed(() => (root.value ? text(root.value.id).title ?? '' : '')),
  }
}

/** Legacy's windows: their names and sizes, as its pages opened them. */
export const WINDOWS = {
  credits: ['exhcredits', 'scrollbars=auto, resizable=1, width=420, height=530'],
  map: ['exhibition_map', 'scrollbars=auto, resize=yes, width=800, height=418'],
  zoom: ['mwnfing', ''],
}

export function openWindow(address, [name, features]) {
  window.open(address, name, features)?.focus()
}
