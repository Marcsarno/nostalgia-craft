// Draws the street with three.js and handles the camera. Knows nothing about rules: the page tells it what stands where.
(function () {
'use strict';
const SQ = 1 / 1.52; // one square is 5 ft (1.52 m), and the hero models are in metres
const HEROES = ['dave', 'aaron', 'chris', 'marc']; // heroes/NAME.glb, each with its color picture beside it as .jpg
window.HERO_COLORS = { dave: '#f0a030', aaron: '#35c4ae', chris: '#a5c84a', marc: '#5b9df0' };
const FOV = 28, TAN = Math.tan(FOV * Math.PI / 360);
const lin = c => new THREE.Color(c).convertSRGBToLinear();
const E = window.Engine, ROW = () => E.hex ? .866 : 1, HX = () => E.N / 2, HY = () => E.M / 2, HZ = () => HY() * ROW(); // rows of hexes sit closer together
const P = (x, y) => E.hex ? [x - HX() + .25 + (y & 1) / 2, (y - HY() + .5) * .866] : [x - HX() + .5, y - HY() + .5];
const cellAt = (x, z) => E.hex ? E.hexAt(x + HX() - .25, z + (HY() - .5) * .866) : { x: Math.floor(x + HX()), y: Math.floor(z + HY()) };
const hexFlat = r => { const g = new THREE.CircleGeometry(r, 6, Math.PI / 6); g.rotateX(-Math.PI / 2); return g; };

// ---- Fog ---- One small picture of the map, two dots a hex: 0 never seen, about half seen before, 1 in view now. Everything that stands still is darkened by it.
const FOG = { map: { value: null }, size: { value: new THREE.Vector4(1, 1, 1, 0) }, now: null, want: null };
function foggy(m) { m.onBeforeCompile = s => { s.uniforms.fogMap = FOG.map; s.uniforms.fogSize = FOG.size; s.vertexShader = 'attribute vec2 spot; varying vec2 vSpot;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = spot;');
  s.fragmentShader = 'uniform sampler2D fogMap; uniform vec4 fogSize; varying vec2 vSpot;\n' + s.fragmentShader.replace('#include <encodings_fragment>', 'if (fogSize.w > .5) { float f = texture2D(fogMap, vec2(vSpot.x / fogSize.x + .5, vSpot.y / fogSize.y + .5)).r; float g = dot(gl_FragColor.rgb, vec3(.3, .59, .11)); vec3 dim = mix(gl_FragColor.rgb, vec3(g), .5) * vec3(.36, .33, .46); vec3 far = vec3(g) * vec3(.085, .075, .125) + vec3(.012, .009, .02); gl_FragColor.rgb = f > .5 ? mix(dim, gl_FragColor.rgb, f * 2. - 1.) : mix(far, dim, f * 2.); }\n#include <encodings_fragment>'); }; return m; }

// Everything that never moves is baked into one mesh with painted corners, so an old phone draws it in one go.
class Bake {
  constructor() { this.p = []; this.n = []; this.c = []; this.s = []; }
  add(geo, color, x, y, z, ry, rx, rz) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1))); g.computeVertexNormals();
    const q = lin(color), a = g.attributes; for (let i = 0; i < a.position.count; i++) { this.p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); this.s.push(a.position.getX(i), a.position.getZ(i)); this.n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); this.c.push(q.r, q.g, q.b); } return this;
  }
  pin(from, x, z) { for (let i = from / 3 * 2; i < this.p.length / 3 * 2; i += 2) { this.s[i] = x; this.s[i + 1] = z; } return this; } // a whole building lights up at once, by the fog at its middle
  box(w, h, d, color, x, y, z, ry, rx, rz) { return this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, ry, rx, rz); }
  tile(x0, z0, x1, z1, y, color) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); return this.add(g, color, (x0 + x1) / 2, y, (z0 + z1) / 2); }
  mesh() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('spot', new THREE.Float32BufferAttribute(this.s, 2)); const m = new THREE.Mesh(g, foggy(new THREE.MeshLambertMaterial({ vertexColors: true }))); m.receiveShadow = true; return m; }
}
function wedge(w, h, d, tw, td) { // a box that narrows toward the top
  const g = new THREE.BoxGeometry(w, h, d), a = g.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) { a.setX(i, a.getX(i) * tw / w); a.setZ(i, a.getZ(i) * td / d); } return g;
}
const mix = (c, f) => { const q = new THREE.Color(c).multiplyScalar(f); q.r = Math.min(1, q.r); q.g = Math.min(1, q.g); q.b = Math.min(1, q.b); return '#' + q.getHexString(); };

