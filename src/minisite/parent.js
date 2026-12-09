// A mini-site's links to its parent site (Discover Islamic Art, Discover
// Baroque Art, Sharing History), through the one address builder (ADR 009).
// `parent` is the parent site's address, as the site declares it. Built in a
// component, an address carries the visitor's language; built once with the
// site's configuration, none, and the parent site opens in the language the
// visitor chose there before.
import { isUuid, shortId, siteAddress } from '@museumwnf/viewer-core'

/** The parent site's page `path` (a route, its query in it or in `query`). */
export function parentHref(parent, path = '/', query) {
  return siteAddress({ base: parent, path, query }, {}) ?? ''
}

/** A record's segment of an address: its short id (the parent site writes its slug), or the value as it is. */
export function recordSegment(id) {
  const value = String(id ?? '')
  return isUuid(value) ? shortId(value) : encodeURIComponent(value)
}

/** A record's page on the parent site: `/item/<ref>`, `/partner/<ref>`. */
export function parentRecordHref(parent, section, id) {
  return parentHref(parent, `/${section}/${recordSegment(id)}`)
}
