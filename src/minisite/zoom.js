// A mini-site's zoom window (ADR 009): its address is its page's, then
// `/zoom/<n>`, `n` the picture's place among the page's own pictures, 1-based:
//
//   /theme/2/3/zoom/4      the fourth picture of theme 2's third page
//   /theme/2/zoom          the first picture of theme 2's overview (Sharing History)
//   /introduction/zoom/2   the second picture of the introduction
//
// Legacy's windows took the picture's address (`/zoom?img=<address>`); an old
// one is read once and replaced by the new address of the first page showing
// that picture, or by the not-found page.
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/** The zoom routes of a mini-site family, `component` its zoom window, `meta` its `sectionMeta()`. */
export function zoomRoutes(component, meta, { introduction = false, page } = {}) {
  const shared = { component, meta: { ...meta('zoom', 'collections'), bare: 'zoom' } }
  return [
    {
      path: '/theme/:theme(\\d+)/:page(\\d+)?/zoom/:n(\\d+)?',
      name: 'zoom',
      ...shared,
      props: (route) => ({
        theme: Number(route.params.theme),
        page: route.params.page ? Number(route.params.page) : page,
        n: Number(route.params.n || 1),
      }),
    },
    ...(introduction
      ? [{ path: '/introduction/zoom/:n(\\d+)?', name: 'introduction-zoom', ...shared, props: (route) => ({ introduction: true, n: Number(route.params.n || 1) }) }]
      : []),
    // Legacy's window, by the picture's address.
    { path: '/zoom', name: 'zoom-legacy', ...shared, props: (route) => ({ image: String(route.query.img ?? '') }) },
  ]
}

const distinct = (list) => [...new Set(list.filter(Boolean))]

/**
 * The zoom windows of an exhibition: `exhibition` is the family's composable
 * (`pageAt`, `pages`, `root`, `slots`), `field` the variant field that holds a
 * picture's address, `introduction` true when the family zooms on its introduction
 * (its root's pictures), or a function of `exhibition` answering them, `defaultPage` a theme's
 * page when the address names none.
 */
export function useZoom(exhibition, { field = 'image', introduction = null, defaultPage = 1 } = {}) {
  const route = useRoute()
  const router = useRouter()
  const { pageAt, pages, root, slots } = exhibition

  const nodePictures = (node) => (node ? distinct(slots(node).flatMap((slot) => slot.variants.map((v) => v?.[field]))) : [])

  /** The pictures of a page (`{ theme, page }`) or of the introduction (`{ introduction: true }`), in order. */
  function picturesOf(where) {
    if (where?.introduction) return distinct(typeof introduction === 'function' ? introduction(exhibition) : nodePictures(root.value))
    return nodePictures(pageAt(where?.theme, where?.page ?? defaultPage)?.node)
  }

  /** The page the visitor reads: the current route's. */
  const here = computed(() => {
    if (route.name === 'introduction') return { introduction: true }
    const theme = Number(route.params.theme)
    if (!Number.isInteger(theme)) return null
    return { theme, page: route.params.page ? Number(route.params.page) : defaultPage }
  })

  /** The route of the zoom window showing `image` on `where` (the current page by default); null when the page doesn't show it. */
  function zoomLocation(image, where = here.value) {
    if (!where) return null
    const n = picturesOf(where).indexOf(image) + 1
    if (n < 1) return null
    if (where.introduction) return { name: 'introduction-zoom', params: { n: String(n) } }
    return { name: 'zoom', params: { theme: String(where.theme), ...(where.page ? { page: String(where.page) } : {}), n: String(n) } }
  }

  /** Its address, for a window or a link. */
  function zoomHref(image, where) {
    const location = zoomLocation(image, where)
    return location ? router.resolve(location).href : null
  }

  /** Where a picture is first shown: the introduction (when the family zooms there), else the first page in reading order. */
  function findPicture(image) {
    if (!image) return null
    if (introduction && picturesOf({ introduction: true }).includes(image)) return { introduction: true }
    for (const page of pages.value) {
      if (nodePictures(page.node).includes(image)) return { theme: page.theme, page: page.page }
    }
    return null
  }

  return { picturesOf, here, zoomLocation, zoomHref, findPicture }
}

/**
 * A zoom window's picture: `props` are its route's (`theme`, `page`, `n`,
 * or `introduction`, or legacy's `image`). The exhibition is loaded before
 * the window renders (its route's `meta.entities`), so a legacy address is
 * replaced at once: by the new one, or by the not-found page when the
 * exhibition doesn't show the picture.
 */
export function useZoomPicture(props, zoom) {
  const router = useRouter()
  const route = useRoute()
  if (route.name === 'zoom-legacy') {
    const where = zoom.findPicture(props.image)
    const location = where ? zoom.zoomLocation(props.image, where) : null
    router.replace(location ?? { name: 'not-found', params: { pathMatch: route.path.slice(1).split('/') } })
  }
  return computed(() => {
    if (props.image) return ''
    const where = props.introduction ? { introduction: true } : { theme: props.theme, page: props.page }
    return zoom.picturesOf(where)[props.n - 1] ?? ''
  })
}