const PROPS = {
  car(b, x, z, w, d, color) { // three spaces long
    const ry = w > d ? 0 : E.hex && E.N <= 16 ? Math.PI * 2 / 3 : Math.PI / 2, cs = Math.cos(ry), sn = Math.sin(ry), at = (geo, c, lx, y, lz) => b.add(geo, c, x + lx * cs + lz * sn, y, z - lx * sn + lz * cs, ry), B = (a, h, e) => new THREE.BoxGeometry(a, h, e);
    at(B(2.84, .34, 1.06), color, 0, .42, 0); at(wedge(1.66, .36, .98, 1.12, .82), '#39404f', -.12, .77, 0); at(B(1.1, .05, .82), mix(color, 1.12), -.12, .965, 0);
    for (const s of [-1, 1]) { at(wedge(.1, .36, 1, .1, .84), mix(color, .9), -.12 + s * .06, .77, 0); at(B(.07, .13, 1.1), '#5b5863', s * 1.43, .33, 0);
      for (const t of [-1, 1]) { const g = new THREE.CylinderGeometry(.25, .25, .16, 10); g.rotateX(Math.PI / 2); at(g, '#26252d', s * .88, .25, t * .49); const hub = new THREE.CylinderGeometry(.12, .12, .17, 8); hub.rotateX(Math.PI / 2); at(hub, '#b9b6bd', s * .88, .25, t * .495); }
      for (const t of [-1, 1]) at(B(.04, .11, .2), s > 0 ? '#ffe9a8' : '#c8352b', s * 1.425, .48, t * .38); }
    at(B(.5, .012, .34), '#8a5a3c', .95, .597, .22); at(B(.3, .012, .22), '#8a5a3c', -1.15, .597, -.25); // rust
  },
  van(b, x, z, w, d, color) { // as tall as a wall: nobody sees past it
    b.box(1.95, 1.5, 1.08, color, x - .42, .98, z).box(1.97, .12, 1.1, mix(color, .7), x - .42, .55, z).box(1.99, .06, 1.12, '#f6efe2', x - .42, 1.72, z); b.add(wedge(.86, .98, 1.02, .6, .96), mix(color, 1.1), x + .98, .74, z).box(.05, .34, .84, '#39404f', x + 1.27, .98, z, 0, 0, .28).box(.34, .3, 1.04, '#39404f', x + .96, 1, z).box(.1, .14, 1.08, '#5b5863', x + 1.42, .34, z);
    b.box(.9, .5, 1.1, '#f6efe2', x - .5, 1.15, z).box(.5, .18, 1.12, '#a23b34', x - .5, 1.15, z); for (const q of [-1.02, .95]) for (const t of [-1, 1]) { const g = new THREE.CylinderGeometry(.27, .27, .16, 10); g.rotateX(Math.PI / 2); b.add(g, '#26252d', x + q, .27, z + t * .5); }
  },
  shop(b, x, z, w, d, color) { // flat roof, striped awning, sign
    const W = w - .24, D = d - .3, f = z + D / 2; b.box(W, 2.1, D, color, x, 1.05, z).box(W + .12, .2, D + .12, '#6d4f5b', x, 2.15, z).box(W - .25, .06, D - .25, '#8d7c80', x, 2.24, z).box(.7, .34, .6, '#b9b2b6', x - W * .2, 2.42, z - .3).box(.3, .5, .3, '#8a8288', x + W * .28, 2.48, z - .5);
    b.box(W * .7, .8, .06, '#ffd98a', x - W * .1, .85, f + .01).box(W * .7 + .1, .08, .08, '#f6efe2', x - W * .1, .42, f + .02).box(.05, .8, .08, '#f6efe2', x - W * .1, .85, f + .02).box(.55, 1.2, .07, '#2a7f79', x + W * .36, .62, f + .01);
    const n = 8; for (let i = 0; i < n; i++) b.box((W - .1) / n, .06, .5, i % 2 ? '#f6efe2' : '#c8453a', x - W / 2 + .05 + (i + .5) * (W - .1) / n, 1.42, f + .2, 0, .45); b.box(W * .62, .42, .08, '#2a7f79', x, 1.86, f + .03).box(W * .5, .1, .1, '#f6efe2', x, 1.86, f + .04);
  },
  house(b, x, z, w, d, color) {
    const W = w - .24, D = d - .3, front = z + D / 2; b.box(W, 1.9, D, color, x, .95, z).box(W + .08, .22, D + .08, '#8b6f68', x, .11, z);
    const roof = new THREE.CylinderGeometry(0, 1, 1, 4, 1); roof.rotateY(Math.PI / 4); roof.scale((W + .5) / Math.SQRT2, 1.15, (D + .5) / Math.SQRT2); b.add(roof, '#6d4f5b', x, 2.47, z); b.box(.4, .8, .4, '#a5584a', x + W * .28, 2.6, z - .5);
    b.box(.62, 1.15, .08, '#a23b34', x, .68, front + .02).box(.8, .1, .3, '#cfc4b8', x, .05, front + .1).box(1.3, .08, .4, '#6d4f5b', x, 1.38, front + .15).box(.06, .06, .05, '#f2c14e', x + .2, .66, front + .08);
    for (const s of [-1, 1]) b.box(.92, .72, .06, '#f6efe2', x + s * W * .33, .98, front + .01).box(.78, .58, .08, '#ffd98a', x + s * W * .33, .98, front + .015).box(.05, .58, .1, '#f6efe2', x + s * W * .33, .98, front + .02);
  },
  hedge(b, x, z, w, d) { for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const k = Math.abs(i * 7 + j * 5 + Math.round(x * 3 + z)) % 3, g = new THREE.IcosahedronGeometry(.52, 0); g.scale(1, .78 + k * .07, 1); b.add(g, ['#6f9a3f', '#5f8a3a', '#7ba647'][k], x - w / 2 + .5 + i, .34, z - d / 2 + .5 + j, k * 1.1); b.box(.8, .3, .8, '#55803a', x - w / 2 + .5 + i, .15, z - d / 2 + .5 + j, k * .4); } },
  tree(b, x, z) { b.add(new THREE.CylinderGeometry(.1, .15, 1.1, 6), '#7a5340', x, .55, z); [[0, 1.55, 0, .68, '#d99a3a'], [.34, 1.3, .18, .46, '#c98430'], [-.3, 1.35, .1, .46, '#e6ad4a'], [.05, 2.05, -.05, .42, '#e6ad4a']].forEach(([a, h, c, r, k], i) => b.add(new THREE.IcosahedronGeometry(r, 0), k, x + a, h, z + c, i)); },
  fence(b, x, z, w) { b.box(w - .06, .07, .05, '#f3ede4', x, .24, z).box(w - .06, .07, .05, '#f3ede4', x, .46, z); for (let i = 0; i < w * 4; i++) { const px = x - w / 2 + .125 + i * .25; b.box(.13, .58, .05, '#fffaf0', px, .29, z + .04); } },
  lamp(b, x, z) { b.add(new THREE.CylinderGeometry(.16, .22, .2, 8), '#4a4755', x, .1, z).add(new THREE.CylinderGeometry(.045, .06, 2.5, 6), '#4a4755', x, 1.3, z).box(.6, .06, .07, '#4a4755', x + .25, 2.54, z).box(.36, .08, .18, '#3c3a46', x + .5, 2.52, z).box(.28, .04, .13, '#ffe9a8', x + .5, 2.465, z); },
  barrier(b, x, z) { for (let i = 0; i < 6; i++) b.box(.14, .2, .07, i % 2 ? '#f6efe2' : '#e8722c', x - .35 + i * .14, .44, z); for (const s of [-1, 1]) b.box(.07, .5, .3, '#4a4755', x + s * .34, .25, z); },
  school(b, x, z, w, d, color) { // long brick building with a row of windows
    const W = w - .3, D = d - .3, f = z + D / 2; b.box(W, 2.7, D, color, x, 1.35, z).box(W + .14, .22, D + .14, '#e9dccb', x, 2.75, z).box(W - .3, .06, D - .3, '#8d7c80', x, 2.88, z).box(W + .04, .14, D + .04, '#e9dccb', x, 1.42, z); for (const q of [-3, 1.6, 3.4]) b.box(.9, .4, .7, '#b9b2b6', x + q, 3.05, z - .2);
    const n = Math.floor(W / 1.05); for (let i = 0; i < n; i++) { const px = x - W / 2 + (i + .5) * W / n; if (Math.abs(px - x) < .8) continue; for (const y of [.85, 2.05]) b.box(.62, .6, .06, '#f6efe2', px, y, f + .01).box(.5, .48, .08, '#bfe0e6', px, y, f + .015); }
    b.box(1.5, 2.1, .3, '#e9dccb', x, 1.05, f + .05).box(1.05, 1.4, .1, '#2a5f79', x, .7, f + .2).box(.06, 1.4, .12, '#e9dccb', x, .7, f + .21).box(1.9, .12, .6, '#e9dccb', x, 1.85, f + .25); },
  bus(b, x, z, w, d, color) { b.box(w - .3, 1.2, 1.1, color, x, .98, z).box(w - .5, .1, 1, '#f6efe2', x, 1.62, z).box(w - .9, .36, 1.14, '#39404f', x - .1, 1.24, z).box(w - .28, .08, 1.13, '#2f2b38', x, .8, z).box(.06, .5, .9, '#39404f', x + w / 2 - .14, 1.2, z); for (let i = 1; i < w; i++) b.box(.08, .36, 1.15, color, x - w / 2 + i, 1.24, z); for (const q of [-w / 2 + .75, w / 2 - .75]) for (const t of [-1, 1]) { const g = new THREE.CylinderGeometry(.3, .3, .16, 10); g.rotateX(Math.PI / 2); b.add(g, '#26252d', x + q, .3, z + t * .5); } },
  container(b, x, z, w, d, color) { b.box(w - .16, 1.66, .98, color, x, .85, z).box(w - .1, .1, 1.04, mix(color, .7), x, .07, z).box(w - .1, .1, 1.04, mix(color, 1.15), x, 1.68, z); for (let i = 0; i < w * 4 - 1; i++) b.box(.07, 1.45, 1.03, mix(color, .84), x - w / 2 + .3 + i * .25, .86, z); },
  crate(b, x, z, w) { for (let i = 0; i < w; i++) { const q = x - w / 2 + .5 + i; b.box(.72, .6, .68, '#b98a55', q, .3, z, i * .2).box(.76, .09, .72, '#8f6639', q, .56, z, i * .2).box(.76, .09, .72, '#8f6639', q, .06, z, i * .2); } },
  rock(b, x, z) { const g = new THREE.DodecahedronGeometry(.46, 0); g.scale(1, .75, .9); b.add(g, '#9a95a0', x, .26, z, .5); b.add(new THREE.DodecahedronGeometry(.2, 0), '#87828e', x + .36, .12, z + .2, 1); },
  pump(b, x, z) { b.box(.8, .12, .8, '#d8cbbb', x, .06, z).box(.44, 1, .34, '#e0483a', x, .6, z).box(.36, .28, .36, '#f6efe2', x, .8, z).box(.5, .08, .4, '#f6efe2', x, 1.12, z).box(.06, .5, .06, '#26252d', x + .28, .55, z); },
  climb(b, x, z) { for (const q of [-.7, 0, .7]) for (const t of [-.3, .3]) b.box(.07, .95, .07, '#3b78b5', x + q, .47, z + t); for (const y of [.5, .92]) for (const t of [-.3, .3]) b.box(1.5, .07, .07, '#e0a52e', x, y, z + t); for (const q of [-.7, 0, .7]) b.box(.07, .07, .66, '#c8453a', x + q, .92, z); },
  bench(b, x, z) { b.box(1.5, .08, .42, '#a9794b', x, .36, z).box(1.5, .3, .07, '#a9794b', x, .6, z - .2); for (const s of [-1, 1]) b.box(.08, .36, .4, '#4a4755', x + s * .6, .18, z); },
  hydrant(b, x, z) { b.add(new THREE.CylinderGeometry(.15, .18, .5, 8), '#c8352b', x, .25, z).add(new THREE.SphereGeometry(.16, 8, 5), '#e0483a', x, .52, z).box(.5, .13, .13, '#e0483a', x, .34, z); },
  dumpster(b, x, z, w) { b.add(wedge(w - .3, .8, .7, w - .12, .84), '#3f7a5c', x, .46, z).box(w - .08, .07, .9, '#2f5d48', x, .89, z, 0, -.06); }
};

