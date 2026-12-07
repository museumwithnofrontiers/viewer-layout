// The DXA galleries' own chrome pictures (inventory-app pass 12, E2g): each
// gallery's banner and the tile its sibling galleries show it with, kept by
// every gallery site under theme/assets/chrome/ at the legacy media path. The
// family's table, by the site's slug (a package's `site`), so the inventory
// holds no site picture: legacy numbered each gallery's folder.
const FOLDER = Object.freeze({
  amulets: 4,
  archaeology: 5,
  'architectural-elements': 6,
  'arms-armoury': 7,
  calligraphy: 8,
  carpets: 9,
  ceramics: 11,
  clothing: 12,
  'coins-medals': 13,
  communication: 14,
  'funerary-objects': 16,
  glass: 18,
  'gold-silver': 19,
  'historical-cars': 49,
  ivory: 20,
  jewellery: 21,
  landscapes: 22,
  leatherworks: 23,
  manuscripts: 24,
  metalwork: 25,
  mosaics: 26,
  'musical-instruments': 27,
  paintings: 28,
  photographs: 29,
  porcelain: 30,
  portraits: 31,
  'precious-stones': 46,
  'prints-drawings': 32,
  'religious-life': 33,
  'scientific-objects': 34,
  sculptures: 35,
  textiles: 37,
  theatre: 38,
  'toys-games': 39,
  wallpaintings: 40,
  'weights-measures': 41,
  woodwork: 17,
})

const folder = (site) => (site && Object.prototype.hasOwnProperty.call(FOLDER, site) ? FOLDER[site] : null)

/** The chrome key of a gallery site's banner, or null for a site the table doesn't know. */
export function galleryBannerKey(site) {
  const n = folder(site)
  return n === null ? null : `chrome/thematic_gallery/thg_galleries/${n}/banner.jpg`
}

/** The chrome key of the tile a gallery site is shown with among its siblings, or null. */
export function galleryTileKey(site) {
  const n = folder(site)
  return n === null ? null : `chrome/thematic_gallery/thg_galleries/${n}/1.jpg`
}
