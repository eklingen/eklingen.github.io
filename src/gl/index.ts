import { Color, ColorManagement, Group, OrthographicCamera, Scene, Vector2, WebGLRenderer } from 'three'

import { collectBlocks } from './layout'
import { createPost } from './post'
import { createScroll } from './scroll'
import { buildTextScene } from './textScene'

const BG = '#0b0b0f'

export function initGL() {
  if (typeof window === 'undefined') {
    return
  }

  const canvas = document.getElementById('gl-canvas') as HTMLCanvasElement | null

  if (!canvas) {
    return
  }

  // Respect reduced-motion: skip WebGL entirely, leaving the styled DOM as the
  // fully accessible experience.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }

  // Colors are authored in sRGB on 2D canvases; pass them through untouched so
  // the WebGL output matches the CSS exactly.
  ColorManagement.enabled = false

  let renderer: WebGLRenderer

  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  } catch {
    return // no WebGL: DOM fallback stays visible
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(dpr)

  let width = window.innerWidth
  let height = window.innerHeight
  renderer.setSize(width, height, false)
  renderer.setClearColor(new Color(BG), 1)

  const scene = new Scene()
  scene.background = new Color(BG)

  const group = new Group()
  scene.add(group)

  // Orthographic, pixel-unit, y-down camera so world coords == document coords.
  // Camera sits in front of the z=0 plane so the text quads face it.
  const camera = new OrthographicCamera(0, width, 0, height, 0.1, 100)
  camera.position.z = 10

  const text = buildTextScene(group, dpr)
  const post = createPost(renderer)
  const scroll = createScroll()

  const mouse = new Vector2(0.5, 0.5)
  window.addEventListener('pointermove', (e) => {
    mouse.set(e.clientX / width, 1 - e.clientY / height)
  })

  function layout() {
    width = window.innerWidth
    height = window.innerHeight
    renderer.setSize(width, height, false)
    camera.right = width
    camera.bottom = height
    camera.updateProjectionMatrix()
    post.resize()
    scroll.resize()
    text.update(collectBlocks())
  }

  let startTime = 0

  function loop(time: number) {
    if (!startTime) {
      startTime = time
    }

    scroll.raf(time)
    const sc = scroll.value()
    group.position.y = -sc

    const u = post.uniforms
    u.uTime.value = (time - startTime) / 1000
    u.uScroll.value = sc
    u.uVelocity.value = scroll.velocity()
    ;(u.uMouse.value as Vector2).copy(mouse)

    post.render(scene, camera)
    requestAnimationFrame(loop)
  }

  let resizeTimer = 0
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(layout, 150)
  })

  const start = () => {
    layout()
    document.documentElement.classList.add('gl-active')
    requestAnimationFrame(loop)
  }

  // Wait for web/system fonts so measured rects match what we rasterize.
  if (document.fonts?.ready) {
    document.fonts.ready.then(start)
  } else {
    start()
  }
}
