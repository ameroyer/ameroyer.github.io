// A foil sticker you can turn in 3D, drawn with plain WebGL2.


const VERT = `#version 300 es
in vec2 p;                      // -1..1
uniform vec2 size; uniform mat3 rot; uniform float bend, lift, zoom, aspect;
out vec2 uv; out vec3 T, N, P;
void main() {
  uv = p * .5 + .5;
  float x = p.x * size.x, b = bend + 1e-4, a = x * b;
  vec3 n = vec3(-sin(a), 0., cos(a));
  vec3 q = vec3(sin(a) / b, p.y * size.y, (1. - cos(a)) / b) + n * lift;
  T = rot * vec3(cos(a), 0., sin(a)); N = rot * n; P = rot * q;
  float w = 4.2 - P.z, k = 2.7 * zoom;   // camera at z = 4.2
  gl_Position = vec4(P.x * k / max(aspect, 1.), P.y * k * min(aspect, 1.), -P.z * .2 * w, w);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; in vec3 T, N, P;
uniform sampler2D art, mask, back, art2, mask2;
uniform bool two, flip;                  // two: drawn on both sides, flip: we are looking at the second one
uniform mat3 rot; uniform vec2 size; uniform int face; uniform float power;
out vec4 o;

vec3 hue(float t) { return .55 + .45 * cos(6.2832 * (t + vec3(0., .33, .67))); }

vec3 moonbeam(vec2 u, vec2 t) {
  vec2 c = u - vec2(0., .12) * size.y; float r = length(c), a = atan(c.y, c.x);
  float tw = atan(t.y, t.x + 1e-4), amt = length(t);
  float ray = pow(abs(cos(a - tw * .5 - amt * 1.2)), 7.) + pow(abs(sin(a - amt * 2.)), 16.) * .7;
  float ring = .5 + .5 * sin(r * 34. - amt * 7.);
  return hue(r * 1.5 - amt * 1.3 + a * .16) * (.16 + ray * (.6 + .5 * ring) + ring * .14);
}

void main() {
  bool rear = face == 2;
  vec2 mirrored = vec2(1. - uv.x, uv.y);
  vec4 m = flip ? texture(mask2, mirrored) : texture(mask, uv);   // r: shape, g: how much foil shows
  float a = clamp((m.r - .5) / max(fwidth(m.r), 1e-3) + .5, 0., 1.);
  if (a < .02) discard;
  vec3 V = normalize(vec3(0., 0., 4.2) - P), n = normalize(N) * (rear ? -1. : 1.);
  vec3 L = normalize(vec3(-.45, .75, 1.));
  float lit = .8 + .3 * max(dot(n, L), 0.);
  float gloss = pow(max(dot(n, normalize(L + V)), 0.), 60.);
  if (face == 1) { o = vec4(vec3(.86, .84, .9) * lit, a); return; }
  if (rear && !two) { o = vec4(texture(back, mirrored).rgb * lit + gloss * .12, a); return; }

  vec3 base = rear ? texture(art2, mirrored).rgb : texture(art, uv).rgb, B = normalize(rot[1]);
  vec2 tilt = vec2(dot(V, normalize(T)) * (rear ? -1. : 1.), dot(V, B));
  vec2 u = ((rear ? mirrored : uv) - .5) * size * 1.2;
  vec3 f = moonbeam(u, tilt);
  float k = power * m.g;
  float lum = dot(base, vec3(.3, .59, .11));
  // Tint the light parts, light up the dark ones: foil stays visible on white and on black
  vec3 tint = base * mix(vec3(1.), clamp(.3 + f * 1.15, 0., 1.4), k * .75 * lum);
  vec3 col = tint + f * k * (.62 - .42 * lum);
  o = vec4(col * lit + gloss * (.18 + .4 * k), a);
}`;

const compile = (gl: WebGL2RenderingContext) => {
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
  return prog;
};

