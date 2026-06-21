// three.js ShaderMaterial injects position/uv; declare them only for the linter
// (THREE_LINT, set in .vscode/settings.json). three.js never defines THREE_LINT,
// so at runtime this block is skipped and three's own decls are used.
#ifdef THREE_LINT
  attribute vec3 position;
  attribute vec2 uv;
#endif

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
