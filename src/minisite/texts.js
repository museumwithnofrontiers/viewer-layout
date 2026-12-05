// A mini-site collection's own texts, read under their inventory names first
// (the packages from inventory-app's pass 3 ship a text's introduction and
// subtitle as fields of their own: `introduction` in Discover Islamic Art's,
// `intro_text` in Discover Baroque Art's, `subtitle`), else under the legacy
// names the older packages carry in `extra` (`intro_text`, `subtitle`,
// `intro_header`, `exhibition_credits`). One place, so no
// component reads a legacy key of its own.

const text = (value) => (typeof value === 'string' ? value : null)

/** The collection's introduction, or '' when it has none. */
export function introductionOf(own) {
  return text(own?.introduction) ?? text(own?.intro_text) ?? text(own?.extra?.intro_text) ?? ''
}

/** The heading over the collection's introduction, or '' when it has none. */
export function introHeaderOf(own) {
  return text(own?.intro_header) ?? text(own?.extra?.intro_header) ?? ''
}

/** The exhibition's credits (a Contributor of the collection, as written), or '' when it has none. */
export function exhibitionCreditsOf(own) {
  return text(own?.exhibition_credits) ?? text(own?.extra?.exhibition_credits) ?? ''
}

/** The collection's subtitle, or '' when it has none. */
export function subtitleOf(own) {
  return text(own?.subtitle) ?? text(own?.extra?.subtitle) ?? ''
}