const canvas2d = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')!] as const;
};

/** Pictures for one sticker: front, mask (red: shape, green: foil) and back. */
function paint(img: HTMLImageElement) {
  const n = 1024;
  const [front, f] = canvas2d(n, n), [mask, m] = canvas2d(n, n), [back, b] = canvas2d(n, n);
  f.fillStyle = '#fff'; f.fillRect(0, 0, n, n); f.drawImage(img, 0, 0, n, n);
  // Flat yellow in the shape of the sticker, on black
  m.drawImage(img, 0, 0, n, n);
  m.globalCompositeOperation = 'source-in'; m.fillStyle = '#ff0'; m.fillRect(0, 0, n, n);
  m.globalCompositeOperation = 'destination-over'; m.fillStyle = '#000'; m.fillRect(0, 0, n, n);
  // Backing paper with little four-pointed stars
  b.fillStyle = '#f3f0f1'; b.fillRect(0, 0, n, n); b.fillStyle = '#e3c9d2';
  for (let y = 0; y <= 12; y++) for (let x = 0; x <= 12; x++) {
    const cx = (x + (y % 2) / 2) * 85, cy = y * 85, r = 20, k = 3;
    b.beginPath(); b.moveTo(cx, cy - r);
    b.quadraticCurveTo(cx + k, cy - k, cx + r, cy); b.quadraticCurveTo(cx + k, cy + k, cx, cy + r);
    b.quadraticCurveTo(cx - k, cy + k, cx - r, cy); b.quadraticCurveTo(cx - k, cy - k, cx, cy - r);
    b.fill();
  }
  return [front, mask, back];
}

export class FoilSticker {
  power = 0.55;
  private canvas = document.createElement('canvas');
  private gl: WebGL2RenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private count: number;
  private ready = false;
  private moved = 0;
  private yaw = 0; private pitch = 0; private vYaw = 0; private vPitch = 0;
  private sway = 1; private restAt = 0; private last: PointerEvent | null = null; private raf = 0;
  private still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(img: HTMLImageElement, name: string, private phase: number, private backSrc?: string) {
    const gl = this.canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl;
    const prog = compile(gl);
    gl.useProgram(prog);
    for (const n of ['size', 'rot', 'bend', 'lift', 'zoom', 'aspect', 'art', 'mask', 'back', 'art2', 'mask2', 'two', 'flip', 'face', 'power'])
      this.u[n] = gl.getUniformLocation(prog, n);
    const n = 40, v: number[] = [];
    for (let i = 0; i < n; i++) {   // vertical strips are enough: it only bends sideways
      const a = (i / n) * 2 - 1, b = ((i + 1) / n) * 2 - 1;
      v.push(a, -1, b, -1, b, 1, a, -1, b, 1, a, 1);
    }
    this.count = v.length / 2;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);

