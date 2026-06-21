// Measure the real DOM. The DOM owns layout (including the 800px breakpoint);
// WebGL only mirrors what we measure here. Coordinates are returned in document
// space (top-left origin, y down) so they survive scrolling.

export interface Block {
  x: number
  y: number
  w: number
  h: number
  text: string
  font: string // canvas 2d font shorthand
  color: string
  lineHeight: number
  fontSize: number
  letterSpacing: string
  bullet: boolean
}

const SELECTOR = '[data-gl], .prose p, .prose li'

export function collectBlocks(): Block[] {
  const els = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR))
  const sx = window.scrollX
  const sy = window.scrollY
  const blocks: Block[] = []

  for (const el of els) {
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim()

    if (!text) {
      continue
    }

    const r = el.getBoundingClientRect()

    if (r.width < 1 || r.height < 1) {
      continue
    }

    const cs = getComputedStyle(el)
    const fontSize = parseFloat(cs.fontSize) || 16

    let lineHeight = parseFloat(cs.lineHeight)
    if (!isFinite(lineHeight)) {
      lineHeight = fontSize * 1.4
    }

    blocks.push({
      x: r.left + sx,
      y: r.top + sy,
      w: r.width,
      h: r.height,
      text,
      font: `${cs.fontStyle} ${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`,
      color: cs.color,
      lineHeight,
      fontSize,
      letterSpacing: cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing,
      bullet: el.tagName === 'LI',
    })
  }

  return blocks
}
