/* Behaviour for the pre-rendered pages: expand/collapse buttons, links to an entry, the theme toggle, the top bar,
   the publication filters, and the home page's animated score. The pages work without it. */
(() => {
  const page = document.body.dataset.page, root = document.documentElement;

  // Links into sections of the old one-page site (/#projects and so on) go to the page that has them now
  if (page === 'home') {
    const moved = { featured: 'publications/', projects: 'projects/', 'section-experience': 'experience/',
      'section-accomplishments': 'education/', 'section-markdown': 'publications/#reviewing' }[location.hash.slice(1)];
    if (moved) { location.replace(moved); return; }
  }

  // Any <button data-t="id"> shows or hides the element with that id; data-alt swaps the label
  document.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-t]');
    if (!b) return;
    const d = document.getElementById(b.dataset.t), open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!open));
    d.hidden = open;
    if (b.dataset.alt) { const t = b.textContent; b.textContent = b.dataset.alt; b.dataset.alt = t; }
  });

  // Mark the entry a link points at (publications/#progress). Web fonts arrive after the browser has jumped to
  // it and reflow the page, so line it up again once they are in, unless the reader has started scrolling.
  const mark = scroll => {
    document.querySelectorAll('.is-target').forEach(x => x.classList.remove('is-target'));
    const id = decodeURIComponent(location.hash.slice(1)), t = id && document.getElementById(id);
    if (!t) return;
    if (t.matches('.pub, .rows > li')) t.classList.add('is-target');
    if (scroll) t.scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  mark(false);
  if (location.hash) {
    let moved = false;
    for (const ev of ['wheel', 'touchstart', 'keydown', 'mousedown']) addEventListener(ev, () => { moved = true; }, { once: true, passive: true });
    const realign = () => document.fonts.ready.then(() => { if (!moved) mark(true); });
    realign();
    addEventListener('load', realign);
  }
  addEventListener('hashchange', () => mark(false));

  // Theme: follows the system unless chosen with the button; the choice is remembered (see the <head> script)
  const mq = matchMedia('(prefers-color-scheme: dark)'), themeBtn = document.querySelector('.theme');
  const isDark = () => (root.dataset.theme || (mq.matches ? 'dark' : 'light')) === 'dark';
  const syncTheme = () => themeBtn.setAttribute('aria-pressed', String(isDark()));
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* storage blocked: lasts for this page only */ }
    syncTheme();
  });
  mq.addEventListener('change', syncTheme);
  syncTheme();

  // Top bar: a rule once the page scrolls; on the home page the name joins the bar once the big one is gone
  const barEl = document.querySelector('.bar'), homeEl = barEl.querySelector('.home');
  const onScroll = () => barEl.classList.toggle('on', scrollY > 4);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (page === 'home') {
    new IntersectionObserver(([e]) => homeEl.classList.toggle('off', e.isIntersecting),
      { rootMargin: '-60px 0px 0px 0px' }).observe(document.querySelector('.hero h1'));
    runScore();
  }

  // Publication filters
  if (page === 'publications') {
    const chips = [...document.querySelectorAll('.chips button')], pubs = [...document.querySelectorAll('.pub')];
    chips.forEach(b => b.addEventListener('click', () => {
      const f = b.dataset.f;
      chips.forEach(c => c.setAttribute('aria-pressed', String(c === b)));
      pubs.forEach(p => { p.hidden = !(f === 'all' || (f === 'selected' ? p.dataset.sel === '1' : p.dataset.topic === f)); });
      document.querySelectorAll('.yg').forEach(g => { g.hidden = !g.querySelector('.pub:not([hidden])'); });
    }));
  }

  /* The hero's score: a toy discrete diffusion over a phrase graph (notes = nodes, slurs = edges). Every note
     starts as noise and settles at its own step; the structural 3-2-1 notes settle first. */
  function runScore() {
    const fig = document.getElementById('score');
    if (!fig) return;
    const svg = fig.querySelector('svg'), stepEl = document.getElementById('sc-step'), noteEl = document.getElementById('sc-note');
    const T = 36, DT = 58, H = 166, BEAM = 36;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const y = s => 124 - s * 6;                     // staff step -> y; s = 0 is the bottom line, 8 the top
    const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    let W = 0, N = 0, ph = null, k = 0, timer = 0, xs = [];

    function phrase(nn) {
      const s = [7]; let cur = 7;                   // open on scale degree 3 (E5)
      for (let i = 1; i < nn - 2; i++) {
        const pull = cur > 8 ? -1 : cur < 3 ? 1 : 0;
        const step = [-2, -1, -1, 0, 1, 1, 2][rnd(0, 6)] + pull;
        cur = Math.max(1, Math.min(9, cur + step)); s.push(cur);
      }
      if (Math.abs(s[nn - 3] - 6) > 1) s[nn - 3] = s[nn - 4] >= 6 ? 7 : 5;   // step into degree 2
      s.push(6, 5);                                 // close 2 -> 1 (D5, C5)
      const slurs = [];                             // join repeated pitches a few notes apart
      for (let i = 0; i < nn - 2 && slurs.length < 3;) {
        let j = i + 2; while (j <= Math.min(i + 6, nn - 1) && s[j] !== s[i]) j++;
        if (j <= Math.min(i + 6, nn - 1)) { slurs.push([i, j]); i = j; } else i++;
      }
      const str = [0, nn - 2, nn - 1];
      const lock = s.map((_, i) => str.includes(i) ? rnd(Math.round(T * .3), Math.round(T * .55)) : rnd(Math.round(T * .35), T));
      lock[rnd(1, nn - 3)] = T;
      return { s, slurs, str, lock, noise: s.map(() => rnd(-3, 11)), fake: [] };
    }

    function layout() {
      W = Math.round(svg.getBoundingClientRect().width);
      const nn = Math.max(8, Math.min(14, Math.round((W - 40) / 48)));
      if (nn !== N || !ph) { N = nn; ph = phrase(N); k = reduce ? T : k; }
      const X0 = 16, X1 = W - 16;
      xs = ph.s.map((_, i) => X0 + 24 + i * (X1 - X0 - 48) / (N - 1));
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      let h = [0, 2, 4, 6, 8].map(l => `<path class="st" d="M${X0} ${y(l)}H${X1}"/>`).join('')
        + `<path class="st" d="M${X1 - 4} ${y(8)}V${y(0)}"/><path class="st" d="M${X1} ${y(8)}V${y(0)}" stroke-width="3"/>`;
      h += '<g class="fake"></g>';
      h += ph.slurs.map(([i, j], q) => `<path class="sl fx" data-q="${q}" d="${slur(i, j)}"/>`).join('');
      h += ph.str.map((i, q) => `<path class="sm fx" data-s="${q}" d="M${xs[i] + 5.4} ${y(ph.s[i]) - 1.5}V${BEAM}"/>`).join('');
      h += `<path class="bm fx" d="M${xs[ph.str[0]] + 5.4} ${BEAM + 1.8}H${xs[ph.str[2]] + 5.4}" stroke-width="3.6"/>`;
      h += ph.str.map((i, q) => { const x = xs[i] + 5.4; return `<g class="fx dg"><text x="${x}" y="${BEAM - 8}" text-anchor="middle">${3 - q}</text><path d="M${x - 3.2} ${BEAM - 22}l3.2-3.4 3.2 3.4"/></g>`; }).join('');
      h += '<g class="notes"></g>';
      svg.innerHTML = h;
      draw();
    }

    function slur(i, j, fake) {
      const s1 = fake ? ph.noise[i] : ph.s[i], s2 = fake ? ph.noise[j] : ph.s[j];
      const y1 = y(s1) + 7, y2 = y(s2) + 7, yc = Math.min(H - 6, Math.max(y1, y2) + 10 + (j - i) * 2.2);
      return `M${xs[i] + 2} ${y1}C${xs[i] + 2} ${yc} ${xs[j] - 2} ${yc} ${xs[j] - 2} ${y2}`;
    }

    function draw() {
      const done = i => k >= ph.lock[i];
      let notes = '';
      ph.s.forEach((s0, i) => {
        const s = done(i) ? s0 : ph.noise[i], x = xs[i], yy = y(s);
        for (let l = -2; l >= s; l -= 2) notes += `<path class="lg" d="M${x - 10} ${y(l)}h20"/>`;
        for (let l = 10; l <= s; l += 2) notes += `<path class="lg" d="M${x - 10} ${y(l)}h20"/>`;
        notes += `<ellipse class="nh${done(i) ? (ph.str.includes(i) ? ' s' : '') : ' u'}" cx="${x}" cy="${yy}" rx="6.3" ry="4.5" transform="rotate(-20 ${x} ${yy})"/>`;
      });
      svg.querySelector('.notes').innerHTML = notes;
      svg.querySelector('.fake').innerHTML = ph.fake.filter(([i, j]) => !done(i) && !done(j)).map(([i, j]) => `<path class="sl x" d="${slur(i, j, true)}"/>`).join('');
      svg.querySelectorAll('.sl.fx').forEach(el => { const [i, j] = ph.slurs[el.dataset.q]; el.classList.toggle('on', done(i) && done(j)); });
      svg.querySelectorAll('.sm').forEach(el => el.classList.toggle('on', done(ph.str[el.dataset.s])));
      const all = ph.str.every(done);
      svg.querySelectorAll('.bm, .dg').forEach(el => el.classList.toggle('on', all));
      const settled = ph.s.filter((_, i) => done(i)).length;
      stepEl.textContent = `step ${k} / ${T}`;
      noteEl.textContent = settled === N ? `all ${N} notes settled` : `${settled} of ${N} notes settled`;
    }

    function tick() {
      k++;
      ph.s.forEach((_, i) => { if (k < ph.lock[i] && Math.random() < .4) ph.noise[i] = rnd(-3, 11); });
      const open = ph.s.map((_, i) => i).filter(i => k < ph.lock[i]);
      if (k < T * .75 && open.length > 1 && Math.random() < .35) {      // spurious edges flicker while noisy
        ph.fake = [];
        for (let q = 0; q < 2; q++) { const a = open[rnd(0, open.length - 1)], b = open[rnd(0, open.length - 1)]; if (Math.abs(a - b) >= 2) ph.fake.push([Math.min(a, b), Math.max(a, b)]); }
      } else if (k >= T * .75) ph.fake = [];
      draw();
      if (k < T) timer = setTimeout(tick, DT);
    }

    function resample() {
      clearTimeout(timer); ph = phrase(N); k = 0; layout();
      if (reduce) { k = T; ph.fake = []; draw(); } else timer = setTimeout(tick, 380);
    }

    new ResizeObserver(() => { if (Math.round(svg.getBoundingClientRect().width) !== W) layout(); }).observe(svg);
    svg.addEventListener('click', resample);
    document.getElementById('sc-again').addEventListener('click', resample);
    addEventListener('keydown', e => {
      if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest?.('input,textarea,select,[contenteditable]')) resample();
    });
    layout();
    if (reduce) { k = T; draw(); } else timer = setTimeout(tick, 600);
  }

  // Easter egg: the Konami code (up up down down left right left right B A) makes it rain cats.
  // With reduced motion the cats fade in and out where they are instead of falling.
  const KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a';
  const CATS = ['🐈', '🐈‍⬛', '🐱', '😺', '😸', '😻', '😹', '🙀', '😼'];
  let typed = [], raining = false;
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = /^Key[AB]$/.test(e.code) ? e.code.slice(3).toLowerCase() : e.key;   // B and A on any keyboard layout
    typed = [...typed, key].slice(-10);
    if (typed.join(' ') === KONAMI && !raining) { typed = []; rainCats(); }
  });
  function rainCats() {
    raining = true;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, rnd = (a, b) => a + Math.random() * (b - a);
    const sky = document.createElement('div');
    sky.className = 'cats';
    sky.setAttribute('aria-hidden', 'true');
    document.body.append(sky);
    const falls = Array.from({ length: calm ? 14 : 70 }, () => {
      const cat = document.createElement('span');
      cat.textContent = CATS[Math.floor(Math.random() * CATS.length)];
      cat.style.left = rnd(-2, 96) + 'vw';
      cat.style.fontSize = rnd(24, 58) + 'px';
      if (calm) cat.style.top = rnd(5, 85) + 'vh';
      sky.append(cat);
      const delay = rnd(0, calm ? 1200 : 3200);
      return (calm
        ? cat.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 2600, delay, fill: 'both' })
        : cat.animate([{ transform: 'translateY(0) rotate(0deg)' },
            { transform: `translate(${rnd(-60, 60)}px, calc(100vh + 160px)) rotate(${rnd(-300, 300)}deg)` }],
            { duration: rnd(2600, 5200), delay, easing: 'cubic-bezier(.35,0,.75,1)', fill: 'both' })).finished;
    });
    Promise.all(falls).finally(() => { sky.remove(); raining = false; });
  }

  // Easter egg: while the cat peeks over the portrait (hover it for 1.5 s; style.css), click the cat or the photo. It
  // ducks back behind the photo, then the whole cat jumps out, walks along the name, hops down to the rule under the
  // contact links, walks to its end and leaps off the page. That cat is drawn in the page, hidden (.strays; render.js).
  // With reduced motion it only shows up, on the name and then on the rule, for a moment each.
  const pic = document.querySelector('.pic'), strays = document.querySelector('.strays');
  if (pic && strays) {
    const img = pic.querySelector('img'), head = pic.querySelector('.pk-head');
    const peeking = () => {
      const h = head.getBoundingClientRect(), i = img.getBoundingClientRect();
      return +getComputedStyle(head).opacity > .5 && i.top - h.top > h.height * .45;
    };
    let busy = false;
    const release = () => {
      if (busy || !peeking()) return;
      busy = true;
      pic.classList.add('away');                       // the peeking cat ducks
      stray().catch(() => {}).finally(() => {
        strays.hidden = true;
        strays.querySelectorAll('.stray, .stray > svg').forEach(el => el.getAnimations().forEach(a => a.cancel()));
        busy = false;
        const back = () => pic.classList.remove('away');   // it may peek again once the pointer has left the photo
        if (pic.matches(':hover')) pic.addEventListener('pointerleave', back, { once: true }); else back();
      });
    };
    img.addEventListener('click', release);
    head.addEventListener('click', release);
  }

  async function stray() {
    const cat = strays.firstElementChild, art = cat.firstElementChild, img = pic.querySelector('img');
    const h1 = document.querySelector('.hero h1'), rule = document.querySelector('.hero .rule');
    const range = document.createRange();
    range.selectNodeContents(h1);
    const rects = [...range.getClientRects()].filter(r => r.width > 0);
    if (!rects.length) return;
    const sx = scrollX, sy = scrollY, cs = getComputedStyle(h1), fs = parseFloat(cs.fontSize);
    // Walk on the name's first line, level with the tops of its tallest letters (the canvas measures where they reach)
    const line = rects.filter(r => Math.abs(r.top - rects[0].top) < fs / 2);
    const nameL = Math.min(...line.map(r => r.left)) + sx, nameR = Math.max(...line.map(r => r.right)) + sx;
    const pen = document.createElement('canvas').getContext('2d');
    pen.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = pen.measureText(h1.textContent.trim()), ink = m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
    const w = Math.round(Math.max(38, Math.min(78, fs * 1.4))), h = w * .7;   // the drawing is 120 x 84
    const speed = w * 1.45, g = w * 16;                                      // walking pace (px/s) and gravity (px/s²)
    const photo = img.getBoundingClientRect(), spot = pic.querySelector('.peek').getBoundingClientRect();
    const roof = barEl.getBoundingClientRect().bottom + sy + h * .2;         // jumps stay under the sticky bar

    // The stops: behind the photo where the head was (A), along the name (B to C), along the rule (D to E) if it
    // reaches past the name, and just past the window's right edge (F). Points are the cat's top left, page coordinates.
    const A = { x: spot.left + sx + (spot.width - w) / 2, y: photo.top + sy + 4 };
    const nameY = rects[0].top + sy + (ink >= 0 ? ink : fs * .2) - h + 1;
    const B = { x: nameL + w * .05, y: nameY }, C = { x: Math.max(nameL + w * .05, nameR - w * .95), y: nameY };
    let D = null, E = null;
    if (rule) {
      const r = rule.getBoundingClientRect(), end = r.right + sx - w * .95;
      // The contact links sit just above the rule, where the cat would cover them: it lands past their last word
      let clear = 0;
      const words = document.createTreeWalker(document.querySelector('.hero .meta'), NodeFilter.SHOW_TEXT);
      for (let n; (n = words.nextNode());) {
        const q = document.createRange();
        q.selectNodeContents(n);
        for (const b of q.getClientRects()) if (b.width > 1 && b.bottom > r.top - h && b.top < r.top) clear = Math.max(clear, b.right + sx + w * .1);
      }
      if (end > C.x + w * .5) {
        E = { x: end, y: r.top + sy - h + 1.5 };
        D = { x: Math.min(end, Math.max(C.x + Math.min(w * 1.2, (end - C.x) * .4), clear)), y: E.y };   // and short enough to walk a bit
      }
    }
    const last = E || C, F = { x: sx + document.documentElement.clientWidth + 4, y: last.y + h * 1.3 };

    const at = (x, y, a = 0) => ({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a.toFixed(2)}deg)` });
    const play = (el, frames, ms, easing = 'linear') => el.animate(frames, { duration: ms, easing, fill: 'forwards' }).finished;
    const pause = ms => cat.animate([], { duration: ms }).finished;   // a timer on the animations' clock
    const pose = p => { cat.className = p ? `stray ${p}` : 'stray'; };
    // A jump from P to Q along the parabola that peaks at height top, timed by gravity, the cat tilting along it:
    // crouch, stretch on the way up, reach down past the top, squash on landing.
    const jump = async (P, Q, top, land = true) => {
      top = Math.min(top, P.y, Q.y);
      const p = Math.sqrt(P.y - top), s = p + Math.sqrt(Q.y - top), dx = Q.x - P.x;
      const ms = 1000 * (Math.sqrt(2 * (P.y - top) / g) + Math.sqrt(2 * (Q.y - top) / g)) || 300;
      const path = Array.from({ length: 31 }, (_, i) => {
        const t = i / 30, tilt = Math.atan2(2 * s * (s * t - p), Math.abs(dx) || 1) * 180 / Math.PI * .55;
        return at(P.x + dx * t, P.y - 2 * p * s * t + s * s * t * t, Math.max(-30, Math.min(30, tilt)));
      });
      pose('crouch');
      await play(art, [{ transform: 'none' }, { transform: 'scale(1.06,.84)' }], 150, 'ease-out');
      pose('leap');
      play(art, [{ transform: 'scale(1.06,.84)' }, { transform: 'scale(.93,1.09)', offset: .18 }, { transform: 'none', offset: .5 },
        { transform: 'scale(.97,1.03)', offset: .9 }, { transform: 'none' }], ms);
      pause(ms * p / s).then(() => pose('fall'), () => {});
      await play(cat, path, ms);
      if (!land) return;
      pose('');
      await play(art, [{ transform: 'none' }, { transform: 'scale(1.1,.82)', offset: .3 }, { transform: 'scale(.97,1.04)', offset: .7 }, { transform: 'none' }], 280, 'ease-out');
    };
    const walk = async (P, Q) => {
      if (Q.x - P.x < 4) return;
      pose('walk');
      await play(cat, [at(P.x, P.y), at(Q.x, Q.y)], (Q.x - P.x) / speed * 1000);
      pose('');
    };

    strays.style.height = Math.ceil(Math.max(photo.bottom + sy, last.y, F.y) + h * 2) + 'px';
    cat.style.width = w + 'px';
    cat.style.transform = at(A.x, A.y).transform;
    pose('');
    strays.hidden = false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const P of D ? [{ x: (B.x + C.x) / 2, y: B.y }, { x: (D.x + E.x) / 2, y: E.y }] : [{ x: (B.x + C.x) / 2, y: B.y }]) {
        const still = at(P.x, P.y);
        await play(cat, [{ ...still, opacity: 0 }, { ...still, opacity: 1, offset: .15 }, { ...still, opacity: 1, offset: .85 }, { ...still, opacity: 0 }], 1800);
      }
      return;
    }
    await pause(200);                                                         // the head is ducking
    await jump(A, B, Math.max(roof, Math.min(B.y - h * .8, photo.top + sy - h * .6)));
    await walk(B, C);
    if (D) {
      await jump(C, D, Math.max(roof, C.y - h * .35));
      await walk(D, E);
    }
    await jump(last, F, Math.max(roof, last.y - h * .9), false);
  }
})();
