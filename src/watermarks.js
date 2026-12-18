// Draws the two background watermarks: `node src/watermarks.js` writes assets/wm-circuit.svg and
// assets/wm-flourish.svg. They are used as CSS masks (see "Watermarks" in assets/style.css), so only their shapes
// matter; the colour comes from the page. Each is one tile that repeats down the page: nothing crosses its top or
// bottom edge. The circuit (420 x 1400) hugs the left edge. On the right are two calligraphic birds the site's owner
// supplied (src/wm/) with pen flourishes around them (420 x 2000, scaled to the margin's width).
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const W = 420, H = 1400;
const r1 = n => Math.round(n * 10) / 10;
function rng(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ---------------- circuit: traces, pads, vias, two chips and a small tree ---------------- */
function circuit() {
  const rand = rng(7), lines = [], pads = [], vias = [], rects = [];
  const pad = (x, y, r = 4.2) => pads.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}"/>`);
  const via = (x, y, r = 2.4) => vias.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}"/>`);
  const S = 13;                                         // spacing between neighbouring traces
  // a bundle of parallel traces from the left edge: along, a 45° jog, along again, each ending in a pad
  const bundle = (y, n, dir, x1, jog, run) => {
    for (let i = 0; i < n; i++) {
      const k = dir > 0 ? n - 1 - i : i;                // the outer trace of the bend turns last
      const xa = x1 + k * S * .414 * 2, ya = y + i * S, xb = xa + jog, yb = ya + dir * jog;
      const xe = xb + run - k * 22 + (rand() * 10 - 5);
      lines.push(`M0 ${r1(ya)}H${r1(xa)}L${r1(xb)} ${r1(yb)}H${r1(xe - 4.2)}`);
      pad(xe, yb);
      if (rand() < .5) via(xa - 16 - rand() * 20, ya);
    }
  };
  bundle(64, 4, 1, 58, 46, 150);
  bundle(322, 3, -1, 92, 58, 120);
  bundle(628, 4, 1, 40, 38, 170);
  bundle(1216, 4, -1, 70, 52, 140);
  // a chip: a square with pins on all four sides; some pins run on to pads
  const chip = (cx, cy, s, pins, outs) => {
    const h = s / 2;
    rects.push(`<rect x="${cx - h}" y="${cy - h}" width="${s}" height="${s}" rx="5"/>`);
    rects.push(`<rect x="${cx - h + 9}" y="${cy - h + 9}" width="${s - 18}" height="${s - 18}" rx="2" stroke-width="1"/>`);
    via(cx - h + 15, cy - h + 15, 1.8);
    for (let i = 0; i < pins; i++) {
      const o = -h + s * (i + .5) / pins;
      lines.push(`M${r1(cx + o)} ${cy - h}v-9`, `M${r1(cx + o)} ${cy + h}v9`, `M${cx - h} ${r1(cy + o)}h-9`, `M${cx + h} ${r1(cy + o)}h9`);
    }
    for (const [side, i, len, jog, tail] of outs) {
      const o = -h + s * (i + .5) / pins;
      if (side === 'r') { const x = cx + h + 9, y = cy + o; lines.push(`M${x} ${r1(y)}h${len}l${Math.abs(jog)} ${jog}h${tail - 4.2}`); pad(x + len + Math.abs(jog) + tail, y + jog); }
      if (side === 'l') { const x = cx - h - 9, y = cy + o; lines.push(`M${x} ${r1(y)}H0`); }
      if (side === 'b') { const x = cx + o, y = cy + h + 9; lines.push(`M${r1(x)} ${y}v${len}l${jog} ${Math.abs(jog)}v${tail - 4.2}`); pad(x + jog, y + len + Math.abs(jog) + tail); }
      if (side === 't') { const x = cx + o, y = cy - h - 9; lines.push(`M${r1(x)} ${y}v${-len}l${jog} ${-Math.abs(jog)}v${-(tail - 4.2)}`); pad(x + jog, y - len - Math.abs(jog) - tail); }
    }
  };
  chip(150, 478, 66, 5, [['l', 1], ['l', 3], ['r', 0, 26, -18, 60], ['r', 2, 44, 0, 50], ['r', 4, 20, 22, 70], ['b', 1, 18, -14, 26], ['b', 3, 30, 16, 20], ['t', 2, 12, 18, 16]]);
  chip(118, 1048, 56, 4, [['l', 0], ['l', 2], ['r', 1, 30, -24, 54], ['r', 3, 18, 20, 84], ['b', 2, 22, 14, 30], ['t', 1, 16, -12, 14]]);
  // a binary tree: the algorithmic bit
  const tree = (x, y, dx, dy, depth) => {
    pads.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="5"/>`);
    if (!depth) return;
    for (const sgn of [-1, 1]) {
      const nx = x + sgn * dx, ny = y + dy, L = Math.hypot(nx - x, ny - y), ux = (nx - x) / L, uy = (ny - y) / L;
      lines.push(`M${r1(x + ux * 5)} ${r1(y + uy * 5)}L${r1(nx - ux * 5)} ${r1(ny - uy * 5)}`);
      tree(nx, ny, dx * .5, dy * .92, depth - 1);
    }
  };
  tree(170, 806, 62, 36, 3);
  lines.push('M170 801V770H0');                          // the root is wired in from the edge
  for (const [x, y] of [[30, 180], [212, 250], [26, 560], [250, 600], [40, 968], [236, 1150], [20, 1330], [180, 1340]]) via(x, y);
  lines.push('M0 180H26', 'M0 560H22', 'M0 968H36', 'M0 1330H16', 'M180 1340H120l-20 -20H0');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<g fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
<path d="${lines.join('')}"/>
${rects.join('')}
${pads.join('')}
</g>
<g fill="#000">${vias.join('')}</g>
</svg>
`;
}

