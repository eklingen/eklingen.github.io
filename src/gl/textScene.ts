import { CanvasTexture, DoubleSide, Group, LinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'

import type { Block } from './layout'
import { wrapText } from './wrap'

// Rasterizes each measured DOM block to its own canvas texture and places it on
// a pixel-positioned quad. Wrapping is replicated greedily to the measured
// width; parity with the DOM is close, not pixel-perfect (see plan).

export interface TextScene {
  update(blocks: Block[]): void
}

export function buildTextScene(group: Group, dpr: number): TextScene {
  let meshes: Mesh[] = []

  function clear() {
    for (const m of meshes) {
      group.remove(m)
      const mat = m.material as MeshBasicMaterial
      mat.map?.dispose()
      mat.dispose()
      m.geometry.dispose()
    }

    meshes = []
  }

  function makeTexture(b: Block): CanvasTexture {
    const cw = Math.max(1, Math.ceil(b.w * dpr))
    const ch = Math.max(1, Math.ceil(b.h * dpr))
    const canvas = document.createElement('canvas')
    canvas.width = cw
    canvas.height = ch

    const ctx = canvas.getContext('2d')!
    ctx.scale(dpr, dpr)
    ctx.font = b.font
    ctx.letterSpacing = b.letterSpacing
    ctx.fillStyle = b.color
    ctx.textBaseline = 'alphabetic'

    const lines = wrapText((s) => ctx.measureText(s).width, b.text, b.w, { bullet: b.bullet })
    const ascent = b.fontSize * 0.8

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 0, ascent + i * b.lineHeight)
    }

    const tex = new CanvasTexture(canvas)
    tex.flipY = false // y-down camera: keep canvas upright
    tex.minFilter = LinearFilter
    tex.magFilter = LinearFilter
    tex.generateMipmaps = false

    return tex
  }

  function update(blocks: Block[]) {
    clear()

    for (const b of blocks) {
      const mesh = new Mesh(
        //
        new PlaneGeometry(b.w, b.h),
        new MeshBasicMaterial({ map: makeTexture(b), transparent: true, depthTest: false, depthWrite: false, side: DoubleSide }),
      )

      mesh.position.set(b.x + b.w / 2, b.y + b.h / 2, 0)
      group.add(mesh)
      meshes.push(mesh)
    }
  }

  return { update }
}
