/* Page templates: content.js in, HTML out (build.js writes the files).
   Links here are written from the site root ("publications/#progress"); build.js makes them relative per page.
   Layout: labels and dates sit in a left margin, content in one reading column. */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmt = d => { if (!d) return 'Present'; const [y, m] = String(d).split('-'); return m ? `${MONTHS[m - 1]} ${y}` : y; };
const range = r => r.when || `${fmt(r.start)} – ${fmt(r.end)}`;
const yr = (a, b) => {                                // compact year span: "2025 – now", "2021 – 24", "2025"
  const y1 = String(a).slice(0, 4), y2 = b ? String(b).slice(0, 4) : '';
  return !b ? `${y1} – now` : y1 === y2 ? y1 : `${y1} – ${y2.slice(2)}`;
};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s).replace(/<[^>]+>/g, '');
const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;

export const PAGES = [
  { id: 'home', path: '', label: 'Home' },
  { id: 'publications', path: 'publications/', label: 'Publications' },
  { id: 'projects', path: 'projects/', label: 'Projects' },
  { id: 'experience', path: 'experience/', label: 'Experience' },
  { id: 'education', path: 'education/', label: 'Education' },
  { id: 'hobbies', path: 'hobbies/', label: 'Hobbies' }
];

const FONTS = 'https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&family=Hanken+Grotesk:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Manufacturing+Consent&display=swap';

// Traffic cone for the under-construction banner
const CONE = '<svg class="cone" viewBox="0 0 32 32" aria-hidden="true"><path d="M13 4h6l7.5 22h-21z" fill="#f08a24"/>'
  + '<path d="M10.61 11H21.39L22.41 14H9.59ZM8.23 18H23.77L24.8 21H7.2Z" fill="#fff"/><rect x="3" y="26" width="26" height="3.2" rx="1.2" fill="#d9731a"/></svg>';

// The easter-egg cat, a calico: white, with an orange and a black patch on each side of the face. This is its face
// (viewBox 0 0 100 86), shared by the peeking cat and the walking one; each copy needs its own clip-path id.
// .pk-tilt holds the whole face so the peeking cat can tilt its head; .pk-eyes blink. The walking cat also shuts its
// eyes happily (.pk-joy, in place of .pk-look).
const face = id => `<defs><clipPath id="${id}"><ellipse cx="50" cy="53" rx="38" ry="31"/></clipPath></defs><g class="pk-tilt">`
  + '<g stroke="#2b211b" stroke-width="2.4" stroke-linejoin="round"><path d="M17 42 22 5 45 25Z" fill="#f0a24f"/><path d="M83 42 78 5 55 25Z" fill="#352c27"/></g>'
  + '<path d="M23.5 31 25.5 13 37 24.5ZM76.5 31 74.5 13 63 24.5Z" fill="#f6b9aa"/>'
  + `<ellipse cx="50" cy="53" rx="38" ry="31" fill="#fffaf3"/><g clip-path="url(#${id})">`
  + '<path d="M0 0H45C47 18 46 30 40 36C32 42 18 42 0 46Z" fill="#352c27"/><path d="M55 0C53 22 54 38 59 47C62 60 74 68 100 66V0Z" fill="#f0a24f"/></g>'
  + '<ellipse cx="50" cy="53" rx="38" ry="31" fill="none" stroke="#2b211b" stroke-width="2.4"/>'
  + '<g class="pk-look"><g class="pk-eyes"><ellipse cx="36" cy="50" rx="5" ry="6.2" fill="#2b211b"/><ellipse cx="64" cy="50" rx="5" ry="6.2" fill="#2b211b"/>'
  + '<circle cx="37.8" cy="47.6" r="1.7" fill="#fff"/><circle cx="65.8" cy="47.6" r="1.7" fill="#fff"/></g></g>'
  + '<path class="pk-joy" d="M30 52.5q6-7 12 0M58 52.5q6-7 12 0" fill="none" stroke="#2b211b" stroke-width="2.8" stroke-linecap="round"/>'
  + '<path d="M46 57.5h8l-4 4.2z" fill="#e2777a" stroke="#2b211b" stroke-width="1.2" stroke-linejoin="round"/>'
  + '<path d="M50 61.7q-2.6 4-6.2 1.4M50 61.7q2.6 4 6.2 1.4" fill="none" stroke="#2b211b" stroke-width="1.6" stroke-linecap="round"/>'
  + '<path d="M27 58 10 55M27 62 11 64M73 58 90 55M73 62 89 64" stroke="#2b211b" stroke-width="1.1" stroke-linecap="round" opacity=".75"/>'
  + '<circle cx="26" cy="63" r="4" fill="#f28c7c" opacity=".35"/><circle cx="74" cy="63" r="4" fill="#f28c7c" opacity=".35"/></g>';

