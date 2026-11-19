// The lesson theatre: a small animated 3D diagram that explains a chapter's idea before its
// challenge starts. A scene is plain data:
//   nodes: [{ id, label, icon?, sub?, at?: [x, y], color?, shape?: 'box'|'db'|'ball'|'note', w?, h?, hidden? }]
//   links: [{ from, to, label?, bend?, two? }]          arrows between nodes
//   zones: [{ label, at: [x, y], w, h, color? }]         tinted areas behind nodes (a sandbox, a server…)
//   flow:  beats played in order, each with an optional `say` caption:
//          { from, to, token?, color? }   a token travels from one node to another
//          { show: id | [ids] } / { hide: id | [ids] }   nodes (and their links) appear or vanish
//          { pulse: id | [ids] }          nodes bounce to draw the eye
//          { mark: id, ok: true|false }   a ✔ or ✘ pops up over a node
//          { set: id, sub: 'text' }       a node's second line changes (a memory filling up…)
//          { wait: seconds } or { say } on its own
//   layout: 'row' | 'column' | 'circle' places nodes that have no `at`
//   loop: false to play the flow once (it repeats by default)
//
// For the maths behind a lesson, a scene can also hold a `plot`: a 2D chart on the board.
//   plot:  { x: [x0, x1], y: [y0, y1], at?: [cx, cy], w?, h?, grid?: step (0 hides it),
//            xTicks?, yTicks?: [value | [value, 'text']], xLabel?, yLabel?, items: [...] }
//          w and h are its size in scene units (by default one unit per unit of data).
//   items: marks placed in data coordinates. Each has an `id` (shared with the nodes) and may have
//          color?, label?, off?: [dx, dy] (nudges the label), hidden?, faint? (pale lines):
//          { id, point: [x, y], size?, icon?, trail? }        a candy ball or an emoji; a trail leaves dots
//          { id, arrow: [[x0, y0], [x1, y1]], head?: false, thick? }   an arrow, or a plain line
//          { id, curve: x => y | [[x, y], …], thick? }      a smooth line, cut off at the axes
//          { id, bar: [x, value], width? }                   a bar up from the baseline (label = its value)
//          { id, band: [[xa, xb], [ya, yb]?] }               a tinted strip (full height without ya, yb)
//   beats: show, hide, pulse and mark work on items too (show draws curves and arrows in), plus
//          { move: id, to, arc?, dur? }  a point glides to [x, y] (arc: hop height), an arrow's tip
//                                        moves to [x, y] (or both ends to [[x0, y0], [x1, y1]]),
//                                        a bar grows to a value, a band changes to new extents;
//                                        move: [ids] with to: [one target per id] moves them together
//          { set: id, sub: 'text' }      changes an item's label
import * as THREE from 'three';
import { box, candy, candyMat, label, setLabel, arrow, disposeTree, C } from './kit.js';

export const TINTS = {
  gold: C.gold, green: C.emerald, mint: C.green, teal: C.teal, orange: C.orange, red: C.red,
  blue: C.blue, purple: C.purple, yellow: C.yellow, white: C.white, grey: C.grey, ink: C.ink,
};
const DARK_TEXT = new Set(['white', 'yellow', 'mint', 'grey']);
const LINK = 0x4f6b55;

export class Theatre {
  // onSay(text, beatIndex, beatCount) shows a beat's caption
  constructor(stage, onSay = () => {}) {
    this.stage = stage;
    this.onSay = onSay;
    this.group = null;
    this.time = 0;
  }

  show(scene) {
    this.clear();
    const { stage } = this;
    stage.tweens.clear();
    this.scene = scene;
    this.group = new THREE.Group();
    stage.root.add(this.group);
    this.nodes = new Map();
    this.links = [];
    this.marks = [];
    this.tokens = [];
    this.dots = [];
    this.plot = null;
    this.zones = [];
    const nodes = place(scene.nodes || [], scene.layout);
    for (const n of nodes) this.nodes.set(n.id, this.buildNode(n));
    if (scene.plot) this.buildPlot(scene.plot);
    for (const z of scene.zones || []) this.buildZone(z);
    for (const l of scene.links || []) this.buildLink(l);
    this.buildBoard();
    this.frame();
    this.beats = scene.flow || [];
    this.reset();
  }

