// Greedy line wrap, decoupled from the canvas. `measure` returns the rendered
// width of a string (the caller passes ctx.measureText(...).width). Kept pure so
// it can be unit-tested without a 2D context. Parity with the DOM is close, not
// pixel-perfect: `slack` absorbs sub-pixel rounding differences.

export interface WrapOptions {
  bullet?: boolean
  slack?: number
}

export function wrapText(measure: (s: string) => number, text: string, maxWidth: number, opts: WrapOptions = {}): string[] {
  const { bullet = false, slack = 0.5 } = opts
  const prefix = bullet ? '• ' : ''
  const words = text.split(' ')
  const lines: string[] = []
  let line = prefix

  for (const word of words) {
    const candidate = line === '' || line === prefix ? line + word : line + ' ' + word

    if (measure(candidate) > maxWidth + slack && line.trim() !== '') {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }

  if (line.trim() !== '') {
    lines.push(line)
  }

  return lines
}
