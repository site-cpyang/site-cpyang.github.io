// Draws the two background watermarks: `node src/watermarks.js` writes assets/wm-circuit.svg and
// assets/wm-flourish.svg. They are used as CSS masks (see "Watermarks" in assets/style.css), so only their shapes
// matter; the colour comes from the page. Each is one tile that repeats down the page: nothing crosses its top or
// bottom edge. The circuit (420 x 1400) hugs the left edge. On the right are two calligraphic birds the site's owner
// supplied, with their flourishes (src/wm/; 420 x 2000, at the right edge like the circuit at the left).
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

// The right-hand tile is taller than the circuit's, so its two birds come round less often
const FH = 2000;
// The right-hand tile is made of the site owner's calligraphy (src/wm/*.png; only their alpha counts): two birds, a
// winged flourish under the first and again, mirrored, low on the tile, and a leafy sprig under the second.
async function flourish() {
  const img = async (f, x, y, w, flip = false) => {
    const b = await readFile(join(ROOT, 'src/wm', f)), pw = b.readUInt32BE(16), ph = b.readUInt32BE(20);
    const at = flip ? ` transform="translate(${2 * x + w} 0) scale(-1 1)"` : '';
    return `<image x="${x}" y="${y}" width="${w}" height="${r1(w * ph / pw)}"${at} href="data:image/png;base64,${b.toString('base64')}"/>`;
  };
  const parts = await Promise.all([
    img('bird-song.png', 104, 46, 300),
    img('flourish-wing.png', 246, 430, 140),
    img('bird-swirl.png', 60, 930, 350),
    img('flourish-sprig.png', 62, 1236, 340),
    img('flourish-wing.png', 112, 1470, 140, true),
  ]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${FH}" width="${W}" height="${FH}">
${parts.join('\n')}
</svg>
`;
}

await writeFile(join(ROOT, 'assets/wm-circuit.svg'), circuit());
await writeFile(join(ROOT, 'assets/wm-flourish.svg'), await flourish());
console.log('Wrote assets/wm-circuit.svg and assets/wm-flourish.svg');
