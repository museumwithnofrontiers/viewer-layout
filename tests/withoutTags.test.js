import { describe, expect, it } from 'vitest'
import { withoutTags } from '../src/content/withoutTags.js'

describe('withoutTags', () => {
  it('removes the tags, each replaced by the separator', () => {
    expect(withoutTags('<em>Ataifor</em> (bowl)')).toBe('Ataifor (bowl)')
    expect(withoutTags('<p>a</p><p>b</p>', ' ')).toBe(' a  b ')
    expect(withoutTags(null)).toBe('')
  })

  it('leaves no tag that another one hid', () => {
    expect(withoutTags('<scr<b>ipt>alert(1)</script>')).not.toMatch(/<script/i)
  })
})
