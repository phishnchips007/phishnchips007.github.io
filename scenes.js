// The scenes. Each one draws into any box: a letter in the opening, or a full screen further down.
// paint(c, box, focus, t, p): box is {x,y,w,h}, focus is {cx,cy,s} (where the subject sits and how big), t is seconds, p is 0 to 1 through the scene.
window.SCENES = (() => {
  const css = getComputedStyle(document.documentElement), V = (n) => css.getPropertyValue('--color-' + n).trim();
  const K = {}; for (const n of ['dusk-1', 'dusk-2', 'dusk-3', 'burn', 'coast', 'miss', 'fin', 'lilac', 'leg', 'body', 'temper', 'nebula', 'night', 'star', 'steel', 'straw', 'seam', 'spectra', 'spectra-line', 'spectra-hit', 'spectra-dim', 'field', 'ready', 'weak', 'plain', 'field-line', 'dispatch', 'slate', 'mesh', 'ice', 'gpu', 'gpu-top', 'jam', 'light', 'dark']) K[n] = V(n);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, span = (p, a, b) => ease((p - a) / (b - a));
  const bytes = (s) => Uint8Array.from(atob(s), (q) => q.charCodeAt(0));

  /* ---- rocket: a long exposure of the 100 exam flights ---- */
  const D = window.EXAM, EV = D.every, pts = (r) => r.p.length / 4, stepAt = (r, i) => (i >= pts(r) - 1 ? r.n : i * EV);
  const starts = D.runs.map((R) => R.map((r, i) => i * 5)), total = D.runs.map((R, s) => Math.max(...R.map((r, i) => (r ? starts[s][i] + Math.min(r.n, 900) : 0))));
  function seg(g, r, i, X, Y, light, thick) {
    const a = i * 4, b = a + 4, fire = r.p[a + 2] / 9, lost = r.why !== 'landed';
    g.beginPath(); g.moveTo(X(r.p[a] / 10), Y(r.p[a + 1] / 10)); g.lineTo(X(r.p[b] / 10), Y(r.p[b + 1] / 10));
    g.strokeStyle = lost ? K.miss : fire > 0.05 ? K.burn : K.coast;
    if (fire > 0.05) { g.globalAlpha = 0.05 * light; g.lineWidth = 8 * thick; g.stroke(); g.globalAlpha = (lost ? 0.85 : 0.42) * light; g.lineWidth = 1.5 * thick; }
    else { g.globalAlpha = (lost ? 0.5 : 0.24) * light; g.lineWidth = thick; }
    g.stroke(); g.globalAlpha = 1;
  }
  class Film { // builds up as time moves forward, and starts over when it moves back
    constructor(side) { this.side = side; this.c = document.createElement('canvas'); this.g = this.c.getContext('2d'); this.key = ''; this.at = -1; }
    to(u, w, h, d, cx, floor, k, fade) {
      const key = [w, h, d, cx, floor, k].map((v) => Math.round(v * 10)).join(), now = u * total[this.side], R = D.runs[this.side], g = this.g;
      if (key !== this.key) { this.key = key; this.c.width = Math.max(1, Math.round(w * d)); this.c.height = Math.max(1, Math.round(h * d)); this.at = 1e9; }
      if (now < this.at) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); this.heads = R.map(() => 0); }
      this.at = now; g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      const X = (m) => cx + m * k, Y = (m) => floor - m * k, light = clamp(k / 5.4, 0.35, 1), thick = clamp(k / 5, 0.8, 1.6);
      R.forEach((r, i) => {
        if (!r) return; const s = now - starts[this.side][i], n = pts(r) - 1; let j = this.heads[i];
        while (j < n && s >= stepAt(r, j + 1)) { seg(g, r, j, X, Y, light * (fade ? fade(X(r.p[j * 4] / 10), Y(r.p[j * 4 + 1] / 10)) : 1), thick); j++; if (j === n && r.why !== 'landed' && r.why !== 'never down') { const px = X(r.p[n * 4] / 10); g.strokeStyle = K.miss; g.globalAlpha = 0.95; g.lineWidth = 1.7 * thick; g.beginPath(); for (const q of [-2.7, -2.1, -1.57, -1.04, -0.44]) { g.moveTo(px + 3 * Math.cos(q), Y(0) + 3 * Math.sin(q)); g.lineTo(px + 10 * Math.cos(q), Y(0) + 10 * Math.sin(q)); } g.stroke(); g.globalAlpha = 1; } }
        this.heads[i] = j;
      });
      return this.c;
    }
    count() { const R = D.runs[this.side]; return R.filter((r, i) => r && r.why === 'landed' && this.at - starts[this.side][i] >= r.n - 1).length; }
  }
  function where(r, s) { const n = pts(r), a = clamp(Math.floor(s / EV), 0, n - 2), t0 = stepAt(r, a), t1 = stepAt(r, a + 1), u = clamp((s - t0) / Math.max(1, t1 - t0)), i = a * 4; return [mix(r.p[i], r.p[i + 4], u) / 10, mix(r.p[i + 1], r.p[i + 5], u) / 10, r.p[i + 2] / 9, r.p[i + 3] / 10, s >= r.n]; }
  function rocket(x, px, py, tilt, fire, s) {
    x.save(); x.translate(px, py); x.rotate(tilt); x.scale(s / 100, s / 100);
    if (fire > 0.05) { x.fillStyle = K.burn; x.beginPath(); x.moveTo(-12, -12); x.quadraticCurveTo(-10, 28, 0, 64); x.quadraticCurveTo(10, 28, 12, -12); x.fill(); x.fillStyle = K.light; x.beginPath(); x.moveTo(-5, -12); x.quadraticCurveTo(-4, 10, 0, 32); x.quadraticCurveTo(4, 10, 5, -12); x.fill(); }
    x.fillStyle = K.fin; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 13, -46); x.quadraticCurveTo(d * 32, -30, d * 32, 0); x.lineTo(d * 24, 0); x.quadraticCurveTo(d * 23, -14, d * 11, -16); x.fill(); }
    x.fillStyle = K.light; x.beginPath(); x.moveTo(0, -100); x.bezierCurveTo(20, -84, 23, -48, 15, -14); x.lineTo(-15, -14); x.bezierCurveTo(-23, -48, -20, -84, 0, -100); x.fill();
    x.fillStyle = K.dark; x.beginPath(); x.arc(0, -60, 7.5, 0, 7); x.fill(); x.restore();
  }
  function dusk(c, b) { const g = c.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, K['dusk-1']); g.addColorStop(0.62, K['dusk-2']); g.addColorStop(1, K['dusk-3']); c.fillStyle = g; c.fillRect(b.x, b.y, b.w, b.h); }
  const small = new Film(1), films = [new Film(0), new Film(1)];
  // In a letter: the finished exposure, with one rocket flying down it on repeat.
  function launch(c, b, f, t, pick) {
    dusk(c, b); const img = small.to(1, 420, 520, 1.5, 210, 520, 4.2), k = f.s / 120, z = k / 4.2, floor = f.cy + f.s / 2;
    c.drawImage(img, f.cx - 210 * z, floor - 520 * z, 420 * z, 520 * z);
    const r = D.runs[1][pick], len = r.n / 90 + 1.6, s = (t % len) * 90, [x, y, fire, side, done] = where(r, Math.min(s, r.n));
    rocket(c, f.cx + x * k, floor - Math.max(0, y) * k, done ? 0 : clamp(side * 0.05, -0.35, 0.35), done ? 0 : fire, f.s * 0.17);
  }
  // Full screen: crashes first, then the trained flights.
  function flights(c, w, h, d, f, p) {
    dusk(c, { x: 0, y: 0, w, h }); const k = f.s / 122, floor = h - 3, A = span(p, 0.44, 0.56), side = p < 0.5 ? 0 : 1, film = films[side], u = side ? clamp((p - 0.52) / 0.4) : clamp(p / 0.4);
    c.globalAlpha = side ? A * 2 - 1 : 1 - A * 2; c.globalAlpha = clamp(c.globalAlpha); c.drawImage(film.to(u, w, h, d, f.cx, floor, k, side ? null : (x, y) => (f.cx < w * 0.6 ? clamp((y - h * 0.36) / (h * 0.16), 0.1) : clamp((x - w * 0.34) / (w * 0.14), 0.1))), 0, 0, w, h); 
    const r = D.runs[side][side ? 0 : 1] || D.runs[side][0], s = u * (side ? 1500 : 500), [x, y, fire, tilt, done] = where(r, Math.min(s, r.n));
    rocket(c, f.cx + x * k, floor - Math.max(0, y) * k, done && side ? 0 : clamp(tilt * 0.05, -0.4, 0.4), done ? 0 : fire, Math.max(36, f.s * 0.085)); c.globalAlpha = 1;
    c.fillStyle = K.burn; c.fillRect(f.cx - 2 * k, floor - 1, 4 * k, 4);
    return { side, landed: side ? films[1].count() : 0 };
  }

  /* ---- walker: one trained walk from part one ---- */
  const W = window.WALK, frames = (() => { const F = [W.s.map((v) => v / 100)], b = bytes(W.f), n = W.s.length, now = W.s.slice(); for (let i = 0; i < b.length; i += n) { for (let j = 0; j < n; j++) { const v = b[i + j]; now[j] += v > 127 ? v - 256 : v; } F.push(now.map((v) => v / 100)); } return F; })();
  function walk(c, b, f, t) {
    c.fillStyle = K.lilac; c.fillRect(b.x, b.y, b.w, b.h);
    const q = (t * W.fps) % (frames.length - 1.01), i = q | 0, F = frames[i].map((v, j) => mix(v, frames[i + 1][j], q - i)); let mid = 0; for (let j = 0; j < F.length; j += 2) mid += F[j]; mid /= F.length / 2;
    const k = f.s / 3.9, ground = f.cy + f.s * 0.2, P = (m) => [f.cx + (F[2 * m] - mid) * k, ground - F[2 * m + 1] * k], n = 2 * (W.n + 1);
    c.fillStyle = K.leg; c.globalAlpha = 0.2; c.fillRect(b.x, ground, b.w, b.y + b.h - ground); c.globalAlpha = 1; c.fillStyle = K.leg; for (let m = Math.floor(mid - 6); m < mid + 6; m++) c.fillRect(f.cx + (m - mid) * k, ground, 2, k * 0.12);
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = K.leg; c.lineWidth = k * 0.1; W.M.forEach((m) => { c.beginPath(); c.moveTo(...P(m[0])); c.lineTo(...P(m[1])); c.stroke(); });
    const ring = []; for (let j = 0; j < n; j += 2) ring.push(P(j)); for (let j = n - 1; j > 0; j -= 2) ring.push(P(j)); c.fillStyle = c.strokeStyle = K.body; c.lineWidth = k * 0.2; c.beginPath(); ring.forEach((o, j) => (j ? c.lineTo(...o) : c.moveTo(...o))); c.closePath(); c.fill(); c.stroke();
    W.M.forEach((m, j) => { if (j % 2) return; const o = P(m[1]); c.beginPath(); c.arc(o[0], o[1], k * 0.1, 0, 7); c.fill(); });
  }

  /* ---- temper: the real camera mount, drawn from its CAD geometry ---- */
  const glc = document.createElement('canvas'), gl = glc.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); let prog, model;
  const rgb = (n) => { const q = document.createElement('canvas'); q.width = q.height = 1; const g = q.getContext('2d'); g.fillStyle = K[n]; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255); };
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 a,n;uniform vec3 move;uniform vec4 turn;uniform vec3 view;uniform float push;varying vec3 N;void main(){vec3 q=a+move-vec3(0.,0.,view.z);float x=q.x*turn.x-q.y*turn.y,y=q.x*turn.y+q.y*turn.x;vec3 v=vec3(x,q.z*turn.z-y*turn.w*-1.,0.);float d=y*turn.z-q.z*turn.w;v.y=q.z*turn.z+y*turn.w;float w=1.+d*.0016;gl_Position=vec4(v.x*view.x,v.y*view.y,(d*.004-push)*w,w);N=vec3(n.x*turn.x-n.y*turn.y,n.z,n.x*turn.y+n.y*turn.x);}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 N;uniform vec3 ink,shade;uniform float line;void main(){if(line>.5){gl_FragColor=vec4(shade,1.);return;}vec3 m=normalize(N);float l=clamp(dot(m,normalize(vec3(-.55,.75,-.6)))*.5+.5,0.,1.);l=smoothstep(.12,.95,l);gl_FragColor=vec4(mix(shade*1.6+ink*.18,ink,l),1.);}'));
    gl.linkProgram(prog); gl.useProgram(prog); const U = {}; for (const n of ['move', 'turn', 'view', 'push', 'ink', 'shade', 'line']) U[n] = gl.getUniformLocation(prog, n); prog.U = U; prog.a = gl.getAttribLocation(prog, 'a'); prog.n = gl.getAttribLocation(prog, 'n');
    const buf = (a) => { const o = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return o; };
    model = window.PARTS.map((o) => {
      const v = Float32Array.from(new Int16Array(bytes(o.tri).buffer), (q) => q / 100), e = Float32Array.from(new Int16Array(bytes(o.edge).buffer), (q) => q / 100), face = [], by = {};
      for (let i = 0; i < v.length; i += 9) { const a = [v[i + 3] - v[i], v[i + 4] - v[i + 1], v[i + 5] - v[i + 2]], b = [v[i + 6] - v[i], v[i + 7] - v[i + 1], v[i + 8] - v[i + 2]], n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n) || 1, u = n.map((q) => q / l); face.push(u); for (let j = 0; j < 9; j += 3) { const key = v[i + j] + ',' + v[i + j + 1] + ',' + v[i + j + 2]; (by[key] = by[key] || []).push(u); } }
      const N = new Float32Array(v.length); for (let i = 0; i < v.length; i += 3) { const u = face[Math.floor(i / 9)], s = [0, 0, 0]; for (const w of by[v[i] + ',' + v[i + 1] + ',' + v[i + 2]]) if (w[0] * u[0] + w[1] * u[1] + w[2] * u[2] > 0.8) { s[0] += w[0]; s[1] += w[1]; s[2] += w[2]; } N.set(s, i); }
      return { gold: o.name === 'pin' || o.name === 'knob', move: o.move, tri: buf(v), nor: buf(N), n: v.length / 3, edge: buf(e), m: e.length / 3 };
    });
    prog.steel = rgb('steel'); prog.straw = rgb('straw'); prog.line = rgb('seam');
  }
  function mount(size, d, spin, open, lift = 0.42) {
    const px = Math.max(2, Math.round(size * d)); if (glc.width !== px) glc.width = glc.height = px;
    const U = prog.U, z = 1 / mix(50, 74, open); gl.viewport(0, 0, px, px); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enableVertexAttribArray(prog.a);
    gl.uniform4f(U.turn, Math.cos(spin), Math.sin(spin), Math.cos(lift), Math.sin(lift)); gl.uniform3f(U.view, z, z, mix(35, 62, open)); gl.uniform3fv(U.shade, prog.line);
    model.forEach((m) => {
      gl.uniform3f(U.move, ...m.move.map((q) => q * open)); gl.uniform3fv(U.ink, m.gold ? prog.straw : prog.steel); gl.uniform1f(U.line, 0); gl.uniform1f(U.push, 0); gl.enableVertexAttribArray(prog.n);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.tri); gl.vertexAttribPointer(prog.a, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, m.nor); gl.vertexAttribPointer(prog.n, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, m.n);
      gl.disableVertexAttribArray(prog.n); gl.uniform1f(U.line, 1); gl.uniform1f(U.push, 0.004); gl.bindBuffer(gl.ARRAY_BUFFER, m.edge); gl.vertexAttribPointer(prog.a, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.LINES, 0, m.m);
    });
    return glc;
  }
  // The night sky behind it: the same stars every time, more of them in a bigger box, none behind the words.
  const stars = Array.from({ length: 260 }, (_, i) => { const r = (k) => { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); }; return [r(12.9898), r(78.233), 0.5 + r(37.719) ** 6 * 1.3, 0.35 + r(93.989) * 0.6]; });
  function sky(c, b, quiet) {
    const long = Math.max(b.w, b.h), glow = (x, y, r, col, a) => { const g = c.createRadialGradient(b.x + b.w * x, b.y + b.h * y, 0, b.x + b.w * x, b.y + b.h * y, long * r); g.addColorStop(0, K[col]); g.addColorStop(1, 'transparent'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(b.x, b.y, b.w, b.h); };
    c.fillStyle = K.temper; c.fillRect(b.x, b.y, b.w, b.h); glow(0.28, 0.72, 0.5, 'nebula', 0.75); glow(0.8, 0.3, 0.42, 'nebula', 0.5); glow(1, 1, 0.6, 'night', 0.7); glow(0.05, 0, 0.5, 'night', 0.7);
    c.fillStyle = K.star; for (const [x, y, r, a] of stars.slice(0, Math.min(260, Math.round(b.w * b.h / 900)))) { const sx = b.x + x * b.w, sy = b.y + y * b.h; if (quiet && sx > quiet.left - 8 && sx < quiet.right + 8 && sy > quiet.top - 8 && sy < quiet.bottom + 8) continue; c.globalAlpha = a; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  function temper(c, b, f, t, open, d, spin = t * 0.5, quiet = null) { sky(c, b, quiet); if (gl) c.drawImage(mount(f.s, d, spin, open), f.cx - f.s / 2, f.cy - f.s / 2, f.s, f.s); }

  /* ---- spectra: seven clues from a recorded investigation; four of them back the verdict ---- */
  const CLUES = ['Pods', 'Events', 'Logs', 'Memory', 'Errors', 'Releases', 'Database'], CITED = [2, 4, 5, 6], ERR = [1, 0.774, 0.256, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  function spectra(c, b, f, t, p, names) {
    c.fillStyle = K.spectra; c.fillRect(b.x, b.y, b.w, b.h);
    const w = f.s, base = f.cy + f.s * 0.36, call = span(p, 0.42, 0.6), heal = span(p, 0.7, 0.92); c.lineCap = 'round';
    c.fillStyle = K['spectra-dim']; c.fillRect(names ? f.cx - w / 2 : b.x, base, names ? w : b.w, Math.max(1.5, w * 0.004));
    c.globalAlpha = 1 - heal * 0.72; CLUES.forEach((n, i) => {
      const x = f.cx + (i - 3) * w / 7.2, up = span(p, 0.03 + i * 0.05, 0.13 + i * 0.05), hit = CITED.includes(i), hum = 1 + 0.03 * Math.sin(t * 2.2 + i * 1.7), hgt = f.s * up * hum * mix(0.42, hit ? 0.74 : 0.17, call);
      c.strokeStyle = hit && call > 0.5 ? K['spectra-hit'] : call > 0.5 ? K['spectra-dim'] : K['spectra-line']; c.lineWidth = w * (hit ? mix(0.026, 0.046, call) : 0.026); if (up > 0.01) { c.beginPath(); c.moveTo(x, base - c.lineWidth); c.lineTo(x, base - Math.max(c.lineWidth, hgt)); c.stroke(); }
      if (names) { c.fillStyle = K.light; c.globalAlpha = up * (hit ? 1 : mix(1, 0.6, call)) * (1 - heal * 0.5); c.font = `500 ${Math.max(11, w * 0.024)}px "Rethink Sans", sans-serif`; c.textAlign = 'center'; c.fillText(n, x, base + Math.max(20, w * 0.05)); c.globalAlpha = 1 - heal * 0.72; }
    }); c.globalAlpha = 1;
    if (heal > 0) { c.save(); c.beginPath(); c.rect(f.cx - w / 2, b.y, w * heal, b.h); c.clip(); c.strokeStyle = K.light; c.lineWidth = w * 0.009; c.lineJoin = 'round'; c.beginPath(); ERR.forEach((e, i) => { const x = f.cx - w / 2 + (i / 12) * w, y = base - f.s * (0.04 + e * 0.78); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.restore(); }
  }

  /* ---- fieldbook: eight services drilled like core samples ---- */
  function field(c, b, f, t, p) {
    c.fillStyle = K.field; c.fillRect(b.x, b.y, b.w, b.h); const n = SCAN.length, gap = f.s / n, r = gap * 0.36, lay = f.s * 0.135, top = f.cy - f.s * 0.36, flat = 0.34;
    SCAN.forEach(([name, L], i) => {
      const x = f.cx + (i - (n - 1) / 2) * gap, count = L.length, deep = clamp(p * 1.9 - i * 0.11) * count, y0 = top + Math.sin(t * 0.9 + i * 0.8) * f.s * 0.006, solid = L[0] !== 'none', bottom = y0 + deep * lay; c.lineWidth = Math.max(1.2, f.s * 0.0036); c.strokeStyle = K['field-line'];
      if (deep <= 0.02) { c.beginPath(); c.ellipse(x, y0, r, r * flat, 0, 0, 7); c.globalAlpha = 0.35; c.stroke(); c.globalAlpha = 1; return; }
      if (!solid) { c.setLineDash([f.s * 0.012, f.s * 0.012]); c.beginPath(); c.ellipse(x, y0, r, r * flat, 0, 0, 7); c.moveTo(x - r, y0); c.lineTo(x - r, bottom); c.ellipse(x, bottom, r, r * flat, 0, Math.PI, 0, true); c.lineTo(x + r, y0); c.stroke(); c.setLineDash([]); return; }
      for (let j = Math.min(count, Math.ceil(deep)) - 1; j >= 0; j--) { const k = L[j], ya = y0 + j * lay, yb = Math.min(bottom, ya + lay); c.fillStyle = K[k]; c.beginPath(); c.moveTo(x - r, ya); c.lineTo(x - r, yb); c.ellipse(x, yb, r, r * flat, 0, Math.PI, 0, true); c.lineTo(x + r, ya); c.ellipse(x, ya, r, r * flat, 0, 0, Math.PI); c.fill(); c.stroke(); }
      c.fillStyle = K[L[0]]; c.beginPath(); c.ellipse(x, y0, r, r * flat, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = K.light; c.globalAlpha = 0.35; c.fillRect(x - r * 0.62, y0 + r * flat, r * 0.16, Math.max(0, bottom - y0 - r * 0.1)); c.globalAlpha = 1;
    });
  }

  /* ---- dispatch: the cluster surface; waiting piles up, memory sinks in ---- */
  function dispatch(c, b, f, t, p, fine) {
    c.fillStyle = fine ? K.dispatch : K.slate; c.fillRect(b.x, b.y, b.w, b.h); const n = fine ? 34 : 20, sub = fine ? 2 : 1, jam = 1 - span(p, 0.5, 0.78), two = span(p, 0.42, 0.62), a = 0.62 + 0.05 * Math.sin(t * 0.3), ca = Math.cos(a), sa = Math.sin(a), R = f.s * 0.62, G = (x, y, u, v, s) => Math.exp(-((x - u) ** 2 + (y - v) ** 2) / s);
    const H = (x, y) => { const road = Math.exp(-((y - 0.02) ** 2) / 0.012) * (x < 0.32 ? 1 : Math.exp(-((x - 0.32) ** 2) / 0.01)), wave = 0.82 + 0.18 * Math.sin(x * 13 - t * 4); return road * mix(0.07, 0.46, jam) * wave * clamp((x + 1.05) * 1.3) - 0.36 * G(x, y, 0.52, 0.02, 0.035) - 0.36 * two * G(x, y, 0.42, -0.56, 0.035); };
    const P = (x, y) => { const u = x * ca - y * sa, v = x * sa + y * ca; const q = 1 / (1 + v * 0.22); return [f.cx + u * R * q, f.cy + f.s * 0.08 + (v * 0.46 * -1) * R * q - H(x, y) * R * q]; };
    c.lineJoin = 'round'; const grid = new Path2D();
    for (let dir = 0; dir < 2; dir++) for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1; for (let j = 0; j <= n * sub; j++) { const v = (j / (n * sub)) * 2 - 1, q = dir ? P(v, u) : P(u, v); j ? grid.lineTo(...q) : grid.moveTo(...q); } }
    // the grid, then the same lines lit up around each GPU
    c.lineWidth = Math.max(0.8, f.s * (fine ? 0.0021 : 0.006)); c.strokeStyle = fine ? K.mesh : K['gpu-top']; c.globalAlpha = fine ? 0.8 : 0.6; c.stroke(grid);
    const glow = (x, y, g) => { const q = P(x, y), r = R * (fine ? 0.5 : 0.42), a = c.createRadialGradient(q[0], q[1], r * 0.1, q[0], q[1], r); a.addColorStop(0, K.ice); a.addColorStop(1, 'transparent'); c.strokeStyle = a; c.globalAlpha = g; c.lineWidth = Math.max(1.2, f.s * (fine ? 0.0032 : 0.008)); c.stroke(grid); c.globalAlpha = 1; };
    glow(0.52, 0.02, 1); if (two > 0.01) glow(0.42, -0.56, two);
    c.globalAlpha = 1; const m = Math.round(mix(9, 40, jam)); c.fillStyle = K.jam; for (let i = 0; i < m; i++) { const u = (i / m + t * mix(0.35, 0.06, jam)) % 1, x = -0.95 + u * 1.4, q = P(x, 0.02 + (i % 3 - 1) * 0.035); c.beginPath(); c.arc(q[0], q[1] - f.s * 0.008, f.s * (fine ? 0.0085 : 0.016), 0, 7); c.fill(); }
    const box = (x, y, g) => { const s = 0.105, up = 0.13, lo = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([i, j]) => P(x + i, y + j)), z = Math.max(...lo.map((q) => q[1])) - 0, hi = lo.map((q) => [q[0], q[1] - up * R * g]); c.globalAlpha = g; c.lineWidth = Math.max(1, f.s * 0.003); c.fillStyle = K.gpu; c.beginPath(); for (const q of [lo[0], lo[1], hi[1], hi[2], hi[3], hi[0]]) c.lineTo(...q); c.fill(); for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { c.beginPath(); c.moveTo(...lo[i]); c.lineTo(...lo[j]); c.lineTo(...hi[j]); c.lineTo(...hi[i]); c.fill(); } c.fillStyle = K['gpu-top']; c.strokeStyle = K.ice; c.beginPath(); hi.forEach((q) => c.lineTo(...q)); c.closePath(); c.fill(); c.stroke(); c.globalAlpha = 1; };
    if (two > 0.01) box(0.42, -0.56, two); box(0.52, 0.02, 1);
  }
  return { K, clamp, mix, ease, span, dusk, launch, flights, walk, temper, spectra, field, dispatch };
})();
