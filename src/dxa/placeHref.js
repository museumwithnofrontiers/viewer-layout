/**
 * Where an "On display in" entry of the item sheet (`ItemDetailView`) links
 * by default: the item's page on that site as the package ships it
 * (`item_url`), else the page's own address (`url`), as the galleries'
 * packages do (inventory-app pass 1, exhibitions from pass 6), else, for an
 * older package, the legacy host. '' for none: the entry is then named with
 * the spec's "link pending" note.
 */
export function placeHref(ref) {
  return ref?.item_url || ref?.url || ref?.legacy_host || ''
}