Object.assign(PROPS, window.LIVED);
const N = 16, HALF = 8; // the two small boards
function blockGround(S) { // the corner: a road up the middle (7-9) meets a cross street at the bottom (13-15), parking lot on the left, back yards on the right
  const b = new Bake(), F = 30, hex = E.hex, L = HALF, out = .74, R = ROW(), Z = y => (y - HALF) * R;
  const C = { road: ['#8d838d', '#877d87'], walk: ['#e0d3c3', '#d8cbbb'], lot: ['#a89da3', '#a2979d'], grass: ['#93b35a', '#8bab53'], path: ['#dccfbe', '#d5c8b7'] };
  const kind = (x, y) => y >= 13 ? 'road' : y === 12 ? (x >= 7 && x <= 9 ? 'road' : 'walk') : x >= 7 && x <= 9 ? 'road' : x === 6 || x === 10 ? 'walk' : x > 10 ? (y === 10 && x > 10 && x < 13 || y === 3 && x > 12 ? 'path' : 'grass') : y >= 9 || y < 3 ? 'grass' : 'lot';
  const g = mix('#8fae56', out), a = mix('#8a808a', out), w = mix('#d8cbbb', out), l = mix('#a2979d', out); b.tile(-F, -F, F, F, -.03, g); b.tile(-F, Z(13), F, Z(16) + .1, -.02, a); b.tile(-F, Z(12), F, Z(13), -.02, w); b.tile(-F, Z(16) + .1, F, Z(17), -.02, w); b.tile(-F, Z(3), -L, Z(9), -.02, l); b.tile(-2, -F, 3, -L * R, -.02, w); b.tile(-1, -F, 2, -L * R, -.015, a);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [px, pz] = P(x, y), k = (x + y) % 2, wall = S.tall && S.tall[y * N + x], c = hex && wall ? '#a8988e' : C[kind(x, y)][k]; if (hex) b.add(hexFlat(.5774), '#6f6672', px, 0, pz).add(hexFlat(wall ? .5774 : .557), c, px, .004, pz); else b.tile(px - .5, pz - .5, px + .5, pz + .5, 0, c); }
  if (!hex) for (let i = 0; i <= N; i++) { const q = i - HALF; b.tile(q - .014, -L, q + .014, L, .004, '#6f6672'); b.tile(-L, q - .014, L, q + .014, .004, '#6f6672'); }
  const mx = .5 + (hex ? .25 : 0); for (let z = Z(0) + .3; z < Z(11.4); z += 2) b.tile(mx - .05, z, mx + .05, z + 1.1, .008, '#f0c04a'); for (let x = -L + .4; x < L; x += 2) b.tile(x, Z(14.5) - .05, x + 1.1, Z(14.5) + .05, .008, '#f0c04a');
  if (!hex) for (const y of [4, 5, 6, 7, 8, 9]) b.tile(-L + .1, Z(y) - .03, -L + .9, Z(y) + .03, .008, '#f4eee6'); return b.mesh();
}
const COL = { road: '#8a808a', walk: '#dccfbf', lot: '#a69ba1', grass: '#8fae56', path: '#d8cab8', dirt: '#bda27d', water: '#5f9fb8', drive: '#c9beb6', deck: '#b98f66', sand: '#e0c68e' };
function townGround(S, props) { // each hex its own flat color with a little unevenness, so lawns and roads read as one surface
  const A = E.arenaOf('town'), b = new Bake(), X = HX(), F = 46, Z = y => (y - HY()) * .866, far = (k, x0, x1, y0, y1, h) => b.tile(x0, Z(y0), x1, Z(y1), h, COL[k]); far('grass', -F - X, F + X, -34, E.M + 34, -.05); for (const s of [-1, 1]) { const x0 = s < 0 ? -F - X : X, x1 = s < 0 ? -X : F + X; far('road', x0, x1, 19, 25, -.04); far('walk', x0, x1, 18, 19, -.04); far('walk', x0, x1, 25, 26, -.04); far('road', x0, x1, 39, 44.2, -.04); far('walk', x0, x1, 38, 39, -.04); } far('walk', -F - X, F + X, 44.2, 45.4, -.04);
  const wet = new Set(); for (const p of props) if (p[0] === 'water') for (const c of E.covers(p)) wet.add(c.y * E.N + c.x); const rough = { grass: .1, dirt: .09, sand: .07, road: .035, lot: .035 };
  for (let y = 0; y < E.M; y++) for (let x = 0; x < E.N; x++) { const [px, pz] = P(x, y), i = y * E.N + x, w = wet.has(i), k = w ? 'water' : A.ground(x, y), v = ((x * 73 + y * 151 + x * y * 7) % 17) / 16 - .5, c = mix(COL[k], 1 + v * (rough[k] || .03)); b.add(hexFlat(.5774), w ? '#4b8aa5' : mix(COL[k], .8), px, 0, pz).add(hexFlat(w ? .5774 : .556), c, px, .004, pz);
    if (k === 'grass' && (x * 31 + y * 17) % 13 === 0 && !S.blocks[i]) for (let q = 0; q < 3; q++) b.box(.05, .12, .05, q ? '#7ba647' : ['#f6efe2', '#f2c14e', '#e08a9a'][(x + y) % 3], px - .2 + q * .2, .06, pz + (q % 2) * .2 - .1, q); if (k === 'grass' && (x * 11 + y * 29) % 19 === 0) b.add(hexFlat(.12), '#d99a3a', px + .2, .01, pz - .1).add(hexFlat(.09), '#c98430', px - .15, .01, pz + .15); }
  const line = (x0, y0, x1, y1, c, h) => b.tile(x0, y0, x1, y1, h || .009, c), at = (x, y) => P(x, y), white = '#f1e9df', yel = '#f0c04a';
  for (let x = -X - F; x < X + F; x += 2.2) { if (Math.abs(x - at(31, 0)[0]) > 4.5) line(x, Z(22) - .05, x + 1.2, Z(22) + .05, yel); line(x, Z(41.6) - .05, x + 1.2, Z(41.6) + .05, yel); } for (let z = Z(27.6); z < Z(38.4); z += 2.1) line(at(31.75, 0)[0] - .05, z, at(31.75, 0)[0] + .05, z + 1.1, yel); // lane lines
  for (let i = 0; i < 7; i++) { const x = at(29, 0)[0] - .1 + i * .93; line(x, Z(25.15), x + .45, Z(26.5), white); line(x, Z(37.5), x + .45, Z(38.9), white); } // crossings
  for (const x of [1, 3.4, 5.9]) line(at(x, 0)[0] - .2, Z(7), at(x, 0)[0] - .13, Z(11), white); for (const x of [37.2, 39.7, 42.2, 44.7, 47.2]) line(at(x, 0)[0] + .1, Z(32.7), at(x, 0)[0] + .17, Z(36.3), white); for (const [x0, x1] of [[6, 11], [11.4, 15]]) b.box(x1 - x0 - 1, .08, .5, '#d8cbbb', (at(x0, 11)[0] + at(x1, 11)[0]) / 2 - .5, .04, at(0, 11)[1]); // parking spaces, pump islands
  for (const [x0, y0, x1] of [[20, 22.6, 27], [21, 23.1, 27]]) { line(at(x0, 0)[0], Z(y0) - .06, at(x1, 0)[0], Z(y0) + .06, '#5d5560', .008); } // skid marks up to the bus
  return b.mesh();
}
function ground() { // y squares 0-3 yards, 4 and 9 sidewalks, 5-8 street, 10-15 parking lot. It carries on past the edge, darker and with no grid.
  const b = new Bake(), L = HALF, F = 30, Z = y => (y - HALF) * ROW(), hex = E.hex, band = (y0, y1, c, x0, x1, h) => b.tile(x0, Z(y0), x1, Z(y1), h || 0, c), out = .74;
  const far = [[-16, 4, '#8fae56'], [4, 5, '#d8cbbb'], [5, 9, '#8a808a'], [9, 10, '#d8cbbb'], [10, 30, '#9a8f97']]; for (const [a, e, c] of far) { const k = mix(c, out); band(a, e, k, -F, -L); band(a, e, k, L, F); } if (hex) for (const [a, e, c] of far) band(a, e, mix(c, out), -L, L, -.02); else { band(-16, 0, mix('#8fae56', out), -L, L); band(16, 30, mix('#9a8f97', out), -L, L); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [px, pz] = P(x, y), k = (x + y) % 2; let c = y < 4 ? (x === 14 ? ['#c9bdb4', '#c2b6ad'] : x === 3 && y === 3 || x === 11 && y === 3 ? ['#dccfbe', '#d5c8b7'] : ['#93b35a', '#8bab53']) : y === 4 || y === 9 ? ['#e0d3c3', '#d8cbbb'] : y < 9 ? ['#8d838d', '#877d87'] : ['#a0959d', '#998e96']; if (hex) b.add(hexFlat(.5774), '#6f6672', px, 0, pz).add(hexFlat(.557), c[k], px, .004, pz); else b.tile(px - .5, pz - .5, px + .5, pz + .5, 0, c[k]); }
  const line = (x0, z0, x1, z1, c) => b.tile(x0, z0, x1, z1, .004, c); if (!hex) for (let i = 0; i <= N; i++) { const a = i - HALF; line(a - .014, -L, a + .014, L, '#6f6672'); line(-L, a - .014, L, a + .014, '#6f6672'); }
  for (let x = -L + .4; x < L; x += 2) b.tile(x, Z(7) - .05, x + 1.1, Z(7) + .05, .008, '#f0c04a'); // middle of the road
  if (hex) for (const k of [2, 3, 4, 5, 6, 7, 12, 13, 14, 15]) b.add(new THREE.PlaneGeometry(.07, 3.1).rotateX(-Math.PI / 2), '#f4eee6', P(k, 12)[0] - .5, .008, P(k, 12)[1], Math.PI / 6);
  else for (const x of [1, 2, 3, 4, 5, 6, 11, 12, 13, 14, 15]) b.tile(x - HALF - .035, Z(10.9), x - HALF + .035, Z(14.05), .006, '#f4eee6'); // parking spaces
  for (const y of [5, 9]) if (hex) for (const s of [-1, 1]) b.box(F - L, .05, .07, '#b9aca0', s * (F + L + .6) / 2, .012, Z(y)); else b.box(F * 2, .05, .07, '#b9aca0', 0, .012, Z(y)); // curbs
  return b.mesh();
}

