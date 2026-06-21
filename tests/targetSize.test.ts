import { describe, expect, it } from 'vitest'

import { computeTargetSize } from '../src/gl/targetSize'

describe('computeTargetSize', () => {
  it('supersamples by ss', () => {
    expect(computeTargetSize(800, 600, 1.5, 4096)).toEqual({ w: 1200, h: 900 })
  })

  it('floors fractional pixels', () => {
    expect(computeTargetSize(801, 601, 1.5, 4096)).toEqual({ w: 1201, h: 901 })
  })

  it('clamps the longest side to maxSide and preserves aspect', () => {
    // 4000x2000 * 1.5 = 6000x3000; longest 6000 -> k = 4096/6000.
    const { w, h } = computeTargetSize(4000, 2000, 1.5, 4096)

    expect(w).toBe(4096)
    expect(h).toBe(Math.floor(3000 * (4096 / 6000)))
    expect(w).toBeLessThanOrEqual(4096)
    expect(h).toBeLessThanOrEqual(4096)
  })

  it('does not clamp when already within maxSide', () => {
    expect(computeTargetSize(1000, 1000, 1.5, 4096)).toEqual({ w: 1500, h: 1500 })
  })
})
