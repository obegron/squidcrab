// A lens for the cutscenes: whoever is talking is sharp and the background goes soft. The sun pass, which has the
// depth, leaves in alpha how far out of focus each spot is: below zero in front of the subject, above it behind.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

export class Lens extends Pass {
  constructor() {
    super(); this.enabled = false; this.m = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, asp: { value: 1 }, size: { value: .011 } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform sampler2D tDiffuse; uniform float asp, size; varying vec2 v;
      void main(){
        vec4 c = texture2D(tDiffuse, v); vec3 s = c.rgb; float me = abs(c.a), w = 1., h = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); /* turned a little differently at every pixel, or a big screen shows the pattern */
        for (int i = 1; i < 44; i++) { float k = sqrt((float(i) - .5 + h) / 44.), a = float(i) * 2.39996 + h * 6.2832; vec4 q = texture2D(tDiffuse, v + vec2(cos(a) / asp, sin(a)) * k * size); float o = abs(q.a); if (q.a > c.a) o = min(o, me * 1.5); /* what lies behind doesn't spill over the one in focus */ s += mix(s / w, min(q.rgb, vec3(12.)), smoothstep(k - .12, k + .12, o)); w += 1.; }
        gl_FragColor = vec4(s / w, 1.); }` }); this.q = new FullScreenQuad(this.m);
  }
  setSize(w, h) { this.m.uniforms.asp.value = w / h; }
  render(r, write, read) { this.m.uniforms.tDiffuse.value = read.texture; r.setRenderTarget(this.renderToScreen ? null : write); this.q.render(r); }
  dispose() { this.m.dispose(); this.q.dispose(); }
}
