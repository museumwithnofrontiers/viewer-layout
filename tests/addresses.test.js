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