window.makeBoard = function (holder, onTap, onView) {
  const renderer = window.TEST_RENDERER || new THREE.WebGLRenderer({ antialias: true });
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; holder.prepend(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 1, 160); scene.background = new THREE.Color('#57505f');
  scene.add(new THREE.HemisphereLight(0xfff3e6, 0x8f7fb0, .66)); const sun = new THREE.DirectionalLight(0xffe2b8, .78); sun.position.set(-8, 15, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -12, near: 1, far: 40 }); sun.shadow.normalBias = .03; sun.shadow.radius = 2; scene.add(sun);
  const mat = c => new THREE.MeshLambertMaterial({ color: lin(c) });
  const box = (w, h, d, c, x, y, z, rx, rz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? mat(c) : c); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, 0, rz || 0); return m; };
  const group = (...a) => { const g = new THREE.Group(); a.forEach(m => g.add(m)); return g; };
  let fixed = new THREE.Group(), pieces = {}, bars = null, things = new THREE.Group(), tallOnes = null, shades = new THREE.Group(), paint = new THREE.Group(), blocks = []; scene.add(fixed, paint, shades);
  const shade = new THREE.CircleGeometry(.38, 18); shade.rotateX(-Math.PI / 2); const shadeMat = new THREE.MeshBasicMaterial({ color: 0x2a1f3a, transparent: true, opacity: .34, depthWrite: false });
