/**
 * An HTML fragment's text with its tags removed, for a sort key, an `alt` or
 * a label printed as text. The removal repeats until nothing changes, so no
 * tag survives one hidden inside another (`<scr<b>ipt>`).
 *
 * @param {unknown} html
 * @param {string} [separator] what each tag becomes
 * @returns {string}
 */
export function withoutTags(html, separator = '') {
  let text = String(html ?? '')
  for (;;) {
    const next = text.replace(/<[^>]*>/g, separator)
    if (next === text) return next
    text = next
  }
}
