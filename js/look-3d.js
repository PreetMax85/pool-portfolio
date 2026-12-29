// Look 1: a lit 3D table. World axes: x along the table, y up, z across it.
import * as T from '../vendor/three.js'; import { R } from './physics.js'; import { surface, hole } from './balls.js';
const W = 0.15, H = 0.05, CLOTH = '#1a6fb0';
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, srgb = true) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const shape = p => { const s = new T.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };

export class Look3D {
  constructor(el) {
    this.el = el; const r = this.r = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
    const s = this.scene = new T.Scene(); s.background = new T.Color('#120c10');
    const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new T.RoomEnvironment(), 0.03).texture; s.environmentIntensity = 0.3; pm.dispose();
    this.cam = new T.PerspectiveCamera(32, 1, 0.1, 40); this.ray = new T.Raycaster(); this.plane = new T.Plane(new T.Vector3(0, 1, 0), -R); this.v = new T.Vector3();
    for (const [x, k, sh] of [[-0.75, 5.5, 0], [0, 13, 1], [0.75, 5.5, 0]]) {     // a row of three lamps over the table
      const l = new T.SpotLight('#ffe7c4', k, 9, 0.78, 0.75, 2); l.position.set(x, 2.3, 0.15); l.target.position.set(x, 0, 0); s.add(l, l.target);
      if (sh) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.004; l.shadow.radius = 5; l.shadow.camera.near = 1; l.shadow.camera.far = 4; }
    }
    s.add(new T.HemisphereLight('#6f86b8', '#2a1512', 0.35));
    const noise = tex(canvas(256, 256, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 205 + Math.random() * 50; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); })); noise.repeat.set(5, 5);
    this.cloth = new T.MeshPhysicalMaterial({ color: CLOTH, map: noise, roughness: 0.95, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new T.Color('#6cc0f0'), envMapIntensity: 0.5 });
    this.nose = new T.MeshPhysicalMaterial({ color: '#1b6da8', map: noise, roughness: 0.95, sheen: 0.5, sheenColor: new T.Color('#6cc0f0'), envMapIntensity: 0.5 });
    const grain = tex(canvas(1024, 512, (g, w, h) => {
      g.fillStyle = '#5b2f1b'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const y = Math.random() * h, a = Math.random() * 14; g.strokeStyle = Math.random() < 0.6 ? `rgba(28,10,4,${0.08 + Math.random() * 0.25})` : `rgba(190,110,60,${0.05 + Math.random() * 0.14})`; g.lineWidth = 0.6 + Math.random() * 2.6; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / w * Math.PI * 2 + i) * a); g.stroke(); }
    })); grain.repeat.set(0.8, 1.6);
    this.wood = new T.MeshPhysicalMaterial({ map: grain, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.35 });
    this.brass = new T.MeshStandardMaterial({ color: '#c9a35a', metalness: 1, roughness: 0.28, envMapIntensity: 2.4 });
    this.black = new T.MeshBasicMaterial({ color: '#050304' });
    const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshStandardMaterial({ color: '#3a1f22', roughness: 0.75, envMapIntensity: 0.25 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.9; floor.receiveShadow = true; s.add(floor);
    this.balls = new Map(); this.ball = new T.SphereGeometry(R, 48, 32).rotateX(Math.PI / 2);  // seams away from the numbers
    this.texs = {};
    this.build = new T.Group(); s.add(this.build);
    // cue stick, pointing along +x, origin at the tip
    const cue = this.cue = new T.Group(), part = (a, b, r0, r1, m) => { const c = new T.Mesh(new T.CylinderGeometry(r1, r0, b - a, 24), m); c.rotation.z = Math.PI / 2; c.position.x = -(a + b) / 2; c.castShadow = true; cue.add(c); };
    const mat = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.7, ...o });
    part(0, 0.012, 0.0072, 0.007, mat('#3d8fd0', { roughness: 0.9, clearcoat: 0 })); part(0.012, 0.036, 0.0076, 0.0072, mat('#f6f0e2')); part(0.036, 0.7, 0.0125, 0.0076, mat('#dcb27a')); part(0.7, 0.72, 0.0128, 0.0125, this.brass); part(0.72, 1.4, 0.0175, 0.0128, mat('#2a1016')); part(1.4, 1.43, 0.0175, 0.0175, this.brass);
    s.add(cue);
    const line = o => new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: o, depthWrite: false });
    this.lines = [0.8, 0.8, 0.4].map(o => { const m = new T.Mesh(new T.PlaneGeometry(1, 0.005), line(o)); m.rotation.x = -Math.PI / 2; const g = new T.Group(); g.add(m); m.position.x = 0.5; s.add(g); return g; });
    this.ghost = new T.Mesh(new T.RingGeometry(R - 0.005, R, 48), line(0.85)); this.ghost.rotation.x = -Math.PI / 2; s.add(this.ghost);
    this.rings = [...Array(10)].map(() => { const m = new T.Mesh(new T.RingGeometry(0.88, 1, 48), line(1)); m.rotation.x = -Math.PI / 2; s.add(m); return m; });
  }
  table(geo) {
    this.geo = geo; const g = this.build; for (const c of [...g.children]) { c.geometry.dispose(); g.remove(c); }
    const add = (gm, m, y, cast = true) => { const o = new T.Mesh(gm, m); o.rotation.x = Math.PI / 2; o.position.y = y; o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
    const o = hole(geo), X = 1 + W, Y = 0.5 + W, c = 0.1;
    add(new T.ShapeGeometry(shape(o)), Object.assign(this.cloth, { side: T.DoubleSide }), 0, false);
    const out = new T.Shape(); out.moveTo(-X + c, -Y); out.lineTo(X - c, -Y); out.quadraticCurveTo(X, -Y, X, -Y + c); out.lineTo(X, Y - c); out.quadraticCurveTo(X, Y, X - c, Y); out.lineTo(-X + c, Y); out.quadraticCurveTo(-X, Y, -X, Y - c); out.lineTo(-X, -Y + c); out.quadraticCurveTo(-X, -Y, -X + c, -Y);
    const h = new T.Path(); o.forEach(([x, y], i) => i ? h.lineTo(x, y) : h.moveTo(x, y)); h.closePath(); out.holes.push(h);
    add(new T.ExtrudeGeometry(out, { depth: 0.22, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 16 }), this.wood, H - 0.004);
    for (const q of geo.rails) add(new T.ExtrudeGeometry(shape(q), { depth: H - 0.012, bevelEnabled: true, bevelSize: 0.004, bevelOffset: -0.004, bevelThickness: 0.004, bevelSegments: 2 }), this.nose, H - 0.006);
    geo.pockets.forEach((p, i) => {
      const bad = i === geo.blocked, d = new T.Mesh(new T.CircleGeometry(p.r, 48), bad ? new T.MeshBasicMaterial({ color: '#b3202a' }) : this.black); d.rotation.x = -Math.PI / 2; d.position.set(p.x, bad ? 0.02 : 0.0012, p.y); g.add(d);
      const arc = p.corner ? Math.PI * 1.22 : Math.PI * 0.94, t = new T.Mesh(new T.TorusGeometry(p.r + 0.006, 0.0085, 14, 64, arc), this.brass);
      t.rotation.set(Math.PI / 2, 0, (p.corner ? Math.atan2(p.y, p.x) : Math.atan2(p.y, 0)) - arc / 2); t.position.set(p.x, H + 0.003, p.y); t.castShadow = true; g.add(t);
    });
    const dot = new T.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.25 }), sight = (x, y) => { const m = new T.Mesh(new T.CircleGeometry(0.008, 20), dot); m.rotation.x = -Math.PI / 2; m.position.set(x, H + 0.0052, y); g.add(m); };
    for (const s of [-1, 1]) { for (const x of [-0.75, -0.5, -0.25, 0.25, 0.5, 0.75]) sight(x, s * 0.605); for (const y of [-0.25, 0, 0.25]) sight(s * 1.105, y); }
  }
  texture(b) {
    const key = b.kind === 'fork' ? 'fork' : b.n; if (this.texs[key]) return this.texs[key];
    return this.texs[key] = tex(canvas(1024, 512, (g, w, h) => {
      const d = g.createImageData(w, h);
      for (let j = 0, i = 0; j < h; j++) { const th = (j + 0.5) / h * Math.PI, st = Math.sin(th), y = Math.cos(th); for (let k = 0; k < w; k++, i += 4) { const ph = (k + 0.5) / w * Math.PI * 2, c = surface(b.n, -Math.cos(ph) * st, -Math.sin(ph) * st, y, true, key === 'fork'); d.data[i] = c[0]; d.data[i + 1] = c[1]; d.data[i + 2] = c[2]; d.data[i + 3] = 255; } }
      g.putImageData(d, 0, 0);
    }));
  }
  resize(w, h, pad) {
    this.w = w; this.h = h; this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.r.setSize(w, h, false);
    const aw = w - pad.l - pad.r, ah = h - pad.t - pad.b, rot = this.rot = ah > aw, cam = this.cam; cam.aspect = w / h;
    const dir = rot ? new T.Vector3(-0.3, 1, 0) : new T.Vector3(0, 1, 0.62); dir.normalize();
    // back the camera off until every corner of the table sits inside the free area
    const pts = []; for (const x of [-1.17, 1.17]) for (const z of [-0.67, 0.67]) pts.push(new T.Vector3(x, H, z), new T.Vector3(x, -0.12, z));
    cam.clearViewOffset(); cam.up.set(rot ? 1 : 0, rot ? 0 : 1, 0); let lo = 1, hi = 30, box;
    const measure = d => { cam.position.copy(dir).multiplyScalar(d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const b = [1e9, 1e9, -1e9, -1e9]; for (const p of pts) { const q = this.v.copy(p).project(cam), x = (q.x + 1) / 2 * w, y = (1 - q.y) / 2 * h; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; };
    for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; box = measure(m); box[2] - box[0] > aw || box[3] - box[1] > ah ? lo = m : hi = m; }
    box = measure(hi); cam.setViewOffset(w, h, (box[0] + box[2]) / 2 - (pad.l + aw / 2), (box[1] + box[3]) / 2 - (pad.t + ah / 2), w, h); cam.updateMatrixWorld();
  }
  project(x, y) { const q = this.v.set(x, R, y).project(this.cam); return [(q.x + 1) / 2 * this.w, (1 - q.y) / 2 * this.h]; }
  unproject(px, py) { this.ray.setFromCamera(new T.Vector2(px / this.w * 2 - 1, 1 - py / this.h * 2), this.cam); const p = this.ray.ray.intersectPlane(this.plane, this.v); return p ? [p.x, p.z] : [0, 0]; }
  draw(t, aim, fx) {
    if (this.geo !== t.geo) this.table(t.geo);
    for (const [b, m] of this.balls) if (!t.balls.includes(b)) { this.scene.remove(m); m.material.dispose(); this.balls.delete(b); }
    for (const b of t.balls) {
      let m = this.balls.get(b); if (!m) { m = new T.Mesh(this.ball, new T.MeshPhysicalMaterial({ map: this.texture(b), roughness: 0.5, specularIntensity: 0.25, clearcoat: 0.55, clearcoatRoughness: 0.05, envMapIntensity: 0.55 })); m.castShadow = true; m.receiveShadow = true; this.scene.add(m); this.balls.set(b, m); }
      m.visible = b.on || b.sink > 0; m.position.set(b.x, b.on ? R : R - (1 - b.sink) * R * 2.6, b.y); m.quaternion.set(...b.q);
    }
    this.cue.visible = this.ghost.visible = !!aim; for (const l of this.lines) l.visible = !!aim;
    if (aim) {
      const p = aim.p, c = t.cue, len = aim.long ? 1 : 0.3, set = (l, x, y, dx, dy, n) => { l.visible = n > 0.03; l.position.set(x, 0.004, y); l.rotation.y = -Math.atan2(dy, dx); l.scale.x = Math.max(n, 0.001); };
      const cx = Math.cos(aim.angle), cy = Math.sin(aim.angle), back = R + 0.018 + aim.pull * 0.3; this.cue.position.set(c.x - cx * back, R + 0.012, c.y - cy * back); this.cue.rotation.set(0, -aim.angle, -0.085, 'YXZ');
      set(this.lines[0], c.x, c.y, cx, cy, Math.hypot(p.x - c.x, p.y - c.y)); this.ghost.position.set(p.x, 0.005, p.y);
      if (p.hit) { set(this.lines[1], p.hit.x, p.hit.y, p.ox, p.oy, len * p.cut + R); set(this.lines[2], p.x, p.y, p.cx, p.cy, len * 0.8 * Math.sqrt(Math.max(0, 1 - p.cut * p.cut))); }
      else { this.lines[1].visible = false; set(this.lines[2], p.x, p.y, p.cx, p.cy, aim.long ? 0.5 : 0); }
    }
    this.rings.forEach((m, i) => { const f = fx[i]; m.visible = !!f; if (f) { m.position.set(f.x, H + 0.012, f.y); m.scale.setScalar(f.r * f.k + 0.01); m.material.opacity = 1 - f.k; } });
    this.r.render(this.scene, this.cam);
  }
}