/* ---------------- flourishes: strokes of a broad-nib pen, thick or thin with the direction ---------------- */
// Catmull-Rom through the points, sampled densely
function curve(ps, per = 28) {
  const out = [], P = i => ps[Math.max(0, Math.min(ps.length - 1, i))];
  for (let i = 0; i < ps.length - 1; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
        .5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  out.push(ps[ps.length - 1]);
  return out;
}
// The outline a nib held at `nib` radians leaves along a path: widest across the nib, a hairline along it
function stroke(pts, { nib = -.7, wide = 6, thin = .8, taper = .1 } = {}) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], th = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const u = i / (n - 1), end = Math.min(1, Math.min(u, 1 - u) / taper), ease = end * end * (3 - 2 * end);
    const w = (thin + (wide - thin) * Math.abs(Math.sin(th - nib)) ** 1.3) * (.12 + .88 * ease) / 2;
    const nx = -Math.sin(th), ny = Math.cos(th);
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  return 'M' + [...L, ...R.reverse()].map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z';
}
// The right-hand tile is taller than the circuit's, so its two birds come round less often
const FH = 2000;
// The two calligraphic birds (src/wm/*.png: only their alpha counts), with pen flourishes in the same hand around them:
// hairline swashes and loops that swell where the pen turns, and a few dots of ink.
async function flourish() {
  const img = async (f, x, y, w) => {
    const b = await readFile(join(ROOT, 'src/wm', f)), pw = b.readUInt32BE(16), ph = b.readUInt32BE(20);
    return `<image x="${x}" y="${y}" width="${w}" height="${r1(w * ph / pw)}" href="data:image/png;base64,${b.toString('base64')}"/>`;
  };
  const d = [], pen = { wide: 3, thin: .5, taper: .04 }, hair = { wide: 1.3, thin: .4, taper: .2 };
  // A scroll: a curl that unwinds (a logarithmic spiral, centre a), a long sweep, and a curl that winds up the other way
  // (centre b). r: the curls' outer radii; turns; dir: which way each one winds. The sweep is an S: it leaves one curl
  // and enters the other at the angle s off the line between them, each curl turned so that it meets the sweep smoothly.
  // Thin echo lines run beside the sweep, as in the birds' tails.
  const spiral = (c, R, turns, dir, at) => {
    const T = turns * 2 * Math.PI, k = Math.log(1 / .16) / T, pts = [];
    for (let t = 0; t <= T; t += .04) { const r = R * Math.exp(-k * t), a = at + dir * t; pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
    return { pts, tan: [-k * Math.cos(at) - dir * Math.sin(at), -k * Math.sin(at) + dir * Math.cos(at)] };   // inwards at the outer end
  };
  const unit = v => { const n = Math.hypot(v[0], v[1]); return [v[0] / n, v[1] / n]; };
  const turnTo = (c, R, turns, dir, want, sign) => {   // where on the curl its tangent points along want (sign: out or in)
    let best = null;
    for (let i = 0; i < 720; i++) {
      const at = i / 720 * 2 * Math.PI, S = spiral(c, R, turns, dir, at), t = unit(S.tan), e = sign * (t[0] * want[0] + t[1] * want[1]);
      if (!best || e > best.e) best = { e, S };
    }
    return best.S;
  };
  const scroll = (a, b, { r = [30, 24], turns = [1.4, 1.2], dir = [1, -1], s = .5, echo = [7, -7], bend = 1.2 } = {}) => {
    const u = unit([b[0] - a[0], b[1] - a[1]]), w = [u[0] * Math.cos(s) - u[1] * Math.sin(s), u[0] * Math.sin(s) + u[1] * Math.cos(s)];
    const A = turnTo(a, r[0], turns[0], dir[0], w, -1), B = turnTo(b, r[1], turns[1], dir[1], w, 1);
    const p0 = A.pts[0], p1 = B.pts[0], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * bend;
    const n0 = Math.hypot(...A.tan), n1 = Math.hypot(...B.tan);
    const m0 = [-A.tan[0] / n0 * L, -A.tan[1] / n0 * L], m1 = [B.tan[0] / n1 * L, B.tan[1] / n1 * L];
    const sweep = [];
    for (let t = .02; t < 1; t += .02) {
      const h00 = 2 * t ** 3 - 3 * t * t + 1, h10 = t ** 3 - 2 * t * t + t, h01 = -2 * t ** 3 + 3 * t * t, h11 = t ** 3 - t * t;
      sweep.push([h00 * p0[0] + h10 * m0[0] + h01 * p1[0] + h11 * m1[0], h00 * p0[1] + h10 * m0[1] + h01 * p1[1] + h11 * m1[1]]);
    }
    d.push(stroke([...A.pts.slice().reverse(), ...sweep, ...B.pts], pen));
    for (const off of echo) {                          // echoes: shorter, offset along the sweep's normal, fading out at both ends
      const e = sweep.slice(Math.floor(sweep.length * .14), Math.ceil(sweep.length * .82)).map((q, k, arr) => {
        const u = arr[Math.max(0, k - 1)], v = arr[Math.min(arr.length - 1, k + 1)], th = Math.atan2(v[1] - u[1], v[0] - u[0]);
        const f = Math.sin(Math.PI * k / (arr.length - 1));
        return [q[0] - Math.sin(th) * off * f, q[1] + Math.cos(th) * off * f];
      });
      d.push(stroke(e, hair));
    }
  };
  // under the songbird's stave: a big scroll falling from the left down to the right
  scroll([128, 480], [330, 700], { r: [40, 30], turns: [1.6, 1.4], dir: [-1, 1], s: -.55, echo: [8, 15] });
  // between the birds: a small scroll lying the other way
  scroll([360, 870], [196, 950], { r: [24, 18], turns: [1.4, 1.3], dir: [1, -1], s: -.5, echo: [6] });
  // under the swirling bird: a long underline with a curl at each end
  scroll([96, 1372], [368, 1408], { r: [26, 20], turns: [1.5, 1.3], dir: [-1, 1], s: -.35, echo: [6, -6] });
  // low on the tile: a big scroll from the right down to the left
  scroll([326, 1596], [150, 1836], { r: [40, 32], turns: [1.6, 1.5], dir: [1, -1], s: .55, echo: [-8, -15] });
  const dots = [[226, 600, 2], [240, 614, 1.3], [252, 1760, 2], [266, 1774, 1.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${FH}" width="${W}" height="${FH}">
${await img('bird-song.png', 104, 46, 300)}
${await img('bird-swirl.png', 60, 1060, 350)}
<g fill="#000"><path d="${d.join('')}"/>${dots}</g>
</svg>
`;
}

await writeFile(join(ROOT, 'assets/wm-circuit.svg'), circuit());
await writeFile(join(ROOT, 'assets/wm-flourish.svg'), await flourish());
console.log('Wrote assets/wm-circuit.svg and assets/wm-flourish.svg');