    this.canvas.tabIndex = 0;
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', `${name} sticker in 3D. Drag or use the arrow keys to turn it.`);
    this.listen();
    img.loading = 'eager';
    const other = backSrc ? Object.assign(new Image(), { src: backSrc }) : null;
    Promise.all([img.decode(), other?.decode()]).then(() => {
      const [front, mask, paper] = paint(img);
      this.load([front, mask, paper, ...(other ? paint(other).slice(0, 2) : [])]);
      img.after(this.canvas);
      img.style.visibility = 'hidden';
      this.ready = true;
    }).catch((err) => console.warn('Keeping the flat sticker:', err));
  }

  start() { if (!this.raf) this.raf = requestAnimationFrame(this.frame); }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }

  private load(pictures: HTMLCanvasElement[]) {
    const gl = this.gl;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    pictures.forEach((c, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    });
    const two = pictures.length > 3;
    ['art', 'mask', 'back', 'art2', 'mask2'].forEach((name, i) => gl.uniform1i(this.u[name], i > 2 && !two ? i - 3 : i));
    gl.uniform1i(this.u.two, two ? 1 : 0);
  }

  private listen() {
    const c = this.canvas;
    const cap = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); this.last = e; this.moved = 0; this.vYaw = this.vPitch = 0; });
    c.addEventListener('pointermove', (e) => {
      if (!this.last) return;
      const k = 4 / c.clientHeight, dx = (e.clientX - this.last.clientX) * k, dy = (e.clientY - this.last.clientY) * k;
      this.moved += Math.abs(dx) + Math.abs(dy);
      this.yaw += dx; this.pitch = cap(this.pitch + dy, 0.9);
      this.vYaw = cap(dx, 0.09); this.vPitch = cap(dy, 0.03);
      this.last = e;
    });
    const up = () => (this.last = null);
    c.addEventListener('pointerup', () => {
      up();
      // A click turns a two-sided sticker over: this push adds up to half a turn as it slows down
      if (this.backSrc && this.moved < 0.05) { this.vYaw = Math.PI * 0.04; this.restAt = 0; }
    });
    c.addEventListener('pointercancel', up);
    c.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.backSrc) { this.vYaw = Math.PI * 0.04; this.restAt = 0; }
      const d = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key];
      if (d) { e.preventDefault(); this.vYaw += d[0]; this.vPitch += d[1]; this.restAt = 0; }
    });
  }

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    if (!this.ready) return;
    const { gl, u, canvas } = this;
    if (this.last) {
      this.vYaw *= 0.85; this.vPitch *= 0.85;   // held still: no fling on release
      this.restAt = 0;
    } else {
      this.yaw += this.vYaw; this.vYaw *= 0.96;
      this.pitch = Math.max(-0.9, Math.min(0.9, this.pitch + this.vPitch)); this.vPitch *= 0.93;
      if (Math.abs(this.vYaw) > 0.003) this.restAt = 0;
      else if (!this.restAt) this.restAt = now;
    }
    // Two seconds after the last spin it settles on the front, or on the nearest side if both are drawn, and sways again
    const resting = this.restAt > 0 && now - this.restAt > (this.yaw || this.pitch ? 2000 : 0);
    if (resting) {
      const turn = this.backSrc ? Math.PI : 2 * Math.PI, side = Math.round(this.yaw / turn) * turn;
      this.yaw += (side - this.yaw) * 0.05; this.pitch *= 0.95;
      if (Math.abs(this.yaw - side) < 1e-3) { this.yaw = side % (2 * Math.PI); this.pitch = 0; }
    }
    this.sway += ((resting && !this.still ? 1 : 0) - this.sway) * 0.05;
    const t = now / 1000 + this.phase;
    const y = this.yaw + this.sway * Math.sin(t * 0.8) * 0.6, x = this.pitch + this.sway * Math.sin(t * 0.55) * 0.16;
    const cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x);

    const side = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    if (canvas.width !== side) canvas.width = canvas.height = side;
    gl.viewport(0, 0, side, side);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(u.rot, false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
    gl.uniform2f(u.size, 1, 1);
    gl.uniform1f(u.bend, 0.1 + Math.max(-0.3, Math.min(0.3, this.vYaw * 2)));
    gl.uniform1f(u.zoom, 1.2);
    gl.uniform1f(u.aspect, 1);
    gl.uniform1f(u.power, this.power);
    gl.uniform1i(u.flip, this.backSrc && cx * cy < 0 ? 1 : 0);   // the outline changes when it is edge-on
    // A few stacked layers give the edge some thickness
    const layers = 7, thick = 0.03;
    for (let i = 0; i < layers; i++) {
      gl.uniform1i(u.face, i === 0 ? 2 : i === layers - 1 ? 0 : 1);
      gl.uniform1f(u.lift, (i / (layers - 1) - 0.5) * thick);
      gl.drawArrays(gl.TRIANGLES, 0, this.count);
    }
  };
}
