import { computed } from 'vue'
import { partnerView, renderInline, useSiteConfig } from '@museumwnf/viewer-core'
import { chromePicture } from '../../chrome.js'
import { withLegacyTagOrder } from '../legacyFacets.js'
import {
  useExhibitionData, useExhibitionCollection, useExhibitionTimeline, useExhibitionPartner,
  useExhibitionItemDetail, useExhibitionThemes,
} from '@museumwnf/viewer-core/dxa'

// The exhibition family's own instance of the shared DXA data layer (epics
// #1730/#1731): every page under src/dxa/exhibition/ reads through this one
// module, the same shape the-use-of-colours-in-art's/water-in-islam's own
// (now retired) `composables/exhibitionData.js` threaded through for their
// site. No `config` is passed to any of them: a particular exhibition's own
// project colours and notice list live in that site's `dataset.config.js`,
// which the item page's spec reads through `useSiteConfig()`.

export const data = useExhibitionData()
const collection = useExhibitionCollection(data)
const timeline = useExhibitionTimeline(data, collection)
const partner = useExhibitionPartner(data)

// The theme pages' tree and pictures, and the item page's spec
// (inventory-app#2053).
export const themes = useExhibitionThemes(data)
export const { itemDetail } = useExhibitionItemDetail(data, timeline)

export const {
  defaultLang, tr, md, mdInline, mdStrip, labelOf, loadEnglish,
  exhibition, relatedContent, items, itemById, countries, timelines, visiblePartners,
  visiblePartnerById, isHiddenPartner,
  itemRoute, partnerRoute, partnerObjectsRoute,
  countryLabelFromCode,
  exhibitionTitle, exhibitionSubtitle, exhibitionHeadline, bannerCaption, projectName,
} = data

// A chrome picture the package names by its legacy path: the site's own copy
// under `theme/assets/chrome/` (`config.chrome`, inventory-app#2233 D7)
// when it supplies one, else the legacy media host, at `size`.
export function chromeImage(path, size = 'hi_res') {
  return chromePicture(useSiteConfig().chrome, path) ?? data.chromeImage(path, size)
}

export const {
  haystack, tile, countryIdForCode,
} = collection
// The tag lists in legacy's order (dxa/legacyFacets.js), on the entrance and the results page.
export const FACETS = withLegacyTagOrder(collection.FACETS)
export const collectionResults = { ...collection.collectionResults, facets: FACETS }

// Legacy's lists of an exhibition's records (dxa-api Items::GetSome, as the
// galleries'): twenty tiles a page, by start date, the undated first, and
// the records of one year by country, partner, then legacy key
// (inventory-app#2379).
const compareText = (a, b) => String(a ?? '').localeCompare(String(b ?? ''), 'en', { sensitivity: 'base' })
function compareKeys(a, b) {
  const left = String(a ?? '').split(':')
  const right = String(b ?? '').split(':')
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const x = left[i] ?? ''
    const y = right[i] ?? ''
    if (x === y) continue
    if (/^\d+$/.test(x) && /^\d+$/.test(y)) return Number(x) - Number(y)
    return x.localeCompare(y, 'en')
  }
  return 0
}
export function legacyOrder(a, b) {
  return compareText(labelOf('countries', a.country_id), labelOf('countries', b.country_id))
    || compareText(labelOf('partners', a.partner_id), labelOf('partners', b.partner_id))
    // A package from inventory-app's pass 6 ships the order as each record's
    // `sort_key` (a rank), as the galleries' do; an older one breaks the tie
    // on the legacy key.
    || (Number.isInteger(a.sort_key) && Number.isInteger(b.sort_key)
      ? a.sort_key - b.sort_key
      : compareKeys(a.backward_compatibility, b.backward_compatibility))
}
export const legacyPaging = {
  pageSize: 20,
  sort: { undated: 'first', tiebreak: (a, b) => legacyOrder(a, b) },
}

/**
 * A record as legacy's exhibition ObjectGrid tile showed it (the galleries'
 * ObjectGrid `rows`): the name, the date cut at eighty characters, the
 * holder, "location, country" and the project.
 */