  clear() {
    if (!this.group) return;
    this.stage.root.remove(this.group);
    disposeTree(this.group);
    this.group = null;
  }

  // back to the scene's first state, then play the flow from the start
  reset() {
    // a replay can start mid-move: stop the old animations before restoring the first state
    this.stage.tweens.clear();
    for (const n of this.nodes.values()) {
      n.shown = !n.spec.hidden;
      n.g.scale.setScalar(n.shown ? 1 : 0.001);
      n.g.visible = n.shown;
      n.restore?.();
      const sub = (n.kind ? n.spec.label : n.spec.sub) || '';
      if (n.sub && n.subText !== sub) this.setSub(n, sub);
    }
    for (const m of [...this.marks, ...this.tokens, ...this.dots]) this.group.remove(m);
    this.marks = [];
    this.tokens = [];
    this.dots = [];
    this.syncLinks();
    this.k = -1;
    this.wait = 0.6;
    this.onSay(this.beats.length ? '' : null, -1, this.beats.length);
  }

  replay() {
    if (this.group) this.reset();
  }

  update(dt) {
    if (!this.group) return;
    this.time += dt;
    const f = this.stage.frameOpts;
    f.yaw = Math.sin(this.time * 0.35) * 0.12;
    f.pitch = 0.1 + Math.sin(this.time * 0.27) * 0.03;
    for (const n of this.nodes.values()) if (n.icon) n.icon.position.y = n.iconY + Math.sin(this.time * 2 + n.phase) * 0.07;
    if (!this.beats.length) return;
    this.wait -= dt;
    if (this.wait > 0) return;
    this.k++;
    if (this.k >= this.beats.length) {
      if (this.scene.loop === false) { this.wait = Infinity; return; }
      this.reset();
      this.wait = 0.4;
      return;
    }
    const b = this.beats[this.k];
    this.wait = this.play(b);
    if (b.say) {
      this.onSay(b.say, this.k, this.beats.length);
      // leave time to read the caption
      this.wait = Math.max(this.wait, Math.min(1.4 + b.say.split(' ').length * 0.24, 5.5));
    }
    if (this.k === this.beats.length - 1) this.wait += 1.6;
  }

  // starts a beat's animation; returns how long the beat lasts
  play(b) {
    const { stage } = this;
    const ids = (v) => (Array.isArray(v) ? v : [v]).map((id) => this.nodes.get(id)).filter(Boolean);
    if (b.from && b.to) return this.travel(b);
    if (b.show) {
      ids(b.show).forEach((n, k) => {
        n.shown = true;
        n.g.visible = true;
        if (n.kind === 'curve') { n.g.scale.setScalar(1); n.draw(0); n.reveal(0.8, k * 0.12); }
        else stage.tweens.add(0.45, (t) => n.g.scale.setScalar(Math.max(t, 0.001)), backEase, k * 0.12);
      });
      setTimeout(() => this.syncLinks(), 200);
      return 1.1;
    }
    if (b.hide) {
      ids(b.hide).forEach((n) => {
        n.shown = false;
        const end = (t) => { if (t >= 1) n.g.visible = false; };
        if (n.kind === 'curve') stage.tweens.add(0.3, (t) => { n.draw(1 - t); end(t); });
        else stage.tweens.add(0.3, (t) => { n.g.scale.setScalar(Math.max(1 - t, 0.001)); end(t); });
      });
      this.syncLinks();
      return 0.9;
    }
    if (b.move) {
      // several items can move together: move: [ids], to: [one target per id]
      const moves = Array.isArray(b.move) ? b.move.map((id, i) => [id, b.to?.[i]]) : [[b.move, b.to]];
      const dur = b.dur ?? 0.9;
      let moved = false;
      for (const [id, to] of moves) {
        const n = this.nodes.get(id);
        if (!n?.moveTo || to == null) continue;
        // a ✔ or ✘ belongs to where the item was: it goes when the item moves
        for (const m of this.marks.filter((x) => x.userData.of === n)) this.group.remove(m);
        this.marks = this.marks.filter((x) => x.userData.of !== n);
        n.moveTo(to, dur, b.arc);
        moved = true;
      }
      return moved ? dur + 0.35 : 0.2;
    }
    if (b.pulse) {
      ids(b.pulse).forEach((n) => this.bounce(n));
      return 1;
    }
    if (b.mark) {
      const n = this.nodes.get(b.mark);
      if (!n) return 0.2;
      const ok = b.ok !== false;
      const m = label(ok ? '✔' : '✘', { size: 64, weight: 700, color: '#ffffff', bg: ok ? '#1fa45c' : '#ff4d6d', height: 0.5, pad: 10, radius: 30 });
      if (n.kind && n.sub.visible) {
        // a plot item's mark sits just after its label, never on top of it
        const q = n.g.position.clone().add(n.sub.position);
        m.position.set(q.x + n.sub.scale.x / 2 + 0.3, q.y, 0.5);
      } else {
        const p = anchor(n);
        m.position.set(p.x + n.w / 2 - 0.1, p.y + n.h / 2 + 0.05, 0.5);
      }
      m.userData.of = n;
      m.scale.multiplyScalar(0.001);
      const s = m.scale.clone().multiplyScalar(1000);
      this.group.add(m);
      this.marks.push(m);
      stage.tweens.add(0.4, (t) => m.scale.copy(s).multiplyScalar(Math.max(t, 0.001)), backEase);
      stage.fx.burst(m.position.clone(), ok ? [C.green, C.gold] : [C.red, C.orange], 10, 2.2);
      return 1;
    }
    if (b.set) {
      const n = this.nodes.get(b.set);
      if (n?.sub) { this.setSub(n, b.sub ?? ''); this.bounce(n); }
      return 1;
    }
    return b.wait ?? 1.2;
  }