// Which weapon each robot holds and where it sits (from Marc's fitted scenes, written by rig-tools/arm.py).
const GEAR = {"relay":{"Pulse-Pistol":[0.99,0.0,0.139,0.0,0.005,0.999,-0.035,0.0,-0.139,0.035,0.99,0.0,0.145,1.27,0.55,1.0]},"ranger":{"Sniper-Rifle":[0.743,0.0,-0.669,0.0,-0.058,0.996,-0.065,0.0,0.667,0.087,0.74,0.0,-0.12,1.22,0.24,1.0]},"patrol":{"Scattergun":[0.731,0.0,-0.682,0.0,-0.048,0.998,-0.051,0.0,0.68,0.07,0.73,0.0,-0.105,1.23,0.247,1.0]},"breaker":{"Hydraulic-Crusher":[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.299,1.206,0.073,1.0]},"bulwark":{"Chest-Cannon":[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,2.191,0.611,1.0]},"barricade":{"Arm-Mounted-Chainsaw":[0.848,0.0,-0.53,0.0,0.128,0.97,0.205,0.0,0.514,-0.242,0.823,0.0,0.363,1.193,0.095,1.0],"Riot-Shield":[0.975,0.155,-0.156,0.0,-0.172,0.98,-0.097,0.0,0.138,0.122,0.983,0.0,-0.343,1.005,0.418,1.0]}};
  const loaded = {}, bots7 = {}; // Marc's seven robots, by type

  function person(c, wide) { const s = '#d9a27e', t = '#4a5060'; return group(box(.13 * wide, .5, .16, t, -.1 * wide, .25), box(.13 * wide, .5, .16, t, .1 * wide, .25), box(.42 * wide, .46, .24, c, 0, .73), box(.1, .44, .13, c, -.27 * wide, .72), box(.1, .44, .13, c, .27 * wide, .72), box(.2, .24, .2, s, 0, 1.1)); }
  function robot(type) { // stand-ins: each one a clear silhouette, until the real models come
    const w = '#eadfd2', d = '#4a4450', eye = new THREE.MeshBasicMaterial({ color: 0xff3a24 });
    if (type === 'tower') { const r = '#e0483a', g = group(box(.8, .3, .8, d, 0, .15), box(.5, .5, .5, w, 0, .5), box(.34, .06, .02, eye, 0, .55, .26)); for (let i = 0; i < 4; i++) { const sx = i % 2 ? 1 : -1, sz = i < 2 ? 1 : -1; g.add(box(.07, 2.5, .07, i % 3 ? r : w, sx * .15, 1.9, sz * .15)); } for (const y of [1.2, 1.9, 2.6]) g.add(box(.42, .07, .42, r, 0, y)); const dish = new THREE.Mesh(new THREE.ConeGeometry(.42, .24, 10, 1, true), new THREE.MeshLambertMaterial({ color: lin(w), side: THREE.DoubleSide })); dish.position.set(0, 2.9, .22); dish.rotation.x = -1.2; g.add(dish, box(.05, .7, .05, d, 0, 3.4), box(.2, .2, .2, eye, 0, 3.75)); return g; }
    if (type === 'relay') { const b = '#35c4ae', g = group(box(.5, .2, .5, w, 0, 1.15), box(.3, .14, .3, d, 0, 1), box(.16, .08, .04, eye, 0, 1.15, .26), box(.06, .06, .34, '#2f2b38', 0, .95, .22)); for (const s of [-1, 1]) for (const t of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .03, 12), mat(b)); r.position.set(s * .36, 1.28, t * .36); g.add(r, box(.3, .05, .05, d, s * .24, 1.2, t * .28)); } return g; }
    if (type === 'sentinel') { const g = robot('bug'); g.scale.setScalar(.82); g.children[5].material = mat('#e0843a'); return group(g); }
    if (type === 'ranger') { const b = '#6f93d8'; return group(box(.1, .62, .12, d, -.1, .31), box(.1, .62, .12, d, .1, .31), box(.3, .42, .22, w, 0, .82), box(.34, .1, .26, b, 0, .98), box(.2, .22, .2, w, 0, 1.18), box(.07, .07, .04, eye, .03, 1.19, .11), box(.06, .22, .06, b, -.1, 1.36), box(.07, .09, 1.05, '#2f2b38', .17, .9, .42), box(.1, .14, .24, b, .17, .88, .1), box(.08, .08, .34, d, -.06, .84, .24)); }
    if (type === 'patrol') { const o = '#c95bd6'; return group(box(.16, .46, .2, d, -.15, .23), box(.16, .46, .2, d, .15, .23), box(.52, .5, .32, w, 0, .72), box(.54, .12, .34, o, 0, .62), box(.26, .24, .24, w, 0, 1.1), box(.2, .06, .02, eye, 0, 1.11, .13), box(.17, .19, .52, '#2f2b38', -.36, .76, .2), box(.17, .19, .52, '#2f2b38', .36, .76, .2), box(.11, .11, .16, o, -.36, .76, .5), box(.11, .11, .16, o, .36, .76, .5)); }
    if (type === 'bulwark') { const y = '#f2b632'; return group(box(.26, .42, .3, d, -.22, .21), box(.26, .42, .3, d, .22, .21), box(.86, .62, .52, w, 0, .75), box(.3, .2, .28, d, 0, 1.16), box(.24, .06, .02, eye, 0, 1.17, .15), box(.24, .44, .26, d, -.56, .68), box(.24, .44, .26, d, .56, .68), box(.36, .32, .38, y, -.56, .4, .08), box(.36, .32, .38, y, .56, .4, .08), box(.26, .26, .8, '#2f2b38', .36, 1.24, -.02), box(.3, .3, .12, '#e0483a', .36, 1.24, .4)); }
    if (type === 'hauler') return group(box(.24, .4, .28, d, -.2, .2), box(.24, .4, .28, d, .2, .2), box(.82, .62, .5, w, 0, .72), box(.34, .3, .56, '#f2b632', -.42, .98), box(.34, .3, .56, '#f2b632', .42, .98), box(.2, .6, .24, d, -.5, .55), box(.2, .6, .24, d, .5, .55), box(.3, .2, .28, d, 0, 1.13), box(.24, .06, .02, eye, 0, 1.14, .15));
    if (type === 'grabber') return group(box(.12, .56, .14, d, -.1, .28), box(.12, .56, .14, d, .1, .28), box(.36, .44, .24, w, 0, .78), box(.09, .09, .62, d, -.27, .88, .28), box(.09, .09, .62, d, .27, .88, .28), box(.16, .2, .1, '#c95bd6', -.27, .88, .6), box(.16, .2, .1, '#c95bd6', .27, .88, .6), box(.22, .24, .22, w, 0, 1.14), box(.16, .05, .02, eye, 0, 1.15, .12));
    if (type === 'trimmer') { const blade = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .05, 12), mat('#7fbf4a')); blade.position.set(0, .3, .42); return group(blade, box(.14, .5, .16, d, -.12, .25), box(.14, .5, .16, d, .12, .25), box(.42, .42, .28, w, 0, .7), box(.07, .07, .5, d, 0, .5, .3, .6), box(.24, .2, .22, w, 0, 1.02), box(.18, .05, .02, eye, 0, 1.03, .12), box(.26, .36, .16, '#7fbf4a', 0, .76, -.2)); }
    return group(box(.1, .42, .1, d, -.24, .24, -.1, .6), box(.1, .42, .1, d, .24, .24, -.1, .6), box(.1, .36, .1, d, -.24, .2, .1, -.6), box(.1, .36, .1, d, .24, .2, .1, -.6), box(.4, .28, .5, w, 0, .54, 0, .2), box(.44, .08, .3, '#6f93d8', 0, .72, -.06, .2), box(.2, .18, .2, w, 0, .72, .26), box(.15, .05, .02, eye, 0, .73, .37));
  }
  function build(u) {
    let g;
    if (u.kind === 'hero') { const c = window.HERO_COLORS[u.id]; g = loaded[u.id] ? loaded[u.id].clone() : person(c, u.id === 'dave' ? 1.4 : 1); g.rotation.y = Math.PI - .4; const ring = new THREE.Mesh(new THREE.RingGeometry(.37, .47, 28), new THREE.MeshBasicMaterial({ color: lin(c) })); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; g = group(g, ring); g.userData.ring = ring; }
    else if (u.kind === 'robot') g = bots7[u.type] ? group(bots7[u.type].clone()) : group(robot(u.type));
    else g = group(group(box(.72, .8, .6, '#2a9d95', 0, .4), box(.78, .08, .66, '#eadfd2', 0, .82), box(.44, .3, .02, '#15514f', 0, .5, .31), box(.05, .5, .05, '#4a4450', .24, 1.1), box(.16, .16, .16, new THREE.MeshBasicMaterial({ color: 0x7dfff0 }), .24, 1.38)));
    g.children[0].traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const s = new THREE.Mesh(shade, shadeMat); s.position.y = .02; g.add(s); scene.add(g); return g;
  }
  // The way around cars and people-sized gaps, for showing a walk
  function route(a, b) {
    const N = E.N, M = E.M, key = (x, y) => y * N + x, from = new Map([[key(b[0], b[1]), null]]), q = [b]; while (q.length) { const c = q.shift(); if (c[0] === a[0] && c[1] === a[1]) { const out = []; let n = from.get(key(c[0], c[1])); while (n) { out.push(P(n[0], n[1])); n = from.get(key(n[0], n[1])); } return out; }
      for (const { x, y } of E.around({ x: c[0], y: c[1] })) { if (x < 0 || y < 0 || x >= N || y >= M || blocks[key(x, y)] || from.has(key(x, y))) continue; from.set(key(x, y), c); q.push([x, y]); } } return [P(b[0], b[1])];
  }
  // ---- Camera: fixed angle. Drag moves it, pinch or wheel zooms. ----
  const now = { x: 0, z: 0, d: 40 }, want = { x: 0, z: 0, d: 40 }; let fitD = 40, fitZ = 0, nearD = 20, tilt = .95, W = 1, H = 1;
  const put = (x, z, d) => { cam.position.set(x, Math.sin(tilt) * d, Math.cos(tilt) * d + z); cam.lookAt(x, 0, z); cam.updateMatrixWorld(); if (E.N > 16) shine(x, z, d); };
  // On the big map the sun's shadow only covers what's on screen, so it stays sharp
  const shine = (x, z, d) => { const r = Math.min(30, d * TAN * Math.max(1.5, W / H) + 3), q = Math.round; sun.position.set(q(x) - 16, 30, q(z) + 18); sun.target.position.set(q(x), 0, q(z)); sun.target.updateMatrixWorld(); const c = sun.shadow.camera; if (Math.abs(c.right - r) > .5) { Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 90 }); c.updateProjectionMatrix(); } };
  const clamp = o => { o.d = Math.max(nearD * .6, Math.min(fitD, o.d)); if (o.d >= fitD - .01) { o.x = 0; o.z = fitZ; return;
    } const hx = o.d * TAN * W / H, hz = o.d * TAN / Math.sin(tilt), hold = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)); // stop at the edge of the street
    o.x = hold(o.x, hx - HX() - 1, HX() + 1 - hx); o.z = hold(o.z, hz - HZ() - 2, HZ() + .9 - hz * .86); };
  const v3 = new THREE.Vector3(), flatAt = (px, py) => { const r = new THREE.Raycaster(); r.setFromCamera({ x: px / W * 2 - 1, y: 1 - py / H * 2 }, cam); return [r, r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3())]; };
  const scr = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };
  const fogDraw = () => { const a = FOG.now, b = FOG.bytes; for (let i = 0; i < a.length; i++) { b[i * 4] = b[i * 4 + 1] = b[i * 4 + 2] = a[i] * 255; b[i * 4 + 3] = 255; } FOG.map.value.needsUpdate = true; };
  const api = {
    renderer, scene, cam, speed: 1, view: 'all',
    get px() { return H / (2 * now.d * TAN); }, // how many pixels one square is wide
    setArena(S, props) {
      scene.remove(fixed); fixed = new THREE.Group(); scene.add(fixed); for (const k in pieces) scene.remove(pieces[k]); pieces = {}; blocks = S.blocks; const town = S.arena === 'town', block = town || S.arena === 'block'; if (!town) { sun.position.set(-8, 15, 9); sun.target.position.set(0, 0, 0); sun.target.updateMatrixWorld(); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -12, near: 1, far: 40 }); sun.shadow.camera.updateProjectionMatrix(); } fixed.add(town ? townGround(S, props) : block ? blockGround(S) : ground());
      const low = new Bake(), high = new Bake(); for (const p of props) { const [k, , , w, d, c] = p, all = E.covers(p).map(q => P(q.x, q.y)), m = i => all.reduce((n, a) => n + a[i], 0) / all.length;
        if (k === 'hedge') for (const [x, z] of all) PROPS.hedge(low, x, z, 1, 1); else if (k !== 'water') { const live = window.LIVED[k] && town, big = k === 'house' || k === 'shop' || k === 'school', b = block && (big || ['van', 'bus', 'container', 'home', 'store', 'bandstand', 'board', 'shed', 'truck'].includes(k)) ? high : low, from = b.p.length; PROPS[k](b, m(0), m(1), E.hex && big ? w + .62 : w, big ? d * ROW() + (E.hex ? .2 : 0) : d, c, p[6]); if (town && block) b.pin(from, m(0), m(1)); if (block && big) for (let i = from + 1; i < b.p.length; i += 3) b.p[i] *= .74; } } // squat on the corner map, so fewer people are hidden behind them
      if (town) { const at = (x, y) => P(x, y), cf = high.p.length; PROPS.canopy(high, at(9.7, 11)[0], at(0, 11)[1], 9); high.pin(cf, at(10, 11)[0], at(10, 11)[1]); for (const [x, y] of [[26, 36], [7, 30]]) PROPS.bike(low, at(x, y)[0], at(x, y)[1]); for (const [x, y] of [[26, 22], [37, 21], [35, 19], [30, 38], [32, 38]]) PROPS.cone(low, at(x, y)[0] + .1, at(x, y)[1]); for (const [x, y, t] of [[35, 23, .4], [33, 23, 1.2], [27, 20, 2], [36, 24, .2]]) low.box(.4, .03, .24, '#8a5a3c', at(x, y)[0], .03, at(x, y)[1], t); }
      tallOnes = null; for (const q of [low, high]) if (q.p.length) { const m = q.mesh(); m.castShadow = true; fixed.add(m); if (q === high) tallOnes = m; }
      const o = new Bake(); if (town) { const W = HX(), Z = y => (y - HY()) * .866; let q = 7; const R = () => { q = q * 16807 % 2147483647; return q / 2147483647; }; // the town goes on past the edge: more homes along Elm, trees behind, parked cars
        for (const s of [-1, 1]) { PROPS.home(o, s * (W + 6), Z(33.5), 8, 5, s < 0 ? '#c9967f' : '#8fa9bd', '#5f5a66'); PROPS.home(o, s * (W + 16), Z(33.5), 8, 5, '#d8b98a', '#6d4f5b'); PROPS.home(o, s * (W + 6), Z(13), 8, 5, '#a9b08c', '#6d4f5b'); PROPS.car(o, s * (W + 5), Z(39.5), 3, 1, '#77717c'); PROPS.car(o, s * (W + 8), Z(24.5), 3, 1, '#8a6f9a'); for (let i = 0; i < 16; i++) { const y = R() * 17; PROPS.tree(o, s * (W + 1.6 + R() * 12), Z(R() < .6 ? y * .5 : 27 + R() * 2)); } }
        for (let i = 0; i < 34; i++) PROPS.tree(o, (R() - .5) * 2 * (W + 8), Z(-2) - R() * 6); for (let i = 0; i < 5; i++) { PROPS.home(o, -W + 5 + i * 14, Z(50.5), 8, 5, ['#9db08c', '#c9967f', '#8fa9bd', '#d8b98a', '#a98f84'][i], '#5f5a66'); PROPS.tree(o, -W + 11.8 + i * 14, Z(47.5)); }
        } else if (block) { PROPS.house(o, 11.8, -2.5, 4, 3, '#7f95a3'); PROPS.house(o, -11.5, 3.2, 4, 3, '#8b9a86'); PROPS.tree(o, -9.6, -6.6); PROPS.tree(o, 9.8, 1.6); PROPS.tree(o, 11, 3); PROPS.car(o, -10.6, -3.5, 3, 1, '#77717c'); PROPS.car(o, 11.5, HZ() - 1, 3, 1, '#77717c'); PROPS.car(o, .5, -HZ() - 3, 1, 3, '#77717c'); } else { PROPS.house(o, -11.5, -6.5, 5, 3, '#a98f84'); PROPS.house(o, 11.5, -6.5, 5, 3, '#7f95a3'); PROPS.tree(o, -9.3, -4.8); PROPS.tree(o, 15, -5); PROPS.car(o, -11, -2.5, 3, 1, '#77717c'); PROPS.car(o, 12, .5, 3, 1, '#77717c'); } fixed.add(o.mesh());
    },
    sync(list, snap) { // list: what stands where. snap: no walking.
      const seen = {}; for (const u of list) { if (u.gone) continue; seen[u.id] = 1; let g = pieces[u.id]; const fresh = !g; if (!g) g = pieces[u.id] = build(u); const was = g.userData.sq, [x, z] = P(u.x, u.y);
        if (snap || fresh) { g.position.set(x, 0, z); g.userData.path = []; g.userData.hop = 0; } else if (was[0] !== u.x || was[1] !== u.y) g.userData.path = g.userData.hop || g.userData.path.length ? [[x, z]] : route(was, [u.x, u.y]); g.userData.sq = [u.x, u.y];
        if (g.userData.hop === 1 && g.userData.path.length) g.userData.hop = Math.hypot(x - g.position.x, z - g.position.z) || 1;
        if (u.kind === 'hero') { g.children[0].rotation.x = u.down ? -Math.PI / 2 : 0; g.children[0].position.y = u.down ? .15 : 0; } if (u.intent) g.userData.turn = Math.atan2(u.intent.dx, u.intent.dy); }
      for (const k in pieces) if (!seen[k]) { scene.remove(pieces[k]); delete pieces[k]; } api.dirty = true;
    },
    // Silhouettes: where a hero plans to be, and who they aim at. list: {id, from: [x, y], to: [x, y], aims: [[x, y]], strong}
    ghosts(list) {
      scene.remove(shades); shades.traverse(o => { if (o.material && o.userData.own) o.material.dispose(); }); shades = new THREE.Group(); scene.add(shades);
      const strip = (ax, az, bx, bz, w, m, y) => { const d = Math.hypot(bx - ax, bz - az), g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const k = new THREE.Mesh(g, m); k.userData.own = 1; k.position.set((ax + bx) / 2, y, (az + bz) / 2); k.rotation.y = Math.atan2(bx - ax, bz - az); k.renderOrder = 2; shades.add(k); };
      for (const g of list) if (g.line) { const m = new THREE.MeshBasicMaterial({ color: lin(g.c || '#e02c1c'), transparent: true, opacity: g.strong ? .95 : .5, depthWrite: false }), a = P(...g.from), b = P(...g.line), d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < .8) continue; const ux = (b[0] - a[0]) / d, uz = (b[1] - a[1]) / d, h = .06; for (let q = .45; q < d - .6; q += .42) strip(a[0] + ux * q, a[1] + uz * q, a[0] + ux * Math.min(d - .55, q + .26), a[1] + uz * Math.min(d - .55, q + .26), g.strong ? .11 : .07, m, h); const c = new THREE.Mesh(new THREE.CircleGeometry(.17, 3), m); c.userData.own = 1; c.rotation.set(-Math.PI / 2, 0, Math.atan2(-uz, ux)); c.position.set(b[0] - ux * .5, h, b[1] - uz * .5); c.renderOrder = 2; shades.add(c); }
      for (const g of list) { if (g.line) continue; const m = new THREE.MeshBasicMaterial({ color: lin(window.HERO_COLORS[g.id]), transparent: true, opacity: g.strong ? .95 : .7, depthWrite: false }), skin = new THREE.MeshBasicMaterial({ color: lin(window.HERO_COLORS[g.id]), transparent: true, opacity: g.strong ? .9 : .78 }), to = P(...g.to), moved = g.from[0] !== g.to[0] || g.from[1] !== g.to[1];
        if (moved) { let at = P(...g.from); for (const q of route(g.from, g.to)) { strip(at[0], at[1], q[0], q[1], .13, m, .035); at = q; }
          const body = loaded[g.id] ? loaded[g.id].clone() : person('#ffffff', 1); body.traverse(o => { if (o.isMesh) { o.material = skin; o.castShadow = false; o.userData.own = 1; o.renderOrder = 3; } }); body.position.set(to[0], 0, to[1]); body.rotation.y = Math.PI - .4; if (g.aims.length) { const a = P(...g.aims[0]); if (a[0] !== to[0] || a[1] !== to[1]) body.rotation.y = Math.atan2(a[0] - to[0], a[1] - to[1]); } shades.add(body); }
        for (const q of g.aims) { const a = P(...q), d = Math.hypot(a[0] - to[0], a[1] - to[1]); if (d < .1) continue; const ux = (a[0] - to[0]) / d, uz = (a[1] - to[1]) / d; strip(to[0] + ux * .4, to[1] + uz * .4, a[0] - ux * .5, a[1] - uz * .5, .09, m, .05); const c = new THREE.Mesh(new THREE.CircleGeometry(.2, 3), m); c.userData.own = 1; c.rotation.set(-Math.PI / 2, 0, Math.atan2(-uz, ux)); c.position.set(a[0] - ux * .48, .05, a[1] - uz * .48); c.renderOrder = 2; shades.add(c); } }
      api.dirty = true;
    },
    cover(list, through) { // through: see through the buildings
      if (tallOnes) { const m = tallOnes.material; if (m.transparent !== !!through) { m.transparent = !!through; m.opacity = through ? .3 : 1; m.depthWrite = !through; m.needsUpdate = true; } }
      // a bar on each edge you can hide behind. low: light blue, half damage. tall: dark blue, no shot at all
      if (bars) { scene.remove(bars); bars.geometry.dispose(); bars = null; } if (list.length) { const b = new Bake(); for (const c of list) { const [x, z] = P(c.x, c.y), [u, v] = P(c.nx, c.ny), dx = u - x, dz = v - z; b.box(c.tall ? .56 : .5, c.tall ? .16 : .1, c.tall ? .13 : .1, c.tall ? '#173a8c' : '#46c8ff', x + dx * .41, c.tall ? .08 : .05, z + dz * .41, Math.atan2(dx, dz)); } bars = b.mesh(); bars.material = new THREE.MeshBasicMaterial({ vertexColors: true }); scene.add(bars); } api.dirty = true;
    },
    // Fog of war. seen: 1 for each hex in view now, known: 1 for each hex ever seen. null turns it off
    fog(seen, known, snap) { FOG.size.value.w = seen ? 1 : 0; api.dirty = true; if (!seen) return; const w = E.N * 2 + 1, h = E.M; if (!FOG.now || FOG.now.length !== w * h) { FOG.now = new Float32Array(w * h); FOG.bytes = new Uint8Array(w * h * 4); snap = true; if (FOG.map.value) FOG.map.value.dispose(); const t = FOG.map.value = new THREE.DataTexture(FOG.bytes, w, h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; FOG.size.value.set(E.N + .5, E.M * .866, 1, 1); }
      const want = FOG.want = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = Math.max(0, Math.min(E.N - 1, x - (y & 1) >> 1)), k = y * E.N + c; want[y * w + x] = seen[k] ? 1 : known[k] ? .5 : 0; } if (snap) { FOG.now.set(want); fogDraw(); } },
    items(list) { // things to pick up
      scene.remove(things); things = new THREE.Group(); scene.add(things); for (const i of list || []) { const [x, z] = P(i.x, i.y), g = i.kind === 'drone' ? group(...[-1, 1].flatMap(a => [-1, 1].flatMap(c => [box(.24, .03, .24, '#7ce8d4', a * .2, 1.5, c * .2, .8), box(.05, .05, .2, '#2f2b38', a * .12, 1.44, c * .12)])), box(.24, .14, .28, '#f3eee6', 0, 1.42), box(.1, .08, .04, '#35c4ae', 0, 1.4, .15), box(.05, .05, .2, '#2f2b38', 0, 1.33, .1)) : i.kind === 'aid' ? group(box(.56, .4, .36, '#f6f2ea', 0, .3), box(.3, .09, .38, '#d8342a', 0, .3), box(.09, .3, .38, '#d8342a', 0, .3), box(.57, .05, .1, '#d8342a', 0, .51)) : group(box(.36, .56, .36, '#3c3a46', 0, .34), box(.37, .2, .37, '#7fe04a', 0, .36), box(.16, .1, .16, '#f2c14e', 0, .66)); g.position.set(x, 0, z); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); const r = new THREE.Mesh(new THREE.RingGeometry(.4, .48, 24), new THREE.MeshBasicMaterial({ color: lin(i.kind === 'drone' ? '#35c4ae' : i.kind === 'aid' ? '#ffffff' : '#7fe04a') })); r.rotation.x = -Math.PI / 2; r.position.y = .03; g.add(r); things.add(g); } api.dirty = true;
    },
    get eye() { return [now.x, now.z, now.d * TAN * W / H, now.d * TAN / Math.sin(tilt)]; }, // middle of the view and how far it reaches, for the overview map
    at: P, goTo(x, z) { api.view = 'near'; Object.assign(want, { x, z, d: Math.min(want.d, nearD) }); clamp(want); api.dirty = true; if (onView) onView('near'); },
    jump(id) { if (pieces[id]) pieces[id].userData.hop = 1; },
    paint(list) { // colored squares: {x, y, c, o, s}
      scene.remove(paint); paint.children.forEach(m => { m.material.dispose(); m.geometry.dispose(); }); paint = new THREE.Group(); scene.add(paint); const sets = new Map(); list.forEach((p, i) => { const o = p.o || .6, k = o + ''; if (!sets.has(k)) sets.set(k, { o, b: new Bake() }); const [x, z] = P(p.x, p.y), s = p.s || 1, g = E.hex ? hexFlat(.54 * s) : new THREE.PlaneGeometry(.94 * s, .94 * s).rotateX(-Math.PI / 2); sets.get(k).b.add(g, p.c, x, .012 + i * .00005, z); });
      for (const { o, b } of sets.values()) { const m = b.mesh(); m.material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, depthWrite: false }); m.receiveShadow = false; m.renderOrder = 1; paint.add(m); } api.dirty = true;
    },
    resize() {
      const w = holder.clientWidth, h = holder.clientHeight; if (!w || !h) return; W = w; H = h; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); tilt = Math.max(.84, Math.min(1.08, 1.3 - .24 * w / h));
      const pts = []; for (const x of [-HX(), HX()]) pts.push([x, 0, HZ()], [x, 0, -HZ()]); pts.push([3.5, 3.05, 1.5 - HZ()], [-4.5, 3.05, 1.5 - HZ()]); let cz = 0, d = 18;
      for (; d < 140; d += .5) { let lo, hi, wide; const aim = () => { put(0, cz, d); lo = 9; hi = -9; wide = 0; for (const p of pts) { v3.set(...p).project(cam); lo = Math.min(lo, v3.y); hi = Math.max(hi, v3.y); wide = Math.max(wide, Math.abs(v3.x)); } }; aim(); for (let i = 0; i < 8; i++) { cz -= (hi + lo) / 2 * d * TAN; aim(); } if (hi < .97 && lo > -.97 && wide < .985) break; }
      fitD = d; fitZ = cz; nearD = Math.min(fitD, Math.max((E.N > 16 ? 11.5 : 10.5) / (2 * TAN * w / h), (E.N > 16 && h > 480 ? 13.5 : 9) * Math.sin(tilt) / (2 * TAN))); if (api.view === 'all') { want.d = d; want.x = 0; want.z = cz; } else if (api.view === 'near') want.d = nearD; clamp(want); Object.assign(now, want); put(now.x, now.z, now.d); api.dirty = true;
    },
    look(view, id, snap) { api.view = view; if (view === 'all') Object.assign(want, { x: 0, z: fitZ, d: fitD }); else { const g = pieces[id]; if (g) { const to = P(...g.userData.sq); Object.assign(want, { x: to[0], z: to[1], d: nearD }); } } clamp(want); if (snap) { Object.assign(now, want); put(now.x, now.z, now.d); } api.dirty = true; if (onView) onView(view); },
    zoom(f) { want.d *= f; api.view = 'free'; clamp(want); if (want.d >= fitD - .01) api.view = 'all'; api.dirty = true; if (onView) onView(api.view); },
    pan(dx, dy) { const k = 2 * now.d * TAN / H; want.x = now.x - dx * k; want.z = now.z - dy * k / Math.sin(tilt); api.view = 'free'; clamp(want); now.x = want.x; now.z = want.z; api.dirty = true; if (onView) onView('free'); },
    screen(x, y, ox, oz) { const [px, pz] = P(x, y); return scr(px + (ox || 0), 0, pz + (oz || 0)); },
    spot(id, up) { const g = pieces[id]; return g ? scr(g.position.x, g.position.y + (up || 0), g.position.z) : null; },
    pick(mx, my) { const [r, v] = flatAt(mx, my), out = { x: -1, y: -1, id: null }; if (v) { Object.assign(out, cellAt(v.x, v.z)); }
      let near = 1e9; for (const k in pieces) { const g = pieces[k], b = new THREE.Box3(new THREE.Vector3(g.position.x - .4, 0, g.position.z - .32), new THREE.Vector3(g.position.x + .4, 1.25, g.position.z + .32)), q = r.ray.intersectBox(b, new THREE.Vector3()); if (q) { const d = q.distanceTo(r.ray.origin); if (d < near) { near = d; out.id = k; } } } return out; },
    ring(id) { for (const k in pieces) { const r = pieces[k].userData.ring; if (r) r.scale.setScalar(k === id ? 1.2 : .88); } api.dirty = true; },
    shadows(on) { sun.castShadow = on; api.dirty = true; },
    settled() { for (const k in pieces) if (pieces[k].userData.path.length) return false; return true; },
    frame(dt) {
      let moved = api.dirty; const cf = Math.min(1, dt * 7); if (Math.abs(want.x - now.x) + Math.abs(want.z - now.z) + Math.abs(want.d - now.d) > .01) { for (const k in now) now[k] += (want[k] - now[k]) * cf; put(now.x, now.z, now.d); moved = true; }
      if (FOG.want) { let far = 0; const a = FOG.now, w = FOG.want, f = Math.min(1, dt * 5); for (let i = 0; i < a.length; i++) { const d = w[i] - a[i]; if (d) { a[i] = Math.abs(d) < .02 ? w[i] : a[i] + d * f; far = 1; } } if (far) { fogDraw(); moved = true; } else FOG.want = null; }
      for (const k in pieces) { const g = pieces[k], U = g.userData, path = U.path; let left = dt * 7.5 * api.speed;
        while (left > 0 && path.length) { const dx = path[0][0] - g.position.x, dz = path[0][1] - g.position.z, d = Math.hypot(dx, dz); moved = true; if (d > .01 && !U.intentOnly) U.turn = Math.atan2(dx, dz); if (d <= left) { g.position.x = path[0][0]; g.position.z = path[0][1]; path.shift(); left -= d; } else { g.position.x += dx / d * left; g.position.z += dz / d * left; left = 0; }
          if (U.hop) { const rest = path.length ? Math.hypot(path[0][0] - g.position.x, path[0][1] - g.position.z) : 0; g.position.y = Math.sin(Math.min(1, rest / U.hop) * Math.PI) * 1.5; if (!path.length) { U.hop = 0; g.position.y = 0; } } }
        if (U.turn != null) { let a = U.turn - g.children[0].rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > .01) { g.children[0].rotation.y += a * Math.min(1, dt * 12); moved = true; } } }
      if (moved) { api.dirty = false; renderer.render(scene, cam); } return moved;
    },
    load() { if (!THREE.GLTFLoader) return; const get = u => new Promise(ok => new THREE.GLTFLoader().load(u, ok, undefined, () => ok(null))), set = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600 ? 'mobile' : 'pc'; api.gear = set; // Marc's two weapon sets: simpler ones for phones
      const plain = G => { const out = new THREE.BufferGeometry(), ix = G.index; for (const k of ['position', 'uv']) { const a = G.attributes[k]; if (!a) continue; const A = a.array || a.data.array, top = a.normalized ? { Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[A.constructor.name] || 1 : 1, n = ix ? ix.count : a.count, v = new Float32Array(n * a.itemSize); for (let i = 0; i < n; i++) { const j = ix ? ix.getX(i) : i; v[i * a.itemSize] = a.getX(j) / top; v[i * a.itemSize + 1] = a.getY(j) / top; if (a.itemSize > 2) v[i * a.itemSize + 2] = a.getZ(j) / top; } out.setAttribute(k, new THREE.BufferAttribute(v, a.itemSize)); } return out; }; // packed files mix their numbers together, and three.js's own unpacking garbles them
      const flat = (f, g, at) => { f.scene.updateMatrixWorld(true); f.scene.traverse(o => { if (!o.isMesh) return; const q = plain(o.geometry), t = o.material; for (const x of [t.map, t.emissiveMap]) if (x && x.image && x.image.height <= 8) { x.generateMipmaps = false; x.minFilter = x.magFilter = THREE.NearestFilter; x.needsUpdate = true; } // color swatches must not blur into each other
        const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ map: t.map, emissive: t.emissiveMap ? 0xffffff : 0, emissiveMap: t.emissiveMap })); q.applyMatrix4(o.matrixWorld); if (at) q.applyMatrix4(new THREE.Matrix4().fromArray(at)); q.computeVertexNormals(); g.add(m); }); }; // flat faces, so each facet keeps one normal
      for (const k of ['sentinel', 'ranger', 'patrol', 'bulwark', 'relay', 'breaker', 'barricade']) { const arms = Object.entries(GEAR[k] || {}); Promise.all([get('robots/' + k + '.glb')].concat(arms.map(a => get('gear/' + set + '/' + a[0] + '.glb')))).then(([f, ...w]) => { if (!f) return; const g = new THREE.Group(); flat(f, g); w.forEach((x, i) => { if (x) flat(x, g, arms[i][1]); });
        g.scale.setScalar(k === 'bulwark' ? .68 : .74); bots7[k] = g; for (const id in pieces) if (pieces[id].userData.type === k) { scene.remove(pieces[id]); delete pieces[id]; } if (api.onModel) api.onModel(k); }); }
      const L = new THREE.GLTFLoader(), skin = u => new Promise((ok, no) => new THREE.TextureLoader().load(u, ok, undefined, no));
      for (const k of HEROES) Promise.all([fetch('heroes/' + k + '.glb').then(r => r.arrayBuffer()), skin('heroes/' + k + '.jpg')]).then(([b, t]) => { t.flipY = false; t.encoding = THREE.sRGBEncoding; L.parse(b, '', f => { f.scene.updateMatrixWorld(true); const g = new THREE.Group(); f.scene.traverse(o => { if (o.isMesh) { const m = new THREE.Mesh(o.geometry, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); m.applyMatrix4(o.matrixWorld); g.add(m); } });
        g.scale.setScalar(SQ * 1.12); loaded[k] = group(g); if (pieces[k]) { const old = pieces[k]; scene.remove(old); delete pieces[k]; } if (api.onModel) api.onModel(k); }); }).catch(() => {}); } // no model: the simple stand-in stays
  };
  // ---- Fingers and mouse: a short press is a tap, anything longer moves the view ----
  const el = renderer.domElement, down = new Map(); let moved = false, gap = 0;
  const at = e => { const r = holder.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, spread = () => { const [a, b] = [...down.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  el.addEventListener('pointerdown', e => { if (e.button) return; if (!down.size) moved = false; down.set(e.pointerId, at(e)); try { el.setPointerCapture(e.pointerId); } catch (x) {} if (down.size === 2) { gap = spread(); moved = true; } });
  el.addEventListener('pointermove', e => { const a = down.get(e.pointerId); if (!a) return; const b = at(e), dx = b[0] - a[0], dy = b[1] - a[1]; if (!moved && Math.hypot(dx, dy) < 9) return; moved = true; down.set(e.pointerId, b); api.pan(dx / down.size, dy / down.size); if (down.size === 2) { const s = spread(); if (gap > 0 && s > 0) { api.zoom(gap / s); now.d = want.d; } gap = s; } });
  const up = e => { if (!down.has(e.pointerId)) return; down.delete(e.pointerId); if (!down.size && !moved && e.type === 'pointerup') { const a = at(e); onTap(api.pick(a[0], a[1])); } };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('wheel', e => { e.preventDefault(); api.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .004)); }, { passive: false });
  return api;
};
})();