// Easter egg: hover the portrait for a second and a half and the cat peeks over its top edge to say hi (CSS: .peek in
// style.css). The head rises from behind the photo; the paws and the speech bubble sit in front of it. While it is up,
// a click sends it back down, and then the whole cat (STRAY) jumps out.
const PEEK = '<span class="peek" aria-hidden="true">'
  + `<svg class="pk-head" viewBox="0 0 100 86">${face('pkf1')}</svg>`
  + '<svg class="pk-paws" viewBox="0 0 100 22"><g fill="#fffaf3" stroke="#2b211b" stroke-width="2.2">'
  + '<rect x="19" y="2" width="23" height="17" rx="8.5"/><rect x="58" y="2" width="23" height="17" rx="8.5"/></g>'
  + '<path d="M26.5 12.5v5M34.5 12.5v5M65.5 12.5v5M73.5 12.5v5" stroke="#2b211b" stroke-width="1.4" stroke-linecap="round"/></svg>'
  + '<span class="pk-hi">hi!</span></span>';

// Easter egg: the whole cat, which jumps out of the portrait, walks along the name, hops down to the rule under the
// contact links, sniffs the LinkedIn link and settles on the rule to groom until it is clicked and leaps off the page.
// site.js moves it; it stays hidden until then (.stray in style.css). All in one drawing (viewBox 0 0 120 84, side
// view facing right, the ground at y 82), with one of three rigs shown at a time:
//   standing: legs drawn far pair first; the tail, body and head bob together above the legs, and the head can nod;
//   sitting: a front paw to lick (its tongue is drawn over the paw, so it moves with the head separately) and a hind
//     leg to scratch behind the ear with, folded away until then;
//   lying on its back: paws in the air and the head upside down.
const INK = 'stroke="#2b211b"';
const leg = (cls, x, fill) => `<rect class="pk-leg ${cls}" x="${x}" y="48" width="9" height="34" rx="4.5" fill="${fill}"/>`;
const tail = (cls, d) => `<g class="${cls}" fill="none" stroke-linecap="round"><path d="${d}" ${INK} stroke-width="8.4"/><path d="${d}" stroke="#f0a24f" stroke-width="4.4"/></g>`;
const pkHead = (cls, id, x, y, w) => `<g class="${cls}"><svg x="${x}" y="${y}" width="${w}" height="${+(w * .86).toFixed(2)}" viewBox="0 0 100 86">${face(id)}</svg></g>`;
const pad = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.4" fill="#f6b9aa" stroke="none"/>`;
const SIT = 'M26 82C18 74 19 58 30 47C40 37 54 32 66 33C77 34 84 42 84 52C84 62 80 72 76 82Z';
const RIGS = '<g class="pk-stand"><defs><clipPath id="pkb"><ellipse cx="57" cy="50" rx="33" ry="16"/></clipPath></defs>'
  + `<g ${INK} stroke-width="2.2">${leg('pk-hind pk-far', 33, '#e6ddd0')}${leg('pk-fore pk-far', 79, '#e6ddd0')}${leg('pk-hind', 26, '#fffaf3')}${leg('pk-fore', 72, '#fffaf3')}</g>`
  + `<g class="pk-body">${tail('pk-tail', 'M28 45C14 45 8 36 9 23C9.5 16 12.5 12 16 11')}`
  + '<ellipse cx="57" cy="50" rx="33" ry="16" fill="#fffaf3"/>'
  + '<g clip-path="url(#pkb)"><path d="M18 28H41C44 40 40 54 18 62Z" fill="#352c27"/><path d="M46 30H84V40C76 46 63 47 53 44C48 41 46 36 46 30Z" fill="#f0a24f"/></g>'
  + `<ellipse cx="57" cy="50" rx="33" ry="16" fill="none" ${INK} stroke-width="2.4"/>${pkHead('pk-nod', 'pkf2', 64, 2, 52)}</g></g>`
  + `<g class="pk-sit"><defs><clipPath id="pks"><path d="${SIT}"/></clipPath><clipPath id="pkh"><ellipse cx="42" cy="68" rx="17" ry="14"/></clipPath></defs>`
  + tail('pk-stail', 'M31 79C20 82 9 80 6 73C4 68 6 63 11 62')
  + `<rect x="74" y="50" width="9" height="32" rx="4.5" fill="#e6ddd0" ${INK} stroke-width="2.2"/>`
  + `<path d="${SIT}" fill="#fffaf3"/><g clip-path="url(#pks)"><path d="M8 24H50C50 40 42 52 16 62Z" fill="#352c27"/></g><path d="${SIT}" fill="none" ${INK} stroke-width="2.4"/>`
  + `<ellipse cx="42" cy="68" rx="17" ry="14" fill="#fffaf3"/><g clip-path="url(#pkh)"><path d="M22 50H62V60C52 66 36 66 22 60Z" fill="#f0a24f"/></g><ellipse cx="42" cy="68" rx="17" ry="14" fill="none" ${INK} stroke-width="2.4"/>`
  + `<g class="pk-hpaw"><rect x="50" y="75" width="15" height="8" rx="4" fill="#fffaf3" ${INK} stroke-width="2.2"/><path d="M55 79v3.4M60 79v3.4" ${INK} stroke-width="1.2" stroke-linecap="round"/></g>`
  + `<g class="pk-hleg"><g class="pk-hscr"><path d="M37 56V95.25a4.75 4.75 0 0 0 9.5 0V56" fill="#fffaf3" ${INK} stroke-width="2.2"/>${pad(41.75, 95.5)}</g></g>`
  + pkHead('pk-shead', 'pkf3', 50, -4, 52)
  + `<g class="pk-fleg"><path d="M67 50V77.5a4.5 4.5 0 0 0 9 0V50" fill="#fffaf3" ${INK} stroke-width="2.2"/><g class="pk-pad">${pad(71.5, 77.5)}</g></g>`
  + `<g class="pk-slick"><path class="pk-tongue" d="M74.1 28.6h3.8v2a1.9 1.9 0 0 1-3.8 0z" fill="#e8848a" ${INK} stroke-width=".7"/></g></g>`
  + '<g class="pk-roll"><g class="pk-rock"><defs><clipPath id="pkr"><ellipse cx="56" cy="67" rx="31" ry="14"/></clipPath></defs>'
  + tail('pk-rtail', 'M27 72C17 76 8 75 3 69')
  + `<g ${INK} stroke-width="2.2">${[[38, 36, 'pk-rh2', '#e6ddd0'], [72, 36, 'pk-rf2', '#e6ddd0'], [30, 38, 'pk-rh1', '#fffaf3'], [64, 38, 'pk-rf1', '#fffaf3']]
      .map(([x, y, c, f]) => `<g class="pk-rleg ${c}"><rect x="${x}" y="${y}" width="9" height="24" rx="4.5" fill="${f}"/>${pad(x + 4.5, y + 4.6)}</g>`).join('')}</g>`
  + '<ellipse cx="56" cy="67" rx="31" ry="14" fill="#fffaf3"/>'
  + '<g clip-path="url(#pkr)"><path d="M18 75H52V86H18Z" fill="#352c27"/><path d="M56 77H94V86H56Z" fill="#f0a24f"/></g>'
  + `<ellipse cx="56" cy="67" rx="31" ry="14" fill="none" ${INK} stroke-width="2.4"/>${pkHead('pk-rhead', 'pkf4', 70, 38, 48)}</g></g>`;