  travel(b) {
    const a = this.nodes.get(b.from), z = this.nodes.get(b.to);
    if (!a || !z) return 0.2;
    const link = this.links.find((l) => (l.from === a && l.to === z) || (l.from === z && l.to === a));
    let curve, rev = false;
    if (link) { curve = link.curve; rev = link.from !== a; }
    else {
      const p = anchor(a), q = anchor(z);
      const mid = p.clone().lerp(q, 0.5).add(new THREE.Vector3(0, 1.1, 0.8));
      curve = new THREE.QuadraticBezierCurve3(p.clone(), mid, q.clone());
    }
    const tint = TINTS[b.color] ?? C.gold;
    const tok = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 0.7, roughness: 0.3 }));
    tok.add(ball);
    if (b.token) {
      const t = label(b.token, { size: 80, height: 0.55, pad: 4 });
      t.position.y = 0.42;
      tok.add(t);
    }
    tok.position.copy(curve.getPoint(rev ? 1 : 0));
    this.group.add(tok);
    this.tokens.push(tok);
    const dur = Math.max(0.9, Math.min(1.6, curve.getLength() * 0.22));
    this.stage.tweens.add(dur, (t) => tok.position.copy(curve.getPoint(rev ? 1 - t : t)), smooth).then(() => {
      if (!this.group) return;
      this.group.remove(tok);
      this.tokens = this.tokens.filter((x) => x !== tok);
      this.stage.fx.burst(tok.position.clone(), [tint, C.white], 8, 1.8);
      this.bounce(z);
    });
    return dur + 0.5;
  }

  bounce(n) {
    if (n.kind === 'curve') n.reveal(0.6);
    else this.stage.tweens.add(0.5, (t) => n.g.scale.setScalar(1 + Math.sin(t * Math.PI) * 0.12));
  }

  setSub(n, text) {
    n.subText = text;
    n.sub.visible = !!text;
    if (text) fit(n.sub, text, n.subOpts, n.subMax ?? n.w - 0.3);
  }

  buildNode(spec) {
    const g = new THREE.Group();
    g.position.set(spec.at[0], spec.at[1], 0);
    const color = spec.color || 'green';
    const tint = TINTS[color] ?? TINTS.green;
    const dark = DARK_TEXT.has(color);
    const note = spec.shape === 'note';
    const w = spec.w ?? (note ? 3 : 2.5);
    const h = spec.h ?? (note ? 0.7 : spec.sub ? 1.35 : 1.1);
    let front = 0.32;
    if (spec.shape === 'db') {
      const r = Math.min(w, h * 1.4) / 2;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), candyMat(tint));
      g.add(body);
      front = r + 0.02;
    } else if (spec.shape === 'ball') {
      const s = candy('ball', tint, Math.min(w, h * 1.3));
      g.add(s);
      front = Math.min(w, h * 1.3) / 2 + 0.02;
    } else if (!note) {
      g.add(box(w, h, 0.6, tint, 0.24));
    }
    const ink = note || dark ? '#15331f' : '#ffffff';
    // text never hides inside its box as the camera sways
    const opts = note
      ? { size: 46, weight: 600, color: '#15331f', bg: 'rgba(255,253,243,0.95)', border: '#f0cf6b', height: 0.42, pad: 14, radius: 20, depthTest: false }
      : { size: 54, weight: 700, color: ink, stroke: dark ? null : 'rgba(18,48,29,0.45)', height: 0.42, pad: 6, depthTest: false };
    const name = label(spec.label || '', opts);
    fit(name, spec.label || '', opts, note ? 6 : w - 0.25);
    name.position.set(0, spec.sub && !note ? 0.2 : 0, front);
    g.add(name);
    const n = { spec, g, w, h, name, phase: Math.random() * 6 };
    if (!note) {
      const subOpts = { size: 40, weight: 600, color: dark ? '#4f6b55' : '#f3ffe8', height: 0.3, pad: 4, depthTest: false };
      n.sub = label(spec.sub || ' ', subOpts);
      n.subOpts = subOpts;
      n.sub.position.set(0, -0.3, front);
      n.sub.visible = !!spec.sub;
      n.subText = spec.sub || '';
      if (spec.sub) fit(n.sub, spec.sub, subOpts, w - 0.3);
      g.add(n.sub);
    }
    if (spec.icon) {
      n.icon = label(spec.icon, { size: 96, height: 0.8, pad: 4 });
      n.iconY = h / 2 + 0.5;
      n.icon.position.set(0, n.iconY, 0.1);
      g.add(n.icon);
    }
    this.group.add(g);
    return n;
  }

  buildZone(z) {
    const tint = TINTS[z.color] ?? TINTS.teal;
    const g = new THREE.Group();
    g.position.set(z.at[0], z.at[1], -0.5);
    g.add(box(z.w, z.h, 0.15, tint, 0.3, { transparent: true, opacity: 0.25 }));
    if (z.label) {
      const t = label(z.label, { size: 44, weight: 700, color: '#15331f', bg: 'rgba(255,253,243,0.95)', border: '#f0cf6b', height: 0.44, pad: 10, radius: 14, depthTest: false });
      t.position.set(-z.w / 2 + t.scale.x / 2 + 0.15, z.h / 2 + 0.05, 0.15);
      g.add(t);
    }
    this.group.add(g);
    (this.zones ||= []).push({ ...z });
  }

  buildLink(l) {
    const from = this.nodes.get(l.from), to = this.nodes.get(l.to);
    if (!from || !to) return;
    const p = anchor(from), q = anchor(to);
    const d = new THREE.Vector3().subVectors(q, p);
    const perp = new THREE.Vector3(-d.y, d.x, 0).normalize();
    const ctrl = p.clone().lerp(q, 0.5).addScaledVector(perp, (l.bend ?? 0) * d.length() * 0.5);
    const a = edge(from, ctrl), b = edge(to, ctrl);
    ctrl.z = 0.35;
    const curve = new THREE.QuadraticBezierCurve3(a, ctrl, b);
    const g = new THREE.Group();
    const mat = candyMat(LINK, l.dashed ? { transparent: true, opacity: 0.45 } : {});
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.05, 8), mat));
    const head = (at, back) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.36, 16), mat);
      const tan = curve.getTangent(at);
      if (back) tan.negate();
      cone.position.copy(curve.getPoint(at));
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
      g.add(cone);
    };
    head(1, false);
    if (l.two) head(0, true);
    if (l.label) {
      const t = label(l.label, { size: 40, weight: 700, color: '#15331f', bg: 'rgba(255,253,243,0.95)', border: '#f0cf6b', height: 0.36, pad: 10, radius: 14, depthTest: false });
      t.position.copy(curve.getPoint(0.5)).add(new THREE.Vector3(0, 0.05, 0.25));
      g.add(t);
    }
    this.group.add(g);
    this.links.push({ from, to, curve, g });
  }

  syncLinks() {
    for (const l of this.links) l.g.visible = l.from.shown && l.to.shown;
  }

  // ── the plot: axes, grid and ticks, then each item (kept with the nodes, so beats reach it)
  buildPlot(p) {
    const [x0, x1] = p.x, [y0, y1] = p.y;
    const w = p.w ?? x1 - x0, h = p.h ?? y1 - y0;
    const [cx, cy] = p.at ?? [0, 0];
    const sx = w / (x1 - x0), sy = h / (y1 - y0);
    const P = (x, y, z = 0) => new THREE.Vector3(cx - w / 2 + (x - x0) * sx, cy - h / 2 + (y - y0) * sy, z);
    this.plot = { p, P, x0, x1, y0, y1, w, h, cx, cy, sx, sy };
    const board = box(w + 0.5, h + 0.5, 0.16, C.white, 0.2, { transparent: true, opacity: 0.92 });
    board.position.set(cx, cy, -0.36);
    this.group.add(board);
    const step = p.grid ?? 1;
    const grid = [];
    if (step > 0) {
      for (let x = Math.ceil(x0 / step - 1e-9) * step; x <= x1 + 1e-9; x += step) grid.push(P(x, y0, -0.24), P(x, y1, -0.24));
      for (let y = Math.ceil(y0 / step - 1e-9) * step; y <= y1 + 1e-9; y += step) grid.push(P(x0, y, -0.24), P(x1, y, -0.24));
    }
    this.group.add(segments(grid, LINK, 0.22));
    // the axes run through 0 when it is in range, else along the edges
    const ax = x0 <= 0 && x1 >= 0 ? 0 : x0, ay = y0 <= 0 && y1 >= 0 ? 0 : y0;
    this.group.add(segments([P(x0, ay, -0.2), P(x1, ay, -0.2), P(ax, y0, -0.2), P(ax, y1, -0.2)], C.ink, 0.75));
    const tick = { size: 38, weight: 600, color: '#4f6b55', height: 0.34, pad: 4, depthTest: false };
    const tickText = (t) => (Array.isArray(t) ? [t[0], t[1]] : [t, String(t)]);
    for (const t of p.xTicks || []) {
      const [v, s] = tickText(t);
      const l = label(s, tick);
      l.position.copy(P(v, y0, 0.1)).add(new THREE.Vector3(0, -0.42, 0));
      this.group.add(l);
    }
    for (const t of p.yTicks || []) {
      const [v, s] = tickText(t);
      const l = label(s, tick);
      l.position.copy(P(x0, v, 0.1)).add(new THREE.Vector3(-0.2 - l.scale.x / 2, 0, 0));
      this.group.add(l);
    }
    const title = { size: 42, weight: 700, color: '#15331f', height: 0.38, pad: 4, depthTest: false };
    if (p.xLabel) {
      const l = label(p.xLabel, title);
      l.position.copy(P((x0 + x1) / 2, y0, 0.1)).add(new THREE.Vector3(0, p.xTicks?.length ? -0.92 : -0.5, 0));
      this.group.add(l);
    }
    if (p.yLabel) {
      const l = label(p.yLabel, title);
      l.position.copy(P(x0, y1, 0.1)).add(new THREE.Vector3(l.scale.x / 2 - 0.2, 0.5, 0));
      this.group.add(l);
    }
    for (const it of p.items || []) this.nodes.set(it.id, this.buildItem(it));
  }

  buildItem(spec) {
    const { P, sx, sy, x0, x1, y0, y1 } = this.plot;
    const stage = this.stage;
    const g = new THREE.Group();
    const kind = ['point', 'arrow', 'curve', 'bar', 'band'].find((k) => spec[k] != null);
    const tint = TINTS[spec.color] ?? (kind === 'bar' || kind === 'band' ? TINTS.teal : TINTS.gold);
    const faint = spec.faint ? { transparent: true, opacity: 0.4 } : {};
    const n = { spec, g, kind, w: 0.5, h: 0.5, phase: Math.random() * 6, subMax: 5 };
    const subOpts = { size: 40, weight: 700, color: '#15331f', bg: 'rgba(255,253,243,0.92)', height: 0.36, pad: 8, radius: 12, depthTest: false };
    n.sub = label(spec.label || ' ', subOpts);
    n.subOpts = subOpts;
    n.subText = spec.label || '';
    n.sub.visible = !!spec.label;
    if (spec.label) fit(n.sub, spec.label, subOpts, n.subMax);
    g.add(n.sub);
    const off = new THREE.Vector3(...(spec.off || [0, 0]), 0);
    const tween = (dur, fn) => stage.tweens.add(dur, fn, smooth);
    const lerp = (a, b, k) => a + (b - a) * k;

    if (kind === 'point') {
      const s = spec.size ?? 0.42;
      if (spec.icon) {
        n.icon = label(spec.icon, { size: 96, height: s * 1.7, pad: 4 });
        n.iconY = 0;
        g.add(n.icon);
      } else g.add(candy('ball', tint, s));
      n.w = n.h = Math.max(s, 0.5);
      n.sub.position.copy(off).add(new THREE.Vector3(0, s * (spec.icon ? 0.85 : 0.5) + 0.28, 0.2));
      const put = (q, lift = 0) => { n.pos = q; g.position.copy(P(q[0], q[1], 0.3)); g.position.y += lift; };
      n.restore = () => put(spec.point.slice());
      n.moveTo = (to, dur, arc = 0) => {
        const from = n.pos.slice();
        if (spec.trail) {
          const dot = candy('ball', C.white, 0.16);
          dot.position.copy(P(from[0], from[1], 0.2));
          this.group.add(dot);
          this.dots.push(dot);
        }
        tween(dur, (k) => put([lerp(from[0], to[0], k), lerp(from[1], to[1], k)], Math.sin(k * Math.PI) * arc));
      };
    } else if (kind === 'arrow') {
      const r = spec.thick ?? (spec.head === false ? 0.045 : 0.06);
      const a = spec.head === false ? stick(tint, r, faint) : arrow(tint, r);
      if (spec.faint && spec.head !== false) a.children.forEach((m) => (m.material = candyMat(tint, faint)));
      g.add(a);
      n.setEnds = (e) => {
        n.ends = e;
        const A = P(e[0][0], e[0][1], 0.15), B = P(e[1][0], e[1][1], 0.15);
        g.position.copy(A);
        n.vec = B.clone().sub(A);
        a.set(new THREE.Vector3(), n.vec);
        const d = n.vec.length() > 1e-6 ? n.vec.clone().normalize() : new THREE.Vector3(0, 1, 0);
        n.sub.position.copy(n.vec).addScaledVector(d, 0.38).add(off).setZ(0.3);
      };
      n.restore = () => n.setEnds(spec.arrow.map((q) => q.slice()));
      n.anchor = () => g.position.clone().add(n.vec);
      n.moveTo = (to, dur) => {
        const from = n.ends.map((q) => q.slice());
        const end = Array.isArray(to[0]) ? to : [from[0], to];
        tween(dur, (k) => n.setEnds(from.map((q, i) => [lerp(q[0], end[i][0], k), lerp(q[1], end[i][1], k)])));
      };
    } else if (kind === 'curve') {
      const pts = typeof spec.curve === 'function'
        ? [...Array(97)].map((_, i) => { const x = x0 + ((x1 - x0) * i) / 96; return [x, spec.curve(x)]; })
        : spec.curve;
      // split into runs that stay inside the chart
      const pad = (y1 - y0) * 0.01;
      const runs = [[]];
      for (const [x, y] of pts) {
        if (Number.isFinite(y) && y >= y0 - pad && y <= y1 + pad) runs[runs.length - 1].push(P(x, y, 0.05));
        else if (runs[runs.length - 1].length) runs.push([]);
      }
      const R = 8;
      n.meshes = runs.filter((q) => q.length > 1).map((q) => {
        const path = q.length > 2 ? new THREE.CatmullRomCurve3(q, false, 'centripetal') : new THREE.LineCurve3(q[0], q[1]);
        const segs = Math.max(8, q.length * 2);
        const m = new THREE.Mesh(new THREE.TubeGeometry(path, segs, spec.thick ?? 0.05, R), candyMat(tint, faint));
        m.userData.segs = segs;
        g.add(m);
        return m;
      });
      const last = runs.filter((q) => q.length > 1).at(-1)?.at(-1) ?? P(x1, y1);
      n.anchor = () => last;
      n.sub.position.copy(last).add(new THREE.Vector3(0, 0.38, 0.25)).add(off);
      const total = n.meshes.reduce((s, m) => s + m.userData.segs, 0);
      n.draw = (k) => {
        let left = k * total;
        for (const m of n.meshes) {
          const show = Math.max(0, Math.min(m.userData.segs, Math.round(left)));
          m.geometry.setDrawRange(0, show * R * 6);
          left -= m.userData.segs;
        }
      };
      n.reveal = (dur, delay = 0) => stage.tweens.add(dur, (k) => n.draw(k), smooth, delay);
      n.restore = () => n.draw(1);
    } else if (kind === 'bar') {
      const [bx] = spec.bar;
      const base = y0 <= 0 && y1 >= 0 ? 0 : y0;
      const body = box((spec.width ?? 0.7) * sx, 1, 0.4, tint, 0.06, faint);
      g.add(body);
      g.position.copy(P(bx, base, 0));
      n.setValue = (v) => {
        n.val = v;
        n.hh = (v - base) * sy;
        body.scale.y = Math.max(Math.abs(n.hh), 0.001);
        body.position.y = n.hh / 2;
        n.sub.position.copy(off).add(new THREE.Vector3(0, n.hh + (n.hh >= 0 ? 0.3 : -0.3), 0.3));
      };
      n.restore = () => n.setValue(spec.bar[1]);
      n.anchor = () => g.position.clone().add(new THREE.Vector3(0, n.hh, 0));
      n.moveTo = (to, dur) => {
        const from = n.val;
        tween(dur, (k) => n.setValue(lerp(from, to, k)));
      };
    } else if (kind === 'band') {
      const body = box(1, 1, 0.06, tint, 0.02, { transparent: true, opacity: 0.3, depthWrite: false });
      g.add(body);
      n.setExt = (e) => {
        n.ext = [e[0].slice(), (e[1] || [y0, y1]).slice()];
        const A = P(n.ext[0][0], n.ext[1][0]), B = P(n.ext[0][1], n.ext[1][1]);
        g.position.set((A.x + B.x) / 2, (A.y + B.y) / 2, -0.15);
        body.scale.set(Math.max(B.x - A.x, 0.001), Math.max(B.y - A.y, 0.001), 1);
        n.hh = B.y - A.y;
        n.sub.position.copy(off).add(new THREE.Vector3(0, n.hh / 2 + 0.3, 0.4));
      };
      n.restore = () => n.setExt(spec.band);
      n.anchor = () => g.position.clone().add(new THREE.Vector3(0, n.hh / 2, 0));
      n.moveTo = (to, dur) => {
        const from = n.ext;
        const end = [to[0], to[1] || from[1]];
        tween(dur, (k) => n.setExt(from.map((r, i) => [lerp(r[0], end[i][0], k), lerp(r[1], end[i][1], k)])));
      };
    }
    n.restore?.();
    this.group.add(g);
    return n;
  }

  // a soft board behind the diagram, so it reads as one picture
  buildBoard() {
    const bb = this.bounds();
    const b = box(bb.w + 1, bb.h + 0.9, 0.2, C.white, 0.4, { transparent: true, opacity: 0.5 });
    b.position.set(bb.cx, bb.cy, -0.8);
    this.group.add(b);
  }

  bounds() {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const grow = (x, y, w, h, top = 0) => {
      x0 = Math.min(x0, x - w / 2); x1 = Math.max(x1, x + w / 2);
      y0 = Math.min(y0, y - h / 2); y1 = Math.max(y1, y + h / 2 + top);
    };
    for (const n of this.nodes.values()) if (!n.kind) grow(n.g.position.x, n.g.position.y, Math.max(n.w, n.name.scale.x), n.h, n.icon ? 0.9 : 0);
    for (const z of this.zones || []) grow(z.at[0], z.at[1], z.w, z.h);
    if (this.plot) {
      // the chart plus room for its tick labels and axis titles
      const { cx, cy, w, h, p } = this.plot;
      const left = p.yTicks?.length ? 1 : 0.4, bottom = (p.xTicks?.length ? 0.6 : 0.25) + (p.xLabel ? 0.55 : 0), top = p.yLabel ? 0.75 : 0.35;
      x0 = Math.min(x0, cx - w / 2 - left); x1 = Math.max(x1, cx + w / 2 + 0.4);
      y0 = Math.min(y0, cy - h / 2 - bottom); y1 = Math.max(y1, cy + h / 2 + top);
    }
    if (x0 === Infinity) return { cx: 0, cy: 0, w: 8, h: 5 };
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  }

  frame() {
    const bb = this.bounds();
    this.stage.frame({ target: [bb.cx, bb.cy, 0], w: Math.max(bb.w + 1.8, 7), h: Math.max(bb.h + 1.6, 4.5), yaw: 0, pitch: 0.1 });
  }

  dispose() {
    this.clear();
    this.zones = [];
  }
}

