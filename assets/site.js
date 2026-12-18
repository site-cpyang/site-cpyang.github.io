/* Behaviour for the pre-rendered pages: expand/collapse buttons, links to an entry, the theme toggle, the top bar,
   the publication filters, and the home page's animated score. The pages work without it. */
(() => {
  const page = document.body.dataset.page, root = document.documentElement;
  const ME = document.currentScript ? document.currentScript.src : '';   // to load assets/cat.js from beside this file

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
  // contact links and sniffs the LinkedIn link. Then it sits on the rule and grooms, on and on: it licks a paw and
  // washes its face, scratches behind an ear, rolls on its back, yawns, or gets up for a stretch. Hover it to pet it;
  // click it and it leaps off the page. Both cats are drawn by assets/cat.js (an ink-painted calico on a procedural
  // rig), loaded the first time the photo is hovered. With reduced motion the cats keep still: the stray one only shows
  // up, on the name for a moment and then sitting on the rule.
  const pic = document.querySelector('.pic'), strays = document.querySelector('.strays');
  let rigP = null;
  const loadRig = () => rigP || (rigP = new Promise((ok, fail) => {
    if (window.CatRig) return ok(window.CatRig);
    const s = document.createElement('script');
    s.src = new URL('cat.js' + (ME.match(/\?v=\w+/) || [''])[0], ME || location.href).href;
    s.onload = () => (window.CatRig ? ok(window.CatRig) : fail(new Error('no rig')));
    s.onerror = fail;
    document.head.append(s);
  }));
  // A player for the rig's clips ({ dur, blend, pose(t) }): each one blends in from where the last one left off, and a
  // cut blends from wherever the cat is now. play() resolves true once its clips have run, false if they were cut.
  const player = R => {
    let cur = null, t = 0, from = null, q = [], waits = [];
    const ease = k => (k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
    const settle = ok => { const w = waits; waits = []; w.forEach(f => f(ok)); };
    const pose = () => {
      let p = cur.pose(Math.min(t, cur.dur));
      if (from && t < cur.blend) p = R.mix(from, p, ease(t / cur.blend));
      return p;
    };
    return {
      get clip() { return cur; },
      pose,
      step(dt) {
        t += dt;
        while (t >= cur.dur && q.length) { from = cur.pose(cur.dur); t -= cur.dur; cur = q.shift(); }
        if (t >= cur.dur && waits.length) settle(true);
      },
      play(clips, cut = false, blend = .35) {
        if (cut && cur) { from = pose(); settle(false); q = []; cur = clips.shift(); cur.blend = blend; t = 0; }
        else if (!cur) { cur = clips.shift(); t = 0; from = null; }
        q.push(...clips);
        return new Promise(f => waits.push(f));
      },
    };
  };
  // The cat's reach, in rig units from the hip: standing, back to the rump, on to the nose and up to the ears; sitting,
  // on to the whiskers
  const REAR = 11, NOSE = 48, TALL = 43, SIT_FWD = 36;

  if (pic && strays) {
    const img = pic.querySelector('img'), head = pic.querySelector('.pk-head');
    const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The peeking cat: a sitting cat behind the photo with only its head showing. While it is up it blinks, looks about
    // and tilts its head.
    let peekCat = null, peekRun = 0, peekStop = 0;
    const peekPose = R => {
      if (!peekCat) {
        peekCat = new R.Cat(head, 'sketch', { seed: 3 });
        const o = R.solve(R.sit(0, 0, 1)).headO;
        head.setAttribute('viewBox', `${(o.x - 11.5).toFixed(2)} ${(-o.y - 11.6).toFixed(2)} 27 23.22`);
      }
      const p = R.sit(0, 0, 1), t = performance.now() / 1000;
      p.eye.lx = .25;
      if (!still()) { p.head.ang = -.02 + .07 * Math.sin(t * 2.4); p.ears.near = .06 * Math.sin(t * 1.7); }
      return p;
    };
    const peekLoop = () => {
      loadRig().then(R => {
        clearTimeout(peekStop);
        if (peekRun) return;
        let last = performance.now(), first = true;
        const frame = now => {
          const dt = first ? 0 : Math.min(.05, (now - last) / 1000), p = peekPose(R);
          last = now; first = false;
          peekCat.draw(p, dt);
          peekRun = still() ? 0 : requestAnimationFrame(frame);
        };
        frame(last);
      }, () => {});
    };
    pic.addEventListener('pointerenter', peekLoop);
    pic.addEventListener('pointerleave', () => { peekStop = setTimeout(() => { cancelAnimationFrame(peekRun); peekRun = 0; }, 1200); });

    const peeking = () => {
      const h = head.getBoundingClientRect(), i = img.getBoundingClientRect();
      return +getComputedStyle(head).opacity > .5 && i.top - h.top > h.height * .45;
    };
    let busy = false;
    const release = () => {
      if (busy || !peeking()) return;
      busy = true;
      pic.classList.add('away');                       // the peeking cat ducks
      loadRig().then(stray).catch(e => console.error(e)).finally(() => {
        strays.hidden = true;
        strays.classList.remove('talk', 'up');
        strays.querySelectorAll('.pk-heart').forEach(el => el.remove());
        const svg = strays.querySelector('svg');
        svg.getAnimations().forEach(a => a.cancel());
        svg.replaceChildren();
        busy = false;
        const back = () => pic.classList.remove('away');   // it may peek again once the pointer has left the photo
        if (pic.matches(':hover')) pic.addEventListener('pointerleave', back, { once: true }); else back();
      });
    };
    img.addEventListener('click', release);
    head.addEventListener('click', release);
  }

  // Where the cat goes, in the rig's units (s page pixels each; x is the hip, y points up, so a point at page y is at
  // -y / s): from behind the photo where the head peeked (A), onto the name (B, along to C), down onto the rule under
  // the contact links past their last word (D), back to the LinkedIn link to sniff it (S, nose to the link's end), and
  // a little way on, where it sits (G). Where the link is back the way it came (on phones), it leaps from the name
  // straight to S. With no room on the rule it sits on the name.
  function measure() {
    const h1 = document.querySelector('.hero h1'), rule = document.querySelector('.hero .rule'), img = pic.querySelector('img');
    const range = document.createRange();
    range.selectNodeContents(h1);
    const rects = [...range.getClientRects()].filter(r => r.width > 0);
    if (!rects.length) return null;
    const sx = scrollX, sy = scrollY, cs = getComputedStyle(h1), fs = parseFloat(cs.fontSize), s = fs / 34;
    const X = px => px / s, Y = py => -py / s;
    // Walk on the name's first line, level with the tops of its tallest letters (the canvas measures where they reach)
    const line = rects.filter(r => Math.abs(r.top - rects[0].top) < fs / 2);
    const nameL = Math.min(...line.map(r => r.left)) + sx, nameR = Math.max(...line.map(r => r.right)) + sx;
    const pen = document.createElement('canvas').getContext('2d');
    pen.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const t = pen.measureText(h1.textContent.trim()), ink = t.fontBoundingBoxAscent - t.actualBoundingBoxAscent;
    const photo = img.getBoundingClientRect(), spot = pic.querySelector('.peek').getBoundingClientRect();
    const gName = Y(rects[0].top + sy + (ink >= 0 ? ink : fs * .2));
    const B = X(nameL) + REAR, C = Math.max(B, X(nameR) - NOSE);
    // it starts hidden behind the photo, its head under the spot where it peeked, low enough that its upright tail
    // (the tallest part of it, about 56 units) stays out of sight too, and far enough in that its tail, swung straight
    // back as it crouches to jump, does not show past the left edge
    const gA = Y(photo.top + sy) - 60;
    const A = Math.max(X(photo.left + sx) + REAR + 32, Math.min(X(photo.right + sx) - NOSE, X(spot.left + sx + spot.width / 2) - 38));
    const m = { s, A, gA, B, C, gName, D: null, gRule: null, S: null, nose: null, G: C, gG: gName,
      roof: Y(barEl.getBoundingClientRect().bottom + sy) - 4, bottom: photo.bottom + sy };
    if (rule) {
      const r = rule.getBoundingClientRect(), gRule = Y(r.top + sy), seatMax = X(r.right + sx) - SIT_FWD - 2, walkMax = X(r.right + sx) - NOSE;
      // The contact links sit just above the rule, where the cat would cover them: it lands past their last word
      let clear = 0;
      const words = document.createTreeWalker(document.querySelector('.hero .meta'), NodeFilter.SHOW_TEXT);
      for (let n; (n = words.nextNode());) {
        const q = document.createRange();
        q.selectNodeContents(n);
        for (const b of q.getClientRects()) if (b.width > 1 && b.bottom > r.top - TALL * s && b.top < r.top) clear = Math.max(clear, X(b.right + sx));
      }
      if (walkMax > C + 10) {
        Object.assign(m, { gRule, gG: gRule, D: Math.min(walkMax, Math.max(C + 20, clear + REAR + 4)) });
        m.G = Math.max(m.D, seatMax - 26);                // it sits out towards the right end of the rule,
        const hob = document.querySelector('.nav a[href*="hobbies"]'), hb = hob && hob.getBoundingClientRect();
        if (hb && hb.width && hb.bottom < r.top - 100) m.G = Math.min(seatMax, Math.max(m.D, X(hb.left + hb.width / 2 + sx) - 14));   // right under Hobbies in the bar (14: hip to the middle of a sitting cat)
        const li = document.querySelector('.hero .contact a[href*="linkedin."]');
        if (li) {
          const q = document.createRange();
          q.selectNodeContents(li);
          const b = [...q.getClientRects()].pop();
          if (b && b.bottom > r.top - TALL * s * .8) {      // the link is on the line just above the rule
            const L = X(b.right + sx);
            m.nose = { x: L + 1, y: Y((b.top + b.bottom) / 2 + sy) };
            m.S = L + 41;
            m.D = Math.min(walkMax, Math.max(m.D, L + 78));
            if (m.S < C - 10) m.D = m.S;               // the link is back the way it came: it turns and leaps straight to it
          }
        }
      }
    }
    // The second line, the top border of the section under the hero: clicked, the cat comes down to sit at its right end,
    // then walks to its left end; both seats face left, into the page. On the way down it stops on a ledge of the
    // birds' watermark (P), and on the way back up to the photo on a chip of the circuit's (Q).
    const sec = document.querySelector('.hero ~ .sec');
    if (sec) {
      const r = sec.getBoundingClientRect(), g2 = Y(r.top + sy);
      m.g2 = g2; m.R2 = X(r.right + sx) - 16; m.L2 = X(r.left + sx) + SIT_FWD + 6;
      if (m.L2 > m.R2 - 20) m.L2 = m.R2 - 20;
      m.P = perch(true, m.gG, g2, s, sx, sy, m.roof - TALL - 6);
      m.Q = perch(false, Y(photo.bottom + sy), g2, s, sx, sy);
    }
    return m;
  }
  // A ledge on a watermark for the cat to stand on, between two lines (rig units) if it can, else higher up as far as
  // \`top\`, with the whole cat on screen: on the
  // right, flat stretches of the birds' artwork (tile coordinates of the middle of the paws and the ground; the tile is
  // 420 x 2000, at the right edge, repeated from 90px down); on the left, the tops of the circuit's two chips (its tile is
  // 420 x 1400, at the left edge). Each margin shows as much of its tile as fits, fading out towards the text. Facing right on the right, left on the left, the paws are 13.2 units
  // ahead of the hip, the nose 48.
  const LEDGES_R = [[323, 299], [335, 298], [358, 295], [95, 1040], [322, 1240], [98, 1293]], LEDGES_L = [[150, 445, 66], [118, 1020, 56]];
  function perch(right, gHi, gLo, s, sx, sy, top = gHi - 25) {
    const cs = getComputedStyle(document.body, right ? '::after' : '::before');
    if (cs.display === 'none') return null;
    const w = parseFloat(cs.width), body = document.body.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    const tile = right ? 2000 : 1400, x0 = right ? body.right + sx - 420 : body.left + sx, edge = right ? body.right + sx : body.left + sx;
    let best = null;
    for (const [tx, ty, cw] of right ? LEDGES_R : LEDGES_L) {
      const px = x0 + tx;
      if (Math.abs(edge - px) + (cw || 40) / 2 > w * .85) continue;   // faded out, near the text
      if (right ? px + 34.8 * s > sx + vw - 4 : px - 34.8 * s < sx + 4) continue;
      for (let n = 0; n < 8; n++) {
        const g = -(90 + ty + n * tile) / s;
        if (g > top || g < gLo + 25) continue;         // above the lower line, and clear of the sticky bar
        const score = (g > gHi - 25 ? 1000 : 0) + Math.abs(g - (gHi + gLo) / 2);   // best between the two lines
        if (!best || score < best.score) best = { x: px / s + (right ? -13.2 : 13.2), g, score };
      }
    }
    return best;
  }

  async function stray(R) {
    let m = measure();
    if (!m) return;
    const svg = strays.querySelector('svg'), say = strays.querySelector('.pk-say');
    const fit = () => {                                // the layer reaches below the lowest place the cat goes
      const low = Math.min(m.gG, m.g2 ?? m.gG, m.P ? m.P.g : 0, m.Q ? m.Q.g : 0);
      const w = strays.clientWidth || document.documentElement.clientWidth, h = Math.ceil(Math.max(m.bottom, -low * m.s) + 80 * m.s);
      strays.style.height = h + 'px';
      svg.setAttribute('width', w); svg.setAttribute('height', h);
      svg.setAttribute('viewBox', `0 0 ${(w / m.s).toFixed(2)} ${(h / m.s).toFixed(2)}`);
    };
    fit();
    const cat = new R.Cat(svg, 'sketch', { seed: 5 });
    let S = new R.Script(m.A, m.gA, m.B >= m.A ? 1 : -1);
    const take = f => { const n = S.clips.length; f(); return S.clips.slice(n); };
    let words = '', pose = null;
    const place = p => {                               // the bubble over its head
      const sk = R.solve(p), hx = p.x + (sk.headO.x - p.x) * p.face;
      say.style.left = (hx * m.s).toFixed(1) + 'px';
      say.style.top = (-(sk.headO.y + 13) * m.s).toFixed(1) + 'px';
    };
    const talk = (w, p = pose) => { words = w; if (w) { say.textContent = w; if (p) place(p); } strays.classList.toggle('talk', !!w); };
    strays.hidden = false;
    // Its seats, in turn: the end of the rule under the contact links, then the right and left ends of the second line
    const seats = () => [{ x: m.G, g: m.gG, face: 1 }].concat(m.g2 != null ? [{ x: m.R2, g: m.g2, face: -1 }, { x: m.L2, g: m.g2, face: -1 }] : []);
    const clicked = () => new Promise(r => cat.root.addEventListener('click', r, { once: true }));

    // Reduced motion: still pictures that fade in and out
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const fade = (a, b, ms) => svg.animate([{ opacity: a }, { opacity: b }], { duration: ms, fill: 'forwards' }).finished;
      cat.draw(R.stand((m.B + m.C) / 2, m.gName, 1), 0);
      await svg.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 1800, fill: 'forwards' }).finished;
      cat.root.classList.add('idle');
      for (let i = 0; ; i++) {
        const st = seats()[i];
        if (!st) break;
        const seat = R.sit(st.x, st.g, st.face), purring = new R.Script(st.x, st.g, st.face).pet(3).clips[0].pose(1.5);
        const on = () => { cat.draw(purring, 0); talk('prrr', purring); }, off = () => { cat.draw(seat, 0); talk(''); };
        cat.draw(seat, 0);
        await fade(0, 1, 400);
        cat.root.addEventListener('pointerenter', on);
        cat.root.addEventListener('pointerleave', off);
        await clicked();
        cat.root.removeEventListener('pointerenter', on);
        cat.root.removeEventListener('pointerleave', off);
        talk('');
        await fade(1, 0, 300);
      }
      return;
    }

    // The frame loop
    const P = player(R);
    let last = performance.now(), raf = 0, done = false, isUp = false;
    const frame = now => {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      P.step(dt);
      pose = P.pose();
      // over the name it is drawn above the sticky bar, so the bar does not clip its tail (and only there: elsewhere it
      // must stay behind the photo)
      const up = pose.y > m.gName + 10 && pose.x > m.B - 20;
      if (up !== isUp) strays.classList.toggle('up', isUp = up);
      cat.draw(pose, dt);
      if (words) place(pose);
      if (!done) raf = requestAnimationFrame(frame);
    };
    // jumps stay under the sticky bar: the arc's height above the higher end, at most
    const arc = (g0, g1, want) => Math.max(1, Math.min(want, m.roof - TALL - Math.max(g0 + 23, g1 + 21.5)));
    const go = f => P.play(take(f));
    P.play(take(() => S.idle(.25)));                   // the head is ducking
    pose = P.pose();
    cat.draw(pose, 0);
    raf = requestAnimationFrame(frame);

    // Out from behind the photo, along the name, down to the rule, a sniff, and a seat
    await go(() => S.jump(m.B, m.gName, { arc: arc(m.gA, m.gName, 9) }));
    if (S.face < 0) await go(() => S.turn());
    await go(() => { S.idle(.15); S.walk(m.C); });
    if (m.D != null) {
      const back = m.D === m.S;
      if (back) await go(() => S.turn());
      await go(() => S.jump(m.D, m.gRule, { arc: arc(m.gName, m.gRule, 5) }));
      if (m.S != null) {
        if (!back) await go(() => { S.idle(.2); S.turn(); S.walk(m.S, { speed: 40 }); });
        const sniff = take(() => S.sniff(m.nose, 3.2));
        const sniffing = P.play(sniff);
        setTimeout(() => talk('sniff sniff'), 300);
        await sniffing;
        talk('');
        await go(() => S.turn());
      }
    }
    if (Math.abs(S.x - (m.G + 4)) > 1) await go(() => S.walk(m.G + 4, { speed: 40 }));   // sitting down shifts it back 4
    if (S.face < 0) await go(() => S.turn());
    await go(() => S.sitDown());

    // At each seat it grooms until it is clicked: a pause, then something new each time. Petting it makes it shut its
    // eyes, lift its chin into the hand and purr (with hearts); it starts nothing new while petted.
    let stop = 0, gone = false, petted = false, purring = false, queued = false, endPet = () => {}, petDone = null;
    const kind = (clips, k) => { clips.forEach(c => (c.kind = k)); return clips; };
    const heart = () => {
      const el = document.createElement('i'), sk = R.solve(pose), end = () => el.remove();
      const hx = (pose.x + (sk.headO.x - pose.x) * pose.face) * m.s, hy = -(sk.headO.y + 8) * m.s;
      el.className = 'pk-heart';
      el.style.left = (hx + (Math.random() - .3) * 10 * m.s).toFixed(1) + 'px';
      el.style.top = hy.toFixed(1) + 'px';
      strays.append(el);
      el.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 1, offset: .2 },
        { transform: `translate(${((Math.random() - .5) * 12 * m.s).toFixed(1)}px,${(-28 * m.s).toFixed(1)}px) scale(1)`, opacity: 0 }],
      { duration: 1400, easing: 'ease-out' }).finished.then(end, end);
    };
    const purr = async () => {                         // a heart now and then while petted
      if (purring) return;
      purring = true;
      while (petted && !gone) { heart(); await new Promise(r => setTimeout(r, 650)); }
      purring = false;
    };
    const busyKinds = new Set(['roll', 'stretch', 'stand', 'sitDown']);   // things it finishes before it is petted
    const startPet = () => {
      if (P.clip.kind === 'pet') return;
      P.play(kind(take(() => S.pet(3600)), 'pet'), true, .3);
      talk('prrr');
      purr();
    };
    const enter = () => {
      if (gone || petted) return;
      petted = true;
      petDone = new Promise(r => (endPet = r));
      if (!busyKinds.has(P.clip.kind)) startPet();
    };
    const leave = () => {
      if (!petted) return;
      petted = false;
      talk('');
      if (!gone && P.clip.kind === 'pet') P.play(take(() => S.idle(.6)), true, .35);
      endPet();
    };
    const groom = async () => {
      const acts = ['lick', 'scratch', 'roll', 'yawn', 'stretch'];
      let prev = '';
      while (!gone) {
        if (petted) { startPet(); await petDone; continue; }
        if (!await go(() => S.idle(1.6 + Math.random() * 2.2)) || gone || petted) continue;
        const pool = acts.filter(a => a !== prev), next = pool[Math.random() * pool.length | 0];
        prev = next;
        if (next === 'stretch') {                       // up on its feet for a stretch, and back down
          if (!await P.play(kind(take(() => S.standUp()), 'stand'))) continue;
          if (!await P.play(kind(take(() => { S.idle(.25); S.stretch(); S.idle(.2); }), 'stretch'))) continue;
          await P.play(kind(take(() => S.sitDown()), 'sitDown'));
        } else await P.play(kind(take(() => S[next]()), next));
      }
    };
    const resize = () => {                             // it keeps its seat when the layout changes
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const n = measure();
        if (gone || !n) return;
        m = n;
        fit();
        const st = seats()[Math.min(stop, seats().length - 1)];
        S = new R.Script(st.x, st.g, st.face);
        S.posture = 'sit';
        cat.reset();
        P.play(take(() => S.idle(1)), true, 0);
      });
    };
    // Sits and grooms till clicked; resolves with the grooming loop, which ends once the next move cuts in
    const sitTight = async () => {
      gone = false;
      cat.root.classList.add('idle');
      cat.root.addEventListener('pointerenter', enter);
      cat.root.addEventListener('pointerleave', leave);
      addEventListener('resize', resize);
      const grooming = groom();
      await clicked();
      gone = true;
      removeEventListener('resize', resize);
      cat.root.removeEventListener('pointerenter', enter);
      cat.root.removeEventListener('pointerleave', leave);
      cat.root.classList.remove('idle');
      petted = false;
      endPet();
      talk('');
      return grooming;
    };
    const move = async f => {                          // up on its feet, then the moves f pushes, cutting the grooming
      const grooming = await sitTight();
      const standing = S.posture === 'stand';
      await Promise.all([P.play(take(() => { if (!standing) S.standUp(); S.idle(.15); f(); }), true, .3), grooming]);
    };
    const hop = (x, g, want) => {                      // a jump, turning first if it faces away
      if (Math.sign(x - S.x) === -S.face && Math.abs(x - S.x) > 2) { S.turn(); S.idle(.12); }
      S.jump(x, g, { arc: arc(S.g, g, Math.max(want, Math.abs(x - S.x) * .28)) });   // a long leap goes high, for a natural time in the air
    };
    const settle = face => { if (S.face !== face) { S.idle(.15); S.turn(); } S.sitDown(); };

    if (m.g2 != null) {
      // First click: onto the birds' watermark, and off it down to the right end of the second line
      await move(() => {
        if (m.P) { hop(m.P.x, m.P.g, 8); S.idle(.5); }
        m.R2 = Math.max(m.L2 + 20, Math.min(m.R2, S.x - 34));   // a jump needs some way to go across, not straight down
        hop(m.R2 + 4, m.g2, 6);
        settle(-1);
      });
      stop = 1;
      // Second: along the line to its left end
      await move(() => { S.walk(m.L2 + 4, { speed: 56 }); settle(-1); });
      stop = 2;
      // Third: onto the circuit's watermark, and up, back behind the photo
      await move(() => {
        if (m.Q) { hop(m.Q.x, m.Q.g, 8); S.idle(.5); }
        hop(m.A, m.gA, 9);
      });
    } else {                                           // (no second line: a leap off the right edge of the page)
      await move(() => S.leapOff((scrollX + document.documentElement.clientWidth) / m.s + 90, m.gG - 50, { arc: arc(m.gG, m.gG, 8) }));
    }
    done = true;
    cancelAnimationFrame(raf);
  }
})();
