import { describe, expect, it } from 'vitest'

import { wrapText } from '../src/gl/wrap'

// Fake monospace metric: every char is 10px wide. Lets us reason about widths
// without a real canvas.
const mono = (s: string) => s.length * 10

describe('wrapText', () => {
  it('keeps a short line on one row', () => {
    expect(wrapText(mono, 'one two', 1000)).toEqual(['one two'])
  })

  it('greedily breaks when the next word overflows', () => {
    // "aaa bbb" = 70px fits in 70; adding " ccc" = 110px > 75 -> break.
    expect(wrapText(mono, 'aaa bbb ccc', 75)).toEqual(['aaa bbb', 'ccc'])
  })

  it('never drops a word that is wider than maxWidth', () => {
    expect(wrapText(mono, 'tiny enormouslongword', 50)).toEqual(['tiny', 'enormouslongword'])
  })

  it('prefixes a bullet and counts it toward width', () => {
    // prefix "• " (2 chars) + "aaaa" = 60px > 50 slack -> first word alone wraps?
    const lines = wrapText(mono, 'aaaa bbbb', 60, { bullet: true })

    expect(lines[0].startsWith('• ')).toBe(true)
    expect(lines.join('\n')).toContain('aaaa')
    expect(lines.join('\n')).toContain('bbbb')
  })

  it('allows slack so a hairline overflow stays on the line', () => {
    // candidate "aa bbbbbb" = 90px, maxWidth 89: default slack 0.5 -> 90 > 89.5
    // breaks; slack 1 -> 90 <= 90 keeps.
    expect(wrapText(mono, 'aa bbbbbb', 89)).toEqual(['aa', 'bbbbbb'])
    expect(wrapText(mono, 'aa bbbbbb', 89, { slack: 1 })).toEqual(['aa bbbbbb'])
  })

  it('returns nothing for empty text', () => {
    expect(wrapText(mono, '', 100)).toEqual([])
  })
})
