// The sun seen through whatever is in front of it. Near things block the light, distant
// ones sit behind enough lit water to glow, and a radial blur drags the gaps into rays.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const mat = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false });
export class SunRays extends Pass {
  constructor(cam, U) {
    super(); this.cam = cam; this.U = U; this.strength = 0; const rt = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); this.a = rt(); this.b = rt(); this.p = new THREE.Vector3(); this.d = new THREE.Vector3();
    const sun = this.sun = { value: new THREE.Vector2() }, asp = this.asp = { value: 1 };
    this.mask = mat({ tDepth: { value: null }, sun, asp, near: { value: .1 }, far: { value: 400 } }, `uniform sampler2D tDepth; uniform vec2 sun; uniform float asp, near, far; varying vec2 v;
      void main(){ float z = texture2D(tDepth, v).x * 2. - 1.; float d = 2. * near * far / (far + near - z * (far - near)); float open = smoothstep(24., 80., d); float r = length((v - sun) * vec2(asp, 1.));
        gl_FragColor = vec4(vec3(open * (exp(-r * r * 900.) * 7. + exp(-r * r * 60.) * .75 + exp(-r * 4.5) * .12)), 1.); }`);
    this.blur = mat({ t: { value: null }, sun, len: { value: 1 } }, `uniform sampler2D t; uniform vec2 sun; uniform float len; varying vec2 v; void main(){ vec2 st = (sun - v) * len / 14.; vec2 p = v; float w = 1., s = 0.; vec3 c = vec3(0.); for (int i = 0; i < 14; i++) { c += texture2D(t, p).rgb * w; s += w; w *= .93; p += st; } gl_FragColor = vec4(c / s, 1.); }`);
    this.out = mat({ tDiffuse: { value: null }, tDepth: { value: null }, near: { value: .1 }, far: { value: 400 }, t: { value: null }, amt: { value: 0 }, focus: { value: new THREE.Vector2(9, 0) }, core: { value: new THREE.Color(0xfff6dc) }, tint: U.uGlow }, `uniform sampler2D tDiffuse, t, tDepth; uniform float amt, near, far; uniform vec2 focus; uniform vec3 core, tint; varying vec2 v; void main(){ float r = texture2D(t, v).r * amt; r /= 1. + r * .3; float z = texture2D(tDepth, v).x * 2. - 1.; float d = 2. * near * far / (far + near - z * (far - near)); r *= mix(.3, 1., smoothstep(7., 24., d)); /* keep the hero readable */ vec3 s = texture2D(tDiffuse, v).rgb; if (any(isnan(s)) || any(isinf(s))) s = tint * .2; /* bloom would smear one bad pixel over the whole screen */ float c = focus.y * (d > focus.x ? clamp((1. - focus.x * 1.25 / d) * 1.5, 0., 1.) : -clamp((focus.x * .55 / d - 1.) * 1.2, 0., 1.)); /* for the lens, see lens.js */ gl_FragColor = vec4(min(s, vec3(500.)) + mix(tint, core, clamp(r * .8, 0., 1.)) * r, c); }`);
    this.q = new FullScreenQuad();
  }
  setSize(w, h) { this.a.setSize(w >> 1, h >> 1); this.b.setSize(w >> 1, h >> 1); this.asp.value = w / h; }
  draw(r, m, to) { this.q.material = m; r.setRenderTarget(to); this.q.render(r); }
  render(r, write, read) {
    const c = this.cam, f = c.getWorldDirection(this.d).dot(this.U.uSunV.value); this.p.copy(c.position).addScaledVector(this.U.uSunV.value, 100).project(c); this.sun.value.set(this.p.x * .5 + .5, this.p.y * .5 + .5); const off = Math.max(Math.abs(this.p.x), Math.abs(this.p.y)), k = f <= .05 ? 0 : THREE.MathUtils.smoothstep(2.1 - off, 0, 1) * this.strength;
    this.out.uniforms.amt.value = k; if (k > .002) { const m = this.mask.uniforms; m.tDepth.value = read.depthTexture; m.near.value = c.near; m.far.value = c.far; this.draw(r, this.mask, this.a); const b = this.blur.uniforms; for (const [src, dst, len] of [[this.a, this.b, .82], [this.b, this.a, .2], [this.a, this.b, .05]]) { b.t.value = src.texture; b.len.value = len; this.draw(r, this.blur, dst); } this.out.uniforms.t.value = this.b.texture; }
    const o = this.out.uniforms; o.tDepth.value = read.depthTexture; o.near.value = c.near; o.far.value = c.far; o.tDiffuse.value = read.texture; this.draw(r, this.out, this.renderToScreen ? null : write);
  }
  dispose() { this.a.dispose(); this.b.dispose(); for (const m of [this.mask, this.blur, this.out]) m.dispose(); this.q.dispose(); }
}
