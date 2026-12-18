/* The easter-egg cat on the home page: a calico drawn like a Japanese ink painting, animated by a procedural rig.
   site.js loads this file the first time the portrait is hovered, and drives it (the peek and the stray cat).

   A side-view skeleton is posed by short behaviour clips and drawn into an SVG.
   - The spine bends and stretches between the hip socket and the shoulder joint.
   - Each leg has three bones, solved with two-bone IK from a paw target, so planted paws stay put on the ground.
   - The head sits on a neck; the tail is ten segments on springs, so it lags, swings and drapes on the ground.
   Units are about a centimetre. x points forward (the cat faces +x), y points up and the ground is at y = 0; only the
   SVG output flips y. A pose that faces left is computed facing right and mirrored about the hip.
   The outline colour is --cat-line (light ink in the dark theme). */
(function (global) {
  'use strict';

  /* ---------------- maths ---------------- */
  const PI = Math.PI, TAU = 2 * PI;
  const v2 = (x, y) => ({ x, y });
  const add = (a, b) => v2(a.x + b.x, a.y + b.y);
  const sub = (a, b) => v2(a.x - b.x, a.y - b.y);
  const mul = (a, k) => v2(a.x * k, a.y * k);
  const len = a => Math.hypot(a.x, a.y);
  const angOf = a => Math.atan2(a.y, a.x);
  const dir = t => v2(Math.cos(t), Math.sin(t));
  const rot = (a, t) => { const c = Math.cos(t), s = Math.sin(t); return v2(a.x * c - a.y * s, a.x * s + a.y * c); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const sat = t => clamp(t, 0, 1);
  const frac = x => x - Math.floor(x);
  const smooth = t => (t = sat(t), t * t * (3 - 2 * t));
  const easeOut = t => 1 - (1 - sat(t)) ** 3;
  const easeIn = t => sat(t) ** 3;
  const easeInOut = t => (t = sat(t), t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const up = (t, a, b) => smooth((t - a) / (b - a));                     // 0 before a, 1 after b
  const pulse = (t, a, b, c, d) => up(t, a, b) * (1 - up(t, c, d));       // rises over a..b, falls over c..d
  const herm = (p0, v0, p1, v1, T, t) => {                               // cubic Hermite over [0, T]
    const s = sat(t / T), s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * T * v0 + (3 * s2 - 2 * s3) * p1 + (s3 - s2) * T * v1;
  };
  function rng(seed) {
    return () => {
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  // Poses are plain objects of numbers (and a few strings); mix() blends two of them, strings switch half way.
  function mix(a, b, t) {
    if (typeof a === 'number') return typeof b === 'number' ? a + (b - a) * t : a;
    if (a === null || typeof a !== 'object') return b === undefined || t < .5 ? a : b;
    const o = {};
    for (const k in a) o[k] = b && k in b ? mix(a[k], b[k], t) : mix(a[k], undefined, 0);
    if (b) for (const k in b) if (!(k in a)) o[k] = mix(b[k], undefined, 0);
    return o;
  }

  /* ---------------- SVG paths ---------------- */
  const r2 = n => Math.round(n * 100) / 100;
  const pt = p => r2(p.x) + ' ' + r2(-p.y);
  function poly(ps) { let d = 'M' + pt(ps[0]); for (let i = 1; i < ps.length; i++) d += 'L' + pt(ps[i]); return d + 'Z'; }
  function spline(ps, closed = true) {                                     // Catmull-Rom through the points
    const n = ps.length, P = i => ps[closed ? (i % n + n) % n : clamp(i, 0, n - 1)];
    let d = 'M' + pt(ps[0]);
    for (let i = 0, m = closed ? n : n - 1; i < m; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      d += 'C' + pt(v2(p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6)) + ' '
        + pt(v2(p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6)) + ' ' + pt(p2);
    }
    return closed ? d + 'Z' : d;
  }
  function arc(c, r, a0, a1, n, out) { for (let i = 0; i <= n; i++) out.push(add(c, mul(dir(lerp(a0, a1, i / n)), r))); return out; }
  function capsule(a, ra, b, rb) {                                         // two circles joined by their outer tangents
    const d = sub(b, a), L = len(d);
    if (L <= Math.abs(ra - rb) + 1e-3) { const c = ra >= rb ? a : b; return poly(arc(c, Math.max(ra, rb), 0, -TAU * 23 / 24, 23, [])); }   // (round the same way as the rest)
    const th = angOf(d), al = Math.acos(clamp((ra - rb) / L, -1, 1)), ps = [];
    arc(b, rb, th + al, th - al, 10, ps);
    arc(a, ra, th - al, th + al - TAU, 12, ps);
    return poly(ps);
  }
  function ovalPts(c, rx, ry, t, n = 14) {
    const ps = [];
    for (let i = 0; i < n; i++) { const a = TAU * i / n; ps.push(add(c, rot(v2(Math.cos(a) * rx, Math.sin(a) * ry), t))); }
    return ps;
  }

  /* ---------------- body plan ---------------- */
  const LT = 28;                          // hip socket to shoulder joint, standing
  const FORE = [8, 8.8, 2.8];             // humerus, forearm, metacarpus
  const HIND = [9.5, 10, 6.5];            // femur, tibia, metatarsus
  const PAW_F = 4.5, PAW_H = 4.7;         // paw lengths: full, flat paws, not tiptoes
  const HS = 1.24;                        // head scale (big: it is a cute cat, not an anatomical one)
  const NECK_K = .8;                      // necks are drawn shorter than the poses ask
  const TAIL_N = 10, TAIL_SEG = 2.75, tailR = i => 2.2 + 1.35 * Math.sin(PI * Math.min(1, (i + .6) / TAIL_N) ** .85) - .25 * i / TAIL_N + 1.1 * Math.max(0, 1 - i / 2.6) ** 2;   // a bushy tail, thick at the root
  const STRIDE = 34;                      // stride length at full walking pace
  const DUTY = .62;                       // share of a stride each paw is on the ground
  const G = 980;                          // gravity, units/s²

  // torso outline as (u along the spine from the hip socket, v up from it)
  const TORSO = [[-7.6, 7], [-2, 7.6], [7, 7.4], [15, 6.4], [22.5, 6.5], [28.5, 7.6], [32.6, 5.6], [35.4, 1], [36.6, -1.4], [35.3, -2.2], [36.2, -4.2], [34.4, -5], [34, -6.6],
    [27.6, -8.7], [23.6, -8.6], [22.7, -7.6], [19, -7.9], [15.4, -7.5], [14.6, -6.5], [11, -6.6], [4.5, -6.7], [-2.2, -5.5], [-7.6, -3.6], [-9.6, -2.2], [-8.9, -.8], [-10.2, .8], [-9.6, 3.4]].map(q => [q[0], q[1] < 0 ? q[1] * 1.55 : q[1] * 1.26]);
  // head in profile (x forward from the middle of the skull, y up), ears and face
  const HEAD = [[-6, .2], [-5.9, 1.6], [-4.6, 3.7], [-2, 5.3], [1, 5.7], [3.8, 5.3], [6, 3.7], [7, 1.6], [7, .2],   // cheeks in tufts
    [7.9, -1], [6.9, -1.5], [7.5, -2.8], [6, -3.3], [3.2, -4.7], [.4, -5], [-2.6, -4.7], [-5.2, -3.3], [-6.7, -2.8], [-6, -1.5], [-7, -1]];
  const EAR_N = [[-5.4, 2.6], [-5.3, 6.8], [-4.6, 9.6], [-3.6, 9], [-.9, 5.2]], EAR_N_AT = v2(-3.2, 4.4);
  const EAR_F = [[1.9, 5.2], [4.2, 8.8], [5.5, 9.5], [6, 6.4], [6.2, 2.9]], EAR_F_AT = v2(4.2, 4.6);
  const INNER = [[-4.6, 4.6], [-4.5, 7.2], [-4.2, 8.4], [-3.6, 7.9], [-2.1, 5.5]];
  const INNER_F = [[3, 5.7], [4.6, 7.8], [5.3, 8.4], [5.5, 6.2], [5.5, 4.4]];
  for (const [pts, at] of [[EAR_N, EAR_N_AT], [INNER, EAR_N_AT], [EAR_F, EAR_F_AT], [INNER_F, EAR_F_AT]]) for (const q of pts) { q[0] = at.x + (q[0] - at.x) * .86; q[1] = at.y + (q[1] - at.y) * .8; }   // small ears
  const NECK_AT = v2(-2, -3.2);                                            // where the neck meets the head
  const NOSE = v2(6.2, -1.8);                                              // the front of the muzzle, for sniffing
  const EYES = [{ c: v2(.95, .5), rx: 1.42, ry: 1.85 }, { c: v2(5, .5), rx: 1.12, ry: 1.74 }];   // near eye, far eye
  // calico patches: on the torso (u, v), and on the head
  const P_ORANGE = [[-12, -3.5], [-12, 11], [5, 11], [7.5, 5], [5.5, .5], [2, -2.5], [-3, -4.6], [-8, -5.4]];
  const P_BLACK = [[7, 11], [8, 4], [10.5, -.5], [15, -2.6], [20, -1], [24.5, 1.2], [28.5, 3.4], [30.5, 11]];
  const P_SHOULDER = [[30, 11], [29.5, 5.5], [31.5, 2.6], [35, 2.2], [38, 5], [38, 11]];
  const P_HEAD = [[-8, -.4], [-8, 12], [.8, 12], [1.5, 6], [2.7, 3.6], [3, 1.4], [2.4, -1], [.4, -2], [-2.5, -1.7], [-5, -.7]];
  const P_EARF = [[2.5, 12], [2.3, 6.6], [3.5, 4.8], [5.4, 3.9], [7.6, 3.4], [8.2, 12]];
  // grey tabby (the kitten): a wash of grey over all but the belly, the chest, the muzzle and the paws, darker along the
  // spine, and stripes painted on as separate strokes: mackerel bands down the flanks (u where they leave the spine, v
  // where they end), bars on the legs, rings round the tail, and an M on the forehead (head frame: from, to, width)
  const TB_BODY = [[-13, 13], [44, 13], [42, 4.5], [37.5, 1.5], [34.5, -2.2], [30, -6.2], [22, -7.4], [13, -7], [4, -7.2], [-3, -6.4], [-9, -4.2], [-13, -2.5]];
  const TB_SADDLE = [[-12, 13], [40, 13], [38, 7.5], [31, 6.4], [24, 6.2], [15, 5.6], [6, 5.8], [-3, 5.8], [-10, 4.6]];
  const TB_STRIPES = [[-3.5, -2.2], [1.2, -3], [5.9, -3.6], [10.6, -4.2], [15.3, -4.4], [20, -4.4], [24.6, -4], [29.2, -2.6]];
  const TB_MUZZLE = [[-.7, -1.6], [.5, -.7], [2.1, -.35], [3.05, .45], [3.5, 1.7], [3.95, .45], [4.85, -.35], [6.4, -.6], [7.6, -1], [8.6, -1.8], [8.3, -3.6], [6.4, -4.6], [3.4, -5.8], [.3, -5.9], [-1.8, -4.7], [-1.7, -2.7]];
  const TB_M = [[[2.95, 5.9], [3.05, 2.9], .62], [[1.8, 5.7], [1.45, 3.15], .5], [[4.15, 5.6], [4.5, 3.25], .45],
    [[-.6, .25], [-4.3, -.45], .42], [[-.9, -1.25], [-4.5, -2.15], .38], [[-3.4, 5.7], [-3.9, 2.9], .5], [[-5, 4.5], [-5.6, 2], .42]];
  const TABBY = { wash: '#aeafad', saddle: '#8f8d89', stripe: '#3d3a37', op: .8, sop: .88 };

  function ik(root, target, l1, l2, side) {
    const d = sub(target, root), L = clamp(len(d), Math.abs(l1 - l2) + .01, l1 + l2 - .01), th = angOf(d);
    const A = Math.acos(clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1));
    return { joint: add(root, mul(dir(th + side * A), l1)), end: add(root, mul(dir(th), L)) };
  }

  // The skeleton for a pose: torso mapping, leg joints, neck and head frame.
  function solve(p) {
    const L = LT * p.stretch, A = p.arch, c = Math.cos(p.pitch), s = Math.sin(p.pitch), br = 1 + p.breathe * .045;
    const uu = u => (u < 0 ? u : u > LT ? L + u - LT : u * p.stretch);
    const bend = u => { const t = u / L; return t < 0 ? 4 * A * t : t > 1 ? -4 * A * (t - 1) : 4 * A * t * (1 - t); };
    const slope = u => { const t = u / L; return t < 0 ? 4 * A / L : t > 1 ? -4 * A / L : 4 * A * (1 - 2 * t) / L; };
    const map = (u, v) => {
      const w = uu(u), k = slope(w), n = 1 / Math.hypot(1, k), vv = v < 0 && w > 3 ? v * br : v;
      const lx = w - k * n * vv, ly = bend(w) + n * vv;
      return v2(p.x + lx * c - ly * s, p.y + lx * s + ly * c);
    };
    const sk = { map };
    const fl = p.floor || 0, g0 = p.ground - .3, soft = 1.6;
    const settle = q => (fl > 0 && q.y < g0 + soft ? v2(q.x, lerp(q.y, g0 + soft * Math.exp((q.y - g0 - soft) / soft), fl)) : q);
    sk.torso = TORSO.map(q => settle(map(q[0], q[1])));
    sk.hip = map(0, -.6 + 2.4 * (1 - (p.haunch || 0)));                    // standing, high enough that the knee comes at the belly line
    sk.shoulder = map(LT + .8 + 4 * (p.reach || 0), -1.2 - 2 * (p.reach || 0));   // reach: the shoulder blade glides forward (stretching)
    sk.neck0 = map(LT + 3.2, 2.6);
    sk.tail0 = map(-5.7, 6.3);                                               // high on the rump: the back line runs on into the tail
    sk.tailAng = p.pitch + Math.atan(slope(uu(-7.2)));
    const back = rot(v2(-1.1, .5), p.pitch);                              // the far legs hang a little behind
    const leg = (root, q, ls, side) => {
      const w = sub(v2(q.x, q.y), mul(dir(q.a), ls[2])), r = ik(root, w, ls[0], ls[1], side);
      return { root, joint: r.joint, wrist: r.end, paw: add(r.end, mul(dir(q.a), ls[2])), toe: q.toe };
    };
    sk.nf = leg(sk.shoulder, p.legs.nf, FORE, -1);
    sk.ff = leg(add(sk.shoulder, back), p.legs.ff, FORE, -1);
    const nhRoot = p.hipOff ? add(sk.hip, v2(p.hipOff.x, p.hipOff.y)) : sk.hip, nhBones = p.fold ? [HIND[0] * (1 - .28 * p.fold), HIND[1] * (1 - .28 * p.fold), HIND[2]] : HIND;
    sk.nh = leg(nhRoot, p.legs.nh, nhBones, 1);
    if (p.kneeFwd) {                     // a hind paw raised above the hip (scratching): the knee comes forward and down
      const alt = leg(nhRoot, p.legs.nh, nhBones, -1);   // by the elbow, the other way round; slid across as the paw rises
      sk.nh.joint = v2(lerp(sk.nh.joint.x, alt.joint.x, p.kneeFwd), lerp(sk.nh.joint.y, alt.joint.y, p.kneeFwd));
    }
    sk.fh = leg(add(sk.hip, back), p.legs.fh, HIND, 1);
    sk.neck1 = add(sk.neck0, mul(dir(p.neck.ang), p.neck.len * NECK_K));
    const ha = p.head.ang, hs = HS * (p.head.s || 1);                        // head.s: a kitten's head is bigger for its body
    sk.headO = sub(sk.neck1, rot(mul(NECK_AT, hs), ha));
    sk.hmap = (x, y) => add(sk.headO, rot(v2(x * hs, y * hs), ha));
    return sk;
  }

  // Point the neck so that a point of the head (the nose, by default) lands on a target (in the pose's own, right-facing
  // frame).
  function reachNose(p, target, maxLen = 10.5, at = NOSE) {
    const sk = solve(p), off = rot(mul(sub(at, NECK_AT), HS * (p.head.s || 1)), p.head.ang);
    const n1 = sub(target, off), d = sub(n1, sk.neck0);
    p.neck.ang = angOf(d);
    p.neck.len = clamp(len(d), 4.5, maxLen) / NECK_K;
    return p;
  }

  /* ---------------- styles ---------------- */
  const INK = '#2b211b';
  const STYLES = {
    sketch: {
      label: 'Ink brush',
      blurb: 'After Japanese ink painting: brush lines that swell and thin, patches as soft washes of ink and persimmon, the paper left bare.',
      outline: { color: 'var(--cat-line,#2b2622)', width: .5, brush: true }, wash: true, merge: true, shade: '#a39c92', ground: '#c7a472', stripes: true,
      fill: { body: '#fdfaf3', far: '#e9e3d8', tail: '#fdfaf3' },
      patch: { black: '#45403b', orange: '#e09a55', ring: '#d78a45', op: .8 },
      face: { eye: 'dot', inner: '#eeb9ab', nose: '#b4584a', iris: '#d6ab4e', pupil: '#231d19', glint: '#fffdf8', lid: '#2b2622', mouth: '#2b2622', whisker: 'var(--cat-line,#2b2622)', wOp: .7, wW: .13, pen: true },
    },
  };

  STYLES.sketch.ink = true;


  /* ---------------- drawing ---------------- */
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  let uid = 0;
  const PARTS = {
    farF: ['ffU', 'ffL', 'ffM', 'ffP'], farH: ['fhU', 'fhL', 'fhM', 'fhP'],
    tail: ['tail'],
    body: ['torso', 'neck'], nearH: ['nhU', 'nhL', 'nhM', 'nhP'], nearF: ['nfU', 'nfL', 'nfM', 'nfP'],
    head: ['earF', 'earN', 'head'],
  };
  const ORDERS = {
    stand: ['farF', 'farH', 'body', 'tail', 'nearH', 'nearF', 'head', 'tongue'],
    sit: ['farF', 'farH', 'body', 'nearH', 'nearF', 'tail', 'head', 'tongue'],
    lick: ['farF', 'farH', 'body', 'nearH', 'tail', 'head', 'nearF', 'tongue'],
    scratch: ['farF', 'farH', 'body', 'nearF', 'head', 'nearH', 'tail', 'tongue'],
  };

  /* What a cat can wear (wear()), drawn in its head's frame (x towards the nose, y up; the eyes at EYES, the crown at
     about y 5.7): a top hat set on the crown between the ears, tipped back; and dark glasses over the eyes, the near
     arm running back to the near ear. The lenses take a tint from --shine (site.js sets it to the disco lights). */
  const HAT = {
    at: [.45, 5.1], tilt: 14,                           // where its base sits, and its slant (degrees, back)
    brim: 'M-3.4 .1C-3.4-.75 3.4-.75 3.4 .1C3.4 .95-3.4 .95-3.4 .1Z',
    crown: 'M-2 .25L-2.2 4.9C-2.2 5.45 2.2 5.45 2.2 4.9L2 .25C2-.3-2-.3-2 .25Z',
    top: 'M-2.2 4.9C-2.2 4.45 2.2 4.45 2.2 4.9C2.2 5.35-2.2 5.35-2.2 4.9Z',
    band: 'M-2.02 .62C-2.02 .1 2.02 .1 2.02 .62L2.06 1.45C2.06 .95-2.06 .95-2.06 1.45Z',
    shine: 'M-1.5 1.7L-1.62 4.5L-1.12 4.55L-1.03 1.68Z',
  };
  const MONO = { at: [.95, .5], r: [2.05, 2.45], glint: 'M-.45 1.55Q-.2 2.35.65 2.6', chain: 'M-.55-1.35C-1.2-2.9-1.5-4.4-3.1-5.9' };   // round the near eye (EYES[0])
  const SHADES = {
    near: 'M-1.05 2C.2 2.25 1.8 2.25 2.85 2.05C2.95 .6 2.6-1.05 1.05-1.2C-.45-1.25-1.15.3-1.05 2Z',
    far: 'M3.5 2.05C4.5 2.2 5.7 2.1 6.45 1.85C6.55 .5 6.15-.95 5-1.05C3.85-1.1 3.4.4 3.5 2.05Z',
    bridge: 'M2.8 1.6C3 1.98 3.35 1.98 3.55 1.6',
    arm: 'M-1 1.6C-2.4 1.8-3.8 2.05-5 2.4',
    glint: 'M-.15 1.45L.45 .35M4.35 1.5L4.8.65',
  };

  // opt: seed (for its blinks and glances), coat ('calico' or 'tabby'), and for a kitten: hs, the head's size for its
  // body; line, eye and tail, how thick its lines are, how big its eyes and how bushy its tail (1: as the calico's)
  function Cat(parent, styleName, opt) {
    opt = opt || {};
    const st = STYLES[styleName], id = 'kc' + (++uid) + '-', U = s => (typeof s === 'string' ? s.replace(/ID-/g, id) : s);
    this.st = st; this.id = id; this.U = U;
    this.coat = opt.coat || 'calico'; this.hs = opt.hs || 1; this.eyeK = opt.eye || 1; this.tailK = opt.tail || 1;
    const lw = opt.line || 1, tabby = this.coat === 'tabby';
    const root = this.root = el('g', { class: 'kitty kitty-' + styleName }, parent);
    const defs = this.defs = el('defs', null, root);
    this.mirror = el('g', null, root);
    this.flipG = el('g', null, this.mirror);
    this.shapes = {}; this.groups = {}; this.ov = {}; this.p = {}; this.ds = {}; this.cps = {}; this.cpd = {};
    this.p.outT = el('path', { id: id + 'outT', 'fill-rule': 'evenodd' }, defs);      // everything outside the torso
    const lg = (name, stops, x2 = 0, y2 = 1) => {
      const g = el('linearGradient', { id: id + name, x1: 0, y1: 0, x2, y2 }, defs);
      for (const [o, c] of stops) el('stop', { offset: o, 'stop-color': c }, g);
    };
    if (styleName === 'painted') {
      lg('gw', [[0, '#fffdf9'], [.5, '#f9f2e7'], [1, '#e2d5c2']]);
      lg('gf', [[0, '#ebe1d3'], [1, '#cdbfab']]);
      lg('go', [[0, '#f7b968'], [.6, '#eb9b48'], [1, '#d07f35']]);
      lg('gb', [[0, '#4d433b'], [1, '#221b17']]);
      lg('gi', [[0, '#f6c3b6'], [1, '#e99d90']]);
      const ir = el('radialGradient', { id: id + 'giris', cx: .55, cy: .45, r: .65 }, defs);
      el('stop', { offset: 0, 'stop-color': '#f1d36d' }, ir); el('stop', { offset: .7, 'stop-color': '#c9982f' }, ir); el('stop', { offset: 1, 'stop-color': '#8d6a1e' }, ir);
      el('feGaussianBlur', { stdDeviation: st.soft }, el('filter', { id: id + 'soft', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs));
      el('feGaussianBlur', { stdDeviation: 1.4 }, el('filter', { id: id + 'blur', x: '-50%', y: '-200%', width: '200%', height: '500%' }, defs));
      el('feDropShadow', { dx: 0, dy: .45, stdDeviation: .65, 'flood-color': '#4b3626', 'flood-opacity': .3 },
        el('filter', { id: id + 'drop', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs));
    }
    if (st.ink) {
      root.style.color = st.outline.color;                    // the brush filter paints in currentColor
      const f = el('filter', { id: id + 'wob', x: '-10%', y: '-10%', width: '120%', height: '120%', filterUnits: 'objectBoundingBox', primitiveUnits: 'userSpaceOnUse' }, defs);
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: .45, numOctaves: 2, seed: 4, result: 'n' }, f);
      el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: .6, xChannelSelector: 'R', yChannelSelector: 'G' }, f);
      const b = el('filter', { id: id + 'brush', x: '-10%', y: '-10%', width: '120%', height: '120%', filterUnits: 'objectBoundingBox', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, defs);
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: .3, numOctaves: 2, seed: 4, result: 'fine' }, b);
      // (only alpha counts from here to the flood, so the shape is taken as drawn: SourceAlpha would cost a pass more)
      el('feDisplacementMap', { in: 'SourceGraphic', in2: 'fine', scale: .7, xChannelSelector: 'R', yChannelSelector: 'G', result: 'shape' }, b);
      el('feGaussianBlur', { in: 'shape', stdDeviation: .45, result: 'soft' }, b);
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: .085, numOctaves: 2, seed: 11, result: 'slow' }, b);
      el('feColorMatrix', { in: 'slow', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0', result: 'press' }, b);   // brush pressure
      // the edge: soft + .6 press - .3, made crisp (x6 - 2.5), in one: 6 soft + 3.6 press - 4.3
      el('feComposite', { in: 'soft', in2: 'press', operator: 'arithmetic', k1: 0, k2: 6, k3: 3.6, k4: -4.3, result: 'edge' }, b);
      el('feFlood', { 'flood-color': 'currentColor', result: 'ink' }, b);
      el('feComposite', { in: 'ink', in2: 'edge', operator: 'in' }, b);
      const w = el('filter', { id: id + 'wash', x: '-15%', y: '-15%', width: '130%', height: '130%', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, defs);
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: .22, numOctaves: 2, seed: 9, result: 'n' }, w);
      el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 3, xChannelSelector: 'G', yChannelSelector: 'B', result: 'd' }, w);
      el('feGaussianBlur', { in: 'd', stdDeviation: 1.05, result: 'bl' }, w);
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: .16, numOctaves: 3, seed: 21, result: 'g' }, w);
      el('feColorMatrix', { in: 'g', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 .5', result: 'pig' }, w);         // uneven pigment
      el('feComposite', { in: 'bl', in2: 'pig', operator: 'in' }, w);
      if (tabby) {                                            // the tabby's stripes: brush strokes, crisper than the washes
        const k = el('filter', { id: id + 'stroke', x: '-15%', y: '-15%', width: '130%', height: '130%', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, defs);
        el('feTurbulence', { type: 'fractalNoise', baseFrequency: .38, numOctaves: 2, seed: 5, result: 'n' }, k);
        el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 1.3, xChannelSelector: 'G', yChannelSelector: 'B', result: 'd' }, k);
        el('feGaussianBlur', { in: 'd', stdDeviation: .38, result: 'bl' }, k);
        el('feTurbulence', { type: 'fractalNoise', baseFrequency: .21, numOctaves: 2, seed: 17, result: 'g' }, k);
        el('feColorMatrix', { in: 'g', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .7 0 0 0 .55', result: 'pig' }, k);
        el('feComposite', { in: 'bl', in2: 'pig', operator: 'in' }, k);
      }
    }
    if (st.ground) {
      if (st.ink) el('feGaussianBlur', { stdDeviation: 1.6 }, el('filter', { id: id + 'blur', x: '-50%', y: '-300%', width: '200%', height: '700%' }, defs));
      this.shadowEl = el('ellipse', { rx: 19, ry: st.ink ? 1.9 : 1.5, style: `fill:${st.ink ? st.ground : '#3d2b1f'};opacity:.2`, filter: `url(#${id}blur)` }, this.mirror);
    }
    this.mirror.appendChild(this.flipG);

    for (const name in PARTS) {
      const list = PARTS[name];
      for (const n of list) this.shapes[n] = el('path', { id: id + n }, defs);
      // what the part's markings are clipped to: its shapes as ONE path (clipD() writes it each frame). A browser clips
      // to a single path as it is, but to several only by working out their union, every frame; the shapes all wind the
      // same way round, so the one path of them covers just what they do.
      this.cps[name] = el('path', null, el('clipPath', { id: id + 'clip-' + name }, defs));
      const g = el('g', { class: 'part-' + name }, this.flipG);
      if (st.drop && /^near|head/.test(name)) g.setAttribute('filter', `url(#${id}drop)`);
      if (st.outline) {
        const o = el('g', { style: `fill:${st.outline.color};stroke:${st.outline.color};stroke-width:${2 * st.outline.width * lw}px;stroke-linejoin:round`, filter: st.outline.brush ? `url(#${id}brush)` : st.outline.wobble ? `url(#${id}wob)` : null }, g);
        for (const n of list) el('use', { href: '#' + id + n }, o);
        if (st.merge && /^near|^tail$/.test(name)) {          // no line round the hip, shoulder or tail root: they grow out of the body
          // (its region: the outline's own box, as the brush filter's; a bigger one is drawn in full every frame)
          const B = 4000, m = el('mask', { id: id + 'm-' + name, x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
          el('rect', { x: -B, y: -B, width: 2 * B, height: 2 * B, fill: '#fff' }, m);
          this.p['mc-' + name] = el('circle', { fill: '#000' }, m);
          el('use', { href: '#' + id + 'outT', fill: '#fff' }, m);
          el('use', { href: '#' + id + 'torso', fill: 'none', stroke: '#fff', 'stroke-width': 2.6 }, m);
          o.setAttribute('mask', `url(#${id}m-${name})`);
        }
      }
      const key = name === 'tail' ? 'tail' : name.startsWith('far') ? 'far' : 'body';
      const f = el('g', { style: 'fill:' + U(st.fill[key]) }, g);
      for (const n of list) el('use', { href: '#' + id + n }, f);
      this.groups[name] = g;
      this.ov[name] = el('g', { 'clip-path': `url(#${id}clip-${name})` }, g);
    }
    this.groups.tongue = el('g', null, this.flipG);
    // overlays: calico patches, washes, hatching
    const P = (part, key, fill, extra, op = st.patch.op) => {
      const host = this.ov[part], g = st.soft ? (host._soft || (host._soft = el('g', { filter: `url(#${id}soft)` }, host)))
        : st.wash ? (host._wash || (host._wash = el('g', { filter: `url(#${id}wash)`, style: `opacity:${op};mix-blend-mode:multiply` }, host))) : host;
      this.p[key] = el('path', Object.assign({ style: 'fill:' + U(fill) }, extra), g);
    };
    const Q = (part, key, fill) => {                          // a stripe (the tabby's): a brush stroke over the washes
      const host = this.ov[part], g = host._str || (host._str = el('g', { filter: `url(#${id}stroke)`, style: `opacity:${TABBY.sop};mix-blend-mode:multiply` }, host));
      this.p[key] = el('path', { style: 'fill:' + fill }, g);
    };
    if (st.patch && tabby) {
      const T = TABBY;
      P('body', 'gin', T.wash, null, T.op); P('body', 'saddle', T.saddle);
      P('nearH', 'thigh', T.wash, null, T.op); P('nearF', 'foreN', T.wash, null, T.op); P('farH', 'hindF', T.wash, null, T.op); P('farF', 'foreF', T.wash, null, T.op);
      P('tail', 'tailWash', T.wash, null, T.op); P('head', 'cap', T.wash, { 'fill-rule': 'evenodd' }, T.op);
      Q('body', 'stripes', T.stripe); Q('nearH', 'barsH', T.stripe); Q('nearF', 'barsF', T.stripe); Q('tail', 'rings', T.stripe); Q('head', 'mark', T.stripe);
    } else if (st.patch) {
      P('body', 'black', st.patch.black); P('body', 'orange', st.patch.orange);
      P('nearH', 'thigh', st.patch.orange);
      P('tail', 'tailTip', st.patch.black);
      if (st.stripes) { P('tail', 'ring0', st.patch.black); P('tail', 'ring1', st.patch.black); P('body', 'shoulder', st.patch.orange); P('head', 'brow', st.patch.black); }
      P('head', 'earF', st.patch.black); P('head', 'headO', st.patch.orange);
      if (st.wash) {                                          // the sketch's tail is a wash too
        P('tail', 'tailWash', st.patch.orange);
        this.ov.tail.insertBefore(this.ov.tail._wash, this.ov.tail.firstChild);
        this.p.tailWash.parentNode.insertBefore(this.p.tailWash, this.p.tailWash.parentNode.firstChild);
      }
    }
    if (st.hatch) this.p.belly = el('path', { style: `fill:url(#${id}hatch)` }, this.ov.body);
    else if (st.shade) P('body', 'belly', st.shade);
    // face
    const fc = st.face, hg = this.groups.head;
    if (fc.inner) { this.p.inner = el('path', { style: 'fill:' + U(fc.inner) }, hg); this.p.innerF = el('path', { style: 'fill:' + U(fc.inner) }, hg); }
    const kind = fc.eye || 'amber', inkEye = kind === 'dot' || kind === 'sleepy';
    this.eyes = EYES.map((_, k) => {
      const e = {}, eid = id + 'eye' + k;
      e.shape = el('path', { id: eid }, defs);
      el('use', { href: '#' + eid }, el('clipPath', { id: eid + 'c' }, defs));
      e.g = el('g', null, hg);
      el('use', { href: '#' + eid, style: 'fill:' + (inkEye ? fc.pupil : kind === 'white' ? '#fffdf8' : U(fc.iris)) }, e.g);
      const eg = el('g', { 'clip-path': `url(#${eid}c)` }, e.g);
      e.pupil = el('path', { style: 'fill:' + fc.pupil }, eg);
      if (fc.glint) { e.glint = el('path', { style: 'fill:' + fc.glint }, eg); e.glint2 = el('path', { style: 'fill:' + fc.glint }, eg); }
      if (fc.lid) {
        if (!inkEye) el('use', { href: '#' + eid, style: `fill:none;stroke:${fc.lid};stroke-width:.26px` }, e.g);
        e.lid = el('path', { style: `fill:none;stroke:${fc.lid};stroke-width:${(kind === 'sleepy' ? .62 : .5) * lw}px;stroke-linecap:round` }, e.g);
      }
      e.shut = el('path', { style: `fill:none;stroke:${fc.lid || '#e8c35a'};stroke-width:${.5 * lw}px;stroke-linecap:round` }, hg);
      return e;
    });
    if (fc.nose) this.p.nose = el('path', { style: `fill:${fc.nose}` }, hg);
    if (fc.mouth) this.p.mouth = el('path', { style: `fill:none;stroke:${fc.mouth};stroke-width:${.3 * lw}px;stroke-linecap:round;stroke-linejoin:round` }, hg);
    this.p.maw = el('path', { style: `fill:#8a4045;stroke:${fc.mouth || '#2b2622'};stroke-width:.28px;stroke-linejoin:round` }, hg);
    this.p.mawT = el('path', { style: 'fill:#e88b90' }, hg);
    this.p.fang = el('path', { style: 'fill:#fffdf8' }, hg);
    this.p.whisk = el('path', { style: `fill:none;stroke:${fc.whisker};stroke-width:${fc.wW * lw}px;stroke-linecap:round;opacity:${fc.wOp}` }, hg);
    this.p.tongue = el('path', { style: `fill:#e57f86;stroke:${fc.mouth || '#7a3b3f'};stroke-width:.18px` }, this.groups.tongue);
    this.worn = el('g', { class: 'worn' }, hg);                         // what it has on (wear()), over the face
    this.wearing = null; this.headM = null;
    // motion state
    this.rand = rng(opt.seed || 11);
    this.reset();
  }

  Cat.prototype.reset = function () {
    this.tA = null; this.tW = null; this.prevB = null; this.prevV = null; this.acc = v2(0, 0); this.sway = 0;
    this.ear = { n: 0, f: 0, vn: 0, vf: 0 };
    this.time = 0; this.blinkAt = 1.5 + 3 * this.rand(); this.flickAt = 3 + 5 * this.rand(); this.order = null;
    this.gaze = { x: .15, y: 0, tx: .15, ty: 0, at: 1 };
  };

  // Put something on (HAT, SHADES above): 'hat', 'shades', or null to take it off. It shows at once, where the head
  // was last drawn.
  Cat.prototype.wear = function (what) {
    if (what === this.wearing) return;
    this.wearing = what;
    this.worn.replaceChildren();
    const id = this.id, line = 'stroke:var(--cat-line,#2b2622);stroke-linejoin:round';
    if (what === 'hat') {
      const g = el('g', { transform: `translate(${HAT.at[0]} ${HAT.at[1]}) rotate(${HAT.tilt})` }, this.worn);
      el('path', { d: HAT.brim, style: `fill:#24201d;${line};stroke-width:.3px` }, g);
      el('path', { d: HAT.crown, style: `fill:#24201d;${line};stroke-width:.3px` }, g);
      el('path', { d: HAT.top, style: 'fill:#3b3531' }, g);
      el('path', { d: HAT.band, style: 'fill:#8e2f43' }, g);
      el('path', { d: HAT.shine, style: 'fill:#fff;opacity:.16' }, g);
      // and a monocle on the near eye, its chain hanging back to the chest
      el('path', { d: MONO.chain, style: 'fill:none;stroke:#b8913c;stroke-width:.2px;stroke-dasharray:.45 .28;stroke-linecap:round' }, this.worn);
      el('ellipse', { cx: MONO.at[0], cy: MONO.at[1], rx: MONO.r[0], ry: MONO.r[1], style: 'fill:#fff;fill-opacity:.16;stroke:#c9a24a;stroke-width:.36px' }, this.worn);
      el('path', { d: MONO.glint, style: 'fill:none;stroke:#fff;stroke-width:.26px;stroke-linecap:round;opacity:.75' }, this.worn);
    } else if (what === 'shades') {
      if (!this.defs.querySelector('#' + id + 'lens')) {
        const lg = el('linearGradient', { id: id + 'lens', x1: 0, y1: 1, x2: 0, y2: 0 }, this.defs);   // (the frame is upside down)
        for (const [o, c] of [[0, '#4a4458'], [.5, '#16131b'], [1, '#2a2433']]) el('stop', { offset: o, 'stop-color': c }, lg);
      }
      const frame = 'stroke:#0b0a0c;stroke-width:.34px;stroke-linejoin:round;stroke-linecap:round';
      el('path', { d: SHADES.arm + SHADES.bridge, style: `fill:none;${frame};stroke-width:.4px` }, this.worn);
      for (const k of ['near', 'far']) {
        el('path', { d: SHADES[k], style: `fill:url(#${id}lens);${frame}` }, this.worn);
        el('path', { d: SHADES[k], style: 'fill:var(--shine,#8fd3ff);opacity:.3' }, this.worn);
      }
      el('path', { d: SHADES.glint, style: 'fill:none;stroke:#fff;stroke-width:.3px;stroke-linecap:round;opacity:.6' }, this.worn);
    }
    if (this.headM) this.worn.setAttribute('transform', this.headM);
  };

  Cat.prototype.draw = function (p, dt) {
    const st = this.st, fc = st.face, set = (n, d) => { this.shapes[n].setAttribute('d', d); this.ds[n] = d; };
    if (p.head.s == null && this.hs !== 1) p.head.s = this.hs;   // (so that solve() on this pose finds the head too)
    const sk = solve(p);
    this.time += dt;

    // legs: four bones each, drawn as capsules (thick at the top), and an oval paw
    // A hind leg also gets its hamstring: a mass from behind the hip down to the hock, so that thigh and shank make one
    // broad limb, its back edge running on from the rump to the point of the hock as on a real cat. It fades out as the
    // hock comes up level with the hip (sitting, scratching), where the leg folds and the shapes would web together.
    const legShapes = (pre, L, r, pawLen, pawR, ham) => {
      let hm_ = '';
      if (ham) {
        const w = clamp((L.root.y - L.wrist.y - 4.5) / 4, 0, 1);
        if (w > .02) hm_ = capsule(add(L.root, rot(v2(-ham[0], -ham[1] * w), p.pitch)), ham[2] * w, L.wrist, r[3] + .2);
      }
      set(pre + 'U', capsule(L.root, r[0], L.joint, r[1]) + hm_);
      set(pre + 'L', capsule(L.joint, r[2], L.wrist, r[3]));
      set(pre + 'M', capsule(L.wrist, r[3], L.paw, r[4]));
      set(pre + 'P', spline(ovalPts(add(L.paw, mul(dir(L.toe), pawLen * .5 - .8)), pawLen * .5 + .1, pawR, L.toe).reverse()));   // (wound as the capsules are: see clipD)
    };
    legShapes('nf', sk.nf, [4.8, 3.5, 3.25, 2.65, 2.45], PAW_F, 2.15);
    legShapes('ff', sk.ff, [4.3, 3.3, 3.05, 2.5, 2.3], PAW_F, 2);
    const lf = p.lift || 0, hn = (p.haunch || 0) * (1 - lf), hs = Math.max(lf, p.haunch || 0), up_ = 1 - hs;   // up_: standing on it
    const rH = 7.2 - 2.2 * lf - .4 * hn - 1.3 * up_, rK = 4.1 - .5 * lf + 1.3 * hn;
    legShapes('nh', sk.nh, [rH, rK - 1.1 * up_, 3.6 + .5 * hn - .5 * up_, 2.55 - .4 * up_, 2.4 - .3 * up_], PAW_H, 2.05, [3.4, 2.4, 5.6]);
    legShapes('fh', sk.fh, [6.4, 4 + 1.2 * hn - .8 * up_, 3.35 - .45 * up_, 2.4 - .35 * up_, 2.25 - .25 * up_], PAW_H, 1.95, [3.2, 2.2, 5]);
    set('torso', spline(sk.torso));
    if (st.merge) {
      this.p.outT.setAttribute('d', 'M-4000 -4000H4000V4000H-4000Z' + spline(sk.torso));
      for (const [n, L, r, back] of [['nearH', sk.nh, rH, .5], ['nearF', sk.nf, 4.8, 0], ['tail', { root: sk.tail0, joint: sk.tail0 }, tailR(0) * this.tailK + .6, 0]]) {
        const d = sub(L.joint, L.root), at = sub(L.root, mul(d, back * r / (len(d) || 1)));
        const c = this.p['mc-' + n]; c.setAttribute('cx', r2(at.x)); c.setAttribute('cy', r2(-at.y)); c.setAttribute('r', r + 1.4 + (n === 'nearH' ? 5 * (1 - hs) : 0));   // standing, the thigh melts into the flank
      }
    }
    set('neck', capsule(sk.neck0, 6, sk.neck1, 5));
    const hm = sk.hmap, H = (q, piv, a) => { const r = rot(sub(v2(q[0], q[1]), piv), a); return hm(piv.x + r.x, piv.y + r.y); };

    // ears: springs, with the odd flick
    const e = this.ear, steps = Math.max(1, Math.ceil(dt * 240)), h = dt / steps;
    if (this.time > this.flickAt) { this.flickAt = this.time + 3.5 + 6 * this.rand(); if (this.rand() < .5) e.vn -= 14; else e.vf -= 12; }
    for (let s = 0; s < steps; s++) {
      e.vn += (600 * (p.ears.near - e.n) - 17 * e.vn) * h; e.n += e.vn * h;
      e.vf += (600 * (p.ears.far - e.f) - 17 * e.vf) * h; e.f += e.vf * h;
    }
    if (dt <= 0) { e.n = p.ears.near; e.f = p.ears.far; e.vn = e.vf = 0; }
    set('earN', spline(EAR_N.map(q => H(q, EAR_N_AT, -e.n))));
    set('earF', spline(EAR_F.map(q => H(q, EAR_F_AT, e.f))));
    const mo = (p.mouth && p.mouth.open) || 0;                  // the jaw drops in a yawn
    set('head', spline(HEAD.map(q => hm(q[0], q[1] - (q[1] < -3 ? (q[0] > -1 ? 1.3 : q[0] > -3 ? .5 : 0) * mo : 0)))));

    // tail: each segment's angle chases its target on a spring (stiffer near the root), pushed by the body's acceleration
    const T = [], sw = p.tail.sway;
    this.sway += dt * TAU * (p.tail.hz || .4);
    for (let i = 0; i < TAIL_N; i++) {
      T.push(sk.tailAng + p.tail.base + p.tail.curve * i + p.tail.curl * smooth((i - (TAIL_N - 5)) / 4)
        + sw * Math.sin(this.sway - i * .5) * (.25 + .75 * i / (TAIL_N - 1)));
    }
    if (!this.tA || dt <= 0 || dt > .25) { this.tA = T.slice(); this.tW = new Array(TAIL_N).fill(0); this.prevB = null; this.prevV = null; }
    else {
      const b = sk.tail0;
      if (this.prevB) {
        const vel = mul(sub(b, this.prevB), 1 / dt);
        if (this.prevV) { const a = mul(sub(vel, this.prevV), 1 / dt); this.acc = add(mul(this.acc, .5), mul(v2(a.x * Math.sign(p.face || 1), a.y), .5)); }
        this.prevV = vel;
      }
      this.prevB = b;
      for (let s = 0; s < steps; s++) for (let i = 0; i < TAIL_N; i++) {
        const k = 190 - 125 * i / TAIL_N, c = 2 * Math.sqrt(k) * .55;
        let d = T[i] - this.tA[i]; d = Math.atan2(Math.sin(d), Math.cos(d));
        const a = this.tA[i], push = .05 * (i + 1) / TAIL_N * (Math.sin(a) * this.acc.x - Math.cos(a) * this.acc.y);
        this.tW[i] += (k * d - c * this.tW[i] + clamp(push, -400, 400)) * h;
        this.tA[i] += this.tW[i] * h;
      }
    }
    const pts = [sk.tail0], flipped = p.flip < -.9, plain = p.flip > .9;
    for (let i = 0; i < TAIL_N; i++) {
      const q = pts[i], r = tailR(i + 1) * this.tailK;
      let nq = add(q, mul(dir(this.tA[i]), TAIL_SEG));
      if (plain || flipped) {                // on the ground it lies flat: a segment pointing into the floor is one
        const floor = flipped ? 2 * p.flipY - p.ground - r : p.ground + r;   // curling round towards us, so it looks short
        nq = v2(nq.x, plain ? Math.max(nq.y, Math.min(floor, q.y)) : Math.min(nq.y, Math.max(floor, q.y)));
      }
      pts.push(nq);
    }
    {                                                       // a chain of capsules: one silhouette however the tail folds
      const tuft = [0, .07, -.05, .08, -.07, .05, -.08, .06, -.04, .03, 0], R = k => tailR(k) * this.tailK * (1 + tuft[k]);   // fur stands out in tufts
      set('tail', pts.slice(0, -1).map((q, k) => capsule(q, R(k), pts[k + 1], R(k + 1))).join(''));
    }
    this.clipD();

    // patches, washes, hatching
    const mp = (poly_, f) => spline(poly_.map(q => f(q[0], q[1])));
    const band = t => {                                  // across the tail at t segments from the root: [one side, the other]
      const i = Math.min(Math.floor(t), TAIL_N - 1), f = t - i, a = pts[i], b = pts[i + 1], c = v2(lerp(a.x, b.x, f), lerp(a.y, b.y, f)), d = sub(b, a), n = mul(v2(-d.y, d.x), 5 / (len(d) || 1));
      return [add(c, n), sub(c, n)];
    };
    if (st.patch && this.coat === 'tabby') {
      const pp = this.p, at = (a, b, k) => v2(lerp(a.x, b.x, k), lerp(a.y, b.y, k));
      // a brush stroke from a to b (in a frame f), w wide at a and coming to a point at b
      const stroke = (f, a, b, w, bend = 0) => {
        const d = sub(b, a), u = mul(d, 1 / (len(d) || 1)), n = v2(-u.y, u.x), m = add(mul(add(a, b), .5), mul(n, bend));
        return spline([add(a, mul(n, w)), add(m, mul(n, w * .72)), add(b, mul(n, w * .18)), add(b, mul(u, w * .25)), sub(b, mul(n, w * .18)), sub(m, mul(n, w * .72)), sub(a, mul(n, w)), sub(a, mul(u, w * .4))].map(q => f(q.x, q.y)));
      };
      const W = (x, y) => v2(x, y);
      pp.gin.setAttribute('d', mp(TB_BODY, sk.map));
      pp.saddle.setAttribute('d', mp(TB_SADDLE, sk.map));
      pp.stripes.setAttribute('d', TB_STRIPES.map(([u, v1], j) => stroke(sk.map, v2(u + .6, 11), v2(u - 1.6, v1), j === 7 ? .95 : 1.15, -.5)).join(''));
      // the legs: grey down to the wrists and hocks, the feet cream; dark bars across the forearm, the thigh and the shank
      const leg = (L, r0, r1, r2, k) => capsule(L.root, r0, L.joint, r1) + capsule(L.joint, r1, at(L.joint, L.wrist, k), r2);
      pp.foreN.setAttribute('d', leg(sk.nf, 7, 5, 4.2, .55));
      pp.foreF.setAttribute('d', leg(sk.ff, 7, 5, 4.2, .55));
      pp.thigh.setAttribute('d', leg(sk.nh, rH + 4, rK + 2.5, 4, .6));
      pp.hindF.setAttribute('d', leg(sk.fh, 9, 6, 4, .6));
      const bar = (a, b, k, w, half = 6) => { const c = at(a, b, k), d = sub(b, a), u = mul(d, 1 / (len(d) || 1)), n = v2(-u.y, u.x); return stroke(W, add(c, mul(n, half)), sub(c, mul(n, half)), w, .4 * Math.sign(n.y || 1)); };
      pp.barsF.setAttribute('d', bar(sk.nf.joint, sk.nf.wrist, .12, .85) + bar(sk.nf.joint, sk.nf.wrist, .38, .75) + bar(sk.nf.root, sk.nf.joint, .55, .85));
      pp.barsH.setAttribute('d', bar(sk.nh.root, sk.nh.joint, .42, 1, 9) + bar(sk.nh.root, sk.nh.joint, .78, .9, 8) + bar(sk.nh.joint, sk.nh.wrist, .28, .8));
      // the tail: grey, ringed, with a dark tip
      pp.tailWash.setAttribute('d', pts.slice(0, -1).map((q, i) => capsule(q, 5, pts[i + 1], 5)).join(''));
      const ring = (u, w) => { const A = band(u), B = band(u + w); return poly([A[0], B[0], B[1], A[1]]); };
      const sd = [];
      for (let i = 9; i <= TAIL_N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(TAIL_N, i + 1)], t = sub(b, a), n = mul(v2(-t.y, t.x), 5 / (len(t) || 1)); sd.push([add(pts[i], n), sub(pts[i], n)]); }
      const end = add(pts[TAIL_N], mul(sub(pts[TAIL_N], pts[TAIL_N - 1]), 1.5));
      pp.rings.setAttribute('d', [1.5, 3.1, 4.7, 6.2, 7.6].map((u, j) => ring(u, .62 + .06 * j)).join('') + poly([...sd.map(q => q[0]), end, ...sd.reverse().map(q => q[1])]));
      // the head: grey but for the muzzle and chin, with the M on the brow and lines back from the eye
      pp.cap.setAttribute('d', 'M' + pt(hm(-12, 14)) + 'L' + pt(hm(12, 14)) + 'L' + pt(hm(12, -9)) + 'L' + pt(hm(-12, -9)) + 'Z' + mp(TB_MUZZLE, hm));
      pp.mark.setAttribute('d', TB_M.map(([a, b, w]) => stroke(hm, v2(a[0], a[1]), v2(b[0], b[1]), w)).join(''));
    } else if (st.patch) {
      this.p.black.setAttribute('d', mp(P_BLACK, sk.map));
      this.p.orange.setAttribute('d', mp(P_ORANGE, sk.map));
      this.p.thigh.setAttribute('d', mp(P_ORANGE, sk.map) + (hs > .02 ? capsule(sk.nh.root, (rH + 1) * hs, sk.nh.joint, (rK + 1.5) * hs) : ''));
      this.p.earF.setAttribute('d', mp(P_EARF, hm));
      this.p.headO.setAttribute('d', mp(P_HEAD, hm));
      if (this.p.shoulder) {
        this.p.shoulder.setAttribute('d', mp(P_SHOULDER, sk.map));
        this.p.brow.setAttribute('d', [1.1, 2.3, 3.5].map((bx, j) => poly([hm(bx - .28, 5.9), hm(bx + .28, 5.9), hm(bx + .2 + (j - 1) * .25, 3.5 + .5 * Math.abs(j - 1)), hm(bx - .2 + (j - 1) * .25, 3.5 + .5 * Math.abs(j - 1))])).join(''));
      }
      {                                                     // the last third of the tail is black
        if (this.p.ring0) [2, 4.3].forEach((u, j) => {             // two soft bands of ink across the tail
          const A = band(u), B = band(u + 1.05);
          this.p['ring' + j].setAttribute('d', poly([A[0], B[0], B[1], A[1]]));
        });
        const sd = [], k0 = st.stripes ? 7 : 6;
        for (let i = k0; i <= TAIL_N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(TAIL_N, i + 1)], t = sub(b, a), n = mul(v2(-t.y, t.x), 5 / (len(t) || 1)); sd.push([add(pts[i], n), sub(pts[i], n)]); }
        const end = add(pts[TAIL_N], mul(sub(pts[TAIL_N], pts[TAIL_N - 1]), 1.5));
        this.p.tailTip.setAttribute('d', poly([...sd.map(q => q[0]), end, ...sd.reverse().map(q => q[1])]));
      }
      if (this.p.tailWash) this.p.tailWash.setAttribute('d', pts.slice(0, -1).map((q, i) => capsule(q, 5, pts[i + 1], 5)).join(''));   // the whole tail, whichever way it lies
    }
    if (this.p.belly) this.p.belly.setAttribute('d', mp([[3, -7.9], [12, -7.3], [22, -7.9], [29, -9], [29, -17], [3, -17]], sk.map));

    // face
    const bl = this._blink(dt);
    const open = clamp(p.eye.open * bl, 0, 1), happy = p.eye.happy;
    if (this.p.inner) {
      this.p.inner.setAttribute('d', spline(INNER.map(q => H(q, EAR_N_AT, -e.n))));
      this.p.innerF.setAttribute('d', spline(INNER_F.map(q => H(q, EAR_F_AT, e.f))));
    }
    // the gaze wanders a little on its own, so the eyes are never fixed
    const gz = this.gaze;
    if (dt <= 0) { gz.x = gz.tx = .15; gz.y = gz.ty = 0; gz.at = this.time + 1; }
    else {
      if (this.time > gz.at) { gz.tx = -.45 + 1.1 * this.rand(); gz.ty = -.35 + .5 * this.rand(); gz.at = this.time + .7 + 2.6 * this.rand(); }
      const kq = Math.min(1, dt * 14); gz.x += (gz.tx - gz.x) * kq; gz.y += (gz.ty - gz.y) * kq;
    }
    const kind = fc.eye || 'amber';
    const arcs = kind === 'line' || kind === 'dot';          // closed eyes are smiling arcs
    const showEye = kind !== 'line' && happy < .5 && open > (kind === 'dot' ? .6 : .14), dil = p.eye.dil || 0;
    const look = v2(clamp(p.eye.lx + gz.x, -1, 1), clamp(p.eye.ly + gz.y, -1, 1));
    const O = (c, rx, ry, n = 12) => spline(ovalPts(c, rx, ry, 0, n).map(q => hm(q.x, q.y)));
    const SP = (ps, closed) => spline(ps.map(q => hm(q.x, q.y)), closed);
    EYES.forEach((E, k) => {
      const ev = this.eyes[k], c = E.c, ry = E.ry * open;
      ev.g.style.display = showEye ? '' : 'none';
      if (showEye && kind === 'dot') {                       // a dab of ink; the whole dab and its highlight shift with the gaze
        const c2 = add(c, v2(look.x * .22 * E.rx, look.y * .16 * E.ry));
        const ek = this.eyeK * (.6 + .06 * dil);
        ev.shape.setAttribute('d', O(c2, E.rx * ek, E.ry * ek * (.4 + .6 * open)));
        ev.pupil.setAttribute('d', '');
        if (ev.glint) { ev.glint.setAttribute('d', O(add(c2, v2((-.2 + .08 * look.x) * E.rx * this.eyeK, (.25 + .06 * look.y) * E.ry * open * this.eyeK)), .19 * E.rx * this.eyeK, .19 * E.rx * this.eyeK, 8)); ev.glint2.setAttribute('d', ''); }
        if (ev.lid) ev.lid.setAttribute('d', '');
      } else if (showEye && kind === 'white') {              // a pale eye; the big round pupil does the looking
        ev.shape.setAttribute('d', O(c, E.rx, ry));
        const pr = E.rx * (.8 + .08 * dil), pc = add(c, v2(look.x * (E.rx - pr) * 1.6, look.y * (E.ry - pr * 1.25) * 1.1 - .1));
        ev.pupil.setAttribute('d', O(pc, pr, pr * 1.25 * Math.min(1, open + .1)));
        if (ev.glint) { ev.glint.setAttribute('d', O(add(pc, v2(-.3 * pr, .38 * pr)), .3 * pr, .3 * pr, 8)); ev.glint2.setAttribute('d', ''); }
        if (ev.lid) ev.lid.setAttribute('d', SP([v2(c.x - E.rx * 1.05, c.y + .05 * ry), v2(c.x - E.rx * .6, c.y + .84 * ry), v2(c.x, c.y + 1.03 * ry), v2(c.x + E.rx * .6, c.y + .84 * ry), v2(c.x + E.rx * 1.05, c.y + .05 * ry)], false));
      } else if (showEye && kind === 'sleepy') {             // half shut: a heavy lid over the lower half of a dab
        const top = c.y + .12 * E.ry * open, w = E.rx * .9, d = E.ry * .78 * open, c2x = c.x + look.x * .12 * E.rx;
        ev.shape.setAttribute('d', SP([v2(c2x - w, top - .3), v2(c2x - w * .55, top + .22), v2(c2x, top + .42), v2(c2x + w * .55, top + .22), v2(c2x + w, top - .3),
          v2(c2x + w * .78, top - d * .62), v2(c2x + w * .35, top - d * .95), v2(c2x - w * .35, top - d * .95), v2(c2x - w * .78, top - d * .62)], true));
        ev.pupil.setAttribute('d', '');
        if (ev.glint) { ev.glint.setAttribute('d', O(v2(c2x - .3 * w, top - .3 * d), .2 * E.rx, .17 * E.rx, 8)); ev.glint2.setAttribute('d', ''); }
        if (ev.lid) ev.lid.setAttribute('d', SP([v2(c2x - w * 1.22, top - .62), v2(c2x - w * .6, top + .2), v2(c2x, top + .48), v2(c2x + w * .6, top + .2), v2(c2x + w * 1.22, top - .62)], false));
      } else if (showEye) {                                  // amber iris, dark pupil
        ev.shape.setAttribute('d', O(c, E.rx, ry));
        const pc = add(c, v2(look.x * .3 * E.rx, look.y * .3 * E.ry));
        ev.pupil.setAttribute('d', O(pc, E.rx * (.68 + .2 * dil), E.ry * (.84 + .1 * dil)));
        if (ev.glint) {
          ev.glint.setAttribute('d', O(add(pc, v2(-.3 * E.rx, .42 * E.ry)), .34 * E.rx, .3 * E.rx, 8));
          ev.glint2.setAttribute('d', O(add(pc, v2(.34 * E.rx, -.4 * E.ry)), .15 * E.rx, .15 * E.rx, 6));
        }
        if (ev.lid) ev.lid.setAttribute('d', SP([v2(c.x - E.rx * 1.02, c.y + .1 * ry), v2(c.x - E.rx * .6, c.y + .84 * ry), v2(c.x, c.y + 1.03 * ry), v2(c.x + E.rx * .6, c.y + .84 * ry), v2(c.x + E.rx * 1.02, c.y + .1 * ry)], false));
      }
      const arch = arcs ? .42 + .5 * happy + .25 * (1 - open) : .75, wd2 = arcs ? 1.08 : 1;
      ev.shut.setAttribute('d', showEye ? '' : happy >= .5 || arcs
        ? SP([v2(c.x - E.rx * wd2, c.y - .3 - arch * .45), v2(c.x - E.rx * .5 * wd2, c.y + arch * .62 - .1), v2(c.x, c.y + arch), v2(c.x + E.rx * .5 * wd2, c.y + arch * .62 - .1), v2(c.x + E.rx * wd2, c.y - .3 - arch * .45)], false)
        : SP([v2(c.x - E.rx, c.y + .2), v2(c.x, c.y - .3), v2(c.x + E.rx, c.y + .2)], false));
    });
    const N0 = v2(3.5, -1.15);                               // nose, between the eyes and a little below
    if (this.p.nose) this.p.nose.setAttribute('d', spline([v2(N0.x - .5, N0.y + .22), v2(N0.x + .5, N0.y + .22), v2(N0.x, N0.y - .42)].map(q => hm(q.x, q.y))));
    if (this.p.mouth) this.p.mouth.setAttribute('d',
      spline([v2(N0.x, N0.y - .42), v2(N0.x - .1, N0.y - .95), v2(N0.x - .6, N0.y - 1.3), v2(N0.x - 1.15, N0.y - 1.05)].map(q => hm(q.x, q.y)), false)
      + spline([v2(N0.x - .1, N0.y - .95), v2(N0.x + .45, N0.y - 1.3), v2(N0.x + .95, N0.y - 1.05)].map(q => hm(q.x, q.y)), false));
    {
      const mc = v2(N0.x - .08, N0.y - .78 - 1.2 * mo), top = mc.y + .12 + 1.25 * mo;
      this.p.maw.setAttribute('d', mo > .04 ? O(mc, .5 + .55 * mo, .12 + 1.25 * mo, 12) : '');
      this.p.mawT.setAttribute('d', mo > .25 ? O(v2(mc.x, mc.y - .55 * mo), (.5 + .55 * mo) * .7, .6 * mo, 10) : '');
      this.p.fang.setAttribute('d', mo > .3 ? [-.5, .38].map(dx => poly([v2(mc.x + dx - .17, top - .25 * mo), v2(mc.x + dx + .17, top - .25 * mo), v2(mc.x + dx, top - .9 * mo)].map(q => hm(q.x, q.y)))).join('') : '');
    }
    let wd = '';
    for (const [sx, dx] of [[5.4, 1], [1.3, -1]]) [[6.4, 1.3], [6.9, -.2], [6.1, -1.7]].forEach(([wx, wy], j) => {
      const s0 = v2(sx, N0.y - .55 - .3 * j), t1 = v2(sx + dx * wx * (dx > 0 ? .85 : 1.25), N0.y + wy);
      wd += spline([s0, v2(lerp(s0.x, t1.x, .55), lerp(s0.y, t1.y, .55) + .35), t1].map(q => hm(q.x, q.y)), false);
    });
    this.p.whisk.setAttribute('d', wd);
    {                                                   // the head's frame, for what it wears
      const a = p.head.ang, k = HS * (p.head.s || 1), r4 = n => Math.round(n * 1e4) / 1e4, c = r4(k * Math.cos(a)), s = r4(k * Math.sin(a)), o = sk.headO;
      this.headM = `matrix(${c} ${-s} ${-s} ${-c} ${r2(o.x)} ${r2(-o.y)})`;
      if (this.wearing) this.worn.setAttribute('transform', this.headM);
    }
    const tg = p.mouth.tongue;
    this.p.tongue.setAttribute('d', tg > .03 ? O(v2(N0.x + .15 + .3 * tg, N0.y - 1.35 - .75 * tg), .55 + .1 * tg, .35 + .75 * tg, 10) : '');

    // the ground shadow, the turn and the roll
    if (this.shadowEl) {
      const lift = Math.max(0, Math.min(...[sk.nf.paw.y, sk.ff.paw.y, sk.nh.paw.y, sk.fh.paw.y, p.y - 6]) - p.ground);
      const c = sk.map(LT * .45, 0), k = 1 / (1 + lift * .05);
      this.shadowEl.setAttribute('cx', r2(c.x)); this.shadowEl.setAttribute('cy', r2(-p.ground - .3));
      this.shadowEl.setAttribute('rx', r2(19 * k)); this.shadowEl.style.opacity = r2(.22 * k);
    }
    const fx = Math.abs(p.face) < .14 ? (p.face < 0 ? -.14 : .14) : p.face;
    this.mirror.setAttribute('transform', fx === 1 ? '' : `translate(${r2(p.x)} 0) scale(${r2(fx)} 1) translate(${r2(-p.x)} 0)`);
    const fl = Math.abs(p.flip) < .3 ? (p.flip < 0 ? -.3 : .3) : p.flip;
    this.flipG.setAttribute('transform', fl === 1 ? '' : `translate(0 ${r2(-p.flipY)}) scale(1 ${r2(fl)}) translate(0 ${r2(p.flipY)})`);
    const order = ORDERS[p.order] ? p.order : 'stand';
    if (order !== this.order) { this.order = order; for (const n of ORDERS[order]) this.flipG.appendChild(this.groups[n]); }
  };

  // Each part's clip path: all its shapes, as one path (see the constructor); written only when it changes.
  Cat.prototype.clipD = function () {
    for (const name in PARTS) {
      const d = PARTS[name].map(n => this.ds[n] || '').join('');
      if (d !== this.cpd[name]) { this.cpd[name] = d; this.cps[name].setAttribute('d', d); }
    }
  };

  // Blinks: every few seconds the lids close for about a tenth of a second.
  Cat.prototype._blink = function (dt) {
    if (this.blinkT == null) this.blinkT = -1;
    if (this.blinkT < 0 && this.time > this.blinkAt) { this.blinkT = 0; }
    if (this.blinkT >= 0) {
      this.blinkT += dt;
      const t = this.blinkT, v = t < .06 ? 1 - t / .06 : t < .16 ? (t - .06) / .1 : 1;
      if (t >= .16) { this.blinkT = -1; this.blinkAt = this.time + 2.2 + 4.5 * this.rand(); }
      return clamp(v, 0, 1);
    }
    return 1;
  };

  /* ---------------- poses ---------------- */
  const legT = (x, y, a, toe = 0) => ({ x, y, a, toe });
  function stand(x, g, face = 1) {
    return {
      x, y: g + 20, pitch: .02, arch: .5, stretch: 1, breathe: 0, flip: 1, flipY: g + 6.8, face, ground: g, hipOff: { x: 0, y: 0 }, lift: 0, fold: 0, haunch: 0, floor: 0, kneeFwd: 0, reach: 0,
      neck: { ang: .92, len: 7.5 }, head: { ang: -.12 }, ears: { near: 0, far: 0 },
      eye: { open: 1, happy: 0, lx: .2, ly: 0, dil: 0 }, mouth: { tongue: 0, open: 0 },
      tail: { base: 1.98, curve: -.07, curl: -.55, sway: .05, hz: .35 },
      legs: { nf: legT(x + 29.4, g + 1.4, -1.33), ff: legT(x + 27.2, g + 1.4, -1.33), nh: legT(x - 3, g + 1.4, -1.3), fh: legT(x - 5.2, g + 1.4, -1.3) },
      order: 'stand',
    };
  }
  // where each paw is during a stride (q: phase of that leg, 0 = touch down)
  function stepFoot(q, nx, g, amp, h, fore) {
    const lam = STRIDE * amp, st = q < DUTY, k = st ? q / DUTY : (q - DUTY) / (1 - DUTY);
    const rel = st ? lam * DUTY * (.5 - k) : lam * DUTY * (-.5 + smooth(k));
    const heelH = fore ? 1.1 : .9;
    let y = g + 1.4, a, toe = 0;
    if (st) {
      const heel = up(k, .62, 1);                              // the heel lifts before the paw leaves the ground
      a = fore ? lerp(-1.22, -1.62, k) - .5 * heel : lerp(-1.32, -1.86, k);   // the wrist or hock rolls forward over
      // the paw, which stays flat on the floor till it lifts
    } else {
      y += h * amp * Math.sin(PI * k);
      a = fore ? (k < .45 ? lerp(-2.12, -2.75, smooth(k / .45)) : lerp(-2.75, -1.22, smooth((k - .45) / .55)))
        : (k < .4 ? lerp(-1.86, -2.3, smooth(k / .4)) : lerp(-2.3, -1.32, smooth((k - .4) / .6)));
      a = lerp(fore ? -1.33 : -1.45, a, amp);
      toe = (a + (fore ? 1.25 : .95)) * amp * up(k, 0, .2) * (1 - up(k, .55, .9));   // flat again before it touches down
    }
    return legT(nx + rel, y, a, toe);
  }
  function walkPose(x, g, ph, amp, face) {
    const p = stand(x, g, face);
    p.legs.nh = stepFoot(frac(ph), x - 3.5, g, amp, 3.4, false);
    p.legs.nf = stepFoot(frac(ph + .25), x + 29.4, g, amp, 3.8, true);
    p.legs.fh = stepFoot(frac(ph + .5), x - 5.7, g, amp, 3.4, false);
    p.legs.ff = stepFoot(frac(ph + .75), x + 27.2, g, amp, 3.8, true);
    const c2 = Math.cos(TAU * 2 * ph);
    p.y = g + 20 + .45 * amp * c2;
    p.pitch = .02 + .016 * amp * Math.sin(TAU * 2 * ph + 1);
    p.head.ang = -.12 - .025 * amp * c2;
    p.neck.ang = .92 + .02 * amp * Math.cos(TAU * 2 * ph + .6);
    p.tail = { base: 1.98, curve: -.075, curl: -.6, sway: .06 + .05 * amp, hz: .8 };
    return p;
  }
  function sit(x, g, face = 1) {
    const p = stand(x, g, face);
    Object.assign(p, { y: g + 6.4, pitch: .8, arch: 1.9, stretch: .74, order: 'sit', haunch: 1, floor: 1 });
    p.neck = { ang: 1.25, len: 6.6 }; p.head = { ang: -.05 };
    p.tail = { base: 3.6, curve: .26, curl: .5, sway: .025, hz: .3 };
    const sk = solve(p);
    p.legs.nf = legT(sk.shoulder.x + .6, g + 1.4, -1.42);
    p.legs.ff = legT(sk.shoulder.x - 1.4, g + 1.4, -1.42);
    p.legs.nh = legT(sk.hip.x + 10, g + 1.35, -.04);          // hock on the floor under the knee, foot flat
    p.legs.fh = legT(sk.hip.x + 8.2, g + 1.35, -.04);
    return p;
  }
  // Held up in a hand round its chest (the pointer): it hangs long and limp under it, the forelegs out over the hand, the
  // hind legs and the tail dangling, the head level and the eyes on the floor. gx, gy: the hand; pitch: the body's
  // (HANG: hanging straight down); hg: from 0, sitting as it is picked up, to 1, hanging; o.fore, o.hind: how far the
  // legs swing out from hanging straight; o.floor: a floor the paws stand on rather than go through; o.ground: the
  // floor below, for the shadow.
  const HOLD_AT = [LT - 2, -2.5];                       // the hand, in the torso's (u, v): the chest, behind the forelegs
  const HANG = 1.67;                                    // the pitch that hangs the middle of the body under the hand
  const wrap = a => ((a % TAU) + TAU) % TAU;            // tail angles in one turn, so that blends take the short way
  function hang(gx, gy, face, pitch, hg, o = {}) {
    const p = stand(0, 0, face), kf = up(hg, 0, .35), kh = up(hg, .3, 1);   // the forepaws come up first, the hind paws last
    Object.assign(p, { y: 0, pitch, arch: lerp(1.9, -.15, hg), stretch: lerp(.74, 1.1, hg), haunch: 1 - kh, floor: 1 - hg, order: hg < .3 ? 'sit' : 'stand' });
    const h0 = solve(p).map(HOLD_AT[0], HOLD_AT[1]);
    p.x = gx - face * h0.x; p.y = gy - h0.y;
    const fl = o.floor ?? -1e9, g0 = p.y - 6.4;           // g0: the floor it would sit on
    p.ground = o.ground ?? fl; p.flipY = p.ground + 6.8;
    const sk = solve(p), back = rot(v2(-1.1, .5), pitch), fs = o.fore || 0, hs = o.hind || 0;
    const leg = (s, h, k, aF) => {                        // from sitting (s) to hanging (h); a paw on the floor stands flat on it
      const x = lerp(s.x, h.x, k), y = lerp(s.y, h.y, k), on = smooth((y - fl - 1.4) / 5);
      return legT(x, Math.max(y, fl + 1.4), lerp(aF, lerp(s.a, h.a, k), on), lerp(0, lerp(s.toe, h.toe, k), on));
    };
    const dangle = (root, d, sw, a, toe) => { const q = add(root, rot(v2(d[0], d[1]), sw)); return legT(q.x, q.y, a + sw, toe); };
    p.legs.nf = leg(legT(sk.shoulder.x + .6, g0 + 1.4, -1.42), dangle(sk.shoulder, [9.5, -3.5], fs, -1.2, -1.45), kf, -1.42);
    p.legs.ff = leg(legT(sk.shoulder.x - 1.4, g0 + 1.4, -1.42), dangle(add(sk.shoulder, back), [8.2, -4.6], fs, -1.3, -1.5), kf, -1.42);
    const aF = lerp(-.04, -1.3, up(hg, 0, .5));          // on the floor, the hocks come up as it is lifted
    p.legs.nh = leg(legT(sk.hip.x + 10, g0 + 1.35, -.04), dangle(sk.hip, [2, -23], hs, -1.62, -1.25), kh, aF);
    p.legs.fh = leg(legT(sk.hip.x + 8.2, g0 + 1.35, -.04), dangle(add(sk.hip, back), [0, -22.5], hs * 1.15, -1.68, -1.3), kh, aF);
    p.neck = { ang: 1.25, len: lerp(6.6, 7, hg) }; p.head = { ang: lerp(-.05, -.22, hg) };
    p.ears = { near: -.25 * hg, far: -.2 * hg };
    p.eye = { open: 1, happy: 0, lx: .1, ly: -.55 * hg, dil: hg };
    const s = sit(0, 0, face).tail, tb = wrap(-PI / 2 - .25 - sk.tailAng);
    p.tail = { base: lerp(s.base, tb, hg), curve: lerp(s.curve, .03, hg), curl: lerp(s.curl, .8, hg), sway: .07, hz: .7 };
    return p;
  }
  // A cat held by the pointer: hang() poses for a hand on the move. The hand follows the pointer on a stiff spring, so
  // the cat has some weight; the body swings under it like a pendulum, and the legs swing under the body a beat behind.
  // Over the floor it was picked up from (o.floor) it cannot go through it: low down it stays sitting, tipped up by the
  // hand, its hind paws on the floor till the hand lifts it clear.
  function Hold(face, hg = 0) { this.face = face; this.t = null; this.h = null; this.hv = v2(0, 0); this.sw = 0; this.swV = 0; this.ls = 0; this.lsV = 0; this.hg = hg; this.last = null; }
  const hgOf = q => sat((q - .8) / (HANG - .8));        // tipped up from a sit (pitch .8) to hanging
  Hold.prototype.pose = function (t, hand, o = {}) {
    const dt = this.t == null ? 0 : clamp(t - this.t, 0, .05), f = this.face;
    this.t = t;
    if (!this.h) this.h = v2(hand.x, hand.y);
    const steps = Math.ceil(dt * 240), h = steps ? dt / steps : 0, K = 700, C = 2 * Math.sqrt(K) * .9, D = .3;   // D: how much of the hand's
    for (let i = 0; i < steps; i++) {                                                                          // jerks the cat gives way to
      const a = sub(mul(sub(hand, this.h), K), mul(this.hv, C));
      this.hv = add(this.hv, mul(a, h)); this.h = add(this.h, mul(this.hv, h));
      // the body: a pendulum 17 long under the hand; the legs: 9 long under the hip
      const sa = -((G + D * a.y) * Math.sin(this.sw) + D * a.x * Math.cos(this.sw)) / 17 - 5 * this.swV;
      this.swV += sa * h; this.sw = clamp(this.sw + this.swV * h, -.7, .7);
      const ra = add(mul(a, D), mul(v2(Math.cos(this.sw), Math.sin(this.sw)), 17 * sa));
      const la = -((G + ra.y) * Math.sin(this.ls) + ra.x * Math.cos(this.ls)) / 9 - 5 * this.lsV;
      this.lsV += la * h; this.ls = clamp(this.ls + this.lsV * h, -.9, .9);
    }
    let pitch = HANG + f * this.sw, hy = this.h.y, free = true;
    if (o.floor != null) {                                // the hip stays at sitting height or above: the cat sits tipped up
      const min = o.floor + 6.4, hipAt = q => hang(this.h.x, hy, f, q, hgOf(q)).y;
      if (hipAt(pitch) < min) {
        free = false;
        let lo = .8, hi = Math.max(lo, pitch);
        if (hipAt(lo) < min) { hy += min - hipAt(lo); this.h = v2(this.h.x, hy); this.hv = v2(this.hv.x, Math.max(0, this.hv.y)); }
        else for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (hipAt(m) < min) hi = m; else lo = m; }
        pitch = lo; this.hg = hgOf(lo); this.sw = f * (pitch - HANG); this.swV = 0;
      }
    }
    if (free) this.hg += (1 - this.hg) * (1 - Math.exp(-7 * dt));   // let go of the floor, the legs come down to dangle
    const p = hang(this.h.x, hy, f, pitch, this.hg, { fore: f * .5 * this.ls, hind: f * this.ls, floor: o.floor, ground: o.ground });
    p.breathe = .5 + .5 * Math.sin(TAU * t * 1.7);
    p.mouth.open = .5 * pulse(t, .15, .25, .45, .6);       // a mew as it goes up
    p.tail.sway = .08 + .04 * Math.min(1, len(this.hv) / 300); p.tail.hz = .9;
    this.last = p;
    return p;
  };
  // Where it is let go: the hip, the body's pitch, and the hand's velocity
  Hold.prototype.state = function () { const p = this.last; return { x: p.x, y: p.y, pitch: p.pitch, vx: this.hv.x, vy: this.hv.y }; };

  // paw on an arc between two ground positions (k: 0..1)
  function stepTo(a, b, k, h = 2.2) {
    const s = smooth(k);
    return legT(lerp(a.x, b.x, s), lerp(a.y, b.y, s) + h * Math.sin(PI * sat(k)), lerp(a.a, b.a, s), lerp(a.toe, b.toe, s) - .6 * Math.sin(PI * sat(k)));
  }

  /* ---------------- behaviours ---------------- */
  // A script is a list of clips ({ dur, blend, pose(t) }); the builder keeps track of where the cat is.
  function Script(x, g, face = 1) { this.clips = []; this.x = x; this.g = g; this.face = face; this.phase = 0; this.posture = 'stand'; this.labels = []; this.hs = 1; }   // hs: as Cat's
  Script.prototype.push = function (clip, label) { if (label) this.labels.push({ at: this.total(), label }); this.clips.push(clip); return this; };
  Script.prototype.total = function () { return this.clips.reduce((s, c) => s + c.dur, 0); };
  const F = (p, fwd) => p.x + fwd;                    // forward offsets are applied in the pose's own frame

  Script.prototype.idle = function (dur, o = {}) {
    const { x, g, face, posture } = this;
    return this.push({ dur, blend: o.blend ?? .35, pose: t => {
      const p = posture === 'sit' ? sit(x, g, face) : stand(x, g, face);
      p.breathe = .5 + .5 * Math.sin(TAU * t / 2.6);
      if (posture === 'sit') { p.head.ang += .05 * Math.sin(TAU * t / 3.7); p.tail.sway = .05; }
      return p;
    } }, o.label);
  };

  Script.prototype.walk = function (x1, o = {}) {
    const x0 = this.x, g = this.g, sg = Math.sign(x1 - x0) || this.face, D = Math.abs(x1 - x0), vmax = o.speed || 48, R = .45;
    let v = vmax; if (D < v * R) v = D / R;
    const cruise = Math.max(0, D / v - R), dur = cruise + 2 * R;
    const speed = t => (t < R ? v * t / R : t < R + cruise ? v : Math.max(0, v * (dur - t) / R));
    const N = Math.ceil(dur * 240) + 2, dist = new Float64Array(N), ph = new Float64Array(N);
    for (let i = 1; i < N; i++) {
      const s = speed((i - .5) / 240);
      dist[i] = dist[i - 1] + s / 240;
      ph[i] = ph[i - 1] + s / 240 / (STRIDE * (.4 + .6 * s / vmax));
    }
    const at = (arr, t) => { const f = clamp(t, 0, dur) * 240, i = Math.min(Math.floor(f), N - 2); return lerp(arr[i], arr[i + 1], f - i); };
    const ph0 = this.phase, scale = D / Math.max(dist[Math.min(N - 1, Math.round(dur * 240))], 1e-6);
    this.phase = ph0 + at(ph, dur); this.x = x1; this.face = sg;
    return this.push({ dur, blend: o.blend ?? .3, pose: t => {
      const s = speed(clamp(t, 0, dur)), amp = .4 + .6 * s / vmax;
      const p = walkPose(x0 + sg * at(dist, t) * scale, g, ph0 + at(ph, t), amp * up(s, 0, v * .25), sg);
      return p;
    } }, o.label);
  };

  const SIT_MID = 9;                                  // a sitting cat's middle, ahead of its hip
  Script.prototype.turn = function (o = {}) {
    const { x, g } = this, f0 = this.face, sitting = this.posture === 'sit', dur = sitting ? .5 : .34, c = sitting ? 2 * SIT_MID : 0;
    this.face = -f0; this.x = x + f0 * c;              // sitting, it turns about its middle, not its hip
    return this.push({ dur, blend: .1, pose: t => {
      const k = easeInOut(t / dur), p = sitting ? sit(x + f0 * c * k, g, f0) : stand(x, g, f0);
      p.face = lerp(f0, -f0, k);
      p.y -= 1.2 * Math.sin(PI * k);                        // dips as it swings round
      p.head.ang -= .15 * Math.sin(PI * k);
      return p;
    } }, o.label);
  };

  Script.prototype.sniff = function (worldNose, dur = 3.2, o = {}) {
    const { x, g, face, hs } = this;
    return this.push({ dur, blend: .45, pose: t => {
      const p = stand(x, g, face);
      p.head.s = hs;
      const k = up(t, 0, .75) * (1 - up(t, dur - .55, dur));
      p.pitch = lerp(.02, -.06, k); p.arch = lerp(.5, .9, k);
      p.legs.nf.y += 0; p.ears = { near: .18 * k, far: .12 * k };
      // short bursts of sniffs: the nose dabs forward a little
      const burst = Math.max(0, Math.sin(TAU * 2.6 * t)) ** 2 * pulse(frac(t / 1.6), .05, .2, .8, .95) * k;
      p.head.ang = lerp(-.12, -.42, k) - .04 * burst;
      p.tail = { base: 1.95, curve: -.07, curl: -.7, sway: .1, hz: .6 };
      p.eye.lx = .6 * k; p.eye.ly = -.4 * k;
      const local = v2(F(p, (worldNose.x - x) * face) + .7 * burst, worldNose.y + .3 * burst);
      const rest = stand(x, g, face);
      rest.head.s = hs;
      const sk = solve(rest), nose0 = sk.hmap(NOSE.x, NOSE.y);
      reachNose(p, v2(lerp(nose0.x, local.x, k), lerp(nose0.y, local.y, k)));
      return p;
    } }, o.label);
  };

  Script.prototype.jump = function (x1, g1, o = {}) {
    const x0 = this.x, g0 = this.g, f = Math.sign(x1 - x0) || this.face, D = Math.abs(x1 - x0);
    const tc = o.crouch ?? .42, tl = .13, tland = o.land === false ? 0 : .4;
    const P0 = v2(4.5, g0 + 23), P1 = v2(D - 4, g1 + 21.5);                      // forward distance, height
    const apex = Math.max(P0.y, P1.y) + (o.arc ?? 7);
    const vy0 = Math.sqrt(2 * G * (apex - P0.y)), T = vy0 / G + Math.sqrt(2 * Math.max(apex - P1.y, .01) / G);
    const vx = (P1.x - P0.x) / T, vy1 = vy0 - G * T;
    const aim = Math.atan2(P1.y - P0.y, P1.x - P0.x);
    const dur = tc + tl + T + tland;
    this.x = x1; this.g = g1; this.face = f;
    const shoulderOf = p => v2(p.x + (LT * p.stretch + 1) * Math.cos(p.pitch), p.y + (LT * p.stretch + 1) * Math.sin(p.pitch) - 1.2);
    const fwd = (h, y) => ({ x: x0 + f * h, y });                                // the hip, at forward distance h
    // the crouch and the launch keep the paws planted where it stood
    const pawsAt = (p, hipFwd, k) => {
      const base = stand(0, g0);
      for (const n of ['nf', 'ff', 'nh', 'fh']) { const q = base.legs[n]; p.legs[n] = legT(p.x + (q.x - hipFwd), q.y, q.a, q.toe); }
    };
    return this.push({ dur, blend: .25, pose: t => {
      const p = stand(x0, g0, f);
      p.tail = { base: 3.0, curve: .02, curl: .15, sway: .04, hz: 2 };
      if (t < tc) {                                       // crouch: hips down and back, eyes on the target
        const k = easeInOut(t / tc), h = -1.4 * k;
        Object.assign(p, fwd(h, g0 + 20 - 5.4 * k));
        p.pitch = lerp(.02, aim > .25 ? .14 : aim < -.25 ? -.1 : .02, k); p.arch = lerp(.5, 1.5, k); p.stretch = lerp(1, .95, k);
        p.neck.ang = lerp(.92, aim > .25 ? .75 : .4, k); p.head.ang = lerp(-.12, clamp(aim * .7, -.6, .5) - .05, k);
        p.ears = { near: .2 * k, far: .15 * k };
        p.tail = { base: lerp(1.98, 3.0, k), curve: lerp(-.07, .02, k), curl: lerp(-.55, .15, k), sway: .18 * up(t, tc * .5, tc), hz: 3 };
        pawsAt(p, h, k);
      } else if (t < tc + tl) {                           // launch: the hind legs push, the front paws come up
        const k = (t - tc) / tl;
        const hx = herm(-1.4, 0, P0.x, vx, tl, t - tc), hy = herm(g0 + 14.6, 0, P0.y, vy0, tl, t - tc);
        Object.assign(p, fwd(hx, hy));
        const g0p = .55 * Math.atan2(vy0, vx);
        p.pitch = lerp(aim > .25 ? .14 : aim < -.25 ? -.1 : .02, clamp(g0p, -.6, .6), easeIn(k));
        p.arch = lerp(1.5, -1.3, easeIn(k)); p.stretch = lerp(.95, 1.12, easeIn(k));
        p.neck.ang = aim > .25 ? .75 : .45; p.head.ang = clamp(aim * .7, -.6, .5) - .05;
        p.ears = { near: -.1, far: -.1 };
        pawsAt(p, hx, k);
        const sh = shoulderOf(p), lift = up(k, .15, .8);
        for (const n of ['nf', 'ff']) {
          const q = p.legs[n], tuck = add(sh, rot(v2(3.5, -8.5 + (n === 'ff' ? .8 : 0)), p.pitch));
          p.legs[n] = legT(lerp(q.x, tuck.x, lift), lerp(q.y, tuck.y, lift), lerp(q.a, -2.5, lift), lerp(0, -1.3, lift));
        }
      } else if (t < tc + tl + T || !tland) {             // flight: a parabola; reach forward, then down for the landing
        const tau = Math.min(t - tc - tl, T), k = tau / T; // (a leap off has no landing: it stays in the air)
        const vyt = vy0 - G * tau, gam = Math.atan2(vyt, vx);
        Object.assign(p, fwd(P0.x + vx * tau, P0.y + vy0 * tau - G * tau * tau / 2));
        p.pitch = clamp(.55 * gam, -.6, .6); p.stretch = lerp(1.12, .97, smooth(k)); p.arch = lerp(-1.3, .8, smooth(k));
        p.neck.ang = lerp(.6, .45, k); p.head.ang = lerp(.05, clamp(Math.atan2(P1.y - p.y, Math.max(P1.x - (p.x - x0) * f, 8)) * .8, -.8, .3), smooth(k));
        p.ears = { near: -.25, far: -.2 };
        const sh = shoulderOf(p), reach = up(k, .25, .85), tuck = up(k, .3, .9);
        for (const [n, dx] of [['nf', 0], ['ff', -1.6]]) {
          const q = add(sh, rot(v2(lerp(3.5, 7.5, reach) + dx, lerp(-8.5, -16.2, reach)), p.pitch));
          p.legs[n] = legT(q.x, q.y, lerp(-2.5, -1.4, reach), lerp(-1.3, -.15, reach));
        }
        for (const [n, dx] of [['nh', 0], ['fh', -2]]) {
          const q = add(v2(p.x, p.y), rot(v2(lerp(-10.5, 1.5, tuck) + dx, lerp(-13.5, -13.6, tuck)), p.pitch));
          p.legs[n] = legT(q.x, q.y, lerp(-2.6, -1.55, tuck), lerp(-1.6, -.35, tuck));
        }
        p.tail = { base: lerp(3.0, 2.6, k), curve: lerp(.04, -.02, k), curl: .1, sway: 0, hz: 1 };
      } else landing(p, t - tc - tl - T, tland, x1, g1, f, vx, vy1, clamp(.55 * Math.atan2(vy1, vx), -.6, .6));
      p.ground = t < tc + tl + T * .5 ? g0 : g1; p.flipY = p.ground + 6.8;
      return p;
    } }, o.label);
  };
  // The end of a jump or a fall: it comes down at x1 - 4 (forward), its hip at g1 + 21.5, moving at vx (forward) and
  // vy1, pitched pit0; the front paws touch first, it absorbs the landing, the hind paws come down, and it stands at x1.
  function landing(p, tau, tland, x1, g1, f, vx, vy1, pit0) {
    const k = tau / tland;
    const hx = herm(-4, vx, -.3, 0, tland * .5, tau) + (tau > tland * .5 ? herm(0, 0, .3, 0, tland * .5, tau - tland * .5) : 0);
    const hy = tau < tland * .45 ? herm(g1 + 21.5, vy1 * .6, g1 + 16.2, 0, tland * .45, tau) : herm(g1 + 16.2, 0, g1 + 20, 0, tland * .55, tau - tland * .45);
    p.x = x1 + f * hx; p.y = hy; p.ground = g1; p.flipY = g1 + 6.8;
    p.pitch = k < .35 ? lerp(pit0, -.1, easeOut(k / .35)) : lerp(-.1, .02, smooth((k - .35) / .65));
    p.arch = k < .4 ? lerp(.8, 1.4, k / .4) : lerp(1.4, .5, smooth((k - .4) / .6));
    p.stretch = lerp(.97, 1, k);
    p.neck.ang = lerp(.45, .92, smooth(k)); p.head.ang = lerp(-.4, -.12, smooth(k));
    p.ears = { near: lerp(-.25, 0, k), far: lerp(-.2, 0, k) };
    const base = stand(0, g1);
    for (const n of ['nf', 'ff']) { const q = base.legs[n]; p.legs[n] = legT(p.x + (q.x - hx), q.y, q.a, q.toe); }
    const sh = v2(p.x, p.y), land = up(k, 0, .4);
    for (const [n, dx] of [['nh', 0], ['fh', -2]]) {
      const q = base.legs[n], from = add(sh, rot(v2(1.5 + dx, -13.6), p.pitch)), to = v2(p.x + (q.x - hx), q.y);
      p.legs[n] = legT(lerp(from.x, to.x, land), lerp(from.y, to.y, land), lerp(-1.55, q.a, land), lerp(-.35, 0, land));
    }
    p.tail = { base: lerp(2.6, 1.98, smooth(k)), curve: lerp(-.02, -.07, k), curl: lerp(.1, -.55, smooth(k)), sway: .05, hz: .6 };
    return p;
  }

  // Let go of in mid-air (see Hold): it falls, righting itself on the way down (the body swings level about its middle,
  // the forelegs reach for the floor, the hind legs come in under it, the tail swings out behind), and lands on all
  // fours at x1 on the floor g1, as at the end of a jump. from: Hold.state() when it was let go.
  Script.prototype.drop = function (from, x1, g1, o = {}) {
    const f = this.face, half = LT * .5, pitT = -.3, tland = .4, Tmin = .32;
    const c0 = v2(from.x + f * half * Math.cos(from.pitch), from.y + half * Math.sin(from.pitch));     // the middle of the body
    const c1 = v2(x1 - 4 * f + f * half * Math.cos(pitT), g1 + 21.5 + half * Math.sin(pitT));
    let vy = from.vy, T = 0;
    const disc = vy * vy + 2 * G * (c0.y - c1.y);
    if (disc > 0) T = (vy + Math.sqrt(disc)) / G;
    if (T < Tmin) { T = Tmin; vy = (c1.y - c0.y + G * T * T / 2) / T; }   // let go just over the floor: it springs up a little, for time to turn
    const vx = (c1.x - c0.x) / T, vy1 = vy - G * T, tr = Math.min(T * .8, .42);
    this.x = x1; this.g = g1; this.posture = 'stand';
    return this.push({ dur: T + tland, blend: .1, pose: t => {
      const p = stand(x1, g1, f);
      if (t >= T) return landing(p, t - T, tland, x1, g1, f, Math.max(0, f * vx), vy1, pitT);
      const k = easeInOut(t / tr), c = v2(c0.x + vx * t, c0.y + vy * t - G * t * t / 2);
      p.pitch = lerp(from.pitch, pitT, k);
      p.x = c.x - f * half * Math.cos(p.pitch); p.y = c.y - half * Math.sin(p.pitch);
      p.stretch = lerp(1.1, .97, k); p.arch = lerp(-.15, .8, k);
      p.neck = { ang: lerp(1.25, .45, k), len: 7.5 }; p.head.ang = lerp(-.22, -.4, k);
      p.ears = { near: -.25, far: -.2 }; p.eye.dil = 1; p.eye.ly = -.5;
      p.ground = g1; p.flipY = g1 + 6.8;
      const sk = solve(p), back = rot(v2(-1.1, .5), p.pitch), reach = up(t / T, .1, .85);
      for (const [n, root, dx, d] of [['nf', sk.shoulder, 0, [9.5, -3.5]], ['ff', add(sk.shoulder, back), -1.6, [8.2, -4.6]]]) {
        const a = add(root, v2(d[0], d[1])), b = add(sk.shoulder, rot(v2(7.5 + dx, -16.2), p.pitch));
        p.legs[n] = legT(lerp(a.x, b.x, reach), lerp(a.y, b.y, reach), lerp(-1.25, -1.4, reach), lerp(-1.45, -.15, reach));
      }
      for (const [n, root, dx, d] of [['nh', sk.hip, 0, [2, -23]], ['fh', add(sk.hip, back), -2, [0, -22.5]]]) {
        const a = add(root, v2(d[0], d[1])), b = add(v2(p.x, p.y), rot(v2(1.5 + dx, -13.6), p.pitch));
        p.legs[n] = legT(lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(-1.62, -1.55, k), lerp(-1.25, -.35, k));
      }
      const a0 = -PI / 2 - .25, a1 = sk.tailAng + 2.6;       // the tail: from hanging down to out behind
      p.tail = { base: wrap(a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * k - sk.tailAng), curve: lerp(.03, -.02, k), curl: lerp(.8, .1, k), sway: 0, hz: 1 };
      return p;
    } }, o.label);
  };

  Script.prototype.sitDown = function (o = {}) {
    const { x, g, face } = this, dur = 1.15;
    const a = stand(x, g, face), xs = x - 4, b = sit(xs, g, face);
    this.x = xs; this.posture = 'sit';
    return this.push({ dur, blend: .25, pose: t => {
      const k = easeInOut(t / dur), p = mix(a, b, k);
      p.y = lerp(a.y, b.y, easeInOut(up(t, .1, 1)));
      p.legs.nh = stepTo(a.legs.nh, b.legs.nh, (t - .04) / .3, 2);     // hind paws step in under the body, then the front ones step back
      p.legs.fh = stepTo(a.legs.fh, b.legs.fh, (t - .27) / .3, 2);
      p.legs.nf = stepTo(a.legs.nf, b.legs.nf, (t - .5) / .28, 2.4);
      p.legs.ff = stepTo(a.legs.ff, b.legs.ff, (t - .74) / .28, 2.4);
      p.tail.base = lerp(a.tail.base, b.tail.base, up(t, .15, 1));
      p.order = t > dur * .5 ? 'sit' : 'stand';
      return p;
    } }, o.label);
  };

  Script.prototype.standUp = function (o = {}) {
    const { x, g, face } = this, dur = .8;
    const a = sit(x, g, face), xs = x + 4, b = stand(xs, g, face);
    this.x = xs; this.posture = 'stand';
    return this.push({ dur, blend: .2, pose: t => {
      const k = easeInOut(t / dur), p = mix(a, b, k);
      p.legs.nf = stepTo(a.legs.nf, b.legs.nf, (t - .04) / .26, 2.4);
      p.legs.ff = stepTo(a.legs.ff, b.legs.ff, (t - .2) / .26, 2.4);
      p.legs.nh = stepTo(a.legs.nh, b.legs.nh, (t - .38) / .24, 2);
      p.legs.fh = stepTo(a.legs.fh, b.legs.fh, (t - .52) / .24, 2);
      p.order = t > dur * .45 ? 'stand' : 'sit';
      return p;
    } }, o.label);
  };

  // Sitting, it raises a front paw and licks it, then washes its face. Each stroke: the paw goes up behind the ear,
  // drags forward over the ear (which folds flat), the eye and the nose, and comes back to the mouth for another lick.
  // The head ducks into the paw while it passes.
  const WASH = [[4.4, -4.3], [1.2, -4.7], [-3.4, -2.8], [-5.3, 1], [-4.4, 4.4], [-1.9, 5.1], [1.2, 2.4], [3.8, -.6]];   // in the head's frame, from the mouth
  const loopAt = (P, s) => {
    const n = P.length, f = frac(s) * n, i = Math.floor(f) % n, t = f - Math.floor(f), a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n];
    const cr = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
    return v2(cr(0), cr(1));
  };
  Script.prototype.lick = function (o = {}) {
    const { x, g, face } = this, dur = 4.9, T0 = 1.75, TS = .85, NS = 3, T1 = T0 + NS * TS;
    return this.push({ dur, blend: .25, pose: t => {
      const p = sit(x, g, face), rest = p.legs.nf;
      const k = smooth(up(t, 0, .5) * (1 - up(t, dur - .6, dur - .05)));
      const washing = t >= T0 && t < T1, u = t >= T0 ? frac((t - T0) / TS) : 0, du = Math.min(u, 1 - u);
      const s = !washing ? 0 : u < .1 ? 0 : u < .42 ? .5 * smooth((u - .1) / .32) : u < .9 ? .5 + .5 * smooth((u - .42) / .48) : 1;
      const duck = washing ? pulse(u, .08, .4, .68, .9) : 0;                               // the head goes down into the paw
      const flat = washing ? pulse(u, .38, .47, .6, .72) : 0;                              // the paw is on the ear
      const lk1 = pulse(t, .45, .6, 1.45, 1.6) * Math.max(0, Math.sin(PI * frac((t - .45) * 2.2))) ** 1.3;
      const lk2 = t >= T0 - .06 && du < .1 ? Math.cos(PI / 2 * du / .1) * up(t, T0 - .06, T0 + .04) * (1 - up(t, T1 - .02, T1 + .12)) : 0;
      const tg = Math.max(lk1, lk2);
      p.neck.ang = lerp(1.25, lerp(.98, .74, duck), k) - .04 * tg;
      p.neck.len = lerp(6.6, lerp(5.8, 5, duck), k);
      p.head.ang = lerp(-.05, lerp(-.2, -.5, duck), k) - .06 * tg;
      p.arch += .4 * k; p.pitch -= .02 * k + .02 * duck;
      p.eye.open = lerp(1, .3, k);
      p.ears = { near: 1.25 * flat, far: .25 * flat };
      p.mouth.tongue = tg;
      p.tail.sway = .05;
      const sk = solve(p), w = loopAt(WASH, s);
      const a = lerp(1.9, .95, duck), toe = lerp(2.6, -.25, duck);   // licking, the paw curls back to the mouth; scrubbing, the wrist flexes and the paw hooks forwards over the head
      const target = sub(sk.hmap(w.x + .25 * tg * (1 - duck), w.y + .5 * tg * (1 - duck)), mul(dir(toe), duck));
      p.legs.nf = legT(lerp(rest.x, target.x, k) + 2.2 * Math.sin(PI * k), lerp(rest.y, target.y, k), lerp(rest.a, a, k), lerp(0, toe, k));
      p.order = k > .02 ? 'lick' : 'sit';
      return p;
    } }, o.label);
  };

  // Sitting, it scratches behind its jaw with a hind paw, then shakes its head. It hunkers down and tips its head back
  // onto the foot; the thigh comes up the flank, the shin lies across the chest and the foot stands up to the cheek,
  // raking up and down.
  Script.prototype.scratch = function (o = {}) {
    const { x, g, face } = this, dur = 3.9, HZ = 5.5;
    return this.push({ dur, blend: .25, pose: t => {
      const p = sit(x, g, face), rest = p.legs.nh;
      const lift = up(t, 0, .6) * (1 - up(t, 2.3, 2.8)), k = smooth(lift);
      const scr = pulse(t, .55, .7, 2.2, 2.32), w = Math.sin(TAU * HZ * t), w2 = Math.cos(TAU * HZ * t);
      p.pitch -= .03 * k; p.arch += 1.0 * k; p.stretch -= .1 * k;
      p.hipOff = { x: 3.5 * k, y: 4 * k }; p.lift = k; p.fold = k; p.kneeFwd = smooth(up(k, .35, 1));
      p.neck.ang = lerp(1.25, 1.5, k); p.neck.len = lerp(6.6, 4.6, k);
      p.head.ang = lerp(-.05, .2, k) + .035 * scr * w;                           // tips back onto the foot, and jiggles with it
      p.y -= .25 * scr * Math.abs(w);
      p.ears = { near: -.45 * k, far: -.15 * k };
      p.eye.open = lerp(1, .2, k);
      const shake = pulse(t, 2.9, 3.05, 3.55, 3.8), sw = TAU * 3.2 * (t - 2.9);   // an unhurried shake, the ears a beat behind
      p.head.ang += .15 * shake * Math.sin(sw);
      p.ears.near += .3 * shake * Math.sin(sw - 1.1); p.ears.far -= .3 * shake * Math.sin(sw - 1.1);
      p.eye.open = Math.min(p.eye.open, 1 - shake);
      p.tail.sway = .04 + .1 * scr; p.tail.hz = .4 + 2 * scr;
      const sk = solve(p), T = sk.hmap(-4.5, -2.7), a0 = 1.45;
      const hock = sub(sub(T, mul(dir(a0 + .15), 2.5)), mul(dir(a0), HIND[2]));  // the hock holds still under the jaw
      const a = a0 + .13 * scr * w2, toe = a + .15 + .2 * scr * w2;
      const P = add(add(hock, mul(dir(a), HIND[2])), mul(dir(a0), 1.2 * scr * w));    // the foot rakes along its own length
      p.legs.nh = legT(lerp(rest.x, P.x, k) + 3 * Math.sin(PI * k) * (1 - k), lerp(rest.y, P.y, k), lerp(rest.a, a, k), lerp(rest.toe, toe, k));
      p.order = lift > .02 ? 'scratch' : 'sit';
      return p;
    } }, o.label);
  };

  // Sitting, a big yawn: head back, eyes shut, ears back, mouth wide with the tongue showing; then it licks its lips.
  Script.prototype.yawn = function (o = {}) {
    const { x, g, face } = this, dur = 2.9;
    return this.push({ dur, blend: .3, pose: t => {
      const p = sit(x, g, face);
      const m = pulse(t, .3, 1.05, 1.75, 2.2), k = pulse(t, .1, .8, 1.85, 2.5);
      p.mouth.open = m;
      p.head.ang = lerp(-.05, .3, k); p.neck.ang = lerp(1.25, 1.36, k); p.neck.len = lerp(6.6, 7.4, k);
      p.eye.open = 1 - pulse(t, .2, .5, 2.1, 2.35);
      p.ears = { near: -.4 * k, far: -.3 * k };
      p.pitch += .03 * k; p.breathe = k;
      p.mouth.tongue = pulse(t, 2.3, 2.42, 2.55, 2.7);
      p.tail.sway = .05;
      return p;
    } }, o.label);
  };

  // Standing, the long front stretch: forepaws walk out, chest down to the floor, rump and tail high, and a yawn at
  // full stretch. Then it steps back up.
  Script.prototype.stretch = function (o = {}) {
    const { x, g, face } = this, dur = 3.6;
    const a = stand(x, g, face), b = stand(x - 2.5, g, face);
    Object.assign(b, { y: g + 23.5, pitch: -.46, arch: -1, stretch: 1.12, floor: 1, reach: 1.3 });
    b.neck = { ang: .8, len: 7.6 }; b.head = { ang: .12 };
    b.tail = { base: 1.72, curve: -.1, curl: -.75, sway: .04, hz: .4 };
    b.ears = { near: -.3, far: -.22 };
    { const sk = solve(b); b.legs.nf = legT(sk.shoulder.x + 18.5, g + 1.3, -.06, .05); b.legs.ff = legT(sk.shoulder.x + 16.5, g + 1.3, -.06, .05); }
    b.legs.nh = a.legs.nh; b.legs.fh = a.legs.fh;                  // the hind paws stay where they are
    return this.push({ dur, blend: .3, pose: t => {
      const k = easeInOut(up(t, .1, 1)) * (1 - easeInOut(up(t, 2.6, 3.4))), p = mix(a, b, k);
      if (t < 1.8) { p.legs.nf = stepTo(a.legs.nf, b.legs.nf, (t - .1) / .34, 2); p.legs.ff = stepTo(a.legs.ff, b.legs.ff, (t - .42) / .34, 2); }
      else { p.legs.nf = stepTo(b.legs.nf, a.legs.nf, (t - 2.65) / .3, 2); p.legs.ff = stepTo(b.legs.ff, a.legs.ff, (t - 2.98) / .3, 2); }
      const hold = pulse(t, .9, 1.4, 2.3, 2.6);
      p.stretch += .035 * hold; p.pitch -= .02 * hold;              // it leans into it
      p.mouth.open = pulse(t, 1.05, 1.6, 2.1, 2.5);
      p.eye.open = 1 - pulse(t, .8, 1.05, 2.4, 2.65);
      p.order = 'stand';
      return p;
    } }, o.label);
  };

  // From sitting it lies down, rolls onto its back, wriggles with its paws in the air, rolls back and sits up.
  Script.prototype.roll = function (o = {}) {
    const { x, g, face } = this, dur = 5.8;
    const lie = (t) => {
      const p = stand(x, g, face);
      Object.assign(p, { y: g + 5.8, pitch: .03, arch: .3, stretch: .96, order: 'stand' });
      p.neck = { ang: .75, len: 7 }; p.head = { ang: -.05 };
      const sk = solve(p);
      p.legs.nf = legT(sk.shoulder.x + 6.5, g + 1.3, -.12, 0);
      p.legs.ff = legT(sk.shoulder.x + 4.5, g + 1.3, -.12, 0);
      p.legs.nh = legT(x + 7.5, g + 1.3, -.05, 0);
      p.legs.fh = legT(x + 5.5, g + 1.3, -.05, 0);
      p.tail = { base: 3.05, curve: .06, curl: .3, sway: .06, hz: .5 };
      return p;
    };
    const back = (t) => {                                  // drawn belly-down and flipped: "below the ground" is up
      const p = lie(t), w = TAU * .55 * t;
      p.pitch = .03 + .1 * Math.sin(w);
      p.y = g + 6.2;
      const sk = solve(p);
      p.legs.nf = legT(sk.shoulder.x + 3 + 1.6 * Math.sin(TAU * 1.1 * t), g - 2.5 + .8 * Math.cos(TAU * 1.1 * t), -2.3, -1.1);
      p.legs.ff = legT(sk.shoulder.x + 1 + 1.6 * Math.sin(TAU * 1.1 * t + 2), g - 2.2 + .8 * Math.cos(TAU * 1.1 * t + 2), -2.3, -1.1);
      p.legs.nh = legT(x + 5 + 2.2 * Math.cos(TAU * 1.3 * t), g - 4 + 2.2 * Math.sin(TAU * 1.3 * t), -1.05, -.4);
      p.legs.fh = legT(x + 3 + 2.2 * Math.cos(TAU * 1.3 * t + PI), g - 4 + 2.2 * Math.sin(TAU * 1.3 * t + PI), -1.05, -.4);
      p.neck = { ang: .35 + .12 * Math.sin(w + 1), len: 6.5 }; p.head = { ang: -.55 + .2 * Math.sin(TAU * .7 * t) };
      p.eye = { open: 1, happy: 0, lx: .3, ly: .3, dil: 1 };
      p.ears = { near: -.3, far: -.25 };
      p.tail = { base: 3.0, curve: .05, curl: .25, sway: .28, hz: .9 };
      return p;
    };
    const s0 = sit(x, g, face);
    return this.push({ dur, blend: .25, pose: t => {
      let p;
      if (t < .75) p = mix(s0, lie(t), easeInOut(t / .75));
      else if (t < 1.1) { p = mix(lie(t), back(t), easeInOut((t - .75) / .35)); p.flip = lerp(1, -1, easeInOut((t - .75) / .35)); }
      else if (t < 4.6) { p = back(t); p.flip = -1; }
      else if (t < 4.95) { p = mix(back(t), lie(t), easeInOut((t - 4.6) / .35)); p.flip = lerp(-1, 1, easeInOut((t - 4.6) / .35)); }
      else p = mix(lie(t), s0, easeInOut((t - 4.95) / .85));
      p.flipY = g + 6.6;
      p.order = t < .4 || t > 5.4 ? 'sit' : 'stand';
      return p;
    } }, o.label);
  };

  // Petted (hover): chin up into the hand, eyes shut happily, kneading with the front paws.
  Script.prototype.pet = function (dur = 3, o = {}) {
    const { x, g, face } = this;
    return this.push({ dur, blend: .3, pose: t => {
      const p = sit(x, g, face), k = up(t, 0, .4) * (1 - up(t, dur - .3, dur));
      p.head.ang = lerp(-.05, .24, k) + .04 * k * Math.sin(TAU * .8 * t);
      p.neck.ang = lerp(1.25, 1.36, k); p.pitch += .03 * k;
      p.eye.happy = k > .3 ? 1 : 0;
      p.ears = { near: -.18 * k, far: -.12 * k };
      p.breathe = .5 + .5 * Math.sin(TAU * t * 1.4);
      const kn = Math.sin(TAU * 1.4 * t);
      p.legs.nf = legT(p.legs.nf.x, p.legs.nf.y + 1.3 * k * Math.max(0, kn), p.legs.nf.a, -.25 * k * Math.max(0, kn));
      p.legs.ff = legT(p.legs.ff.x, p.legs.ff.y + 1.3 * k * Math.max(0, -kn), p.legs.ff.a, -.25 * k * Math.max(0, -kn));
      p.tail.sway = .07; p.tail.hz = 1;
      return p;
    } }, o.label);
  };

  /* Two cats together: the calico grooms the kitten, or plays with it. Each pair of clips runs on one clock, so the two
     are started together; each cat sits facing the other. */
  // Grooming: it leans over the other's head and licks it in long strokes, from the brow back over the crown. lickAt(t):
  // k, how far it leans in; on, the tongue on the fur; s, how far along the stroke (0: the brow, 1: the crown).
  const LICK_T0 = 1, LICK_TS = .8, LICK_N = 4, LICK_DUR = LICK_T0 + LICK_N * LICK_TS + 1;
  const lickAt = t => {
    const k = up(t, 0, LICK_T0 - .05) * (1 - up(t, LICK_DUR - .95, LICK_DUR - .1)), w = (t - LICK_T0) / LICK_TS;
    if (w < 0 || w >= LICK_N) return { k, on: 0, s: 0 };
    const u = frac(w);
    return { k, on: pulse(u, .04, .16, .56, .68), s: u < .62 ? smooth((u - .1) / .48) : 1 - smooth((u - .62) / .36) };
  };
  const TIP = v2(4.4, -4.6);                            // the tongue's tip, in the head's frame
  const LICK = [v2(2.4, 6.3), v2(-2.8, 5.4)];           // a stroke on the other's (bowed) head, in its head's frame: brow to crown
  // A cat's neck is short: the neck stays about as long as it is at ease, and the body leans in for the rest of the way.
  // leanFor: how far it leans (its pitch) for the tongue to reach q with the head at angle ha. Leaning brings the neck
  // forward and down, which only helps up to a point: past it, the least neck it can do with.
  const NECK_EASE = 5.6;                                // drawn neck length (sitting at ease: 5.3)
  const leanFor = (p, q, ha) => {
    const n1 = sub(q, rot(mul(sub(TIP, NECK_AT), HS * (p.head.s || 1)), ha));
    const need = d => len(sub(n1, solve(Object.assign({}, p, { pitch: p.pitch - d, arch: p.arch + 1.6 * d })).neck0));
    let best = 0, bn = need(0);
    if (bn <= NECK_EASE) return 0;
    for (let d = .04; d <= .32 + 1e-9; d += .04) {
      const n = need(d);
      if (n <= NECK_EASE) {                             // crossed: home in on where
        let lo = d - .04, hi = d;
        for (let i = 0; i < 5; i++) { const m = (lo + hi) / 2; if (need(m) > NECK_EASE) lo = m; else hi = m; }
        return hi;
      }
      if (n < bn) { bn = n; best = d; }
    }
    return best;
  };
  // head(t): the start (a) and the end (b) of a stroke on the other's head, in the world
  Script.prototype.groomOther = function (head, o = {}) {
    const { x, g, face } = this, dur = LICK_DUR, s0 = sit(x, g, face), tip0 = solve(s0).hmap(TIP.x, TIP.y);
    return this.push({ dur, blend: .3, pose: t => {
      const p = sit(x, g, face), L = lickAt(t), k = L.k;
      const h = head(t), A = v2(x + (h.a.x - x) * face, h.a.y), B = v2(x + (h.b.x - x) * face, h.b.y);
      const q = add(v2(lerp(A.x, B.x, L.s), lerp(A.y, B.y, L.s)), v2(0, 2 * (1 - L.on)));   // off the fur between strokes
      const aim = v2(lerp(tip0.x, q.x, k), lerp(tip0.y, q.y, k));
      p.head.ang = lerp(-.05, -.42, k) - .14 * L.on * L.s;   // the head bowed over the other's; it nods down along each stroke
      const d = leanFor(p, aim, p.head.ang);
      p.pitch -= d; p.arch += 1.6 * d;                  // it leans in over the other, its back rounding
      const out = legT(s0.legs.nf.x + 3.5, s0.legs.nf.y, s0.legs.nf.a);   // a forepaw steps out to lean on, and back at the end
      p.legs.nf = t < dur - .8 ? stepTo(s0.legs.nf, out, (t - .1) / .35) : stepTo(out, s0.legs.nf, (t - dur + .8) / .35);
      p.eye.open = lerp(1, .3, k); p.eye.ly = -.6 * k;
      p.ears = { near: .08 * k, far: .05 * k };
      p.mouth.tongue = L.on;
      p.tail.sway = .05; p.tail.hz = .4;
      reachNose(p, aim, NECK_EASE + .5, TIP);
      p.order = 'sit';
      return p;
    } }, o.label);
  };
  // Being groomed: it leans in and bows its head low, the crown to the tongue, and pushes up into each stroke; eyes
  // shut and purring; the tongue pushes its ears flat as it passes.
  Script.prototype.groomed = function (o = {}) {
    const { x, g, face } = this, dur = LICK_DUR;
    return this.push({ dur, blend: .3, pose: t => {
      const p = sit(x, g, face), L = lickAt(t), k = up(t, .3, LICK_T0 + .2) * (1 - up(t, dur - .8, dur - .1));
      const push = L.on * Math.sin(PI * L.s);
      p.pitch -= .14 * k; p.arch += .2 * k;
      p.neck.ang = lerp(1.25, .85, k) + .06 * push; p.neck.len = lerp(6.6, 5.8, k);
      p.head.ang = lerp(-.05, -.78, k) + .1 * push;
      p.eye.happy = k > .4 ? 1 : 0;
      p.ears = { near: -.25 * k - .45 * L.on * smooth((L.s - .35) / .5), far: -.18 * k - .3 * L.on * smooth((L.s - .35) / .5) };
      p.breathe = .5 + .5 * Math.sin(TAU * t * 1.7);
      p.tail.sway = .06; p.tail.hz = .7;
      return p;
    } }, o.label);
  };
  // Playing: the calico dabs at the kitten's head with a forepaw, a few quick pats on the brow; the kitten ducks under
  // each one, and in between sits up tall and swats at the paw. On one clock: the pats land at TAPS, the swats at
  // SWATS. Each takes a fixed point of the other: top, the top of the kitten's head as it sits; paw, where the calico's
  // forepaw waits between pats.
  const PLAY_DUR = 4.4, TAPS = [1.05, 1.75, 2.7], SWATS = [1.4, 2.12, 3.08];
  const hit = (t, at, a = .14, b = .22) => pulse(t, at - a, at - .02, at + .03, at + b);   // a quick dab: down at `at`
  const ducks = t => TAPS.reduce((d, a) => Math.max(d, hit(t, a + .02, .05, .34)), 0);
  const PAT = v2(-3.4, -.6), PAW_WAIT = v2(-8.4, -4.4);  // on the brow, and waiting under its own chin, from the kitten's crown
  Script.prototype.batAt = function (top, o = {}) {
    const { x, g, face } = this, dur = PLAY_DUR, w = v2(x + (top.x - x) * face, top.y);
    return this.push({ dur, blend: .3, pose: t => {
      const p = sit(x, g, face), rest = p.legs.nf, k = up(t, .25, .8) * (1 - up(t, dur - .9, dur - .3));
      let tap = 0, flinch = 0;
      for (const a of TAPS) tap = Math.max(tap, hit(t, a));
      for (const a of SWATS) flinch = Math.max(flinch, hit(t, a + .04, .05, .3));
      p.neck.ang = lerp(1.25, 1.45, k); p.neck.len = lerp(6.6, 6.2, k);   // the head back out of the way, looking down at it
      p.head.ang = lerp(-.05, -.3, k) + .1 * flinch;
      p.ears = { near: .15 * k - .3 * flinch, far: .1 * k };
      p.eye.dil = .7 * k; p.eye.lx = .5 * k; p.eye.ly = -.5 * k;
      p.tail.sway = .05 + .1 * k; p.tail.hz = .5 + 1.2 * k;
      const wait = add(add(w, PAW_WAIT), v2(-1 * flinch, .8 * flinch)), on = add(w, PAT), arc = 2.5 * Math.sin(PI * tap);
      const q = v2(lerp(wait.x, on.x, tap), lerp(wait.y, on.y, tap) + arc);   // up and over onto the brow
      p.legs.nf = legT(lerp(rest.x, q.x, k), lerp(rest.y, q.y, k), lerp(rest.a, lerp(-.2, -1.0, tap), k), lerp(0, -.5, k));
      p.order = k > .02 ? 'lick' : 'sit';
      return p;
    } }, o.label);
  };
  // paw: the calico's paw waiting over the kitten's head, in the world (the kitten's units)
  Script.prototype.boxAt = function (paw, o = {}) {
    const { x, g, face } = this, dur = PLAY_DUR, w = v2(x + (paw.x - x) * face, paw.y);
    return this.push({ dur, blend: .3, pose: t => {
      const p = sit(x, g, face), k = up(t, .15, .65) * (1 - up(t, dur - .8, dur - .2)), duck = ducks(t);
      const rear = SWATS.reduce((r, a) => Math.max(r, pulse(t, a - .32, a - .1, a + .14, a + .4)), 0) * k;
      p.pitch += .5 * rear; p.arch -= .6 * rear;          // sits up tall to swat
      p.head.ang = lerp(-.05, .05, k) + .2 * rear - .4 * duck; p.neck.len = lerp(6.6, 6.3, k) - .9 * duck;   // it ducks
      p.ears = { near: -.4 * k - .25 * duck, far: -.3 * k };   // ears back: it means it
      p.eye.dil = k; p.eye.lx = .5 * k; p.eye.ly = (.3 + .4 * rear) * k * (1 - duck); p.eye.open = 1 - .7 * duck;
      p.tail.sway = .1 * k; p.tail.hz = 2;
      const sk = solve(p);
      SWATS.forEach((a, i) => {                         // a swat: one forepaw (they take turns) reaches up at the paw; the
        const n = i % 2 ? 'ff' : 'nf', m = i % 2 ? 'nf' : 'ff', sw = hit(t, a, .16, .26) * k, r = p.legs[n];   // other curls up
        const win = pulse(t, a - .32, a - .1, a + .14, a + .4) * k;
        if (sw > 0) p.legs[n] = legT(lerp(r.x, w.x - (n === 'ff' ? 1.5 : 0), sw), lerp(r.y, w.y, sw), lerp(r.a, .5, sw), lerp(0, -1.1, sw));
        if (win > 0) { const c = p.legs[m], cu = add(sk.shoulder, v2(4, -7)); p.legs[m] = legT(lerp(c.x, cu.x, win), lerp(c.y, cu.y, win), lerp(c.a, -.4, win), lerp(0, -1.2, win)); }
      });
      p.order = 'sit';
      return p;
    } }, o.label);
  };

  // Dancing, sitting, to a beat. beat(): the beats so far, with the fraction between (from the music); without it, its
  // own clock at two beats a second. It bobs its head down hard on every beat, rocking with it, and taps a forepaw in
  // time: the paw comes up over the off-beat and down on the beat, the near one and the far one by turns. Every fourth
  // bar it sits up tall for two beats, both paws curled at its chest, chin up. kit: the kitten's way: double time, a
  // tap on every half beat, and its head bobs harder. level(): how much to dance, 0 to 1 (the music paused: sitting still).
  Script.prototype.dance = function (beat, o = {}) {
    const { x, g, face } = this, dur = o.dur || 3600, kit = !!o.kit;
    return this.push({ dur, blend: .45, pose: t => {
      const p = sit(x, g, face), k = up(t, 0, .7) * (o.level ? o.level() : 1);
      const b = beat ? beat() : 2 * t, ph = frac(b), bar = Math.floor(b / 4);
      const nod = (ph < .07 ? ph / .07 : Math.exp(-(ph - .07) * 5)) * k * (kit ? 1.3 : 1);   // down sharp on the beat, easing back up
      const sway = Math.sin(PI * b / 2) * k;            // over and back across two beats
      const cheer = bar % 4 === 3 ? pulse(b - 4 * bar, -.15, .25, 1.7, 2.1) * k : 0;   // sitting up tall
      p.head.ang += -.24 * nod + .05 * sway + .12 * cheer;
      p.neck.ang += -.1 * nod + .05 * sway; p.neck.len -= .5 * nod;
      p.pitch += .05 * sway - .04 * nod + .45 * cheer; p.arch += .12 * nod - .55 * cheer;
      const sk = solve(p);
      p.ears = { near: .14 * nod, far: .1 * nod };
      p.tail.sway = .22 * k; p.tail.hz = 1;
      const move = (leg, d, a, toe, w) => { const r = p.legs[leg]; p.legs[leg] = legT(r.x + d.x * w, r.y + d.y * w, lerp(r.a, a, w), toe * w); };
      const step = kit ? 2 * b : b, n = Math.floor(step), f = frac(step);
      const lift = (f > .35 ? Math.sin(PI * (f - .35) / .65) : 0) * k * (1 - cheer);   // up over the off-beat, down on the beat
      move((n + 1) % 2 ? 'ff' : 'nf', v2(1.6, 4.2), -.75, -.45, lift);
      if (cheer > 0) for (const [leg, d] of [['nf', v2(4.5, -6.5)], ['ff', v2(3, -5.5)]]) {   // curled at the chest
        const r = p.legs[leg], q = add(sk.shoulder, d);
        move(leg, sub(q, v2(r.x, r.y)), -.4, -1.2, cheer);
      }
      p.order = 'sit';
      return p;
    } }, o.label);
  };

  Script.prototype.leapOff = function (x1, g1, o = {}) { return this.jump(x1, g1, Object.assign({ land: false, arc: 8 }, o)); };

  // A director plays a script: each clip blends in from where the last one ended.
  function Director(script) {
    this.clips = script.clips; this.labels = script.labels;
    this.starts = []; let t = 0;
    for (const c of this.clips) { this.starts.push(t); t += c.dur; }
    this.total = t;
  }
  Director.prototype.pose = function (t) {
    let k = this.starts.length - 1;
    while (k > 0 && this.starts[k] > t) k--;
    const c = this.clips[k], lt = t - this.starts[k];
    let p = c.pose(clamp(lt, 0, c.dur));
    if (k > 0 && lt < c.blend) { const prev = this.clips[k - 1]; p = mix(prev.pose(prev.dur), p, easeInOut(lt / c.blend)); }
    return p;
  };

  global.CatRig = { Cat, Script, Director, Hold, STYLES, solve, stand, sit, hang, walkPose, mix, HOLD_AT, G, SIT_MID, LICK };
})(window);
