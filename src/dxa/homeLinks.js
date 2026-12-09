import { shortId, siblingSiteUrl } from '@museumwnf/viewer-core'

// Legacy's item sheet pointed at a record in its home database: the "Source"
// link, the citation's address, and an outside related object's tile. The
// home is the record's page on the site its project lives on, a sibling of
// this site. A package from inventory-app's pass 3 ships those addresses
// (`source_url` on the record, `url` on a `related_items` entry); an older one
// has them built from the project's home site, as before.

/**
 * The record's page on its home site, or null when it lives here (or its
 * project has no site). `homeSite` is the project's `home_site`, `siteKey`
 * this site's own slug.
 */
export function recordHomeUrl(record, { homeSite, siteKey } = {}) {
  if (record && 'source_url' in record) return record.source_url ?? null
  return homeSite && homeSite !== siteKey ? siblingSiteUrl(homeSite, `/item/${shortId(record.id)}`) : null
}

/** An outside related item's page on its home site, or '' for none. */
export function relatedHomeHref(ref, homeSite) {
  if ('url' in ref) return ref.url ?? ''
  return homeSite ? siblingSiteUrl(homeSite, `/item/${shortId(ref.id)}`) : ''
}