// nodes without `at` are spread in a row, a column or a circle
function place(nodes, layout = 'row') {
  const free = nodes.filter((n) => !n.at);
  free.forEach((n, i) => {
    const k = free.length;
    if (layout === 'circle') {
      const a = Math.PI / 2 - (i / k) * Math.PI * 2;
      const r = k <= 3 ? 2.6 : k <= 5 ? 3.1 : 3.6;
      n.at = [Math.cos(a) * r * 1.35, Math.sin(a) * r];
    } else if (layout === 'column') n.at = [0, ((k - 1) / 2 - i) * 2];
    else n.at = [(i - (k - 1) / 2) * 3.4, 0];
  });
  return nodes.map((n) => ({ ...n }));
}

// where a link from a node's centre towards p leaves its box
function edge(n, p) {
  const c = anchor(n);
  const dx = p.x - c.x, dy = p.y - c.y;
  const hw = n.w / 2 + 0.14, hh = n.h / 2 + 0.14;
  const t = Math.min(1, Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity));
  return new THREE.Vector3(c.x + dx * t, c.y + dy * t, 0.1);
}

// where tokens land and marks pop up: a node's centre, an arrow's tip, the top of a bar…
function anchor(n) {
  return n.anchor ? n.anchor() : n.g.position;
}

