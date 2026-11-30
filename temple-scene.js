/* Temple scene for the home page.
   Draws a pixel-art Bayon gallery on a 640x360 canvas, with the sky following
   the current time in New York (EST/EDT). Vanilla JS, no dependencies.
   Reduce Motion: the sky is drawn once and nothing animates; walking is instant. */
(function () {
  "use strict";






const VARIANT = 4; // lotus pond
const CFG = [null,
  { yo: 0, tower: 'face', roots: 1, palms: false, water: '', shafts: false, elephants: false, fallen: false },
  { yo: 40, tower: 'lotus', roots: 0, palms: true, water: 'moat', shafts: false, elephants: false, fallen: false },
  { yo: 0, tower: 'face', roots: 3, palms: false, water: '', shafts: true, elephants: false, fallen: true },
  { yo: 40, tower: 'face', roots: 1, palms: true, water: 'pond', shafts: false, elephants: false, fallen: false },
  { yo: 36, tower: 'face', roots: 1, palms: true, water: '', shafts: false, elephants: true, fallen: false }
][VARIANT];
const W = 640, H = 360, GX = [96, 208, 320, 432, 544], WINGS = ['solidworks', 'ai', 'resume', 'games', 'music'];
function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function clamp(v) { return Math.max(0, Math.min(1, v)); }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const SKY = { night: [[8, 10, 28], [20, 24, 58], [46, 40, 86]], gold: [[66, 44, 108], [206, 98, 112], [252, 184, 102]], day: [[58, 128, 204], [124, 184, 228], [236, 224, 196]] };
function estHour() {
  try { const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()); const h = +p.find((x) => x.type === 'hour').value % 24, m = +p.find((x) => x.type === 'minute').value; return h + m / 60; } catch (e) { return 12; }
}


class TempleScene {
  constructor(cv, time, open) { this.cv = cv; this.props = { time: time }; this.open = open; }
  openList() { return this.open; }
  sunState(s) {
    const mode = this.props.time ?? 'auto';
    let h = estHour();
    if (mode === 'day') h = 12.5; else if (mode === 'night') h = 0.5; else if (mode === 'golden') h = 18.1 + Math.sin(s / 20) * 0.35;
    const e = Math.sin(Math.PI * (h - 6) / 12);
    return { h, e };
  }

  start() {
    if (!this.cv) return;
    this.ctx = this.cv.getContext('2d');
    this.sky = this.ctx.createImageData(W, H);
    this.fg = document.createElement('canvas'); this.fg.width = W; this.fg.height = H;
    this.tint = document.createElement('canvas'); this.tint.width = W; this.tint.height = H;
    this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.buildFg();
    const R = rng(42);
    this.clouds = Array.from({ length: 9 }, () => ({ y: 30 + R() * 150 | 0, x: R() * W, len: 50 + R() * 120 | 0, h: 2 + (R() * 4 | 0), sp: 0.5 + R() * 0.9 }));
    this.stars = Array.from({ length: 140 }, () => ({ x: R() * W | 0, y: R() * 200 | 0, p: R() * 6.28, b: R() }));
    this.lotus = Array.from({ length: 16 }, () => ({ x: R() * W | 0, y: R(), k: R() }));
    let last = 0;
    const loop = (now) => {
      if (!this.t0) this.t0 = now;
      if (now - last > 160) { last = now; this.draw(now - this.t0); }
      if (!this.reduced) this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  buildFg() {
    const open = this.openList(); this.fgKey = open.join();
    const c = this.fg.getContext('2d'); c.clearRect(0, 0, W, H);
    const R = rng(7 + VARIANT), yo = CFG.yo;
    const px = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
    const ST = { hi: '#D4C7A8', lt: '#BFB193', mid: '#8F8571', dk: '#605849', deep: '#3F3A31', moss: '#6B7A45', moss2: '#87965A', warm: '#D7A878' };
    const CB = 234 - yo, WT = 244 - yo, WB = 300 - yo, WALK = 309 - yo, BAL = 338 - yo;
    // jungle treeline
    for (let x = 0; x < W; x++) {
      const y0 = CB - 30 + 9 * Math.sin(x * 0.035) + 5 * Math.sin(x * 0.11 + 1) + R() * 4;
      px(x, y0, 1, CB - y0 + 4, '#1B2925'); if (R() > 0.45) px(x, y0, 1, 1, '#2B4135'); if (R() > 0.8) px(x, y0 + 2, 1, 1, '#24372F');
    }
    const palm = (x, base, h) => {
      for (let y = base - h; y < base; y++) px(x + Math.sin(y * 0.05) * 1.2, y, 2, 1, y % 5 ? '#3A2F28' : '#4E4136');
      const cy = base - h;
      for (let a = 0; a < 18; a++) { const ang = (a / 18) * Math.PI * 2; for (let r = 2; r < 14; r++) { const xx = x + Math.cos(ang) * r, yy = cy + Math.sin(ang) * r * 0.75 + (r > 8 ? (r - 8) * 0.5 : 0); px(xx, yy, 1, 1, r < 6 ? '#1F3A26' : (a % 2 ? '#2C5632' : '#3C6E3C')); } }
    };
    if (CFG.palms) { palm(136, CB + 8, 70); palm(608, CB + 8, 84); palm(586, CB + 8, 56); }
    const block = (cx, y, w, h, deco) => {
      const x = cx - w / 2;
      px(x, y, w, h, ST.mid); px(x, y, 3, h, ST.dk); px(x + w - 3, y, 3, h, ST.warm); px(x, y, w, 1, ST.hi); px(x, y + h - 1, w, 1, ST.deep);
      for (let i = 0; i < w * h / 12; i++) { const rx = x + 3 + R() * (w - 6), ry = y + 1 + R() * (h - 2); px(rx, ry, 1, 1, R() > 0.55 ? ST.moss : (R() > 0.5 ? ST.dk : ST.lt)); }
      if (deco) for (let j = 4; j < w - 4; j += 6) px(x + j, y + 2, 2, h - 4, ST.dk);
    };
    const face = (cx, y, w, h) => {
      const D = '#332E27', L = '#C7B999';
      for (let i = 0; i < w - 2; i += 3) { px(cx - w / 2 + 1 + i, y, 2, 3, L); px(cx - w / 2 + 1 + i, y + 3, 1, 1, D); }
      for (let i = 0; i < 3; i++) px(cx - 2 + (i - 1) * 6, y - 3, 3, 3, L);
      px(cx - w / 2 + 1, y + 4, w - 2, 1, D);
      const by = y + Math.round(h * 0.3), ey = y + Math.round(h * 0.4), ny = y + Math.round(h * 0.63), my = y + Math.round(h * 0.75);
      const ew = Math.max(4, Math.round(w * 0.24)), off = Math.max(2, Math.round(w * 0.07));
      px(cx - off - ew, by, ew + 1, 1, D); px(cx + off, by, ew + 1, 1, D); px(cx - off - ew, by + 1, ew + 1, 1, ST.lt); px(cx + off, by + 1, ew + 1, 1, ST.lt);
      px(cx - off - ew + 1, ey, ew - 1, 1, D); px(cx - off - ew, ey + 1, 1, 1, D); px(cx - off - 1, ey + 1, 1, 1, D);
      px(cx + off + 1, ey, ew - 1, 1, D); px(cx + off, ey + 1, 1, 1, D); px(cx + off + ew, ey + 1, 1, 1, D);
      px(cx - off - ew, ey + 2, ew + 1, 1, L); px(cx + off, ey + 2, ew + 1, 1, L);
      px(cx - 1, by + 1, 3, ny - by, L); px(cx - 2, by + 2, 1, ny - by, ST.dk); px(cx - 3, ny, 6, 1, D); px(cx - 3, ny - 1, 1, 1, D); px(cx + 2, ny - 1, 1, 1, D);
      const mw = Math.round(w * 0.44);
      px(cx - mw / 2, my, mw, 1, D); px(cx - mw / 2 - 1, my - 1, 1, 1, D); px(cx + mw / 2, my - 1, 1, 1, D);
      px(cx - mw / 2 + 1, my - 2, mw - 2, 1, ST.lt); px(cx - mw / 2 + 1, my + 1, mw - 2, 2, L); px(cx - mw / 2 + 2, my + 3, mw - 4, 1, ST.dk);
      px(cx - w / 2 - 1, y + Math.round(h * 0.28), 2, Math.round(h * 0.6), ST.dk); px(cx + w / 2 - 1, y + Math.round(h * 0.28), 2, Math.round(h * 0.6), ST.dk);
      px(cx - w / 2, y + Math.round(h * 0.8), 2, 3, ST.lt); px(cx + w / 2 - 2, y + Math.round(h * 0.8), 2, 3, ST.lt);
    };
    const ledges = [], towerSegs = [];
    const faceTower = (cx, height, bw) => {
      let y = CB; const Hh = height;
      block(cx, y - 7, bw + 10, 7, true); y -= 7;
      const bh = Math.round(Hh * 0.42); block(cx, y - bh, bw, bh, false); face(cx, y - bh + 5, bw - 8, bh - 7); towerSegs.push({ cx, top: y - bh, bot: y, w: bw }); y -= bh;
      for (let k = 0; k < 4; k++) {
        const w = Math.round(bw * (0.92 - 0.17 * k)), h = Math.round(Hh * 0.095);
        block(cx, y - h, w, h, true); towerSegs.push({ cx, top: y - h, bot: y, w }); px(cx - w / 2 - 2, y - h, w + 4, 2, ST.hi); ledges.push([cx - w / 2 - 1, y - h + 1], [cx + w / 2, y - h + 1]);
        px(cx - w / 2 - 3, y - h - 2, 2, 2, ST.lt); px(cx + w / 2 + 1, y - h - 2, 2, 2, ST.lt);
        y -= h;
      }
      for (let r = 0; y > CB - Hh; y -= 2, r++) { const w = Math.max(2, Math.round(bw * 0.22 - r * 1.3)); px(cx - w / 2, y - 2, w, 2, r % 2 ? ST.mid : ST.hi); }
    };
    const lotusTower = (cx, base, height, bw) => {
      for (let i = 0; i < height; i++) {
        const p = i / height, y = base - i;
        const w = Math.max(2, Math.round(bw * (p < 0.18 ? 1 - p * 0.4 : Math.pow(1 - p, 0.55) * (1 + 0.3 * Math.sin(Math.min(1, (p - 0.18) / 0.82) * Math.PI)) * 0.95)));
        const rib = i % 5 === 0;
        px(cx - w / 2, y, w, 1, rib ? ST.dk : ST.mid); px(cx - w / 2, y, 2, 1, ST.dk); px(cx + w / 2 - 3, y, 3, 1, rib ? ST.mid : ST.warm);
        if (rib && w > 8) { px(cx - w / 2 - 1, y - 1, 2, 1, ST.lt); px(cx + w / 2 - 1, y - 1, 2, 1, ST.lt); for (let j = 4; j < w - 4; j += 5) px(cx - w / 2 + j, y + 1, 1, 2, ST.lt); }
      }
    };
    if (CFG.tower === 'face') {
      const sh = yo * 0.6;
      faceTower(152, 116 - sh, 32); faceTower(488, 116 - sh, 32); faceTower(96, 140 - sh, 40); faceTower(544, 140 - sh, 40); faceTower(208, 160 - sh, 46); faceTower(432, 160 - sh, 46); faceTower(320, 196 - sh, 62);
    } else {
      for (let k = 0; k < 3; k++) { const w = 420 - k * 90, y = CB - 14 - k * 16; block(320, y, w, 16, true); for (let j = -w / 2 + 12; j < w / 2 - 12; j += 14) px(320 + j, y + 5, 4, 7, ST.deep); }
      const tb = CB - 62; lotusTower(205, tb + 20, 84, 34); lotusTower(435, tb + 20, 84, 34); lotusTower(262, tb, 104, 40); lotusTower(378, tb, 104, 40); lotusTower(320, tb, 150, 50);
    }
    const root = (pts, th) => {
      const [a, b, d] = pts;
      [['#674A36', 1, 1], ['#A47D5C', 0, 0], ['#D3AB85', -1, -1]].forEach(([col, ox, oy], li) => {
        for (let t = 0; t <= 1; t += 0.005) { const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * d[0], y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * d[1]; const s = li === 2 ? 1 : th * (1 - t * 0.4); px(x + ox - s / 2, y + oy - s / 2, s, s, col); }
      });
    };
    const fig = (x0, top, bot, spread) => {
      root([[x0, top], [x0 - 10, (top + bot) / 2], [x0 - 4, bot]], 7); root([[x0 + 4, top + 10], [x0 + spread, top + 40], [x0 + spread + 6, bot]], 4);
      root([[x0 - 2, top + 30], [x0 - spread, top + 50], [x0 - spread - 6, bot]], 4); root([[x0, top + 60], [x0 + spread * 1.6, top + 70], [x0 + spread * 2, top + 100]], 3);
    };
    const blob = (bx, by, r) => { for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) { const q = (xx * xx + yy * yy) / (r * r); if (q > 1 - R() * 0.18) continue; const sh = yy < -r * 0.3 ? '#3C6E3C' : yy > r * 0.4 ? '#1A3322' : '#2A5230'; px(bx + xx, by + yy, 1, 1, R() > 0.85 ? '#5B8F42' : sh); } };
    this.treeRoots = [];
    if (CFG.roots >= 3) {
      fig(214, CB - 70, WB, 14); fig(548, CB - 100, WALK, 18);
      root([[214, CB - 60], [200, WT + 4], [190, WT]], 4); root([[420, CB - 40], [440, WT], [456, WB]], 4);
      for (let x = 120; x < W + 20; x += 34) { if (x > 270 && x < 370) continue; blob(x, -6 + (x % 3) * 4, 16 + (x % 5) * 2); }
    }
    // cornice and roof
    px(0, CB, W, 10, '#6A6252'); for (let x = 0; x < W; x += 5) { px(x, CB + 1, 3, 2, '#A69C85'); px(x, CB + 5, 3, 2, '#8B826D'); }
    px(0, CB - 1, W, 1, '#E2B583'); for (let x = 8; x < W; x += 16) { px(x, CB - 5, 3, 4, ST.lt); px(x + 1, CB - 7, 1, 2, ST.lt); }
    // wall
    px(0, WT, W, WB - WT, ST.mid);
    for (let y = WT; y < WB; y += 7) { px(0, y, W, 1, ST.dk); for (let x = (y / 7) % 2 ? 0 : 7; x < W; x += 14) px(x, y, 1, 7, ST.dk); }
    for (let i = 0; i < 1100; i++) px(R() * W, WT + R() * (WB - WT), 1, 1, R() > 0.6 ? ST.moss : ST.lt);
    for (let i = 0; i < 260; i++) { const x = R() * W; px(x, WB - 1 - R() * 6, 1, 1, ST.moss2); }
    [40, 152, 264, 376, 488, 600].forEach((x) => { px(x - 4, WT, 8, WB - WT, ST.lt); px(x + 3, WT, 1, WB - WT, ST.dk); px(x - 1, WT + 8, 2, 3, ST.dk); px(x - 2, WT + 11, 4, 9, ST.dk); px(x - 3, WT + 13, 1, 4, ST.dk); px(x + 2, WT + 13, 1, 4, ST.dk); px(x - 1, WT + 20, 1, 6, ST.dk); px(x + 1, WT + 20, 1, 6, ST.dk); px(x - 2, WT + 6, 1, 2, ST.dk); px(x + 1, WT + 6, 1, 2, ST.dk); });
    [152, 264, 376, 488].forEach((x) => {
      const bw = 34, bh = 26, by = WT + 12;
      px(x - bw / 2 - 3, by - 3, bw + 6, bh + 6, ST.lt); px(x - bw / 2, by, bw, bh, '#1A1411');
      for (let j = 3; j < bw - 2; j += 5) { px(x - bw / 2 + j, by, 3, bh, ST.mid); px(x - bw / 2 + j, by, 1, bh, ST.lt); for (let r = 4; r < bh; r += 7) px(x - bw / 2 + j - 1, by + r, 5, 2, ST.lt); }
    });
    // doors with frontons
    this.doors = GX.map((x, i) => {
      const big = i === 2, w = big ? 36 : 26, h = big ? 30 : 26, top = WB - h;
      for (let s = 0; s < (big ? 7 : 5); s++) { const fw = (w + 12) - s * (big ? 7 : 6); px(x - fw / 2, top - 8 - s * 3, fw, 3, s % 2 ? ST.mid : ST.lt); px(x - fw / 2 - 2, top - 9 - s * 3, 2, 2, ST.hi); px(x + fw / 2, top - 9 - s * 3, 2, 2, ST.hi); }
      if (big) { const ky = top - 22; px(x - 6, ky, 12, 9, ST.dk); px(x - 4, ky + 2, 2, 2, '#E8C77A'); px(x + 2, ky + 2, 2, 2, '#E8C77A'); px(x - 4, ky + 6, 8, 2, '#1E1A16'); for (let k = -3; k < 4; k += 2) px(x + k, ky + 6, 1, 1, ST.hi); px(x - 8, ky + 1, 2, 4, ST.lt); px(x + 6, ky + 1, 2, 4, ST.lt); }
      px(x - w / 2 - 6, top - 6, w + 12, 6, ST.lt); for (let j = 0; j < w + 10; j += 4) px(x - w / 2 - 5 + j, top - 4, 2, 2, ST.dk);
      px(x - w / 2 - 5, top, 5, h, ST.lt); px(x - w / 2 - 5, top, 1, h, ST.dk); px(x + w / 2, top, 5, h, ST.warm);
      for (let r = 3; r < h; r += 6) { px(x - w / 2 - 4, top + r, 3, 1, ST.dk); px(x + w / 2 + 1, top + r, 3, 1, ST.mid); }
      px(x - w / 2, top, w, h, '#15100D'); px(x - w / 2, top, w, 4, '#0B0807'); px(x - w / 2 + 2, top + 6, w - 4, h - 6, '#1C1511');
      if (!open[i]) { c.save(); c.strokeStyle = '#7A5636'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w / 2, top + 4); c.lineTo(x + w / 2, top + h - 3); c.moveTo(x + w / 2, top + 4); c.lineTo(x - w / 2, top + h - 3); c.stroke(); c.restore(); }
      for (let s = 0; s < 3; s++) px(x - w / 2 - 6 - s * 3, WB + s * 3, w + 12 + s * 6, 3, s % 2 ? ST.dk : ST.lt);
      return { x, w, h, top, open: open[i] };
    });
    // walkway
    px(0, WALK, W, (CFG.elephants ? 308 - yo + 36 : H) - WALK, '#776651');
    for (let y = WALK; y < BAL; y += 8) { px(0, y, W, 1, '#5D4F3E'); for (let x = (y / 8) % 2 ? 0 : 10; x < W; x += 20) px(x, y, 1, 8, '#5D4F3E'); px(0, y + 1, W, 1, '#8C7A61'); }
    for (let i = 0; i < 500; i++) px(R() * W, WALK + R() * (BAL - WALK), 1, 1, R() > 0.5 ? '#695947' : '#968470');
    const lion = (x, by, dir) => {
      px(x - 11, by - 5, 22, 5, ST.dk); px(x - 10, by - 5, 20, 1, ST.lt);
      px(x - 7, by - 17, 14, 12, ST.mid); px(x - 7, by - 17, 2, 12, ST.dk);
      px(x - 9 * dir - (dir < 0 ? 5 : 0), by - 14, 5, 9, ST.dk); px(x - 10 * dir - 1, by - 20, 2, 5, ST.mid); px(x - 10 * dir - 2, by - 22, 4, 2, ST.lt);
      const hx = x + 3 * dir;
      px(hx - 7, by - 31, 14, 3, ST.deep); px(hx - 7, by - 31, 3, 14, ST.deep); px(hx + 4, by - 31, 3, 14, ST.deep); for (let k = 0; k < 14; k += 3) px(hx - 8 + k, by - 33, 2, 2, ST.dk);
      px(hx - 4, by - 28, 8, 11, ST.mid); px(hx - 3, by - 25, 2, 2, '#1E1A16'); px(hx + 1, by - 25, 2, 2, '#1E1A16'); px(hx - 3, by - 26, 2, 1, ST.hi); px(hx + 1, by - 26, 2, 1, ST.hi);
      px(hx - 1, by - 23, 2, 2, ST.dk); px(hx - 3, by - 20, 6, 2, '#1E1A16'); px(hx - 3, by - 20, 1, 1, ST.hi); px(hx + 2, by - 20, 1, 1, ST.hi);
      px(hx - 4, by - 15, 3, 10, ST.lt); px(hx + 1, by - 15, 3, 10, ST.lt); px(hx - 4, by - 6, 3, 1, ST.dk); px(hx + 1, by - 6, 3, 1, ST.dk);
    };
    lion(GX[2] - 40, WALK + 6, 1); lion(GX[2] + 40, WALK + 6, -1);
    // naga balustrade
    px(0, BAL, W, 6, ST.mid); px(0, BAL, W, 1, ST.hi); px(0, BAL + 5, W, 1, ST.deep); for (let x = 0; x < W; x += 6) px(x, BAL + 2, 3, 2, ST.lt);
    for (let x = 40; x < 600; x += 26) { px(x, BAL + 6, 6, 10, ST.dk); px(x, BAL + 6, 1, 10, ST.lt); }
    // Seven-headed naga at each end: the rail rises into a post, a neck, then a fanned hood of heads
    [[22, 1], [618, -1]].forEach(([cx, d]) => {
      px(cx - 8, BAL - 4, 16, 18, ST.mid); px(cx - 8, BAL - 4, 16, 1, ST.hi); px(cx - 8, BAL - 4, 2, 18, ST.dk);
      px(cx - 4, BAL - 10, 8, 8, ST.mid); px(cx - 4, BAL - 10, 2, 8, ST.dk);
      const bx = cx, by = BAL - 9;
      for (let r = 2; r <= 19; r++) for (let a = 0.08; a <= 0.92; a += 0.15 / r) { const x = bx + Math.cos(Math.PI * a) * r * d, y = by - Math.sin(Math.PI * a) * r * 1.15; px(x, y, 1, 1, r > 16 ? ST.lt : ST.mid); }
      for (let k = 0; k < 7; k++) {
        const a = Math.PI * (0.12 + k * 0.76 / 6), ca = Math.cos(a) * d, sa = Math.sin(a);
        for (let s = 0.25; s <= 0.9; s += 0.06) px(bx + ca * s * 19, by - sa * s * 22, 1, 1, ST.dk);
        const hx = bx + ca * 20, hy = by - sa * 23;
        px(hx - 3, hy - 3, 7, 6, ST.mid); px(hx - 2, hy - 3, 5, 1, ST.hi); px(hx - 3, hy + 2, 7, 1, ST.dk);
        px(hx - 1 + d, hy - 1, 1, 1, '#1E1A16'); px(hx + 1 + d, hy - 1, 1, 1, '#1E1A16'); px(hx - 1, hy + 1, 3, 1, ST.deep);
      }
    });
    if (CFG.fallen) [[140, 6], [270, 4], [470, 7], [600, 5]].forEach(([x, s]) => { px(x, BAL - s * 2 - 1, s * 3, s * 2, ST.mid); px(x, BAL - s * 2 - 1, s * 3, 1, ST.hi); px(x + s * 3 - 2, BAL - s * 2 - 1, 2, s * 2, ST.dk); px(x + 2, BAL - s, 3, 2, ST.moss); });
    if (CFG.elephants) {
      const TY = 308 - yo + 6, TB = H;
      px(0, TY, W, TB - TY, ST.mid); px(0, TY, W, 2, ST.hi);
      for (let x = 30; x < W; x += 92) {
        const by = TB - 4;
        px(x, by - 30, 40, 18, ST.lt); px(x, by - 30, 40, 1, ST.hi); px(x + 38, by - 30, 2, 18, ST.dk);
        px(x - 12, by - 34, 16, 16, ST.lt); px(x - 12, by - 34, 16, 1, ST.hi); px(x - 2, by - 31, 7, 12, ST.mid); px(x - 9, by - 29, 2, 2, '#1E1A16');
        for (let t = 0; t < 20; t++) px(x - 12 + Math.sin(t * 0.12) * 2, by - 20 + t, 4, 1, ST.lt);
        px(x - 15, by - 22, 5, 1, ST.hi);
        [2, 12, 26, 34].forEach((l) => { px(x + l, by - 13, 5, 13, ST.lt); px(x + l + 4, by - 13, 1, 13, ST.dk); });
        px(x + 40, by - 28, 2, 10, ST.dk);
      }
      for (let i = 0; i < 400; i++) px(R() * W, TY + R() * (TB - TY), 1, 1, R() > 0.6 ? ST.moss : ST.dk);
    }
    const vine = (x, y, len) => {
      for (let j = 0; j < len; j++) { const vx = x + Math.round(Math.sin(j * 0.33 + x) * Math.min(1.6, j * 0.15)); px(vx, y + j, 1, 1, '#2E4F2A'); if (j % 3 === 0) { const s = (j / 3) % 2 ? 1 : -2; px(vx + s, y + j, 2, 2, '#4F8A3A'); px(vx + s + (s > 0 ? 1 : 0), y + j, 1, 1, '#8FBF5C'); } }
    };
    const vines = [[36, CB, 36], [64, CB, 30], [130, CB, 18], [248, CB, 34], [300, CB, 14], [395, CB, 24], [470, CB, 44], [586, CB, 30], [628, CB, 18]];
    ledges.forEach(([x, y], i) => { if (i % 3 === 0) vines.push([x, y, 14 + (i % 4) * 6]); });
    if (CFG.roots >= 1 && CFG.tower === 'face') vines.push([28, CB - 92, 30], [88, CB - 98, 26], [14, CB - 122, 22], [104, CB - 96, 18]);
    if (CFG.roots >= 3) vines.push([170, CB, 50], [520, CB, 56], [360, CB, 46], [154, 6, 60], [460, 6, 70]);
    const wood = (pts, th) => { const [a, b, d] = pts; [['#3E2B1E', 1, 1], ['#6A4A33', 0, 0], ['#94704F', -1, -1]].forEach(([col, ox, oy], li) => { for (let t = 0; t <= 1; t += 0.006) { const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * d[0], y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * d[1]; const s = li === 2 ? 1 : th; px(x + ox - s / 2, y + oy - s / 2, s, s, col); } }); };
    const wrapVine = (cx, y0, y1, w, turns, th) => {
      for (let y = y0; y < y1; y++) {
        const a = ((y - y0) / (y1 - y0)) * turns * Math.PI * 2, x = cx + Math.sin(a) * (w / 2 + 1), front = Math.cos(a) > 0;
        if (front) { px(x - th / 2, y, th, 1, '#6A4A33'); px(x - th / 2, y, 1, 1, '#3E2B1E'); px(x + th / 2 - 1, y, 1, 1, '#94704F'); if ((y % 9) === 0) { px(x + th / 2, y - 1, 3, 2, '#4F8A3A'); px(x + th / 2 + 1, y - 1, 1, 1, '#8FBF5C'); } }
        else if (Math.abs(Math.sin(a)) > 0.9) px(x - 1, y, 2, 1, '#3E2B1E');
      }
    };
    if (CFG.tower === 'face') {
      wrapVine(208, CB - 150 + yo * 0.6, CB - 40, 34, 1.5, 2); wrapVine(544, CB - 120 + yo * 0.6, CB - 10, 30, 2, 3); wrapVine(432, CB - 70, CB - 6, 36, 1, 2);
    }
    [40, 264, 488, 600].forEach((x, i) => wrapVine(x, WT, WB, 8, 2 + i % 2, 2));
    // Ta Prohm style: a silk-cotton tree sits on the gallery roof beside the SolidWorks gate,
    // its pale roots pouring down the wall, framing the doorway and spreading over the walkway.
    if (CFG.roots >= 1 && CFG.tower === 'face') {
      const BX = 58, RL = '#D3BFA2', RM = '#AE9576', RD = '#6E5A46';
      const rootT = (pts, t0, t1) => {
        const [a, b, d] = pts;
        for (let pass = 0; pass < 3; pass++) for (let s = 0; s <= 1; s += 0.004) {
          const x = (1 - s) * (1 - s) * a[0] + 2 * (1 - s) * s * b[0] + s * s * d[0], y = (1 - s) * (1 - s) * a[1] + 2 * (1 - s) * s * b[1] + s * s * d[1];
          const th = t0 + (t1 - t0) * s;
          if (pass === 0) px(x - th / 2 + 1, y - th / 2 + 1, th, th, RD);
          else if (pass === 1) px(x - th / 2, y - th / 2, th, th, RM);
          else { px(x - th / 2, y - th / 2, Math.max(1, th * 0.3), th * 0.8, RL); if (R() > 0.985) px(x, y, 2, 1, ST.moss); }
        }
      };
      rootT([[BX - 4, CB - 58], [BX - 22, CB - 92], [BX - 30, CB - 122]], 11, 5); rootT([[BX + 4, CB - 60], [BX + 22, CB - 96], [BX + 38, CB - 112]], 10, 5); rootT([[BX, CB - 62], [BX - 2, CB - 104], [BX - 6, CB - 140]], 11, 5);
      for (let y = CB - 66; y < CB + 4; y++) {
        const k = (y - (CB - 66)) / 70, w = 22 + k * k * 26, x0 = BX - w / 2 + Math.sin(y * 0.08) * 1.5;
        px(x0, y, w, 1, RM); px(x0, y, 3, 1, RD); px(x0 + w - 3, y, 3, 1, RL);
        for (let g = 6; g < w - 5; g += 7) { px(x0 + g + Math.round(Math.sin(y * 0.15 + g) * 1.5), y, 2, 1, RL); px(x0 + g + 3 + Math.round(Math.sin(y * 0.15 + g) * 1.5), y, 1, 1, RD); }
      }
      [[BX - 2, CB - 128, 30], [BX - 30, CB - 108, 22], [BX + 30, CB - 116, 24], [BX - 12, CB - 156, 24], [BX + 18, CB - 150, 20], [BX - 44, CB - 134, 16], [BX + 50, CB - 100, 14]].forEach(([bx, by, r]) => blob(bx, by, r));
      rootT([[BX - 14, CB + 2], [BX - 34, WT + 20], [BX - 46, WALK + 4]], 13, 7);
      rootT([[BX - 4, CB + 4], [BX - 14, WT + 32], [BX - 18, WALK + 2]], 11, 6);
      rootT([[BX + 8, CB + 4], [BX + 18, WT + 18], [BX + 20, WB + 4]], 11, 7);
      rootT([[BX + 14, CB + 2], [BX + 46, CB + 16], [BX + 58, WT + 28]], 9, 7); rootT([[BX + 58, WT + 28], [BX + 62, WB - 12], [BX + 66, WALK + 4]], 7, 6);
      rootT([[BX + 18, CB], [BX + 70, CB + 8], [BX + 90, WT + 30]], 6, 3);
      rootT([[BX - 18, CB], [BX - 40, CB + 4], [BX - 52, WT + 8]], 7, 4);
      rootT([[BX - 46, WALK + 4], [BX - 54, WALK + 8], [BX - 62, WALK + 12]], 6, 3); rootT([[BX - 18, WALK + 2], [BX - 26, WALK + 12], [BX - 8, WALK + 16]], 5, 3);
      rootT([[BX + 20, WB + 4], [BX + 22, WALK + 4], [BX + 10, WALK + 10]], 6, 3); rootT([[BX + 66, WALK + 4], [BX + 80, WALK + 10], [BX + 92, WALK + 12]], 5, 3);
    }
    // Hanging lianas: each loop starts and ends on the same tower or on the wall, never tower to tower
    // Woody lianas spiralling round four towers. Each is different: turns, start angle, thickness,
    // and whether a loose end hangs off. Front passes are drawn; back passes disappear behind the stone.
    const widthAt = (cx, y) => { const s = towerSegs.find((g) => g.cx === cx && y >= g.top && y < g.bot); return s ? s.w : 0; };
    const woodWrap = (cx, y0, y1, turns, phase, th, tail) => {
      let prev = null, last = null;
      for (let y = y0; y <= y1; y += 0.5) {
        const w = widthAt(cx, y); if (!w) { prev = null; continue; }
        const a = phase + ((y - y0) / (y1 - y0)) * turns * Math.PI * 2, x = cx + Math.sin(a) * (w / 2 + 1);
        if (Math.cos(a) > 0) {
          if (prev && Math.abs(prev - x) > 1) { const lo = Math.min(prev, x), hi = Math.max(prev, x); px(lo, y - th / 2, hi - lo + 1, th, '#5E4230'); }
          px(x - th / 2, y - th / 2, th, th, '#6A4A33'); px(x - th / 2, y - th / 2, th, 1, '#94704F'); px(x - th / 2, y + th / 2 - 1, th, 1, '#3E2B1E');
          if (((y * 2) | 0) % 19 === 0) { px(x + th / 2, y - 2, 3, 2, '#4F8A3A'); px(x + th / 2 + 1, y - 2, 1, 1, '#8FBF5C'); }
          prev = x; last = [x, y];
        } else { if (Math.abs(Math.sin(a)) > 0.93) px(x - 1, y - 1, 2, 2, '#3E2B1E'); prev = null; }
      }
      if (tail && last) { const dd = tail; wood([[last[0], last[1]], [last[0] + 8 * dd, last[1] + 10], [last[0] + 3 * dd, last[1] + 26]], 2); vine(last[0] + 3 * dd, last[1] + 26, 10); }
    };
    if (CFG.tower === 'face') {
      woodWrap(208, CB - 112, CB - 68, 1.5, 0.2, 3, 1);
      woodWrap(320, CB - 140, CB - 82, 2.25, 1.3, 4, 0);
      woodWrap(432, CB - 104, CB - 66, 1.0, 2.6, 3, -1);
      woodWrap(544, CB - 98, CB - 58, 1.75, 0.6, 2, 1);
    }
    wood([[150, WT + 2], [176, WT + 22], [200, WT + 2]], 2); wood([[440, WT + 2], [462, WT + 20], [486, WT + 2]], 2);
    vines.forEach(([x, y, l]) => vine(x, y, l * (CFG.roots >= 3 ? 1.3 : 1)));
    for (let i = 0; i < 120; i++) px(R() * W, CB - 1 + R() * 3, 2, 2, R() > 0.5 ? '#3E6B33' : '#5B8F42');
    this.walkY = WALK; this.balY = BAL;
  }

  draw(ms) {
    const ctx = this.ctx, d = this.sky.data, s = ms / 1000, yo = CFG.yo;
    const { h, e } = this.sunState(s);
    const n = clamp(-e / 0.22), g = clamp(1 - Math.abs(e - 0.04) / 0.26);
    const pal = e <= -0.15 ? SKY.night : e < 0 ? SKY.night.map((c, i) => mix(c, SKY.gold[i], (e + 0.15) / 0.15)) : SKY.gold.map((c, i) => mix(c, SKY.day[i], e / 0.32));
    const [top, mid, hor] = pal;
    const horizonY = 250 - yo;
    const sx = 40 + ((h - 6) / 12) * 560, sy = horizonY - e * 200, sr = 20 - 6 * clamp(e / 0.5);
    const mh = (h + 12) % 24, me = Math.sin(Math.PI * (mh - 6) / 12), mx = 40 + ((mh - 6) / 12) * 560, my = horizonY - me * 200;
    const sunTop = mix([255, 214, 150], [255, 250, 230], e / 0.5), sunBot = mix([242, 96, 70], [255, 236, 190], e / 0.4);
    const day = clamp(e / 0.3);
    const cl = mix(mix([60, 56, 96], [255, 168, 136], 1 - n), [250, 250, 246], day), clTop = mix(mix([84, 78, 120], [255, 214, 170], 1 - n), [255, 255, 255], day);
    for (let y = 0; y < H; y++) {
      const col = y < 150 ? mix(top, mid, y / 150) : mix(mid, hor, (y - 150) / (horizonY - 150));
      for (let x = 0; x < W; x++) {
        let c = col;
        if (e > -0.12) { const dx = x - sx, dy = y - sy, dd = dx * dx + dy * dy; if (dd < sr * sr) { const ry = (dy + sr) / (2 * sr); if (!(e < 0.25 && dy > 0 && ((dy | 0) % 6) < Math.min(4, 1 + dy / 6))) c = mix(sunTop, sunBot, ry); } else if (dd < (sr + 12) * (sr + 12)) c = mix(c, sunBot, 0.25 * (1 - day * 0.6)); }
        if (me > -0.1 && n > 0) { const dx = x - mx, dy = y - my, dd = dx * dx + dy * dy; if (dd < 144) { c = [232, 230, 214]; if ((dx + 3) * (dx + 3) + (dy + 2) * (dy + 2) < 6 || (dx - 4) * (dx - 4) + (dy - 3) * (dy - 3) < 4) c = [196, 194, 182]; } else if (dd < 400) c = mix(c, [120, 130, 170], 0.18); }
        const b = BAYER[(y & 3) * 4 + (x & 3)] / 16, o = (y * W + x) * 4;
        for (let k = 0; k < 3; k++) { const v = c[k] / 10, f = Math.floor(v); d[o + k] = Math.min(255, (v - f > b ? f + 1 : f) * 10); }
        d[o + 3] = 255;
      }
    }
    if (n > 0) this.stars.forEach((st) => { const a = n * (0.5 + 0.5 * Math.sin(s * 2 + st.p)) * (0.4 + st.b * 0.6); if (a < 0.25) return; const o = (st.y * W + st.x) * 4, v = 150 + a * 105; d[o] = v; d[o + 1] = v; d[o + 2] = Math.min(255, v + 20); });
    this.clouds.forEach((k) => {
      const x0 = ((k.x - s * k.sp * 3) % (W + 200) + W + 200) % (W + 200) - 160;
      for (let j = 0; j < k.h; j++) for (let x = Math.max(0, x0 + j * 4 | 0); x < Math.min(W, x0 + k.len - j * 4); x++) { const o = ((k.y + j) * W + x) * 4, c = j === 0 ? clTop : cl; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; }
    });
    ctx.putImageData(this.sky, 0, 0);
    ctx.fillStyle = n > 0.5 ? '#0E0B16' : '#2A1B2E';
    for (let i = 0; i < 5; i++) { const bx = ((420 - s * 7 - i * 26) % 760 + 760) % 760 - 60, by = 80 + i * 8 + Math.sin(s * 2 + i) * 2, wg = (s * 4 + i) % 2 < 1; ctx.fillRect(bx | 0, by | 0, 1, 1); ctx.fillRect(bx - 2 | 0, by - (wg ? 1 : 0) | 0, 2, 1); ctx.fillRect(bx + 1 | 0, by - (wg ? 1 : 0) | 0, 2, 1); }
    const tc = this.tint.getContext('2d');
    tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, W, H); tc.drawImage(this.fg, 0, 0);
    tc.globalCompositeOperation = 'source-atop';
    if (n > 0) { tc.fillStyle = 'rgba(16,20,58,' + (0.6 * n).toFixed(3) + ')'; tc.fillRect(0, 0, W, H); }
    if (g > 0) { tc.fillStyle = 'rgba(255,140,70,' + (0.16 * g).toFixed(3) + ')'; tc.fillRect(0, 0, W, H); }
    ctx.drawImage(this.tint, 0, 0);
    if (CFG.shafts && day > 0.2) { ctx.fillStyle = 'rgba(255,244,200,' + (0.07 * day).toFixed(3) + ')'; for (let k = 0; k < 4; k++) { const x0 = 140 + k * 110 + Math.sin(s / 6 + k) * 6; for (let y = 0; y < 300 - yo; y += 2) ctx.fillRect(x0 + y * 0.45 | 0, y, 18, 2); } }
    const glow = Math.max(n, g * 0.5);
    (this.doors || []).forEach((dr) => {
      if (!dr.open) return;
      const a = 0.12 + 0.55 * glow + 0.05 * Math.sin(s * 5 + dr.x);
      ctx.fillStyle = 'rgba(255,170,80,' + a.toFixed(3) + ')'; ctx.fillRect(dr.x - dr.w / 2 + 2 | 0, dr.top + 6, dr.w - 4, dr.h - 6);
      if (glow > 0.3) { [[-dr.w / 2 - 9, 0], [dr.w / 2 + 6, 0]].forEach(([ox]) => { const lx = dr.x + ox | 0, ly = dr.top + 6; ctx.fillStyle = 'rgba(255,190,90,' + (0.18 * glow).toFixed(3) + ')'; ctx.fillRect(lx - 4, ly - 4, 11, 11); ctx.fillStyle = '#FFD27A'; ctx.fillRect(lx, ly, 3, 4); ctx.fillStyle = '#6A3A1E'; ctx.fillRect(lx, ly - 1, 3, 1); }); }
    });
    if (CFG.water) {
      const wy = this.balY + 16, depth = H - wy;
      for (let y = wy; y < H; y++) { const src = wy - (y - wy) * 1.6 - 2; if (src < 0) continue; const off = Math.sin(y * 0.9 + s * 3) * (1 + (y - wy) / 18); ctx.drawImage(this.cv, 0, src | 0, W, 1, off | 0, y, W, 1); }
      ctx.fillStyle = 'rgba(20,46,58,' + (0.45 + 0.25 * n).toFixed(3) + ')'; ctx.fillRect(0, wy, W, depth);
      ctx.fillStyle = 'rgba(255,240,210,' + (0.25 * (1 - n)).toFixed(3) + ')'; for (let y = wy + 2; y < H; y += 5) for (let x = ((y * 37 + (s * 8 | 0)) % 40); x < W; x += 40) ctx.fillRect(x, y, 6, 1);
      if (CFG.water === 'pond') this.lotus.forEach((l) => { const x = l.x, y = wy + 4 + (l.y * (depth - 10) | 0); ctx.fillStyle = '#2E6B3A'; ctx.fillRect(x - 5, y, 10, 3); ctx.fillStyle = '#4C8F4A'; ctx.fillRect(x - 4, y, 8, 1); if (l.k > 0.5) { ctx.fillStyle = '#F2A3B8'; ctx.fillRect(x - 2, y - 4, 4, 4); ctx.fillStyle = '#FFD1DC'; ctx.fillRect(x - 1, y - 5, 2, 2); ctx.fillStyle = '#D9708F'; ctx.fillRect(x - 3, y - 2, 1, 2); ctx.fillRect(x + 2, y - 2, 1, 2); } });
    }
    if (n > 0.5) { const R = rng(Math.floor(s * 3)); ctx.fillStyle = 'rgba(214,255,140,' + Math.min(1, (n - 0.5) * 2).toFixed(2) + ')'; for (let i = 0; i < 16; i++) if (R() > 0.35) ctx.fillRect(R() * W | 0, 180 - yo + R() * 140 | 0, 1, 1); }
  }

}
window.TempleScene = TempleScene;
window.TEMPLE_GEOMETRY = { W: W, H: H, GX: GX, yo: CFG.yo };
})();
