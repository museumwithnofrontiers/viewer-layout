import { computed } from 'vue'
import { useSiteConfig } from '@museumwnf/viewer-core'
import { themes } from './data.js'

// Legacy's theme filter on an exhibition's collection pages
// (exhibitions-client CollectionSearch.vue, CollectionResults.vue,
// inventory-app#2379): "All Themes", the About theme unnumbered, then each
// theme with its numeral; once a theme is chosen, its sub-themes. A theme or
// sub-theme is addressed by its own id (`?theme=<id>&subtheme=<id>`); a legacy
// link's theme number (`?theme=1&subtheme=3`) is read through the site's own
// fixed list, `legacyPaths.themes` (dxa-exhibition pass 8, X19/V8), never from
// the theme's legacy key. It holds the records its pictures show, its
// sub-themes' included.
const { aboutTheme, listedThemes, pictureById, pictureParent, romanFor, themeText, themeTree } = themes

/** A theme node's value in the filter and the URL: its own id. */
export function themeValue(node) {
  return node ? String(node.id ?? '') : ''
}

/**
 * The value a filter's theme or sub-theme stands for: itself, or, for a
 * legacy theme number in an old link, the theme id the site's fixed list
 * gives it (`useSiteConfig().legacyPaths.themes`). Unknown values are kept,
 * so they select nothing.
 */
export function canonicalTheme(value) {
  if (value === undefined || value === null || value === '') return ''
  return useSiteConfig().legacyPaths?.themes?.[String(value)] ?? String(value)
}

export function useThemeFilter(locale) {
  const title = (node) => themeText(node, locale.value).title ?? node?.internal_name ?? ''

  const themeOptions = computed(() => [
    ...(aboutTheme.value ? [{ value: themeValue(aboutTheme.value), label: title(aboutTheme.value), node: aboutTheme.value }] : []),
    ...listedThemes.value.map((node) => ({
      value: themeValue(node),
      label: `${romanFor(node.display_order)}. ${title(node)}`,
      node,
    })),
  ])

  const themeFor = (value) => themeOptions.value.find((option) => option.value === canonicalTheme(value))?.node ?? null

  function subThemeOptions(themeChoice) {
    return (themeFor(themeChoice)?.sub_themes ?? []).map((node, index) => ({
      value: themeValue(node),
      label: `${index + 1}. ${title(node)}`,
      node,
    }))
  }

  function itemIdsUnder(node) {
    const ids = new Set()
    if (!node) return ids
    for (const pictureId of themeTree.itemsUnder(node.id)) {
      const parent = pictureParent(pictureById.value.get(pictureId))
      if (parent) ids.add(parent.id)
    }
    return ids
  }

  /** The records the chosen theme (or its chosen sub-theme) holds; null when none is chosen. */
  function scopeFor(themeChoice, subValue) {
    if (!themeChoice) return null
    const theme = themeFor(themeChoice)
    if (!theme) return null
    const sub = subValue ? subThemeOptions(themeChoice).find((option) => option.value === canonicalTheme(subValue))?.node : null
    return itemIdsUnder(sub ?? theme)
  }

  return { themeOptions, subThemeOptions, scopeFor, title, canonicalTheme }
}