// a plain line for the plot (an arrow without its head); call .set(from, to)
function stick(color, r, o) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), candyMat(color, o));
  g.add(m);
  const up = new THREE.Vector3(0, 1, 0);
  g.set = (from, to) => {
    const d = new THREE.Vector3().subVectors(to, from);
    const len = d.length();
    m.visible = len > 1e-4;
    m.scale.y = Math.max(len, 1e-3);
    m.position.set(0, len / 2, 0);
    g.position.copy(from);
    if (len > 1e-4) g.quaternion.setFromUnitVectors(up, d.normalize());
    return g;
  };
  return g;
}

function segments(points, color, opacity) {
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}

// sets a label's text, keeping its line height but never wider than maxW
function fit(sprite, text, opts, maxW) {
  setLabel(sprite, text, opts);
  const lines = String(text).split('\n').length;
  const h = (opts.height ?? 0.5) * (lines === 1 ? 1 : lines * 0.86);
  sprite.scale.set(h * sprite.userData.aspect, h, 1);
  if (sprite.scale.x > maxW) sprite.scale.multiplyScalar(maxW / sprite.scale.x);
}

const smooth = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const backEase = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

// A title card for chapters that don't have a lesson scene yet.
export function titleScene(world, level) {
  return {
    nodes: [
      { id: 'idea', label: wrapText(level.title, 18), icon: world.emoji, color: 'gold', at: [0, 0], w: 6, h: 1.8 },
    ],
    flow: [{ pulse: 'idea' }, { wait: 2 }],
  };
}

export function wrapText(text, n) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > n && line) { lines.push(line.trim()); line = w; } else line += ' ' + w;
  }
  lines.push(line.trim());
  return lines.join('\n');
}
