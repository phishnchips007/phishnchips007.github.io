// The page: the name in the opening, the flight through its letter I, and one pinned scene per project.
(() => {
  const S = window.SCENES, { clamp, mix, ease, span } = S, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The letters, drawn for this page. Units: 100 tall.
  const L = {
    A: [68, 'M19 0H49L68 100H44.5L41.8 82H26.2L23.5 100H0ZM29 63H39L34 28Z'], H: [61, 'M0 0H23.5V38H37.5V0H61V100H37.5V59H23.5V100H0Z'], L: [48, 'M0 0H23.5V79H48V100H0Z'],
    Y: [69, 'M0 0H25L34.5 35L44 0H69L46.3 63V100H22.7V63Z'], B: [63, 'M0 0H40Q61 0 61 20V32Q61 45 50 49Q63 53 63 68V79Q63 100 41 100H0ZM23.5 19V40H33Q38 40 38 35V24Q38 19 33 19ZM23.5 58V81H34Q39.5 81 39.5 75V64Q39.5 58 34 58Z'], I: [23.5, 'M0 0H23.5V100H0Z'], N: [66, 'M0 0H22L44 50V0H66V100H45L22 49V100H0Z'],
  };
  const paths = Object.fromEntries(Object.entries(L).map(([k, v]) => [k, new Path2D(v[1])]));
  const kern = { AY: -13, YA: -13, LA: 1, AH: 1, HL: 3.5, AI: 1, LAx: 0 }, gapOf = (a, b) => kern[a + b] ?? 3.5;
  const lay = (word) => { let x = 0; const out = [...word].map((ch, i) => { if (i) x += gapOf(word[i - 1], ch); const o = { ch, x, w: L[ch][0] }; x += o.w; return o; }); return { out, w: x }; };
  const rows = [lay('AHLAYAH'), lay('BLAIN')];
  // What plays in each letter: the scene, how large the subject is against the letter, and its offset.
  const F = (s, dx = 0, dy = 0) => ({ s, dx, dy });
  const cast = [
    [['launch', F(1.25, 0, 0.12), 0], ['temper', F(1.15), 0.2], ['spectra', F(1.1, 0.045, 0.08)], ['walk', F(0.6, 0, 0.2)], ['field', F(1.5, 0.1, 0.12)], ['dispatch', F(1.5, -0.25, 0)], ['launch', F(1.9, 0, 0.42), 30]],
    [['field', F(1.35, 0, 0.1)], ['dispatch', F(1.7, 0.1, -0.05)], ['temper', F(1.3), 1], ['door'], ['spectra', F(0.95, 0, 0.08)]],
  ];
  const phone = () => innerWidth <= 960, stages = [...document.querySelectorAll('.track')].map((el) => ({ el, name: el.dataset.scene, box: el.querySelector('.stage'), c: el.querySelector('canvas'), x: el.querySelector('canvas').getContext('2d'), say: el.querySelector('.say'), fact: el.querySelector('[data-fact]'), note: el.querySelector('[data-note]') }));
  const intro = document.getElementById('intro'), hook = document.getElementById('hook'), first = document.getElementById('first'), back = document.createElement('canvas'), bx = back.getContext('2d');
  let w = 0, h = 0, d = 1, name = null;

  function place() {
    w = document.documentElement.clientWidth; h = stages[0].box.clientHeight; d = Math.min(phone() ? 2 : 1.75, devicePixelRatio || 1);
    for (const c of [back, ...stages.map((s) => s.c)]) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const pad = phone() ? (w < 640 ? 16 : 24) : Math.max(64, (w - 1440) / 2 + 64), wide = w - pad * 2, top = phone() ? 72 : clamp(h * 0.115, 76, 120);
    const a = wide / rows[0].w, room = h - top - (phone() ? 262 : 56), gap = phone() ? 6 : 10;
    // Two rows on one height. On a wide screen the second row leaves space for the hook; on a phone both rows fill the width.
    if (phone()) { const b = wide / rows[1].w, ya = Math.min(a * 2.3, (room - gap) * 0.42 / 100), yb = Math.min(b * 1.9, (room - gap) * 0.58 / 100); name = [{ x: pad, y: top, kx: a, ky: ya }, { x: pad, y: top + ya * 100 + gap, kx: b, ky: yb }]; hook.style.cssText = `top:${top + (ya + yb) * 100 + gap + 24}px`; }
    else { const ky = Math.min(a * 1.18, (room - gap) / 200), y2 = top + ky * 100 + gap; name = [{ x: pad, y: top, kx: a, ky }, { x: pad, y: y2, kx: a, ky }]; const left = pad + rows[1].w * a + 40; hook.style.cssText = `left:${left}px;right:${pad}px;top:${y2 - 4}px`; }
  }
  const focus = () => (phone() ? { cx: w / 2, cy: h * 0.74, s: Math.min(w * 0.94, h * 0.46) } : { cx: w * 0.69 + (w > 1440 ? -(w - 1440) * 0.09 : 0), cy: h * 0.52, s: Math.min(w * 0.54, h * 0.88) });
  function scene(c, ch, box, f, t) {
    const at = { cx: box.x + box.w / 2 + f[1].dx * box.h, cy: box.y + box.h / 2 + f[1].dy * box.h, s: f[1].s * box.h };
    if (f[0] === 'launch') S.launch(c, box, at, t + f[2], f[2]); else if (f[0] === 'walk') S.walk(c, box, at, t);
    else if (f[0] === 'temper') S.temper(c, box, at, t, f[2] === 1 ? 0.5 + 0.5 * Math.sin(t * 0.8) : 0.08, d);
    else if (f[0] === 'spectra') S.spectra(c, box, at, t, 0.62); else if (f[0] === 'field') S.field(c, box, at, t, 1); else S.dispatch(c, box, at, t, 0.2);
  }
  // Scroll 0 to 1 moves the letter I until it is the whole screen.
  function title(s, p, t) {
    const c = s.x, zoom = clamp(p / 0.3), e = ease(zoom), q = rows[1].out[3], r = name[1], I = { x: r.x + q.x * r.kx, y: r.y, w: q.w * r.kx, h: 100 * r.ky }, ic = [I.x + I.w / 2, I.y + I.h / 2], big = Math.max(w / I.w, h / I.h) * 1.12, z = Math.exp(Math.log(big) * e), to = [mix(ic[0], w / 2, Math.min(1, e * 1.4)), mix(ic[1], h / 2, Math.min(1, e * 1.4))];
    const f = focus(), k = clamp((p - 0.3) / 0.7); let info = { side: 0, landed: 0 };
    if (e < 1) {
      c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = paper; c.fillRect(0, 0, w, h);
      name.forEach((row, i) => rows[i].out.forEach((o, j) => {
        const b = { x: to[0] + (row.x + o.x * row.kx - ic[0]) * z, y: to[1] + (row.y - ic[1]) * z, w: o.w * row.kx * z, h: 100 * row.ky * z }; if (b.x > w || b.y > h || b.x + b.w < 0 || b.y + b.h < 0) return;
        c.save(); c.setTransform(d * row.kx * z, 0, 0, d * row.ky * z, d * b.x, d * b.y); c.clip(paths[o.ch], 'evenodd'); c.setTransform(d, 0, 0, d, 0, 0);
        const m = cast[i][j];
        if (m[0] !== 'door') scene(c, o.ch, b, m, t);
        else { // the way in: this film becomes the first full-screen scene
          const u = ease(clamp(e / 0.55)), s0 = I.h * 1.15 / h, sc = mix(s0, 1, u), px = f.cx; S.dusk(c, { x: Math.max(0, b.x), y: mix(b.y, 0, u), w: Math.min(w, b.w), h: mix(b.h, h, u) });
          const at = { cx: mix(to[0], f.cx, u), cy: 0, s: f.s * mix(s0 * 1.05, 1, u) }, floor = mix(b.y + b.h * 0.94, h, u);
          S.launch(c, { x: 0, y: mix(b.y, 0, u), w, h: mix(b.h, h, u) }, { cx: at.cx, cy: floor - at.s / 2, s: at.s }, t, 12);
        }
        c.restore();
      }));
    } 
    if (e >= 0.999 || zoom >= 1) { c.setTransform(d, 0, 0, d, 0, 0); info = S.flights(c, w, h, d, f, k); }
    else if (e > 0.95) { bx.setTransform(d, 0, 0, d, 0, 0); info = S.flights(bx, w, h, d, f, 0); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = span(e, 0.95, 1); c.drawImage(back, 0, 0); c.globalAlpha = 1; }
    const out = 1 - span(zoom, 0, 0.22), into = span(p, 0.27, 0.33);
    intro.style.opacity = out; intro.style.visibility = out < 0.02 ? 'hidden' : ''; first.style.opacity = into; first.style.visibility = into < 0.02 ? 'hidden' : '';
    set(s, info.side ? `${info.landed} of 100 landed` : '0 of 100 landed', info.side ? 'after training, on flights it had never seen' : 'before training: the same 100 flights');
  }
  const words = (s) => { const o = s.box.getBoundingClientRect(), r = s.say.getBoundingClientRect(); return { left: r.left - o.left, right: r.right - o.left, top: r.top - o.top, bottom: r.bottom - o.top }; };
  const set = (s, a, b) => { if (s.fact.textContent !== a) s.fact.textContent = a; if (b && s.note.textContent !== b) s.note.textContent = b; };
  const paper = getComputedStyle(document.documentElement).getPropertyValue('--color-paper').trim();
  function draw(s, p, t) {
    if (s.name === 'open') return title(s, p, t);
    const c = s.x, b = { x: 0, y: 0, w, h }, f = focus(); c.setTransform(d, 0, 0, d, 0, 0);
    if (s.name === 'temper') { const open = span(p, 0.22, 0.6) - span(p, 0.74, 0.95); S.temper(c, b, { ...f, s: f.s * (phone() ? 0.98 : 1.04) }, t, open, d, 0.5 + p * 4.2 + t * 0.12, words(s)); }
    if (s.name === 'spectra') { S.spectra(c, b, f, t, p, true); p < 0.56 ? set(s, `${Math.min(7, Math.max(0, Math.round((p - 0.05) / 0.05)))} clues collected`, 'from a real outage I caused on AWS') : p < 0.74 ? set(s, '4 of 7 clues agree', 'a bad release was using up the database') : set(s, 'Errors: 100% to 0%', 'after I approved the rollback'); }
    if (s.name === 'field') S.field(c, b, f, t, p * 1.25);
    if (s.name === 'dispatch') { S.dispatch(c, b, phone() ? f : { ...f, cx: f.cx + w * 0.045, s: f.s * 0.9 }, t, p, true); p < 0.6 ? set(s, '17.8 seconds', 'to the first word: too many requests, one GPU') : set(s, '0.75 seconds', 'to the first word, once a second GPU joined'); }
  }
  let t0 = 0, clock = 0;
  function frame(ms) {
    const dt = Math.min(0.05, (ms - t0) / 1000 || 0); t0 = ms; if (!still) clock += dt;
    stages.forEach((s, i) => { const r = s.el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) return; const next = stages[i + 1]; if (next && next.el.getBoundingClientRect().top <= 0) return; const run = r.height - h - (i < stages.length - 1 || true ? h : 0); draw(s, clamp(-r.top / run), clock + 3); });
    requestAnimationFrame(frame);
  }
  place(); addEventListener('resize', place); document.fonts?.ready.then(place); requestAnimationFrame(frame);
})();