const STRAY = `<div class="strays" aria-hidden="true" hidden><div class="stray"><div class="pk-turn"><svg viewBox="0 0 120 84">${RIGS}</svg></div><span class="pk-say"></span></div></div>`;

/* ---- Paper drawings: small schematics with no text inside; the caption explains ---- */
const staff = (y0, gap) => [0, 1, 2, 3, 4].map(i => `<path class="st" d="M4 ${y0 - i * gap}H176"/>`).join('');
const head = (x, y, cls = 'n') => `<ellipse class="${cls}" cx="${x}" cy="${y}" rx="4.7" ry="3.4" transform="rotate(-20 ${x} ${y})"/>`;
const THUMBS = {
  'dont-blame': ['pre-training · SFT · preference tuning', '<path class="st" d="M8 88H172"/>'
    + '<rect class="bx" x="22" y="70" width="36" height="18" rx="3"/>'
    + '<rect class="a" x="72" y="24" width="36" height="64" rx="3"/>'
    + '<rect class="bx" x="122" y="20" width="36" height="68" rx="3"/>'
    + '<path class="as" d="M66 24H164" stroke-width="1.3" stroke-dasharray="3 3"/>'],
  stepsafe: ['agent steps · intervene in time', '<path class="f" d="M18 62H102" stroke-width="1.4"/>'
    + '<path class="f" d="M102 62H158" stroke-width="1.4" stroke-dasharray="3 3"/>'
    + [18, 46, 74].map(x => `<circle class="n" cx="${x}" cy="62" r="5"/>`).join('')
    + [130, 158].map(x => `<circle class="f" cx="${x}" cy="62" r="5" stroke-dasharray="2 2"/>`).join('')
    + '<circle class="as" cx="102" cy="62" r="11" stroke-width="1.5"/><circle class="a" cx="102" cy="62" r="6"/>'
    + '<path class="as" d="M97.8 13.8h8.4l6 6v8.4l-6 6h-8.4l-6-6v-8.4z" stroke-width="1.6"/><path class="as" d="M97 24h10" stroke-width="2"/>'
    + '<path class="as" d="M102 35.5V50" stroke-width="1.3" stroke-dasharray="2 2"/>'
    + '<path class="f" d="M74 82v4h28v-4" stroke-width="1.2"/>'],
  progress: ['phrase graph · 3–2–1 line', (() => {
    const y = s => 76 - 4 * s, notes = [[18, 7], [38, 8], [58, 7], [78, 5], [98, 4], [118, 5], [140, 6], [162, 5]], str = [0, 6, 7];
    return staff(76, 8)
      + '<path class="f" d="M19 53C19 66 57 66 57 53M79 61C79 75 117 75 117 61" stroke-width="1.4"/>'
      + str.map(i => `<path class="e" d="M${notes[i][0] + 4.3} ${y(notes[i][1]) - 1}V21" stroke-width="1.3"/>`).join('')
      + '<path class="e" d="M22.3 20.5H166.3" stroke-width="3.4"/>'
      + notes.map(([x, s], i) => head(x, y(s), str.includes(i) ? 'a' : 'n')).join('');
  })()],
  motifated: ['motif → developed', (() => {
    const y = s => 76 - 4 * s, g = (x0, b) => [0, 2, 1].map((d, k) => [x0 + k * 14, y(b + d)]);
    const m = [g(20, 3), g(78, 5), g(136, 7)];
    return staff(76, 8)
      + '<rect class="as" x="10" y="45" width="48" height="27" rx="5" stroke-width="1.5"/>'
      + '<rect class="as" x="68" y="37" width="48" height="27" rx="5" stroke-dasharray="3 3"/><rect class="as" x="126" y="29" width="48" height="27" rx="5" stroke-dasharray="3 3"/>'
      + m.map((grp, k) => grp.map(([x, yy]) => head(x, yy, k ? 'n' : 'a')).join('')).join('');
  })()],
  fincom: ['supervisor · 3 agents · critique or commit', '<rect class="bx" x="64" y="6" width="52" height="26" rx="6"/>'
    + '<circle class="e" cx="90" cy="15" r="3.4" stroke-width="1.5"/><path class="e" d="M83 27c1-5 13-5 14 0" stroke-width="1.5"/>'
    + '<path class="f" d="M90 32 34 60M90 32v28M90 32l56 28" stroke-width="1.3"/>'
    + [10, 66, 122].map(x => `<rect class="bx" x="${x}" y="60" width="48" height="26" rx="6"/>`).join('')
    + '<circle class="e" cx="32" cy="71" r="4.4" stroke-width="1.5"/><path class="e" d="m35.2 74.2 4 4" stroke-width="1.7"/>'
    + '<path class="n" d="M83 79h3v-6h-3zM88.5 79h3v-10h-3zM94 79h3v-14h-3z"/>'
    + '<path class="e" d="M146 65.5 153 79h-14Z" stroke-width="1.5"/><path class="e" d="M146 70.5v4" stroke-width="1.5"/>'
    + '<path class="as" d="M34 87c0 11 56 11 56 0" stroke-width="1.6"/><path class="as" d="M90 87c0 11 56 11 56 0" stroke-width="1.6" stroke-dasharray="3 3"/>'],
  schenkerlink: ['uncertain link → analyst', '<path class="f" d="M16 66C16 10 160 10 160 66M16 66C16 36 88 36 88 66M40 66C40 52 64 52 64 66M88 66C88 44 136 44 136 66" stroke-width="1.4"/>'
    + '<path class="as" d="M112 66C112 50 160 50 160 66" stroke-width="1.6" stroke-dasharray="3.5 3"/>'
    + '<circle class="as" cx="112" cy="72" r="9" stroke-width="1.5"/>'
    + [16, 40, 64, 88, 112, 136, 160].map(x => `<circle class="${x === 112 ? 'a' : 'n'}" cx="${x}" cy="72" r="4.6"/>`).join('')
    + '<path class="st" d="M8 86H172"/>'],
  thesis: ['MIDI → SVM / LSTM', [18, 30, 42, 54, 66, 78, 90].map(y => `<path class="st" d="M4 ${y}H176"/>`).join('')
    + [[8, 33, 28], [40, 27, 20], [64, 21, 24], [92, 33, 16], [112, 15, 30], [146, 21, 16], [166, 33, 10]].map(([x, y, w]) => `<rect class="n" x="${x}" y="${y}" width="${w}" height="6" rx="2"/>`).join('')
    + [[8, 81, 44], [56, 69, 30], [90, 81, 34], [128, 69, 44]].map(([x, y, w]) => `<rect class="a" x="${x}" y="${y}" width="${w}" height="6" rx="2"/>`).join('')]
};
const thumb = p => THUMBS[p.id] ? `<figure class="thumb"><svg viewBox="0 0 180 100" aria-hidden="true">${THUMBS[p.id][1]}</svg><figcaption>${THUMBS[p.id][0]}</figcaption></figure>` : '';

