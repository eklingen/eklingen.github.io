// Ambient declarations for Vite `?raw` GLSL imports. vite/client (pulled in via
// astro/client) already types these as strings; declaring them here documents
// the contract explicitly and keeps it editor/tool independent.

declare module '*.glsl?raw' {
  const src: string
  export default src
}

declare module '*.vert?raw' {
  const src: string
  export default src
}

declare module '*.frag?raw' {
  const src: string
  export default src
}
