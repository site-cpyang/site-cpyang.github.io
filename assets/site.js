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

  // Theme: follows the system unless chosen with the button; the choice is remembered (see the <head> script). While a
  // vibe is on (below), a double click on the button ends the vibe instead, so a click there waits a moment for a second.
  const mq = matchMedia('(prefers-color-scheme: dark)'), themeBtn = document.querySelector('.theme');
  const isDark = () => (root.dataset.theme || (mq.matches ? 'dark' : 'light')) === 'dark';
  const syncTheme = () => themeBtn.setAttribute('aria-pressed', String(isDark()));
  const flipTheme = () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* storage blocked: lasts for this page only */ }
    syncTheme();
  };
  let flipLater = 0, held = false;
  themeBtn.addEventListener('click', e => {
    if (held) { held = false; return; }                // (the press and hold that opened the vibes)
    if (!vibe.now || !e.detail) { flipTheme(); return; }   // (from the keyboard, detail is 0)
    clearTimeout(flipLater);
    if (e.detail === 1) flipLater = setTimeout(flipTheme, 300);
  });
  themeBtn.addEventListener('dblclick', () => { if (vibe.now) { clearTimeout(flipLater); setVibe(null); } });
  mq.addEventListener('change', syncTheme);
  syncTheme();

  /* Vibes. Hover the theme button (or focus it; on a touch screen, press and hold it) and three more fan out from it.
     Elegance: Bach's Air on the G string (the U.S. Air Force Strings' recording, a public-domain work of the U.S.
     government) and top hats on the cats. Melancholy: ginkgo leaves falling, and 哭砂 as Zhou Shen sang it with Chen
     Hongyu, in YouTube's own player (it is not ours to host). Buli (a party, in Hungarian): the lights go down, a mirror
     ball turns, and Jolly's Bulikirály (Ciki Ciki Bam Bam) plays, in YouTube's player too; the cats dance to it in
     sunglasses, and the portrait wears a pair. The same one again, the close button on its card, or a double click on
     the theme button ends it. */
  const clock = () => performance.now() / 500;          // two beats a second, with no music to keep time by
  const vibe = { now: null, beat: clock, level: () => 1, subs: new Set() };   // level: how much the music is going, 0 to 1
  const onVibe = f => { vibe.subs.add(f); return () => vibe.subs.delete(f); };
  const dress = v => (v === 'elegance' ? 'hat' : v === 'buli' ? 'shades' : null);   // what the cats wear for it
  const vibeWrap = themeBtn.parentElement, vibeBtns = [...vibeWrap.querySelectorAll('.vibes button')];
  const setVibe = v => {
    if (v === vibe.now) v = null;                       // the same one again: back to normal
    const was = vibe.now;
    vibe.now = v;
    if (v) root.dataset.vibe = v; else delete root.dataset.vibe;
    vibeBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vibe === v)));
    vibe.subs.forEach(f => { try { f(v, was); } catch (e) { console.error(e); } });
  };
  // The fan opens while the pointer is on the button or the fan (after a moment, and it closes a moment after the
  // pointer leaves), or while the keyboard is on them; on a touch screen a press and hold opens it, a touch elsewhere
  // closes it, and so does picking one
  let openT = 0, shutT = 0, holdT = 0, byTouch = false;
  const fan = on => { clearTimeout(openT); clearTimeout(shutT); vibeWrap.classList.toggle('open', on); };
  vibeWrap.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(shutT); openT = setTimeout(fan, 120, true); } });
  vibeWrap.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(openT); shutT = setTimeout(fan, 380, false); } });
  let shy = false;                                     // (focus put back on the button by Escape: the fan stays shut)
  themeBtn.addEventListener('focus', () => { if (!shy && themeBtn.matches(':focus-visible')) fan(true); });
  vibeWrap.addEventListener('focusout', e => { if (!vibeWrap.contains(e.relatedTarget)) fan(false); });
  vibeWrap.addEventListener('keydown', e => {
    if (e.key === 'Escape' && vibeWrap.classList.contains('open')) { shy = true; themeBtn.focus(); shy = false; fan(false); }
    else if (e.key === 'ArrowDown' && e.target === themeBtn) { e.preventDefault(); fan(true); vibeBtns[0].focus(); }
  });
  themeBtn.addEventListener('pointerdown', e => {
    held = false;
    if (e.pointerType !== 'mouse') holdT = setTimeout(() => { held = true; fan(true); }, 450);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) themeBtn.addEventListener(ev, () => clearTimeout(holdT));
  themeBtn.addEventListener('contextmenu', e => { if (held) e.preventDefault(); });
  document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !vibeWrap.contains(e.target)) fan(false); });
  vibeBtns.forEach(b => {
    b.addEventListener('pointerdown', e => { byTouch = e.pointerType !== 'mouse'; });
    b.addEventListener('click', () => { setVibe(b.dataset.vibe); if (byTouch) shutT = setTimeout(fan, 700, false); });
  });

  // What each vibe brings on (each piece has a stop()); the cats see to their own hats, glasses and dancing (stray())
  const STAGES = {
    elegance: () => [playAir(), card('Air on the G String', [['J. S. Bach'], ['played by the U.S. Air Force Strings']]), photoHat()],
    melancholy: () => [card(['哭砂 (Live)', 'zh-Hans'], [[['周深', 'zh-Hans'], ' and ', ['陈鸿宇', 'zh-Hans'], ', on YouTube']], youTube('E7IafyKpFZU', '哭砂 (Live), sung by Zhou Shen and Chen Hongyu, on YouTube')), leaves()],
    buli: () => {
      const f = youTube(BAM.id, 'Bulikirály (Ciki Ciki Bam Bam), by Jolly, on YouTube', true, BAM.from);
      return [card('Ciki Ciki Bam Bam', [[['Bulikirály', 'hu'], ' · Jolly, on YouTube']], f), groove(f), discoLights(), photoShades()];
    },
  };
  let stage = null;
  onVibe(v => {
    if (stage) stage.forEach(s => s && s.stop());
    stage = v ? STAGES[v]() : null;
  });
  // The card at the bottom left: what is playing, and a button that ends the vibe. lines: each one a list of parts, as
  // title is one: text, or [text, lang]. (A line is never broken: keep it short.)
  const card = (title, lines, media) => {
    const c = document.createElement('aside'), p = document.createElement('p'), b = document.createElement('b'), x = document.createElement('button');
    const part = (el, t) => { if (Array.isArray(t)) { const s = document.createElement('span'); s.lang = t[1]; s.textContent = t[0]; el.append(s); } else el.append(t); };
    c.className = 'np';
    c.setAttribute('aria-label', 'Now playing');
    part(b, title);
    p.append(b);
    for (const ln of lines) { const s = document.createElement('span'); s.className = 'ln'; ln.forEach(t => part(s, t)); p.append(s); }
    x.type = 'button'; x.className = 'np-x'; x.textContent = '×'; x.setAttribute('aria-label', 'Stop');
    x.addEventListener('click', () => setVibe(null));
    c.append(x, p);
    if (media) c.append(media);
    document.body.append(c);
    return { stop: () => { c.classList.add('out'); setTimeout(() => c.remove(), 260); } };
  };
  // YouTube's player (it must be seen, at 200px square or more). api: to read its clock, through YouTube's IFrame API
  // (see groove); start: where to start, in seconds.
  const youTube = (id, title, api, start) => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&loop=1&playlist=${id}&playsinline=1&rel=0`
      + (api ? `&enablejsapi=1&origin=${encodeURIComponent(location.origin)}` : '') + (start ? `&start=${Math.floor(start)}` : '');
    f.title = title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.width = f.height = 200;
    return f;
  };
  // Elegance: the Air (assets/air.mp3, from Wikimedia Commons' "Air.ogg"), fading in, round and round
  const ramp = (a, to, secs) => new Promise(done => {   // an <audio>'s volume, from where it is to `to`
    const from = a.volume, t0 = performance.now(), iv = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / (secs * 1000));
      a.volume = from + (to - from) * k;
      if (k === 1) { clearInterval(iv); done(); }
    }, 30);
  });
  const playAir = () => {
    const a = new Audio(new URL('air.mp3', ME || location.href).href);
    a.loop = true;
    a.volume = 0;
    a.play().then(() => ramp(a, .8, 1.5), () => {});
    return { stop: () => ramp(a, 0, .6).then(() => { a.pause(); a.removeAttribute('src'); a.load(); }) };
  };
  // Melancholy: ginkgo leaves, gold fans with a notch, each falling at its own pace, swaying, turning and fluttering
  // over as it goes. Each is a little drawing moved by the browser's own animations, which run apart from the page (on
  // the compositor), so they stay smooth; the first ones are already on their way down. With reduced motion a few lie
  // still in the bottom corners of the window.
  const LEAF = c => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='-.9 -1.15 1.8 1.65'><path d='M0 0C-.24-.1-.66-.42-.86-.74C-.62-1.02-.3-1.1-.06-1.02L0-.66L.06-1.02C.3-1.1.62-1.02.86-.74C.66-.42.24-.1 0 0Z' fill='${c}'/><path d='M0 0L-.6-.82M0 0L-.32-.98M0 0L.32-.98M0 0L.6-.82M0 0C.01.16.04.3.09.44' fill='none' stroke='#a9761a' stroke-opacity='.35' stroke-width='.035'/></svg>`)}")`;
  const leaves = () => {
    const box = document.createElement('div'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const GOLD = ['#f2c230', '#f5cf48', '#e9b523', '#efc63a', '#e2a92a', '#dcc449'];
    const rnd = (a, b) => a + Math.random() * (b - a), W = innerWidth, H = innerHeight;
    box.className = 'leaves';
    box.setAttribute('aria-hidden', 'true');
    const n = Math.round(Math.min(44, Math.max(14, W * H / 30000)) * (calm ? .4 : 1));
    for (let i = 0; i < n; i++) {
      const fall = document.createElement('span'), sway = document.createElement('span'), leaf = document.createElement('span'), z = rnd(10, 22);
      sway.className = 'sw';
      leaf.className = 'lf';
      leaf.style.cssText = `width:${(1.8 * z).toFixed(1)}px;height:${(1.65 * z).toFixed(1)}px;background-image:${LEAF(GOLD[i % GOLD.length])}`;
      sway.append(leaf);
      fall.append(sway);
      box.append(fall);
      if (calm) {                                        // (still: in the corners, off the text)
        fall.style.transform = `translate(${(Math.random() < .5 ? rnd(-8, W * .16) : rnd(W * .84, W + 8)).toFixed(0)}px,${rnd(H * .86, H - 6).toFixed(0)}px)`;
        leaf.style.transform = `rotate(${rnd(-50, 50).toFixed(0)}deg)`;
        continue;
      }
      const x = rnd(-20, W + 20).toFixed(0), down = (H + 120) / rnd(26, 58), side = Math.PI / rnd(.5, 1.2), flip = Math.PI / rnd(1, 2.6), amp = rnd(14, 46), a0 = rnd(-40, 40);
      const loop = (secs, o) => Object.assign({ duration: secs * 1000, iterations: Infinity, delay: -rnd(0, secs) * 1000 }, o);
      fall.animate([{ transform: `translate(${x}px,-60px)` }, { transform: `translate(${x}px,${H + 60}px)` }], loop(down));
      sway.animate([{ transform: `translateX(${-amp}px) rotate(-25deg)` }, { transform: `translateX(${amp}px) rotate(25deg)` }], loop(side, { direction: 'alternate', easing: 'ease-in-out' }));
      leaf.animate([{ transform: `rotate(${a0}deg) scaleX(1)` }, { transform: `rotate(${a0 + rnd(-70, 70)}deg) scaleX(-1)` }], loop(flip, { direction: 'alternate', easing: 'ease-in-out' }));
    }
    document.body.append(box);
    return { stop: () => { box.classList.add('out'); setTimeout(() => box.remove(), 900); } };
  };
  // Buli's music: Jolly's Bulikirály, the video on his own channel. It is silent for its first 3.6 seconds, so it starts
  // there (BAM.from), and on a beat: its beats come every 60/127.95 seconds from there (BAM.at; measured from the
  // video's sound). The lights and the dancing cats keep time with it by the player's clock (YouTube's IFrame API);
  // while it is paused, loading or showing an ad, they rest (vibe.level eases to 0).
  const BAM = { id: 'CRjLbePQg1o', bpm: 127.95, at: 3.6, from: 3.6 };
  let ytApi = null;
  const youTubeApi = () => ytApi || (ytApi = new Promise((ok, no) => {
    if (window.YT && window.YT.Player) { ok(window.YT); return; }
    const was = window.onYouTubeIframeAPIReady, sc = document.createElement('script');
    window.onYouTubeIframeAPIReady = () => { if (was) was(); ok(window.YT); };
    sc.src = 'https://www.youtube.com/iframe_api';
    sc.onerror = () => { ytApi = null; no(new Error('no YouTube API')); };
    document.head.append(sc);
  }));
  const groove = f => {
    // Its time, smooth: the page's clock from when the video was at 0 (base), eased toward where the player says it
    // is (the player's own figure jumps back a little now and then), and set anew only when that is far off (a seek).
    let live = true, player = null, base = 0, held = 0, last = -1, moved = -1e9, on = false, lv0 = 0, lvAt = performance.now(), skip = 0;
    const level = () => lv0 + ((on ? 1 : 0) - lv0) * Math.min(1, (performance.now() - lvAt) / 500);
    const now = () => (on ? (performance.now() - base) / 1000 : held);   // the video's time, in seconds
    const poll = () => {
      if (!player || !player.getCurrentTime) return;
      const r = player.getCurrentTime(), t = performance.now(), st = player.getPlayerState();
      if (r !== last) { if (last >= 0) moved = t; last = r; }
      if (st === 1 && r < BAM.from - .25 && t > skip) { skip = t + 1500; player.seekTo(BAM.from, true); }   // (past the silence)
      const go = st === 1 && t - moved < 800;
      if (go !== on) { held = now(); lv0 = level(); lvAt = t; on = go; if (go) base = t - r * 1000; }
      else if (on) { const err = r - now(); if (Math.abs(err) > .3) base = t - r * 1000; else base -= err * 50; }   // (5% a time)
      if (!on) held = r;
    };
    const iv = setInterval(poll, 40);
    youTubeApi().then(YT => { if (live) player = new YT.Player(f, { events: { onStateChange: poll } }); }, () => {
      if (live) { vibe.beat = clock; vibe.level = () => 1; }   // (no API: the lights keep their own time)
    });
    vibe.beat = () => (now() - BAM.at) * BAM.bpm / 60;
    vibe.level = level;
    return { stop: () => { live = false; clearInterval(iv); vibe.beat = clock; vibe.level = () => 1; } };
  };
  // Buli's lights (.disco in style.css): on each beat the colours move on (never to red) and pulse, beams swing round
  // from the mirror ball, and its sparkles go round the room, once every four bars. All of it, the room dimmed a little
  // and the light on it, is drawn small into one canvas stretched over the window and laid on the page as it is (no
  // blending): light is soft, and so the browser has little to do for it each frame.
  // --shine tints the glasses (the cats' and the portrait's): set as the colour changes, on the glasses alone.
  const discoLights = () => {
    const d = document.createElement('div'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    d.className = 'disco';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<canvas></canvas><div class="ball"><i></i></div>';
    document.body.append(d);
    const cv = d.querySelector('canvas'), cx = cv.getContext('2d'), ball = d.querySelector('.ball'), K = .33;   // K: canvas px a page px
    const dark = () => (root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
    const HUES = [300, 190, 48, 140, 265];              // magenta, cyan, gold, green, violet
    const dots = Array.from({ length: 64 }, () => ({ th: Math.random() * 2 * Math.PI, el: Math.random(), r: 1 + Math.random() * 2.2, tw: Math.random() * 2 * Math.PI }));
    const glassy = () => document.querySelectorAll('.worn, .pic .shades');   // (just what they have on: set on a whole cat, it
                                                                              // would have every part of it restyled)
    let raf = 0, W = 0, H = 0, bx = 0, by = 54, tinted = -1;
    // (what each frame draws is kept to a few large fills and copies of one small picture: every separate shape filled
    // costs the browser's graphics process more than all the pixels do)
    const grads = {}, sprites = {};
    const wash = (x, y, rx, ry, h, a) => {              // a pool of colour (an ellipse, fading out): one gradient a colour,
      let g = grads[h];                                 // made once, laid on as faint as asked
      if (!g) { g = grads[h] = cx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `hsl(${h} 95% 58%)`); g.addColorStop(.72, `hsl(${h} 95% 58% / 0)`); }
      cx.save();
      cx.translate(x, y);
      cx.scale(rx, ry);
      cx.globalAlpha = a;
      cx.fillStyle = g;
      cx.fillRect(-1, -1, 2, 2);
      cx.restore();
    };
    const sprite = h => sprites[h] || (sprites[h] = (() => {   // a sparkle of each colour, drawn once (32px, radius 15)
      const c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = c.height = 32;
      x.fillStyle = `hsl(${h} 100% 86%)`;
      x.beginPath(); x.arc(16, 16, 15, 0, 2 * Math.PI); x.fill();
      return c;
    })());
    const BEAMS = [[130, 0], [162, 1], [195, 0], [226, 1]];   // the beams: headings (degrees round from straight up), colour
    const beams = (rot, hs) => {                        // the four, from the ball, turned rot degrees
      const x = bx * K, y = by * K, c = (h, a) => `hsla(${h},100%,72%,${a})`;
      if (cx.createConicGradient) {                     // soft-edged: 3 degrees full, 4 fading either side (filled where
        const g = cx.createConicGradient((rot - 90) * Math.PI / 180, x, y), R = Math.hypot(cv.width, cv.height) + 40;   // they are)
        for (const [deg, k] of BEAMS) for (const [dd, a] of [[-4, 0], [0, .17], [3, .17], [7, 0]]) g.addColorStop((deg + dd) / 360, c(hs[k], a));
        cx.fillStyle = g;
        cx.beginPath();
        for (const [deg] of BEAMS) { const t = (deg + rot - 90) * Math.PI / 180; cx.moveTo(x, y); cx.arc(x, y, R, t - .075, t + .135); cx.closePath(); }
        cx.fill();
      } else for (const [deg, k] of BEAMS) {            // (no conic gradients: plain wedges)
        const t = (deg + 1.5 + rot - 90) * Math.PI / 180, u = 2.5 * Math.PI / 180;
        cx.fillStyle = c(hs[k], .14);
        cx.beginPath(); cx.moveTo(x, y); cx.arc(x, y, Math.hypot(cv.width, cv.height), t - u, t + u); cx.closePath(); cx.fill();
      }
    };
    const frame = () => {
      const b = calm ? 0 : vibe.beat(), n = Math.floor(b), p = calm ? .5 : Math.exp(-4 * (b - n)) * vibe.level();
      const h = HUES[((n % 5) + 5) % 5], h2 = HUES[(((n + 2) % 5) + 5) % 5], a = calm ? 0 : 22 * Math.sin(b * Math.PI / 8);
      if (h !== tinted) { tinted = h; ball.style.setProperty('--h', h); for (const e of glassy()) e.style.setProperty('--shine', `hsl(${h} 90% 64%)`); }
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.fillStyle = dark() ? 'rgb(28 16 48 / .1)' : 'rgb(28 16 48 / .24)';   // the room, dimmed
      cx.fillRect(0, 0, cv.width, cv.height);
      const o = .13 + .13 * p;
      wash(.136 * W * K, .266 * H * K, .494 * W * K, .598 * H * K, h, o);
      wash(.864 * W * K, .734 * H * K, .546 * W * K, .65 * H * K, h2, o);
      beams(a, [h, h2]);
      beams(-1.3 * a + 16, [h, h2]);
      const turn = b * Math.PI / 8;
      for (const s of dots) {
        const t = s.th + turn, z = Math.cos(t);
        if (z < .1) continue;                           // (round the back of the ball)
        const r = Math.max(.8, 1.5 * K * s.r * (1 + z)) * 16 / 15;   // (the sprite's dot is 15 of its 16px half-width)
        cx.globalAlpha = z * (.55 + .45 * Math.sin(s.tw + b * Math.PI)) * .9;
        cx.drawImage(sprite(s.tw > Math.PI ? h : h2), (W / 2 + Math.sin(t) * W * .62) * K - r, (90 + s.el * (H - 100)) * K - r, 2 * r, 2 * r);
      }
      cx.globalAlpha = 1;
      d.classList.toggle('still', calm || vibe.level() < .1);   // (the ball's facets stop with the music: style.css)
      raf = calm ? 0 : requestAnimationFrame(frame);
    };
    const hang = () => {                               // the ball: over the widest gap in the top bar's first row, if it fits
      const w = document.querySelector('.bar .wrap');
      let gap = 0, x = 0;
      if (w) {
        const top = w.getBoundingClientRect().top, rs = [...w.querySelectorAll('.uni, .home, .nav a, .vibe')].map(e => e.getBoundingClientRect())
          .filter(r => r.width && r.top - top < 50).sort((q, r) => q.left - r.left);
        for (let i = 1; i < rs.length; i++) if (rs[i].left - rs[i - 1].right > gap) { gap = rs[i].left - rs[i - 1].right; x = (rs[i].left + rs[i - 1].right) / 2; }
      }
      const room = gap >= 64;                           // (no room: no ball, and the beams come from above the window)
      d.classList.toggle('noball', !room);
      bx = room ? x : innerWidth / 2;
      by = room ? 54 : -24;
      d.style.setProperty('--cx', bx.toFixed(0) + 'px');
    };
    const size = () => { W = innerWidth; H = innerHeight; cv.width = Math.ceil(W * K); cv.height = Math.ceil(H * K); hang(); if (calm) frame(); };
    size();
    addEventListener('resize', size);
    frame();
    return { stop: () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', size);
      for (const e of glassy()) e.style.removeProperty('--shine');
      d.classList.add('out');
      setTimeout(() => d.remove(), 450);
    } };
  };
  // Elegance: a top hat and a monocle on the portrait (640 by 850, as below): the hat on the crown, tipped back with the
  // raised chin; the monocle on the near eye, its chain down to the scarf. They drop in like the glasses.
  const photoHat = () => {
    const pic = document.querySelector('.pic');
    if (!pic) return null;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), line = 'stroke="#0b0a0c" stroke-width="2" stroke-linejoin="round"';
    s.setAttribute('class', 'tophat');
    s.setAttribute('viewBox', '0 0 640 850');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<g transform="translate(432 195) rotate(6)">'
      + `<path d="M-59-2L-63-104Q0-97 63-104L59-2Z" fill="#24201d" ${line}/>`              // the crown, seen from a little below
      + '<path d="M-59.6-6Q0 1 59.6-6L60.4-22Q0-15-60.4-22Z" fill="#8e2f43"/>'                    // its band
      + '<path d="M-50-26L-53-97L-44-98L-41-27Z" fill="#fff" opacity=".13"/>'                     // the light on it, from the left
      + `<ellipse rx="88" ry="10" fill="#1c1917" ${line}/></g>`                               // the brim
      + '<path d="M411 261C419 290 425 318 445 343" fill="none" stroke="#b8913c" stroke-width="1.6" stroke-dasharray="3 2" stroke-linecap="round"/>'
      + '<ellipse cx="403" cy="248" rx="12.5" ry="15" transform="rotate(-10 403 248)" fill="#fff" fill-opacity=".14" stroke="#c9a24a" stroke-width="2.6"/>'
      + '<path d="M395 243Q396 237 402 235" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>';
    pic.querySelector('img').after(s);
    return { stop: () => { s.classList.add('out'); setTimeout(() => s.remove(), 400); } };
  };
  // Buli: sunglasses on the portrait (assets/portrait.jpg, 640 by 850; its face turned to the left), dropped onto its
  // eyes: the near lens big, the far one narrow, the near arm back to the ear
  const photoShades = () => {
    const pic = document.querySelector('.pic');
    if (!pic) return null;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), lenses = ['M386 239C397 236.5 410 234.5 421 233.5C422 243 420 253 410 259C401 263 391 261 388 254C386.5 249 386 244 386 239Z',
      'M359 255C366 253 373 252 379.5 251C380 257 379 264 375 268C370 271 363 270 361 266C359.5 262 359 258 359 255Z'].map(d => `<path d="${d}"/>`).join('');
    s.setAttribute('class', 'shades');
    s.setAttribute('viewBox', '0 0 640 850');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<defs><linearGradient id="shades-lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4458"/><stop offset=".55" stop-color="#121016"/><stop offset="1" stop-color="#29232f"/></linearGradient></defs>'
      + `<g fill="url(#shades-lens)" stroke="#0b0a0d" stroke-width="2.2" stroke-linejoin="round">${lenses}</g><g style="fill:var(--shine,#8fd3ff);opacity:.28">${lenses}</g>`
      + '<path d="M379.5 253C381.5 249.5 383.5 246 386.2 243.5M420.5 236.5C437 238 456 243 474 249.5" fill="none" stroke="#0b0a0d" stroke-width="3" stroke-linecap="round"/>'
      + '<path d="M393 254L399 241M364 264L368 256" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>';
    pic.querySelector('img').after(s);
    return { stop: () => { s.classList.add('out'); setTimeout(() => s.remove(), 400); } };
  };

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
  // click it and it goes on to its next seat (three in all), and from the last one home behind the photo. Press and
  // hold it (or drag it) to pick it up and carry it anywhere; let go, it lands on what is below and grooms there, and a
  // click sends it on to its next seat from there, by ledges. While it is out, the photo has a second cat in it, a grey
  // tabby kitten, smaller, which peeks and comes out the same way and does all the same. The two never sit on top of
  // each other: one that comes to a seat the other has sits right beside it, facing it. When they sit near each other
  // the calico now and then goes over to the kitten, and grooms it or plays with it. The cats are drawn by assets/cat.js
  // (ink-painted cats on a procedural rig), loaded the first time the photo is hovered. With reduced motion they keep
  // still: a cat that is out only shows up, on the name for a moment and then on each seat in turn (it cannot be carried).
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
  // The two cats. k: its size, as a share of the calico's (its rig units are k times as big on the page); opt: for its
  // drawing (see Cat in cat.js); hi: what it says as it peeks, up: as it is picked up. While a cat is out, its entry
  // also holds where it sits (spot) and the means for the other to play with it (api).
  const PAIR = [
    { name: 'calico', k: 1, seed: 5, peekSeed: 3, opt: {}, hi: 'hi!', up: 'mrrp?' },
    { name: 'tabby', k: .72, seed: 8, peekSeed: 9, opt: { coat: 'tabby', hs: 1.18, line: 1.3, eye: 1.12, tail: .85 }, hi: 'mew!', up: 'mew!' },
  ];
  const otherOf = c => PAIR[c === PAIR[0] ? 1 : 0];

  if (pic && strays) {
    const img = pic.querySelector('img'), head = pic.querySelector('.pk-head'), peekEl = pic.querySelector('.peek'), hiEl = pic.querySelector('.pk-hi');
    const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    PAIR[0].layer = strays;
    PAIR[1].layer = strays.cloneNode(true);             // the kitten's layer, under the calico's
    PAIR[1].layer.classList.add('kit');
    strays.before(PAIR[1].layer);
    for (const c of PAIR) Object.assign(c, { home: true, spot: null, api: null, social: null });
    // The peeking cat (the calico first; the other one while the calico is out): a sitting cat behind the photo with
    // only its head showing. While it is up it blinks, looks about and tilts its head.
    let shown = PAIR[0], peekCats = null, drawn = null, peekRun = 0, peekStop = 0;
    const show = c => {
      shown = c;
      peekEl.classList.toggle('kit', c !== PAIR[0]);
      hiEl.textContent = c.hi;
      if (peekCats) PAIR.forEach((d, i) => { peekCats[i].root.style.display = d === c ? '' : 'none'; });
    };
    const peekPose = R => {
      if (!peekCats) {
        const o = R.solve(R.sit(0, 0, 1)).headO;
        head.setAttribute('viewBox', `${(o.x - 11.5).toFixed(2)} ${(-o.y - 11.6).toFixed(2)} 27 23.22`);
        peekCats = PAIR.map(c => {                     // the kitten: its head where the calico's is, its chin as high
          const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), p = R.sit(0, 0, 1);
          p.head.s = c.opt.hs || 1;
          const ok = R.solve(p).headO;
          if (c.k !== 1) g.setAttribute('transform', `translate(${(o.x - c.k * ok.x).toFixed(2)} ${(-o.y + .9 + c.k * ok.y).toFixed(2)}) scale(${c.k})`);
          head.append(g);
          const cat = new R.Cat(g, 'sketch', Object.assign({ seed: c.peekSeed }, c.opt));
          cat.wear(dress(vibe.now));
          return cat;
        });
        show(shown);
      }
      const p = R.sit(0, 0, 1), t = performance.now() / 1000;
      p.eye.lx = .25;
      if (!still()) { p.head.ang = -.02 + .07 * Math.sin(t * 2.4); p.ears.near = .06 * Math.sin(t * 1.7); }
      if (vibe.now === 'buli' && !still()) {          // nodding along
        const ph = ((vibe.beat() % 1) + 1) % 1;
        p.head.ang -= .2 * (ph < .07 ? ph / .07 : Math.exp(-(ph - .07) * 5)) * vibe.level();
      }
      return p;
    };
    const peekLoop = () => {
      loadRig().then(R => {
        clearTimeout(peekStop);
        if (peekRun) return;
        let last = performance.now(), first = true;
        const frame = now => {
          const p = peekPose(R), c = peekCats[PAIR.indexOf(shown)], dt = first || c !== drawn ? 0 : Math.min(.05, (now - last) / 1000);
          last = now; first = false; drawn = c;
          c.draw(p, dt);
          peekRun = still() ? 0 : requestAnimationFrame(frame);
        };
        frame(last);
      }, () => {});
    };
    onVibe(v => { if (peekCats) peekCats.forEach(c => c.wear(dress(v))); });
    pic.addEventListener('pointerenter', peekLoop);
    pic.addEventListener('pointerleave', () => { peekStop = setTimeout(() => { cancelAnimationFrame(peekRun); peekRun = 0; }, 1200); });

    const peeking = () => {
      const h = head.getBoundingClientRect(), i = img.getBoundingClientRect();
      return +getComputedStyle(head).opacity > .5 && i.top - h.top > h.height * .45;
    };
    // Once the peeking cat has ducked and the pointer is off the photo, a cat that is home (if any) may peek
    const repeek = () => {
      const c = PAIR.find(d => d.home);
      if (!c) return;
      show(c);
      pic.classList.remove('away');
    };
    const whenOff = () => setTimeout(() => (pic.matches(':hover') ? pic.addEventListener('pointerleave', repeek, { once: true }) : repeek()), 320);
    const release = () => {
      const c = shown;
      if (!c.home || !peeking()) return;
      c.home = false;
      pic.classList.add('away');                       // the peeking cat ducks
      whenOff();
      loadRig().then(R => stray(R, c)).catch(e => console.error(e)).finally(() => {
        const layer = c.layer, svg = layer.querySelector('svg');
        layer.hidden = true;
        layer.classList.remove('talk', 'up');
        layer.querySelectorAll('.pk-heart').forEach(el => el.remove());
        svg.getAnimations().forEach(a => a.cancel());
        svg.replaceChildren();
        Object.assign(c, { home: true, spot: null, api: null, social: null });
        whenOff();
      });
    };
    img.addEventListener('click', release);
    head.addEventListener('click', release);
    // A resize puts each cat that sits back on its seat (one carried off it, back on its last one), the calico first
    let reseating = false;
    addEventListener('resize', () => {
      if (reseating) return;
      reseating = true;
      requestAnimationFrame(() => {
        reseating = false;
        const sat = PAIR.filter(c => c.api && c.api.seated());
        sat.forEach(c => { c.spot = null; });
        sat.forEach(c => c.api.reseat());
      });
    });
  }
  // Where the cat goes, in the rig's units (s page pixels each; x is the hip, y points up, so a point at page y is at
  // -y / s): from behind the photo where the head peeked (A), onto the name (B, along to C), down onto the rule under
  // the contact links past their last word (D), back to the LinkedIn link to sniff it (S, nose to the link's end), and
  // a little way on, where it sits (G). Where the link is back the way it came (on phones), it leaps from the name
  // straight to S. With no room on the rule it sits on the name.
  function measure(k = 1) {                         // (k: the cat's size; see PAIR)
    const h1 = document.querySelector('.hero h1'), rule = document.querySelector('.hero .rule'), img = pic.querySelector('img');
    const range = document.createRange();
    range.selectNodeContents(h1);
    const rects = [...range.getClientRects()].filter(r => r.width > 0);
    if (!rects.length) return null;
    const sx = scrollX, sy = scrollY, cs = getComputedStyle(h1), fs = parseFloat(cs.fontSize), s = fs / 34 * k;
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

  // Everything the cat can stand on once it is carried about, in rig units: the tops of the lines of text (their
  // capitals; the words on a line make one floor), the rules (the one in the hero, the top borders of the sections and
  // the footer), the top of the photo, the top line of the music staff, and the watermarks' ledges. Each floor is the
  // stretch where its hip can be, l to r at height g; a ledge is one spot, for a cat facing out of the page (face).
  function floors(s) {
    const sx = scrollX, sy = scrollY, X = px => (px + sx) / s, Y = py => -(py + sy) / s, out = [], caps = new Map();
    const add = (l, r, top) => { if (r - l > 30 * s) out.push({ l: X(l) + 6, r: X(r) - 6, g: Y(top) }); };
    const capOf = el => {                              // from the top of a line's box down to the tops of its capitals
      const cs = getComputedStyle(el), f = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if (!caps.has(f)) {
        const pen = document.createElement('canvas').getContext('2d');
        pen.font = f;
        const t = pen.measureText('Hd');
        caps.set(f, Math.max(0, t.fontBoundingBoxAscent - t.actualBoundingBoxAscent));
      }
      return caps.get(f);
    };
    const bits = [];
    for (const box of document.querySelectorAll('main, footer')) {
      const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, { acceptNode: n => (/\S/.test(n.data) && !n.parentElement.closest('.strays, .peek, svg') ? 1 : 3) });
      for (let n; (n = walk.nextNode());) {
        const q = document.createRange(), c = capOf(n.parentElement);
        q.selectNodeContents(n);
        for (const b of q.getClientRects()) if (b.width > 1 && b.height > 1) bits.push({ l: b.left, r: b.right, t: b.top + c });
      }
    }
    bits.sort((a, b) => a.t - b.t);
    for (let i = 0; i < bits.length;) {                // words level with each other and close together make a line
      let j = i;
      while (j < bits.length && bits[j].t - bits[i].t < 3) j++;
      const row = bits.slice(i, j).sort((a, b) => a.l - b.l), top = Math.min(...row.map(b => b.t));
      let l = row[0].l, r = row[0].r;
      for (const b of row.slice(1)) { if (b.l - r > 18) { add(l, r, top); l = b.l; } r = Math.max(r, b.r); }
      add(l, r, top);
      i = j;
    }
    const edge = el => { const b = el && el.getBoundingClientRect(); if (b && b.width) add(b.left, b.right, b.top); };
    edge(document.querySelector('.hero .rule'));
    edge(document.querySelector('.pic img'));
    document.querySelectorAll('.sec, .foot').forEach(edge);
    const staff = [...document.querySelectorAll('.score .st')].map(e => e.getBoundingClientRect()).filter(b => b.width > 60).sort((a, b) => a.top - b.top)[0];
    if (staff) add(staff.left, staff.right, staff.top);
    const pageH = document.body.getBoundingClientRect().bottom + sy;
    for (const right of [true, false]) {
      const cs = getComputedStyle(document.body, right ? '::after' : '::before');
      if (cs.display === 'none') continue;
      const w = parseFloat(cs.width), body = document.body.getBoundingClientRect(), vw = document.documentElement.clientWidth;
      const tile = right ? 2000 : 1400, x0 = right ? body.right + sx - 420 : body.left + sx, edgeX = right ? body.right + sx : body.left + sx;
      for (const [tx, ty, cw] of right ? LEDGES_R : LEDGES_L) {
        const px = x0 + tx;
        if (Math.abs(edgeX - px) + (cw || 40) / 2 > w * .85) continue;
        if (right ? px + 34.8 * s > sx + vw - 4 : px - 34.8 * s < sx + 4) continue;
        const hx = px / s + (right ? -13.2 : 13.2);
        for (let y = 90 + ty; y < pageH; y += tile) out.push({ l: hx, r: hx, g: -y / s, face: right ? 1 : -1 });
      }
    }
    return out;
  }
  // A way for the cat from where it stands (S: x, g, face) to a seat (to: x, g) or, with to.leap, to a spot it then
  // leaps to (behind the photo, its rect in rig units), as walks along floors and jumps between them no bigger than a
  // cat makes: UP above it, DOWN below, SPAN across, and at least DMIN across (a jump needs some way to go). Dijkstra
  // over the floors, each floor entered where and facing as it is first reached; the cost is time: a jump about a
  // second, a turn half that, so that it climbs on ahead like a staircase rather than doubling back. Returns the
  // steps, [{ walk: x } or { jump: x, g }], or null.
  const UP = 108, DOWN = 220, SPAN = 150, DMIN = 24, WALK = 52, TURN = .45;
  function plan(fl, S, to, photo) {
    const on = (x, g) => fl.findIndex(f => Math.abs(f.g - g) < .8 && x > f.l - 3 && x < f.r + 3);
    let i0 = on(S.x, S.g);
    if (i0 < 0) { fl = fl.concat({ l: S.x, r: S.x, g: S.g }); i0 = fl.length - 1; }
    let ti = -1;
    if (!to.leap) { ti = on(to.x, to.g); if (ti < 0) { fl = fl.concat({ l: to.x, r: to.x, g: to.g }); ti = fl.length - 1; } }
    const n = fl.length, cost = new Array(n).fill(Infinity), at = new Array(n), done = new Array(n).fill(false);
    cost[i0] = 0; at[i0] = { x: S.x, face: S.face, steps: [] };
    const clampTo = (f, x) => Math.max(f.l, Math.min(f.r, x));
    const walkCost = (x, face, x1) => (Math.abs(x1 - x) < 1 ? [0, face] : [Math.abs(x1 - x) / WALK + (Math.sign(x1 - x) !== face ? TURN : 0), Math.sign(x1 - x)]);
    let goal = null;
    const reach = (c, steps) => { if (!goal || c < goal.cost) goal = { cost: c, steps }; };
    for (;;) {
      let i = -1;
      for (let k = 0; k < n; k++) if (!done[k] && cost[k] < Infinity && (i < 0 || cost[k] < cost[i])) i = k;
      if (i < 0 || (goal && goal.cost <= cost[i])) break;
      done[i] = true;
      const A = fl[i], { x, face, steps } = at[i];
      if (i === ti) reach(cost[i] + walkCost(x, face, to.x)[0], steps.concat({ walk: to.x }));
      if (to.leap && A.g < photo.top + 10 && A.g > photo.bottom - UP) {   // the leap is out of sight once it is behind the photo
        const xt = clampTo(A, to.x + (Math.sign(x - to.x) || 1) * DMIN), gap = Math.max(0, photo.l - xt, xt - photo.r);
        if (gap < SPAN * .6 && Math.abs(xt - to.x) >= DMIN - .5) reach(cost[i] + walkCost(x, face, xt)[0] + 1.3, steps.concat({ walk: xt }));
      }
      const toward = Math.sign(to.x - x) || face, far = Math.min(SPAN * .6, Math.abs(to.x - x));
      for (let j = 0; j < n; j++) {
        if (done[j]) continue;
        const B = fl[j], dg = B.g - A.g;
        if (dg > UP || dg < -DOWN) continue;
        // takeoff and landing spots to try: a hop on ahead from where it stands, a hop on towards where it is going,
        // and a run up from this side to the spot nearest to it, or nearest to where it is going
        const tries = [[x, x + face * DMIN * 1.15], [x, x + toward * Math.max(far, DMIN * 1.15)]];
        for (const aim of [x, to.x]) { const xl = clampTo(B, aim), d = Math.sign(xl - x) || face; tries.push([xl - d * DMIN * 1.15, xl], [x, xl]); }
        for (const [t0, l0] of tries) {
          const xt = clampTo(A, t0), xl = clampTo(B, l0), jd = Math.sign(xl - xt);
          if (Math.abs(xl - xt) < DMIN - .5 || Math.abs(xl - xt) > SPAN || (B.face && jd !== B.face)) continue;
          const [w, f] = walkCost(x, face, xt), c = cost[i] + w + (jd !== f ? TURN : 0) + 1.25 + Math.hypot(xl - xt, dg) * .003;
          if (c < cost[j]) { cost[j] = c; at[j] = { x: xl, face: jd, steps: steps.concat({ walk: xt }, { jump: xl, g: B.g }) }; }
        }
      }
    }
    return goal && goal.steps;
  }

  // A cat out on the page (me: its entry in PAIR). Its rig units are its own: k times the calico's on the page.
  async function stray(R, me) {
    const them = otherOf(me), layer = me.layer;
    let m = measure(me.k);
    if (!m) return;
    const svg = layer.querySelector('svg'), say = layer.querySelector('.pk-say');
    let wide = false;
    const fit = () => {                                // the layer reaches below the lowest place the cat goes (once it has
      const low = Math.min(m.gG, m.g2 ?? m.gG, m.P ? m.P.g : 0, m.Q ? m.Q.g : 0);   // been carried, anywhere on the page)
      const w = layer.clientWidth || document.documentElement.clientWidth;
      const h = Math.ceil(Math.max(Math.max(m.bottom, -low * m.s) + 80 * m.s, wide ? document.body.getBoundingClientRect().bottom + scrollY : 0));
      layer.style.height = h + 'px';
      svg.setAttribute('width', w); svg.setAttribute('height', h);
      svg.setAttribute('viewBox', `0 0 ${(w / m.s).toFixed(2)} ${(h / m.s).toFixed(2)}`);
    };
    fit();
    const hs = me.opt.hs || 1, cat = new R.Cat(svg, 'sketch', Object.assign({ seed: me.seed }, me.opt));
    cat.wear(dress(vibe.now));
    const offWear = onVibe(v => cat.wear(dress(v)));   // (a hat, glasses: see the vibes)
    const script = (x, g, face) => Object.assign(new R.Script(x, g, face), { hs });
    let S = script(m.A, m.gA, m.B >= m.A ? 1 : -1);
    const take = f => { const n = S.clips.length; f(); return S.clips.slice(n); };
    const kind = (clips, k) => { clips.forEach(c => (c.kind = k)); return clips; };
    let words = '', pose = null, back = 0;
    const place = p => {                               // the bubble over its head (back: moved back behind it, out of the way
      const sk = R.solve(p), hx = p.x + (sk.headO.x - p.x - back) * p.face;   // of the other cat's head)
      say.style.left = (hx * m.s).toFixed(1) + 'px';
      say.style.top = (-(sk.headO.y + 13) * m.s).toFixed(1) + 'px';
    };
    const talk = (w, p = pose, b = 0) => { words = w; back = b; if (w) { say.textContent = w; if (p) place(p); } layer.classList.toggle('talk', !!w); };
    layer.hidden = false;
    // Its seats, in turn: the end of the rule under the contact links, then the right and left ends of the second line
    const seats = () => [{ x: m.G, g: m.gG, face: 1 }].concat(m.g2 != null ? [{ x: m.R2, g: m.g2, face: -1 }, { x: m.L2, g: m.g2, face: -1 }] : []);
    const clicked = () => new Promise(r => cat.root.addEventListener('click', r, { once: true }));
    // Where it is on the page sitting at x facing face, in page px: from its rump to its whiskers (x0 to x1) on the floor
    // at page y g. Where it sits for a seat: there; or if the other cat sits there or is on its way there (its spot), right
    // beside it, facing it: in front of it if there is room on the line, else behind it.
    const fp = (() => { const p = R.sit(0, 0, 1); p.head.s = hs; const sk = R.solve(p); return { back: 1.2 - Math.min(...sk.torso.map(q => q.x)), front: sk.hmap(7.9, -1).x }; })();   // (back: the haunch bulges past the torso)
    const spotAt = (x, g, face) => { const a = x - face * fp.back, b = x + face * fp.front; return { g: -g * m.s, x0: Math.min(a, b) * m.s, x1: Math.max(a, b) * m.s, face }; };
    const GAP = 5;
    const clash = (a, o) => o && Math.abs(o.g - a.g) < 3 && a.x1 + GAP > o.x0 && a.x0 < o.x1 + GAP;
    const seatFor = st => {
      const o = them.spot;
      if (!clash(spotAt(st.x, st.g, st.face), o)) return st;
      const fl = floors(m.s).find(f => !f.face && Math.abs(f.g - st.g) < .8 && st.x > f.l - 8 && st.x < f.r + 8);
      const L = fl ? fl.l - 6 : -1e9, Rt = fl ? fl.r + 6 : 1e9;   // the line's ends
      const sides = [{ x: (o.x1 + GAP) / m.s + fp.front, face: -1 }, { x: (o.x0 - GAP) / m.s - fp.front, face: 1 }];
      if (o.face < 0) sides.reverse();
      const fits = c => { const a = spotAt(c.x, st.g, c.face); return a.x0 / m.s > L - 4 && a.x1 / m.s < Rt + 4; };
      const c = sides.find(fits) || sides[0];
      return { x: c.x, g: st.g, face: c.face };
    };
    const taken = L => { const o = them.spot; return !!o && Math.abs(o.g + L.g * m.s) < 3 && L.x * m.s > o.x0 - 20 && L.x * m.s < o.x1 + 20; };   // a ledge the other sits on

    // Reduced motion: still pictures that fade in and out
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const fade = (a, b, ms) => svg.animate([{ opacity: a }, { opacity: b }], { duration: ms, fill: 'forwards' }).finished;
      cat.draw(R.stand((m.B + m.C) / 2, m.gName, 1), 0);
      await svg.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 1800, fill: 'forwards' }).finished;
      cat.root.classList.add('idle');
      for (let i = 0; ; i++) {
        if (!seats()[i]) break;
        const st = seatFor(seats()[i]);
        me.spot = spotAt(st.x, st.g, st.face);
        const seat = R.sit(st.x, st.g, st.face), purring = script(st.x, st.g, st.face).pet(3).clips[0].pose(1.5);
        const on = () => { cat.draw(purring, 0); talk('prrr', purring); }, off = () => { cat.draw(seat, 0); talk(''); };
        cat.draw(seat, 0);
        await fade(0, 1, 400);
        cat.root.addEventListener('pointerenter', on);
        cat.root.addEventListener('pointerleave', off);
        await clicked();
        cat.root.removeEventListener('pointerenter', on);
        cat.root.removeEventListener('pointerleave', off);
        talk('');
        me.spot = null;
        await fade(1, 0, 300);
      }
      offWear();
      return;
    }

    // The frame loop
    const P = player(R);
    let last = performance.now(), raf = 0, done = false, isUp = false, carried = false;
    const frame = now => {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      P.step(dt);
      pose = P.pose();
      // over the name it is drawn above the sticky bar, so the bar does not clip its tail, and so it is while carried
      // and falling (elsewhere it must stay behind the photo)
      const up = carried || (pose.y > m.gName + 10 && pose.x > m.B - 20);
      if (up !== isUp) layer.classList.toggle('up', isUp = up);
      cat.draw(pose, dt);
      if (words) place(pose);
      if (!done) raf = requestAnimationFrame(frame);
    };
    // jumps stay under the sticky bar: the arc's height above the higher end, at most
    const roof = () => -(barEl.getBoundingClientRect().bottom + scrollY) / m.s - 4;
    const arc = (g0, g1, want) => Math.max(1, Math.min(want, roof() - TALL - Math.max(g0 + 23, g1 + 21.5)));
    const go = f => P.play(take(f));
    const hop = (x, g, want) => {                      // a jump, turning first if it faces away
      if (Math.sign(x - S.x) === -S.face && Math.abs(x - S.x) > 2) { S.turn(); S.idle(.12); }
      S.jump(x, g, { arc: arc(S.g, g, Math.max(want, Math.abs(x - S.x) * .28)) });   // a long leap goes high, for a natural time in the air
    };
    const walkTo = (x, speed = 52) => {                // a walk, turning first if it faces away
      if (Math.abs(x - S.x) < 1) return;
      if (Math.sign(x - S.x) === -S.face) { S.turn(); S.idle(.1); }
      S.walk(x, { speed });
    };
    const settle = face => { if (S.face !== face) { S.idle(.15); S.turn(); } S.sitDown(); };   // (standing at x + 4, it sits at x)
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
    {
      const st = seatFor(seats()[0]);
      me.spot = spotAt(st.x, st.g, st.face);
      if (Math.abs(S.x - (st.x + 4)) > 1) await go(() => walkTo(st.x + 4, 40));   // sitting down shifts it back 4
      await go(() => settle(st.face));
    }

    // At each seat it grooms until it is clicked: a pause, then something new each time. Petting it makes it shut its
    // eyes, lift its chin into the hand and purr (with hearts); it starts nothing new while petted.
    let stop = 0, gone = false, seated = false, petted = false, purring = false, endPet = () => {}, petDone = null;
    // To the disco it dances on its seat: as it comes on, it leaves off sitting about, washing, or the other cat's visit
    // at once (anything else it finishes first: a walk, a stretch; see groom), and as it goes off it stops. (The moment
    // before the dance counts as the dance.)
    const offDance = onVibe(v => {
      if (!seated || gone) return;
      if (v === 'buli' && me.social) me.social.cancel(me);
      const k = P.clip && P.clip.kind;
      if (v !== 'buli') { if (k === 'dance') P.play(kind(take(() => S.idle(.5)), 'idle'), true, .45); }
      else if (!petted && ['idle', 'lick', 'scratch', 'yawn', 'watch', 'social'].includes(k)) P.play(kind(take(() => S.idle(.05)), 'dance'), true, .3);
    });
    const heart = () => {
      const el = document.createElement('i'), sk = R.solve(pose), end = () => el.remove();
      const hx = (pose.x + (sk.headO.x - pose.x) * pose.face) * m.s, hy = -(sk.headO.y + 8) * m.s;
      el.className = 'pk-heart';
      el.style.left = (hx + (Math.random() - .3) * 10 * m.s).toFixed(1) + 'px';
      el.style.top = hy.toFixed(1) + 'px';
      layer.append(el);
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
    // things it finishes before it is petted (a visit from the other cat included)
    const busyKinds = new Set(['roll', 'stretch', 'stand', 'sitDown', 'watch', 'approach', 'social']);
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
    // The other cat sits close by on the same line (gap: the room between them, in page px)
    const gap = () => { const o = them.spot, a = me.spot; return o && a && Math.abs(o.g - a.g) < 3 ? Math.max(o.x0 - a.x1, a.x0 - o.x1) : Infinity; };
    const nearBy = () => !!(them.api && them.api.seated()) && gap() < 60 * m.s;
    const ahead = () => { const o = them.spot, a = me.spot; return !!(o && a) && gap() < 30 * m.s && ((o.x0 + o.x1) - (a.x0 + a.x1)) * S.face > 0; };
    const nextTo = () => gap() < 30 * m.s;
    const groom = async () => {
      const acts = ['lick', 'scratch', 'roll', 'yawn', 'stretch'];
      let prev = '';
      while (!gone) {
        if (petted) { startPet(); await petDone; continue; }
        if (me.social) { await me.social.done; continue; }   // the calico has come over: it is groomed or played with
        if (vibe.now === 'buli') { await P.play(kind(take(() => S.dance(() => vibe.beat(), { kit: me !== PAIR[0], level: () => vibe.level() })), 'dance')); continue; }
        if (!await P.play(kind(take(() => S.idle(1.6 + Math.random() * 2.2)), 'idle')) || gone || petted || me.social) continue;
        if (me === PAIR[0] && prev !== 'friend' && nearBy() && Math.random() < .65) {   // the calico goes over to the kitten
          for (let i = 0; i < 5 && them.api && !them.api.free() && nearBy(); i++) if (!await P.play(kind(take(() => S.idle(.7)), 'idle')) || gone || petted) break;
          if (gone || petted || me.social || vibe.now === 'buli') continue;
          if (them.api && them.api.free() && nearBy()) { prev = 'friend'; await befriend(); continue; }
        }
        // (with the other cat close by, no rolling over into it; right in front of it, no stretching out into it)
        const pool = acts.filter(a => a !== prev && !(a === 'roll' && nextTo()) && !(a === 'stretch' && ahead())), next = pool[Math.random() * pool.length | 0];
        prev = next;
        if (next === 'stretch') {                       // up on its feet for a stretch, and back down
          if (!await P.play(kind(take(() => S.standUp()), 'stand'))) continue;
          if (!await P.play(kind(take(() => { S.idle(.25); S.stretch(); S.idle(.2); }), 'stretch'))) continue;
          await P.play(kind(take(() => S.sitDown()), 'sitDown'));
        } else await P.play(kind(take(() => S[next]()), next));
      }
    };
    // The calico and the kitten. It walks over to the kitten (it cannot be clicked on the way) to sit facing it, close,
    // and grooms it or plays with it, in turns; the kitten stops what it was doing, turns to face it and waits. A click
    // on either cat, picking either up, or a resize ends it (bond.cancel).
    let fun = 'play';
    const befriend = async () => {
      const o = them.api, ks = o.s() / m.s;           // ks: the kitten's units in the calico's
      const side = Math.sign(S.x - o.at().x * ks) || -1, face = -side;   // which side of the kitten it is; it will face it
      fun = fun === 'groom' ? 'play' : 'groom';
      const bond = { live: true };
      let close;
      bond.done = new Promise(r => (close = r));
      bond.end = () => { if (!bond.live) return; bond.live = false; me.social = them.social = null; close(); };
      bond.cancel = who => { if (!bond.live) return; for (const c of PAIR) if (c !== who && c.api) c.api.calm(); bond.end(); };
      me.social = them.social = bond;
      const turns = o.at().face !== side;
      o.run(o.clips(K => { if (turns) { K.idle(.25); K.turn(); } K.idle(60); }, 'watch'), .4);
      const xc = o.at().x * ks + side * 50;            // close: the heads all but touch
      if (Math.abs(xc - S.x) <= 2 && S.face === face) { if (turns) await P.play(kind(take(() => S.idle(.85)), 'approach')); }   // (it waits for the kitten to turn round)
      else {
        me.spot = spotAt(xc, S.g, face);
        cat.root.classList.remove('idle');
        await P.play(kind(take(() => { S.standUp(); walkTo(xc + 4, 40); if (S.face !== face) { S.idle(.1); S.turn(); } S.sitDown(); }), 'approach'), true, .3);
        if (!gone) cat.root.classList.add('idle');
      }
      if (!bond.live || gone || !them.api) { bond.end(); return; }
      // the kitten's head, from its pose, in the calico's units
      const headAt = (p, x, y) => { p.head.s = o.hs; const sk = R.solve(p), h = sk.hmap(x, y); return { x: (p.x + (h.x - p.x) * p.face) * ks, y: h.y * ks }; };
      let cc, kc;
      if (fun === 'groom') {
        kc = o.clips(K => K.groomed(), 'social');
        const c0 = kc[0];
        cc = kind(take(() => S.groomOther(t => { const p = c0.pose(Math.min(t, c0.dur)); return { a: headAt(p, R.LICK[0].x, R.LICK[0].y), b: headAt(p, R.LICK[1].x, R.LICK[1].y) }; })), 'social');
      } else {
        const k0 = o.at();
        cc = kind(take(() => S.batAt(headAt(R.sit(k0.x, k0.g, k0.face), .8, 6.1))), 'social');
        const p = cc[0].pose(1.4), q = R.solve(p).nf.paw;   // its paw, waiting
        kc = o.clips(K => K.boxAt({ x: (p.x + (q.x - p.x) * p.face + 1.5 * p.face) / ks, y: (q.y + .5) / ks }), 'social');
      }
      const acts = [P.play(cc, true, .35), o.run(kc, .35)];
      let hearts = 0;
      if (fun === 'groom') { o.talk('prrr', 12); hearts = setInterval(() => { if (bond.live) o.heart(); }, 700); }
      await Promise.all(acts);
      clearInterval(hearts);
      if (fun === 'groom' && them.api) them.api.talk('');
      bond.end();
    };
    let off = false;                                   // carried off its seat and let go somewhere else
    const reseat = () => {                             // it keeps its seat when the layout changes (carried off it, it is
      const n = measure(me.k);                         // back on it: the place it was let go has moved)
      if (gone || !n) return;
      m = n;
      fit();
      if (me.social) me.social.cancel(me);
      const st = seatFor(seats()[Math.min(stop, seats().length - 1)]);
      S = script(st.x, st.g, st.face);
      S.posture = 'sit';
      me.spot = spotAt(st.x, st.g, st.face);
      off = false;
      cat.reset();
      P.play(take(() => S.idle(1)), true, 0);
    };

    // Pressed and let go at once, it is a click; held a moment or dragged, the cat is picked up, and it follows the
    // pointer till it is let go (letGo). On touch screens the cat takes the touch: no scrolling from it.
    let press = null, onTap = null, onGrab = null, letGo = null, dropIt = null;
    const ptr = { x: 0, y: 0, travel: 0 };             // the pointer while the cat is held (page px moved since)
    const noSelect = e => e.preventDefault();
    const endPress = () => {
      clearTimeout(press.timer);
      document.removeEventListener('selectstart', noSelect);
      removeEventListener('pointermove', pMove);
      removeEventListener('pointerup', pUp);
      removeEventListener('pointercancel', pUp);
      press = null;
    };
    const pGrab = () => {
      if (!press || press.held || !onGrab) return;
      press.held = true;
      Object.assign(ptr, { x: press.x, y: press.y, travel: 0 });
      letGo = new Promise(r => (dropIt = r));
      const f = onGrab;
      onTap = onGrab = null;
      f();
    };
    const pDown = e => {
      if (!onTap || press || e.button > 0) return;
      e.preventDefault();                              // no text selection, no dragging of the drawing
      press = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, held: false };
      press.timer = setTimeout(pGrab, e.pointerType === 'mouse' ? 220 : 300);
      document.addEventListener('selectstart', noSelect);
      addEventListener('pointermove', pMove);
      addEventListener('pointerup', pUp);
      addEventListener('pointercancel', pUp);
    };
    const pMove = e => {
      if (e.pointerId !== press.id) return;
      if (press.held) ptr.travel += Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y);
      press.x = ptr.x = e.clientX; press.y = ptr.y = e.clientY;
      if (!press.held && Math.hypot(press.x - press.x0, press.y - press.y0) > 5) pGrab();
    };
    const pUp = e => {
      if (e.pointerId !== press.id) return;
      const held = press.held, tap = onTap;
      endPress();
      if (held) dropIt();
      else if (tap && e.type === 'pointerup') { onTap = onGrab = null; tap(); }
    };
    cat.root.addEventListener('pointerdown', pDown);
    cat.root.addEventListener('touchstart', e => { if (onTap) e.preventDefault(); }, { passive: false });
    cat.root.addEventListener('contextmenu', e => { if (onTap || press) e.preventDefault(); });
    const noScroll = e => { if (press && press.held) e.preventDefault(); };
    addEventListener('touchmove', noScroll, { passive: false });

    // What the other cat sees of it while it is out
    me.api = {
      seated: () => seated,
      free: () => seated && !petted && !me.social && P.clip.kind === 'idle',   // sitting, between two things, all its own
      at: () => ({ x: S.x, g: S.g, face: S.face }),
      s: () => m.s, hs,
      clips: (f, k) => { const c = kind(take(() => f(S)), k); me.spot = spotAt(S.x, S.g, S.face); return c; },
      run: (clips, blend) => P.play(clips, true, blend),
      calm: () => { if (seated && ['watch', 'social'].includes(P.clip.kind)) P.play(take(() => S.idle(.5)), true, .4); },
      talk: (w, b) => { if (seated) talk(w, pose, b); }, heart: () => { if (seated) heart(); },
      reseat,
    };

    // Sits and grooms till clicked or picked up; resolves with which, and the grooming loop, which ends once the next
    // move cuts in
    const sitTight = async () => {
      gone = false;
      seated = true;
      cat.root.classList.add('idle');
      cat.root.addEventListener('pointerenter', enter);
      cat.root.addEventListener('pointerleave', leave);
      const grooming = groom();
      const act = await new Promise(r => { onTap = () => r('click'); onGrab = () => r('grab'); });
      gone = true;
      seated = false;
      if (me.social) me.social.cancel(me);
      cat.root.removeEventListener('pointerenter', enter);
      cat.root.removeEventListener('pointerleave', leave);
      cat.root.classList.remove('idle');
      petted = false;
      endPet();
      talk('');
      return { act, grooming };
    };
    const move = (grooming, f) => {                    // up on its feet, then the moves f pushes, cutting the grooming
      const standing = S.posture === 'stand';
      return Promise.all([P.play(take(() => { if (!standing) S.standUp(); S.idle(.15); f(); }), true, .3), grooming]);
    };

    // Picked up: lifted by the chest, it hangs from the pointer (R.Hold) and goes where it is carried; let go, it falls
    // to the first thing below it it can stand on (see floors), rights itself, lands, and sits down to groom there. Let
    // go over nothing it could land on that shows, it twists in the air to the nearest floor that does.
    const carry = async grooming => {
      wide = true;
      fit();
      const fl = floors(m.s), s = m.s, f0 = S.face;
      const at = (x, g) => fl.find(f => Math.abs(f.g - g) < .8 && x > f.l - 8 && x < f.r + 8);
      const seatFloor = at(S.x, S.g) || { l: S.x, r: S.x, g: S.g };
      const sk = R.solve(pose), c = sk.map(R.HOLD_AT[0], R.HOLD_AT[1]);
      const chest = { x: pose.x + pose.face * (c.x - pose.x), y: c.y };
      const page = () => ({ x: (ptr.x + scrollX) / s, y: -(ptr.y + scrollY) / s });
      const p0 = page(), offs = { x: chest.x - p0.x, y: chest.y - p0.y };
      const ease = k => (k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
      const hand = t => {                              // at the chest to start with, lifted a little; as the pointer moves
        const p = page(), k = Math.exp(-ptr.travel / (35 * s)), lift = 40 * ease(Math.min(1, t / .45));   // the cat comes to it
        return { x: p.x + offs.x * k, y: p.y + (offs.y + lift) * k };
      };
      const below = (x, y) => {                        // the floor under a point, for the shadow
        let g = -(document.body.getBoundingClientRect().bottom + scrollY) / s;
        for (const f of fl) if (f.g < y - 4 && f.g > g && x > f.l - 6 && x < f.r + 6) g = f.g;
        return g;
      };
      const H = new R.Hold(f0, S.posture === 'sit' ? 0 : .6);
      const spot0 = me.spot;
      let moved = true;
      carried = true;
      me.spot = null;
      document.documentElement.classList.add('cat-held');
      talk(me.up);
      setTimeout(() => { if (words === me.up) talk(''); }, 1100);
      await Promise.all([P.play([{ dur: 1e9, blend: .2, pose: t => {   // over the floor it was on, it cannot go through it
        const h = hand(t), on = h.y > seatFloor.g - 2 && h.x > seatFloor.l - 20 && h.x < seatFloor.r + 20;
        return H.pose(t, h, { floor: on ? seatFloor.g : null, ground: on ? seatFloor.g : below(h.x, h.y - 30) });
      } }], true, .2), grooming, letGo.then(() => {
        document.documentElement.classList.remove('cat-held');
        if (!H.last) { moved = false; me.spot = spot0; return P.play(take(() => S.idle(.4)), true, .35); }   // let go before it was up
        const st = H.state();
        if (H.hg < .55 && st.y < seatFloor.g + 12) {   // still sitting: it is put back down where it was
          Object.assign(S, { x: st.x, g: seatFloor.g, face: f0, posture: 'sit' });
          moved = false;
          me.spot = spotAt(st.x, seatFloor.g, f0);
          return P.play(take(() => S.idle(.4)), true, .35);
        }
        const [x1, g1, face] = landing(fl, st, f0);
        me.spot = spotAt(x1 - 4, g1, face);
        Object.assign(S, { x: st.x, g: g1, face, posture: 'stand' });
        return P.play(take(() => { S.drop(st, x1, g1); S.idle(.25); S.sitDown(); }), true, .1);
      })]);
      carried = false;
      if (moved) off = true;
    };
    // Where a cat let go of (Hold.state()) comes down: [x, g, face]. Its fall carries on a little of the hand's swing. It
    // does not come down on the other cat: a ledge that cat sits on is taken, and on a line it lands beside it.
    const landing = (fl, st, face) => {
      const s = m.s, vx = Math.max(-220, Math.min(220, .4 * st.vx)), vy = Math.max(-200, Math.min(200, .4 * st.vy));
      const when = g => { const d = vy * vy + 2 * R.G * (st.y - g - 21.5); return d > 0 ? Math.max(.3, (vy + Math.sqrt(d)) / R.G) : .3; };
      const top = -(barEl.getBoundingClientRect().bottom + scrollY) / s - 25, bottom = -(scrollY + innerHeight) / s + 2;   // (most of it below the bar)
      const seen = f => f.g < top && f.g > bottom;
      const clear = (f, x) => {                        // where on f it can come down near x (it sits 4 back from there), clear
        const o = them.spot;                           // of the other cat; or null
        if (!clash(spotAt(x - 4, f.g, f.face || face), o)) return x;
        if (f.face) return null;
        const lo = face > 0 ? fp.back : fp.front, hi = face > 0 ? fp.front : fp.back;   // its reach behind and ahead of the hip
        const xs = [(o.x1 + GAP) / s + lo + 4, (o.x0 - GAP) / s - hi + 4].filter(v => v > f.l - 2 && v < f.r + 2);
        return xs.length ? xs.sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0] : null;
      };
      let first = null, near = null;
      for (const f of fl) {
        if (f.g > st.y - 4) continue;
        const t = when(f.g), x = st.x + vx * t, xc = f.face ? f.l : Math.max(f.l, Math.min(f.r, x)), hit = x > f.l - 4 && x < f.r + 4;
        const xl = clear(f, xc);
        if (xl == null) continue;
        if (hit && (!first || t < first.t)) first = { f, t, x: xl };
        if (seen(f)) {                                 // the floor in sight to twist to: the least way across, then down
          const d = Math.abs(xl - x) + .4 * (st.y - f.g);
          if (!near || d < near.d) near = { f, t, x: xl, d };
        }
      }
      const to = first && seen(first.f) ? first : near || first;
      if (!to) return [st.x, -(document.body.getBoundingClientRect().bottom + scrollY) / s, face];   // the foot of the page
      const f = to.f;
      return f.face ? [f.l, f.g, f.face] : [to.x, f.g, face];
    };

    // The way on from wherever it was let go: to the next seat, or home behind the photo, by ledges (see plan)
    const route = seat => {
      const img = pic.querySelector('img').getBoundingClientRect(), s = m.s;
      const photo = { l: (img.left + scrollX) / s, r: (img.right + scrollX) / s, top: -(img.top + scrollY) / s, bottom: -(img.bottom + scrollY) / s };
      const to = seat ? { x: seat.x + 4, g: seat.g } : { leap: true, x: m.A, g: m.gA };
      const steps = plan(floors(s), S, to, photo);
      if (steps) for (const st of steps) {
        if (st.jump != null) { hop(st.jump, st.g, 6); S.idle(.2); } else walkTo(st.walk);
      } else if (seat) hop(seat.x + 4, seat.g, 6);    // (no way found: one leap)
      if (seat) settle(seat.face); else hop(m.A, m.gA, 9);
    };

    // Each click takes it on to the next seat, and from the last one home; dropped off the way, it finds its way on
    for (;;) {
      const { act, grooming } = await sitTight();
      if (act === 'grab') { await carry(grooming); continue; }
      const next = seats()[stop + 1];
      if (m.g2 == null) {                              // (no second line: a leap off the right edge of the page)
        me.spot = null;
        await move(grooming, () => S.leapOff((scrollX + document.documentElement.clientWidth) / m.s + 90, S.g - 50, { arc: arc(S.g, S.g, 8) }));
        break;
      }
      me.spot = null;                                  // it leaves its seat
      if (off) {
        const st = next && seatFor(next);
        me.spot = st ? spotAt(st.x, st.g, st.face) : null;
        await move(grooming, () => route(st));
      } else if (stop === 0) {                         // First: onto the birds' watermark, and off it down to the right end of
        await move(grooming, () => {                   // the second line
          if (m.P && !taken(m.P)) { hop(m.P.x, m.P.g, 8); S.idle(.5); }
          m.R2 = Math.max(m.L2 + 20, Math.min(m.R2, S.x - 34));   // a jump needs some way to go across, not straight down
          const st = seatFor(seats()[1]);
          me.spot = spotAt(st.x, st.g, st.face);
          hop(st.x + 4, st.g, 6);
          settle(st.face);
        });
      } else if (stop === 1) {                         // Second: along the line to its left end
        const st = seatFor(seats()[2]);
        me.spot = spotAt(st.x, st.g, st.face);
        await move(grooming, () => { walkTo(st.x + 4, 56); settle(st.face); });
      } else {
        await move(grooming, () => {                   // Third: onto the circuit's watermark, and up, back behind the photo
          if (m.Q && !taken(m.Q)) { hop(m.Q.x, m.Q.g, 8); S.idle(.5); }
          hop(m.A, m.gA, 9);
        });
      }
      if (!next) break;
      stop++;
      off = false;
    }
    me.api = null;
    me.spot = null;
    offWear();
    offDance();
    done = true;
    cancelAnimationFrame(raf);
    removeEventListener('touchmove', noScroll);
  }
})();
