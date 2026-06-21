// @ts-check
import { defineConfig } from 'astro/config'

// Plain static output, host-agnostic. GLSL files imported as raw strings.
export default defineConfig({
  output: 'static',
  vite: {
    assetsInclude: ['**/*.glsl', '**/*.vert', '**/*.frag'],
  },
})
