import Lenis from 'lenis'

// Smooth virtual scroll. Lenis drives the real document scroll (native scrollbar
// and keyboard scrolling keep working); we read its smoothed value/velocity to
// translate the WebGL scene and feed shader uniforms.

export interface Scroll {
  raf(time: number): void
  value(): number
  velocity(): number
  resize(): void
}

export function createScroll(): Scroll {
  const lenis = new Lenis({ autoRaf: false })

  // Route in-page anchor links through Lenis for smooth navigation.
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    const href = a.getAttribute('href')

    if (!href || href.length <= 1) {
      return
    }

    a.addEventListener('click', (e) => {
      const target = document.querySelector(href)

      if (!target) {
        return
      }

      e.preventDefault()
      lenis.scrollTo(target as HTMLElement)
    })
  })

  return {
    raf: (time) => lenis.raf(time),
    value: () => lenis.scroll,
    velocity: () => lenis.velocity,
    resize: () => lenis.resize(),
  }
}
