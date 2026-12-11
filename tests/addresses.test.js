import { describe, expect, it } from 'vitest'
import { findHandBuiltAddresses } from '@museumwnf/viewer-core/testing'

// ADR 009: every address is built by viewer-core's builder (siteAddress,
// localAddress, siblingSiteUrl) or by the router, never by hand. The smoke
// suites (`testing.js`) mount sites at an address, which is theirs to write.
describe('the addresses viewer-layout writes', () => {
  it('are none of them written by hand', () => {
    const sources = import.meta.glob(['../src/**/*.{js,vue}', '!../src/**/testing.js'], { query: '?raw', import: 'default', eager: true })
    expect(Object.keys(sources).length).toBeGreaterThan(50)
    expect(findHandBuiltAddresses(sources)).toEqual([])
  })
})

// ADR 009: a link the site does not build itself (a data package's url, a
// configuration's, a text's) reaches the page through viewer-core's siteLink,
// which gives a link to one of the sites the visitor's language and its
// record's short id. SmartLink does it for the content components; every
// other anchor does it in its own template.
describe('the anchors viewer-layout renders', () => {
  it('take their href through siteLink', () => {
    const sources = import.meta.glob('../src/**/*.vue', { query: '?raw', import: 'default', eager: true })
    const bare = []
    for (const [file, source] of Object.entries(sources)) {
      const template = source.slice(source.indexOf('<template'))
      for (const match of template.matchAll(/:href="([^"]*)"/g)) {
        const before = template.slice(0, match.index)
        const tag = /^<([A-Za-z-]+)/.exec(before.slice(before.lastIndexOf('<')))?.[1]
        if (tag === 'SmartLink' || tag === 'RouterLink') continue
        if (!match[1].startsWith('siteLink(')) bare.push(`${file}: ${match[0]}`)
      }
      // An href in a bound object (`v-bind="{ href: … }"`) is held to the same rule.
      for (const bound of template.matchAll(/v-bind="([^"]*)"/g)) {
        for (const match of bound[1].matchAll(/\bhref:\s*([^,}]*)/g)) {
          if (!match[1].trim().startsWith('siteLink(')) bare.push(`${file}: v-bind ${match[0]}`)
        }
      }
    }
    expect(bare).toEqual([])
  })
})