export function legacyTile(item) {
  const text = tr('items', item.id, defaultLang)
  // The tile printed the object's date; a monument's is its own field, which
  // the tile never read.
  const date = item.type === 'monument' ? '' : (text.dates ?? '')
  return {
    id: item.id,
    image: item.images?.[0]?.url ?? '',
    imageAlt: labelOf('items', item.id),
    name: renderInline(text.name ?? item.internal_name ?? ''),
    date: date.length > 80 ? `${date.slice(0, 80)}...` : date,
    partner: labelOf('partners', item.partner_id),
    place: [text.location, labelOf('countries', item.country_id)].filter(Boolean).join(', '),
    project: projectName(item, defaultLang) ?? '',
    to: itemRoute(item),
  }
}

export { FACET_CATEGORIES, FACET_LABEL_KEYS, PAGE_SIZE, useFacetLabels } from '@museumwnf/viewer-core/dxa'

export const {
  hasTimeline, timelineSpec, timelineGallerySpec,
} = timeline

export const { partnerListSpec, partnerSheetSpec } = partner

// The partner page and list, as the family's shared `PartnerDetail` and
// `PartnerListView` read them (inventory-app#2034): the view-model's
// family-specific half — the country label, the two routes (a museum's or an
// institution's), the E6 hidden-partner rule, the renderers bound to this
// family's glossary — and the labels an exhibition words its own way, per
// variant: legacy's InstitutionProfile named its two links differently. The
// pictures are `PartnerPanel`'s, so the record view's own media gallery
// stays empty.
export const partnerViewCtx = {
  countryLabel: (id) => labelOf('countries', id),
  md,
  mdInline,
  route: partnerRoute,
  objectsRoute: partnerObjectsRoute,
  hidden: isHiddenPartner,
}

// What a partner's items link calls them, as legacy's exhibitions-client
// has since MWNF-653: "View Objects", "View Monuments", or "View Items"
// for a partner holding both. It reads the records the partner holds here,
// not its type: a Sharing History partner is an institution that holds
// objects.
const heldTypes = computed(() => {
  const held = new Map()
  for (const item of items.value ?? []) {
    if (!item.partner_id) continue
    if (!held.has(item.partner_id)) held.set(item.partner_id, new Set())
    held.get(item.partner_id).add(item.type)
  }
  return held
})

const ITEMS_LINK = {
  both: 'exhibition.action.viewItems',
  monuments: 'exhibition.action.viewMonuments',
  objects: 'exhibition.action.viewObjects',
}

/** The items link's entry for a partner holding records of these types. */
export function itemsLinkLabel(types = []) {
  const held = [...types]
  const monuments = held.includes('monument')
  const objects = held.some((type) => type !== 'monument')
  if (monuments && objects) return ITEMS_LINK.both
  return monuments ? ITEMS_LINK.monuments : ITEMS_LINK.objects
}

export function partnerItemsLabel(partner) {
  return itemsLinkLabel(heldTypes.value.get(partner?.id))
}

export const partnerDetail = {
  spec: { ...partnerSheetSpec, media: () => [], sourceCredit: false },
  visible: (id) => Boolean(visiblePartnerById(id)),
  // The English the family loads up front, under the record's own language:
  // the page draws at once, and switches when that language arrives.
  view: (partner, text) => partnerView(partner, { ...tr('partners', partner.id, defaultLang), ...text }, partnerViewCtx),
  labels: {
    partner: { objects: (partner) => partnerItemsLabel(partner), homepage: 'exhibition.partner.homepage' },
    institution: { objects: (partner) => partnerItemsLabel(partner), homepage: 'exhibition.action.institutionHomepage' },
  },
  // Legacy's exhibitions-client PartnerProfile (inventory-app#2379): a
  // thumbnail for one picture too, the photographer and copyright only in
  // its tooltip, and Google's map under its own line.
  className: 'mwnf-dxa-exhibition-profile',
  media: { thumbsFrom: 1, creditCaption: false },
  legacyMap: { label: 'exhibition.partner.mapLabel' },
}