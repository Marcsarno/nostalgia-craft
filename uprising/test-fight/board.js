// Draws the arena with three.js. Knows nothing about rules: the page tells it what stands where.
(function () {
'use strict';
const N = 8, SQ = 1 / 1.52; // one square is 5 ft (1.52 m), and the models are in metres
const MODELS = { dave: 'heroes/dave.glb', aaron: 'heroes/aaron.glb', chris: 'heroes/chris.glb', marc: 'heroes/marc.glb' }; // each with its color picture beside it as .jpg. The older Blender ones are in models/
// When a robot model is ready, add it here, for example grabber: 'models/grabber.glb'
window.MODELS = MODELS;
window.HERO_COLORS = { dave: '#f0a030', aaron: '#35c4ae', chris: '#a5c84a', marc: '#5b9df0' };

window.makeBoard = function (holder, onTap) {
  const renderer = window.TEST_RENDERER || new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  if (renderer.domElement.style) holder.prepend(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(15, 1, 1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x5a5e66, .72)); const sun = new THREE.DirectionalLight(0xfff2dd, .62); sun.position.set(-4, 9, 5); scene.add(sun);
  const mat = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: new THREE.Color(c).convertSRGBToLinear() }, o));
  const box = (w, h, d, c, x, y, z, rx, rz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? mat(c) : c); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, 0, rz || 0); return m; };
  const P = (x, y) => [x - 3.5, y - 3.5];
  const group = (...a) => { const g = new THREE.Group(); a.forEach(m => g.add(m)); return g; };
  let fixed = new THREE.Group(), pieces = {}, paint = new THREE.Group(); scene.add(fixed, paint);
  const flat = new THREE.PlaneGeometry(.94, .94); flat.rotateX(-Math.PI / 2);
  const shade = new THREE.CircleGeometry(.36, 18); shade.rotateX(-Math.PI / 2); const shadeMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false });
  const loaded = {};

  function person(c, s, wide) { s = s || 1; wide = wide || 1; const skin = '#d9a27e';
    return group(box(.13 * wide * s, .5 * s, .16 * s, '#4a5060', -.1 * wide * s, .25 * s), box(.13 * wide * s, .5 * s, .16 * s, '#4a5060', .1 * wide * s, .25 * s), box(.42 * wide * s, .46 * s, .24 * s, c, 0, .73 * s), box(.1 * s, .44 * s, .13 * s, c, -.27 * wide * s, .72 * s), box(.1 * s, .44 * s, .13 * s, c, .27 * wide * s, .72 * s), box(.2 * s, .24 * s, .2 * s, skin, 0, 1.1 * s)); }
  function robot(type) { // stand-ins: each one a clear silhouette, until the real models come
    const w = '#e9ebee', d = '#3c4048', eye = new THREE.MeshBasicMaterial({ color: 0xff3a24 });
    if (type === 'hauler') return group(box(.24, .4, .28, d, -.2, .2), box(.24, .4, .28, d, .2, .2), box(.82, .62, .5, w, 0, .72), box(.9, .5, .1, '#f2b632', 0, .55, .34), box(.3, .2, .28, d, 0, 1.13), box(.24, .06, .02, eye, 0, 1.14, .15));
    if (type === 'grabber') return group(box(.12, .56, .14, d, -.1, .28), box(.12, .56, .14, d, .1, .28), box(.36, .44, .24, w, 0, .78), box(.09, .09, .62, d, -.27, .88, .28), box(.09, .09, .62, d, .27, .88, .28), box(.16, .2, .1, '#c95bd6', -.27, .88, .6), box(.16, .2, .1, '#c95bd6', .27, .88, .6), box(.22, .24, .22, w, 0, 1.14), box(.16, .05, .02, eye, 0, 1.15, .12));
    if (type === 'trimmer') { const blade = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .05, 12), mat('#63c24a')); blade.position.set(0, .3, .42); return group(blade, box(.14, .5, .16, d, -.12, .25), box(.14, .5, .16, d, .12, .25), box(.42, .42, .28, w, 0, .7), box(.07, .07, .5, d, 0, .5, .3, .6), box(.24, .2, .22, w, 0, 1.02), box(.18, .05, .02, eye, 0, 1.03, .12)); }
    return group(box(.1, .42, .1, d, -.24, .24, -.1, .6), box(.1, .42, .1, d, .24, .24, -.1, .6), box(.1, .36, .1, d, -.24, .2, .1, -.6), box(.1, .36, .1, d, .24, .2, .1, -.6), box(.4, .28, .5, w, 0, .54, 0, .2), box(.44, .08, .3, '#4aa3e8', 0, .72, -.06, .2), box(.2, .18, .2, w, 0, .72, .26), box(.15, .05, .02, eye, 0, .73, .37));
  }
  function build(u) {
    let g;
    if (u.kind === 'hero') { const c = window.HERO_COLORS[u.id]; g = loaded[u.id] ? loaded[u.id].clone() : person(c, 1, u.id === 'dave' ? 1.4 : 1); g.rotation.y = .35; const ring = new THREE.Mesh(new THREE.RingGeometry(.36, .45, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).convertSRGBToLinear() })); ring.rotation.x = -Math.PI / 2; ring.position.y = .025; g = group(g, ring); g.userData.ring = ring; }
    else if (u.kind === 'robot') g = group(loaded[u.type] ? loaded[u.type].clone() : robot(u.type));
    else if (u.kind === 'box') g = group(box(.62, .7, .62, '#2aa7a0', 0, .35), box(.66, .08, .66, '#e9ebee', 0, .72), box(.05, .5, .05, '#3c4048', .2, 1), new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6).translate(.2, 1.28, 0), new THREE.MeshBasicMaterial({ color: 0x7dfff0 })));
    else g = group(person('#f4f1e6', .88));
    const s = new THREE.Mesh(shade, shadeMat); s.position.y = .012; g.add(s); g.userData.id = u.id; scene.add(g); return g;
  }
  const api = {
    renderer, scene, cam,
    setArena(S) {
      scene.remove(fixed); fixed = new THREE.Group(); scene.add(fixed); for (const k in pieces) scene.remove(pieces[k]); pieces = {};
      const a = mat('#b4b7bc'), b = mat('#a7aab0'), tile = new THREE.BoxGeometry(.97, .1, .97); fixed.add(box(8.3, .12, 8.3, '#6f737a', 0, -.12));
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const t = new THREE.Mesh(tile, (x + y) % 2 ? a : b); const [px, pz] = P(x, y); t.position.set(px, -.05, pz); fixed.add(t); const k = S.blocks[y * N + x]; if (k) fixed.add(box(.9, k === 2 ? 1.05 : .55, .9, k === 2 ? '#7c8087' : '#898d94', px, k === 2 ? .525 : .275, pz)); }
      if (S.door) { const [px, pz] = P(S.door.x, S.door.y); fixed.add(box(.1, 1.2, .1, '#3fa75a', px - .44, .6, pz - .42), box(.1, 1.2, .1, '#3fa75a', px + .44, .6, pz - .42), box(.98, .12, .1, '#3fa75a', px, 1.24, pz - .42)); }
    },
    // list: what stands where. snap: no sliding.
    sync(list, snap) {
      const seen = {}; for (const u of list) { if (u.gone) continue; seen[u.id] = 1; let g = pieces[u.id]; const fresh = !g; if (!g) g = pieces[u.id] = build(u); const [x, z] = P(u.x, u.y); g.userData.to = [x, z]; g.userData.sq = [u.x, u.y]; if (snap || fresh) g.position.set(x, 0, z);
        g.children[0].rotation.x = 0; if (u.kind === 'hero') { g.children[0].rotation.x = u.down ? -Math.PI / 2 : 0; g.children[0].position.y = u.down ? .15 : 0; }
        if (u.intent) g.userData.turn = Math.atan2(u.intent.dx, u.intent.dy); }
      for (const k in pieces) if (!seen[k]) { scene.remove(pieces[k]); delete pieces[k]; } api.dirty = true;
    },
    jump(id) { if (pieces[id]) pieces[id].userData.hop = 1; },
    paint(list) { // colored squares: {x, y, c, o}
      scene.remove(paint); paint = new THREE.Group(); scene.add(paint); let h = .006; for (const p of list) { const [x, z] = P(p.x, p.y); const m = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ color: new THREE.Color(p.c).convertSRGBToLinear(), transparent: true, opacity: p.o || .6, depthWrite: false })); m.position.set(x, h += .0004, z); if (p.s) m.scale.set(p.s, 1, p.s); paint.add(m); } api.dirty = true;
    },
    resize() {
      const w = holder.clientWidth, h = holder.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); if (renderer.domElement.style) { renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; }
      cam.aspect = w / h; cam.updateProjectionMatrix(); const tilt = Math.max(.86, Math.min(1.02, 1.72 - .72 * w / h)), v = new THREE.Vector3(), pts = []; for (const x of [-4.05, 4.05]) pts.push([x, 0, 4.1], [x, 0, -4.1], [x * .8, 1.75, -3.5]);
      let best = 40, cz = 0; for (let d = 14; d < 110; d += .4) { let lo = 9, hi = -9, wide = 0; const aim = z => { cam.position.set(0, Math.sin(tilt) * d, Math.cos(tilt) * d + z); cam.lookAt(0, 0, z); cam.updateMatrixWorld(); lo = 9; hi = -9; wide = 0; for (const p of pts) { v.set(...p).project(cam); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); wide = Math.max(wide, Math.abs(v.x)); } };
        aim(cz); for (let i = 0; i < 6; i++) { cz -= (hi + lo) / 2 * 3; aim(cz); } if (hi < .985 && lo > -.985 && wide < .985) break; } api.dirty = true;
    },
    screen(x, y, up) { const [px, pz] = P(x, y), v = new THREE.Vector3(px, up || 0, pz).project(cam); return [(v.x + 1) / 2 * holder.clientWidth, (1 - v.y) / 2 * holder.clientHeight]; },
    spot(id, up) { const g = pieces[id]; if (!g) return null; const v = new THREE.Vector3(g.position.x, g.position.y + (up || 0), g.position.z).project(cam); return [(v.x + 1) / 2 * holder.clientWidth, (1 - v.y) / 2 * holder.clientHeight]; },
    pick(mx, my) { const r = new THREE.Raycaster(); r.setFromCamera({ x: mx / holder.clientWidth * 2 - 1, y: 1 - my / holder.clientHeight * 2 }, cam);
      const out = { x: -1, y: -1, id: null }, v = new THREE.Vector3(); if (r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v)) { out.x = Math.floor(v.x + 4); out.y = Math.floor(v.z + 4); }
      let near = 1e9; for (const k in pieces) { const g = pieces[k], b = new THREE.Box3(new THREE.Vector3(g.position.x - .36, 0, g.position.z - .3), new THREE.Vector3(g.position.x + .36, 1.2, g.position.z + .3)), q = r.ray.intersectBox(b, new THREE.Vector3()); if (q) { const d = q.distanceTo(r.ray.origin); if (d < near) { near = d; out.id = k; } } } return out; },
    ring(id) { for (const k in pieces) { const r = pieces[k].userData.ring; if (r) r.scale.setScalar(k === id ? 1.18 : .9); } api.dirty = true; },
    settled() { for (const k in pieces) { const g = pieces[k], t = g.userData.to; if (Math.abs(g.position.x - t[0]) + Math.abs(g.position.z - t[1]) > .02) return false; } return true; },
    frame(dt) {
      let moved = api.dirty; for (const k in pieces) { const g = pieces[k], t = g.userData.to, f = Math.min(1, dt * 9); const dx = t[0] - g.position.x, dz = t[1] - g.position.z;
        if (Math.abs(dx) + Math.abs(dz) > .002) { g.position.x += dx * f; g.position.z += dz * f; moved = true; g.position.y = g.userData.hop ? Math.min(1.2, (Math.abs(dx) + Math.abs(dz)) * 1.2) : 0; } else if (g.userData.hop) { g.userData.hop = 0; g.position.y = 0; moved = true; }
        if (g.userData.turn != null) { let a = g.userData.turn - g.children[0].rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > .01) { g.children[0].rotation.y += a * f; moved = true; } } }
      if (moved) { api.dirty = false; renderer.render(scene, cam); } return moved;
    },
    use(name, gltfScene, map) { const g = new THREE.Group(); gltfScene.traverse(o => { if (o.isMesh) { const a = o.geometry.attributes.color; let painted = !!map; if (a) for (let i = 0; i < a.count && !painted; i += 7) painted = Math.max(a.getX(i), a.getY(i), a.getZ(i)) - Math.min(a.getX(i), a.getY(i), a.getZ(i)) > .12 * (a.normalized ? 65535 : 1);
      const m = new THREE.Mesh(o.geometry, new THREE.MeshLambertMaterial({ vertexColors: !!a, map: map || null, side: THREE.DoubleSide })); if (!painted && window.HERO_COLORS[name]) m.material.color.set(window.HERO_COLORS[name]).convertSRGBToLinear().multiplyScalar(1.5); /* gray model: tint it until the painted one arrives */ m.applyMatrix4(o.matrixWorld); g.add(m); } }); g.scale.setScalar(SQ * 1.12); loaded[name] = group(g); for (const k in pieces) { scene.remove(pieces[k]); delete pieces[k]; } if (api.onModel) api.onModel(name); },
    load() { if (!THREE.GLTFLoader) return; const L = new THREE.GLTFLoader(); const skin = u => window.TEST_TEXTURE ? window.TEST_TEXTURE(u) : new Promise((ok, no) => new THREE.TextureLoader().load(u, ok, undefined, no));
      for (const k in MODELS) Promise.all([fetch(MODELS[k]).then(r => r.arrayBuffer()), skin(MODELS[k].replace('.glb', '.jpg')).catch(() => null)]).then(([b, t]) => { if (t) { t.flipY = false; t.encoding = THREE.sRGBEncoding; } L.parse(b, '', g => { g.scene.updateMatrixWorld(true); api.use(k, g.scene, t); }); }).catch(() => {}); }
  };
  holder.addEventListener('click', e => { const r = holder.getBoundingClientRect(); onTap(api.pick(e.clientX - r.left, e.clientY - r.top)); });
  return api;
};
})();