// BibTeX: the paper's own entry if given, else an arXiv entry built from its details
const bibtex = p => {
  if (p.bibtex) return p.bibtex;
  if (!p.arxiv) return '';
  const names = p.authors.map(a => a.replace(/\*$/, ''));
  const key = s => s.toLowerCase().normalize('NFD').replace(/[’']/g, '').match(/[a-z]+/)[0];
  const last = names[0].split(' ').pop().toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
  return `@misc{${last}${p.year}${key(p.title)},\n  title         = {${strip(p.title).replace(/’/g, "'")}},\n  author        = {${names.join(' and ')}},\n  year          = {${p.year}},\n  eprint        = {${p.arxiv}},\n  archivePrefix = {arXiv},\n  url           = {https://arxiv.org/abs/${p.arxiv}}\n}`;
};

export function render(S, { updated, year, v }) {
  let n = 0;                                          // ids for expandable drawers
  const blank = 'target="_blank" rel="noopener"';     // for local files that should open in a new tab (the CV)
  const links = ls => ls.map(l => `<a href="${l.url}">${l.label}</a>`).join('');
  const toggle = (id, label, alt) => `<button type="button" aria-expanded="false" aria-controls="${id}" data-t="${id}"${alt ? ` data-alt="${alt}"` : ''}>${label}</button>`;
  const sec = (id, label, body) => `<section class="sec m2" id="${id}"><h2 class="lab">${label}</h2><div>${body}</div></section>`;
  const logo = src => src ? `<img class="logo" src="${src}" alt="" width="18" height="18">` : '<span class="logo"></span>';
  const org = (name, url) => url ? `<a class="org" href="${url}">${name}</a>` : `<span class="org">${name}</span>`;
  const authors = ls => ls.map(a => {
    const star = a.endsWith('*'), nm = star ? a.slice(0, -1) : a;
    return (nm === S.name ? `<b class="me">${nm}</b>` : nm) + (star ? '<sup>*</sup>' : '');
  }).join(', ');
  const contact = `<p class="contact"><a class="em" href="mailto:${S.email}">${S.email}</a><a href="${S.cv}" ${blank}>CV</a><a href="${S.github}">GitHub</a><a href="${S.linkedin}">LinkedIn</a></p>`;

  /* ---- Top bar and footer ---- */
  const half = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 3.8a8.2 8.2 0 0 1 0 16.4Z" fill="currentColor"/></svg>';
  const bar = page => `<header class="bar"><div class="wrap">
  <a class="uni" href="${S.affiliation.url}" aria-label="${esc(S.affiliation.name)}"><img src="assets/logos/yale-shield.svg" alt="" width="27" height="28"><span class="wm"></span></a>
  <a class="home${page === 'home' ? ' off' : ''}" href="">${S.name}</a>
  <nav class="nav" aria-label="Pages">${PAGES.filter(p => p.id !== 'home').map(p => `<a href="${p.path}"${p.id === page ? ' aria-current="page"' : ''}>${p.label}</a>`).join('')}<a href="${S.cv}" ${blank}>CV</a></nav>
  <button class="theme" type="button" aria-pressed="false" aria-label="Dark theme" title="Dark theme">${half}</button>
</div></header>`;
  const footer = `<footer class="foot" id="contact"><div class="wrap m2">
  <h2 class="lab">Contact</h2>
  <div>
    <p>${S.contactNote}</p>
    ${contact}
    <p class="fine">${[S.location, `© ${year} ${S.name}`, `updated ${updated}`, `content licensed under <a href="${S.license.url}">${S.license.label}</a>`].map(s => `<span>${s}</span>`).join('&nbsp;· ')}</p>
  </div>
</div></footer>`;

  /* ---- Pieces ---- */
  // full: the Publications page (venue in full, id for deep links); otherwise the home page's selected list
  const pub = (p, full) => {
    const id = 'd' + n++, bib = bibtex(p);
    const yearTag = /\d{4}/.test(p.venue) ? '' : ` · ${p.year}`;
    const badge = p.status === 'Thesis' ? '' : `<span class="badge ${p.status.split(' ')[0]}">${p.status}</span>`;
    const ls = [...(p.arxiv ? [{ label: 'PDF', url: `https://arxiv.org/pdf/${p.arxiv}` }, { label: 'arXiv', url: `https://arxiv.org/abs/${p.arxiv}` }] : []), ...p.links];
    return `<article class="pub"${full ? ` id="${p.id}"` : ''} data-topic="${p.theme}" data-sel="${p.selected ? 1 : 0}">
      ${thumb(p)}
      <div>
        <h3>${full ? p.title : `<a href="publications/#${p.id}">${p.title}</a>`}</h3>
        <p class="au">${authors(p.authors)}${p.note ? ` <span>· ${p.note}</span>` : ''}</p>
        <p class="ven"><span>${p.venue}${yearTag}</span>${badge}${full ? `<span class="long">${p.venueLong}</span>` : ''}</p>
        <p class="tldr">${p.tldr}</p>
        <div class="lk">${links(ls)}${toggle(id, 'Abstract')}${bib ? toggle(id + 'b', 'BibTeX') : ''}</div>
        <div class="drawer" id="${id}" hidden><p>${p.abstract}</p></div>
        ${bib ? `<div class="drawer" id="${id}b" hidden><pre>${esc(bib)}</pre></div>` : ''}
      </div>
    </article>`;
  };

  const job = e => {
    const first = e.roles[e.roles.length - 1], last = e.roles[0];
    const who = e.advisors ? `<p class="adv">Advised by <b>${e.advisors}</b></p>`
      : e.instructor ? `<p class="adv">Instructor: <b>${e.instructor}</b></p>` : '';
    return `<li id="${e.id}">
      <span class="yr">${yr(first.start, last.end)}</span>
      <div>
        <div class="hd">${logo(e.logo)}${org(e.org, e.url)}<span class="sub">· ${e.unit}</span><span class="loc">${e.location}</span></div>
        ${e.roles.map(r => `<p class="role"><span>${r.title}</span><span class="when">${range(r)}</span></p>${who}
        <ul class="pts">${r.bullets.map(b => `<li>${b}</li>`).join('')}</ul>`).join('')}
      </div>
    </li>`;
  };

  const school = e => `<li id="${e.id}">
      <span class="yr">${e.start === e.end ? e.start : yr(e.start, e.end)}</span>
      <div>
        <div class="hd">${logo(e.logo)}${org(e.school, e.url)}</div>
        <p class="deg">${e.degree}</p>
        ${e.advisors ? `<p class="adv">Advised by <b>${e.advisors}</b></p>` : ''}
        ${e.honors.length ? `<ul class="hon">${e.honors.map(h => `<li><span class="when">${h.date || ''}</span><span><b>${h.title}</b>${h.detail ? ` · ${h.detail}` : ''}</span></li>`).join('')}</ul>` : ''}
      </div>
    </li>`;

  const cert = c => `<li>
      <span class="yr">${c.date}</span>
      <div>
        <div class="hd">${logo(c.logo)}<span class="org">${c.title}</span><span class="sub">· ${c.org}</span></div>
        ${c.detail ? `<p class="sum">${c.detail}</p>` : ''}
        <div class="lk"><a href="${c.url}">Certificate</a>${c.course ? `<a href="${c.course}">Course</a>` : ''}</div>
      </div>
    </li>`;

  const proj = p => {
    const id = 'd' + n++;
    return `<li id="${p.id}">
      <div>
        <div class="hd"><h3 class="org">${p.title}</h3><span class="sub">· ${p.subtitle}</span>${p.award ? `<span class="award">${p.award}</span>` : ''}</div>
        <p class="sum">${p.summary}</p>
        ${p.image ? `<img class="cp" src="${p.image}" alt="${esc(p.title)} logo" width="1200" height="630">` : ''}
        <p class="tg">${p.date} · ${p.tags.join(' · ')}</p>
        <div class="lk">${links(p.links)}${p.details.length ? toggle(id, 'Details') : ''}</div>
        ${p.details.length ? `<div class="drawer" id="${id}" hidden>${p.details.map(d => `<p>${d}</p>`).join('')}</div>` : ''}
      </div>
    </li>`;
  };

  const newsWhen = x => x.end
    ? `<span class="yrs"><time datetime="${x.date}">${x.date.slice(0, 4)}</time>–<time datetime="${x.end}">${x.end.slice(0, 4)}</time></span>`
    : `<time datetime="${x.date}">${x.date.length === 4 ? x.date : fmt(x.date)}</time>`;
  const newsItem = x => `<li>${newsWhen(x)}<p>${x.text}</p></li>`;
  const k = S.newsShown, older = S.news.length - k;
  const news = `<ul class="news">${S.news.slice(0, k).map(newsItem).join('')}</ul>` + (older > 0
    ? `<ul class="news" id="older" hidden>${S.news.slice(k).map(newsItem).join('')}</ul>
       <button class="more" type="button" aria-expanded="false" aria-controls="older" data-t="older" data-alt="Show fewer">Show ${older} earlier</button>` : '');

  // The hero's score: a toy discrete diffusion, drawn and animated by assets/site.js
  const scoreBlock = `<figure class="score" id="score">
      <svg role="img" aria-label="Animated toy example: notes and slurs on a staff start as noise and settle, step by step, into a short phrase that ends on a 3–2–1 line. Click to resample."></svg>
      <figcaption>
        <p class="cap"><b id="sc-step">step 0 / 36</b><span id="sc-note"></span><button type="button" id="sc-again"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg> resample</button><span class="kb">or press r</span></p>
        <p class="expl">Toy example: a phrase denoised step by step, notes and slurs settling onto a 3–2–1 line. <a href="publications/#progress">ProGress</a> generates phrases with discrete graph diffusion and Schenkerian analysis.</p>
      </figcaption>
    </figure>`;

  /* ---- Pages ---- */
  const rank = ['Accepted', 'Under review', 'In preparation', 'Thesis'];
  const byStatus = (a, b) => rank.indexOf(a.status) - rank.indexOf(b.status) || b.date.localeCompare(a.date);
  const pubYears = [...new Set(S.publications.map(p => p.year))].sort((a, b) => b - a);
  const filters = [['all', 'All', () => true], ['selected', 'Selected', p => p.selected],
    ...Object.entries(S.themes).map(([t, label]) => [t, label, p => p.theme === t])]
    .map(([id, label, f]) => [id, label, S.publications.filter(f).length]).filter(([, , c]) => c > 0);
  const projYears = [...new Set(S.projects.map(p => p.date.slice(-4)))];

  const bodies = {
    home: () => `<section class="hero" id="top">
      <div class="pic"><img src="${S.photo}" alt="Portrait of ${esc(S.name)}" width="640" height="850" fetchpriority="high">${PEEK}</div>
      <div class="head">
        <h1>${S.name}</h1>
        <div class="meta">
          ${S.headline.map(l => `<p class="aff">${l}</p>`).join('\n          ')}
          ${contact}
        </div>
      </div>
      <div class="rest">
        <div class="rule"></div>
        <p class="lede">${S.statement}</p>
        ${scoreBlock}
      </div>
    </section>
    ${STRAY}
    ${sec('about', 'About', `<div class="bio">${S.bio.map(p => `<p>${p}</p>`).join('')}</div>
      <h3 class="mini">Research interests</h3>
      <ul class="tags">${S.interests.map(i => `<li>${i}</li>`).join('')}</ul>`)}
    ${sec('news', 'News', news)}
    ${sec('selected', 'Selected publications', `<div class="pubs">${S.publications.filter(p => p.selected).map(p => pub(p, false)).join('')}</div>
      <a class="allp" href="publications/">All ${S.publications.length} publications</a>`)}`,

    publications: () => `<header class="ph"><h1>Publications</h1>
      <div class="chips" role="group" aria-label="Filter publications">${filters.map(([id, label, c], i) => `<button type="button" data-f="${id}" aria-pressed="${i === 0}">${label}<span>${c}</span></button>`).join('')}</div>
    </header>
    ${pubYears.map(y => `<section class="sec m2 yg"><h2 class="lab">${y}</h2><div class="pubs">${S.publications.filter(p => p.year === y).sort(byStatus).map(p => pub(p, true)).join('')}</div></section>`).join('\n    ')}
    ${sec('reviewing', 'Reviewing', `<ul class="svc">${S.service.map(s => `<li><b>${s.venue}</b> ${s.items.join(' · ')}</li>`).join('')}</ul>`)}`,

    projects: () => `<header class="ph"><h1>Projects</h1></header>
    ${projYears.map(y => `<section class="sec m2"><h2 class="lab">${y}</h2><ul class="rows one">${S.projects.filter(p => p.date.endsWith(y)).map(proj).join('')}</ul></section>`).join('\n    ')}`,

    experience: () => `<header class="ph"><h1>Experience</h1></header>
    ${Object.entries(S.experienceKinds).map(([kind, label]) => sec(kind, label, `<ul class="rows">${S.experience.filter(e => e.kind === kind).map(job).join('')}</ul>`)).join('\n    ')}
    ${sec('skills', 'Skills', `<dl class="skills">${S.skills.map(s => `<div><dt>${s.area}</dt><dd>${s.items}</dd></div>`).join('')}</dl>`)}`,

    education: () => `<header class="ph"><h1>Education</h1></header>
    ${sec('degrees', 'Degrees &amp; honors', `<ul class="rows">${S.education.map(school).join('')}</ul>`)}
    ${sec('certificates', 'Certificates', `<ul class="rows">${S.certificates.map(cert).join('')}</ul>`)}`,

    hobbies: () => `<header class="ph"><h1>Hobbies</h1>${S.hobbies.underConstruction ? `
      <div class="uc" role="note">${CONE}<div><p class="uc-t">Under construction</p><p>This page is still being built. Check back soon.</p></div></div>` : ''}
    </header>
    ${S.hobbies.groups.map(g => sec(g.label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), g.label, `<ul class="rows one">${g.items.map(h => `<li><div>
        <h3 class="org">${h.name}</h3>${h.note ? `\n        <p class="sum">${h.note}</p>` : ''}
      </div></li>`).join('')}</ul>`)).join('\n    ')}`
  };

  const kinds = Object.values(S.experienceKinds).map(s => s.toLowerCase());
  const meta = {
    home: [S.name, S.description],
    publications: [`Publications · ${S.name}`, `Publications by ${S.name}, including ${list(S.publications.filter(p => p.selected).map(p => strip(p.title).split(':')[0]))}.`],
    projects: [`Projects · ${S.name}`, `Projects by ${S.name}, including ${list(S.projects.slice(0, 3).map(p => p.title))}.`],
    experience: [`Experience · ${S.name}`, `${list(kinds).replace(/^./, c => c.toUpperCase())} experience of ${S.name}: ${list([...new Set(S.experience.map(e => e.org))])}.`],
    education: [`Education · ${S.name}`, `Degrees, honors and certificates of ${S.name}: ${list(S.education.map(e => e.school))}.`],
    hobbies: [`Hobbies · ${S.name}`, `Hobbies of ${S.name}: ${list(S.hobbies.groups.flatMap(g => g.items.map(h => h.name.toLowerCase())))}.`]
  };

  const person = {
    '@context': 'https://schema.org', '@type': 'Person',
    name: S.name, url: S.url, image: S.url + S.photo, jobTitle: S.role, email: `mailto:${S.email}`,
    affiliation: { '@type': 'CollegeOrUniversity', ...S.affiliation },
    alumniOf: S.alumniOf.map(a => ({ '@type': 'CollegeOrUniversity', ...a })),
    sameAs: [S.github, S.linkedin]
  };

  // path: where the page lives (null for 404.html, which is served at any address).
  // 404.html sends a missing PDF under /uploads/ (an old CV's address: only the current CV is kept) to the current CV.
  const page = (id, body, [title, desc], path) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${path === null ? `<script>var p=location.pathname;if(/^\\/uploads\\/[^/]+\\.pdf$/i.test(p)&&p!=="/${S.cv}")location.replace("/${S.cv}")</script>\n` : ''}<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${path === null ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${S.url}${path}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(S.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${path === null ? '' : `<meta property="og:url" content="${S.url}${path}">\n`}<meta property="og:image" content="${S.url}${S.photo}">
<meta property="og:image:width" content="800">
<meta property="og:image:height" content="800">
<meta property="og:image:alt" content="Portrait of ${esc(S.name)}">
<meta name="twitter:card" content="summary">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#faf6ee" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#131417" media="(prefers-color-scheme: dark)">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<script>document.documentElement.classList.add("js");try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="assets/style.css?v=${v}">
${id === 'home' ? `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body data-page="${id}">
<a class="skip" href="#main">Skip to content</a>
${bar(id)}
<main class="wrap" id="main">
    ${body}
</main>
${footer}
<script src="assets/site.js?v=${v}" defer></script>
</body>
</html>
`;

  const notFound = `<header class="ph"><h1>Page not found</h1>
      <p>There is nothing at this address. The site was reorganized in December 2026, so an old link may lead here.</p>
      <p class="jump">${PAGES.map(p => `<a href="${p.path}">${p.label}</a>`).join('')}</p>
    </header>`;

  return {
    pages: PAGES.map(p => ({ path: p.path, html: page(p.id, bodies[p.id](), meta[p.id], p.path) })),
    notFound: page('404', notFound, [`Page not found · ${S.name}`, S.description], null)
  };
}
