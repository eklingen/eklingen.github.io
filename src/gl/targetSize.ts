// Pure render-target sizing: supersample by `ss`, then clamp the longest side to
// `maxSide` while preserving aspect. Extracted from post.ts so the math is
// unit-testable without a WebGL renderer.

export function computeTargetSize(bufW: number, bufH: number, ss: number, maxSide: number): { w: number; h: number } {
  let w = Math.floor(bufW * ss)
  let h = Math.floor(bufH * ss)
  const m = Math.max(w, h)

  if (m > maxSide) {
    const k = maxSide / m

    w = Math.floor(w * k)
    h = Math.floor(h * k)
  }

  return { w, h }
}
