import type { Camera, IUniform, WebGLRenderer } from 'three'
import { LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three'

import frag from './shaders/post.frag?raw'
import vert from './shaders/post.vert?raw'
import { computeTargetSize } from './targetSize'

// Render target + fullscreen postprocess pass. The page scene renders into the
// target; the editable fragment shader (post.frag) samples and stylizes it.

export interface Post {
  uniforms: Record<string, IUniform>
  resize(): void
  render(scene: Scene, camera: Camera): void
}

// Supersample factor: the page scene renders into a target larger than the
// screen so the pointer lens can magnify text without it turning to mush.
const SS = 1.5
const MAX_SIDE = 4096

function targetSize(renderer: WebGLRenderer, out: Vector2): Vector2 {
  renderer.getDrawingBufferSize(out)
  const { w, h } = computeTargetSize(out.x, out.y, SS, MAX_SIDE)
  return out.set(w, h)
}

export function createPost(renderer: WebGLRenderer): Post {
  const size = targetSize(renderer, new Vector2())

  const rt = new WebGLRenderTarget(size.x, size.y, {
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: false,
  })

  const uniforms: Record<string, IUniform> = {
    uTexture: { value: rt.texture },
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uVelocity: { value: 0 },
    uMouse: { value: new Vector2(0.5, 0.5) },
    uResolution: { value: new Vector2(size.x, size.y) },
  }

  const quadScene = new Scene()
  quadScene.add(
    new Mesh(
      //
      new PlaneGeometry(2, 2),
      new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms }),
    ),
  )
  const quadCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1)

  function resize() {
    targetSize(renderer, size)
    rt.setSize(size.x, size.y)
    ;(uniforms.uResolution.value as Vector2).set(size.x, size.y)
  }

  function render(scene: Scene, camera: Camera) {
    renderer.setRenderTarget(rt)
    renderer.clear()
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(quadScene, quadCam)
  }

  return { uniforms, resize, render }
}
