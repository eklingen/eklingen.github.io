// ===========================================================================
// FULL-PAGE EFFECT. This is the file you edit to restyle the entire site.
// The whole page (nav + all sections, including custom fonts) is rendered into
// uTexture; everything below samples and stylizes it.
//
// Available uniforms:
//   uTexture    sampler2D  the rendered page (sample with vUv)
//   uTime       float      seconds since start
//   uScroll     float      smoothed scroll offset, in CSS pixels
//   uVelocity   float      scroll velocity (px/frame-ish), signed
//   uMouse      vec2       pointer position, 0..1, y up
//   uResolution vec2       drawing buffer size in device pixels
//   vUv         vec2       fragment uv, 0..1
//
// Current effect: a swirl lens that follows the pointer and distorts whatever
// is underneath it, with radial color fringing. Away from the pointer the page
// is crisp (keeps text legible / AA). Edit freely.
// ===========================================================================

precision highp float;

uniform sampler2D uTexture;
uniform float uTime;
uniform float uScroll;
uniform float uVelocity;
uniform vec2 uMouse;
uniform vec2 uResolution;

varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);

  return fract(p.x * p.y);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / uResolution.y;

  // --- pointer swirl lens ---
  vec2 d = uv - uMouse;
  d.x *= aspect; // aspect-correct so the lens is round
  float dist = length(d);

  float radius = 0.30;
  float fall = smoothstep(radius, 0.0, dist); // 1 at center, 0 at the edge
  float fall2 = fall * fall;

  // rotate around the pointer, strongest at the center
  float angle = fall2 * 3.0 + uTime * 0.6 * fall;
  float s = sin(angle), c = cos(angle);
  vec2 rot = vec2(d.x * c - d.y * s, d.x * s + d.y * c);
  rot.x /= aspect;
  vec2 suv = uMouse + rot;

  // pull inward for a little magnification
  suv = mix(suv, uMouse, fall2 * 0.35);

  // gentle living wobble inside the lens
  suv += vec2(sin(uTime * 1.7 + uv.y * 14.0), cos(uTime * 1.5 + uv.x * 14.0)) * 0.006 * fall;

  // --- global scroll reaction (subtle, whole page) ---
  float v = clamp(uVelocity * 0.01, -1.0, 1.0);
  suv.x += sin(uv.y * 16.0 + uTime * 1.2) * 0.003 * v;

  // --- chromatic fringing, strongest inside the lens ---
  vec2 dir = normalize(d + 1e-5);
  float ca = 0.018 * fall + 0.0015 * abs(v);
  float r = texture2D(uTexture, suv + dir * ca).r;
  float g = texture2D(uTexture, suv).g;
  float b = texture2D(uTexture, suv - dir * ca).b;
  vec3 col = vec3(r, g, b);

  // bright rim where the lens meets the page
  float rim = smoothstep(0.03, 0.0, abs(dist - radius)) * 0.18;
  col += rim;

  // faint grain + vignette
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.03;
  vec2 vg = vUv - 0.5;
  col *= 1.0 - dot(vg, vg) * 0.25;

  gl_FragColor = vec4(col, 1.0);
}
