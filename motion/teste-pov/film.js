// Teste B v2 · POV no celular (CH Automações). Pure function of time: window.seek(t) paints frame t.
// 80 bpm grid, 38 story beats + 13.4 beats of reading holds = 51.4 beats (38.55 s): slower, every message held long enough to read.
// The phone and the chat are drawn in code (illustrative conversation, fictitious names).
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, shake, font, text, fill, rrect, zoomAbout, kf, noise1, layout } = M;

const C = { bg: '#05010f', roxo: '#7c3aed', ciano: '#00d4ff', branco: '#ffffff', mut: '#b7abd9', tinta: '#05010f' };
const D = 'Display', UI = 'UI';
const X0 = 72, XW = 858;
const SW = 480, SH = 1040;   // phone screen, local units

const HITS = [
  [0, 'vibra', 'thud', { pitch: 70, to: 50 }],
  [0, 'notificação', 'blip', { pitch: 'E6' }],
  [4, 'câmera recua', 'whoosh', { len: 0.6, from: 1800, to: 500 }],
  [4.3, 'fechou', 'type', { len: 0.5, n: 7 }],
  [5.3, 'não espera', 'type', { len: 0.4, n: 5 }],
  [7.5, 'tela apaga', 'tick'],
  [8, '23:58', 'tick'],
  [9, '06:30', 'tick'],
  [10, '08:01', 'tick'],
  [11.4, 'push', 'whoosh', { len: 0.4, from: 600, to: 2000 }],
  [12.4, 'achei outro', 'thud'],
  [16.2, 'rebobina', 'whoosh', { len: 1.1, from: 3200, to: 300 }],
  [18, 'volta às 22:47', 'swell'],
  [19, 'toque', 'click'],
  [20.6, 'thays digitando', 'type', { len: 0.7, n: 8 }],
  [21.5, 'resposta', 'pop', { pitch: 'C6' }],
  [24.8, '8h!', 'pop', { pitch: 'A5' }],
  [26.3, 'confirmado', 'pop', { pitch: 'E6' }],
  [29, 'na agenda', 'impact'],
  [33, 'cartão final', 'whoosh', { len: 0.4 }],
  [33.4, 'logo', 'bell', { pitch: 'E6' }],
];
const HOLDS = [[6.6, 2.0], [12.8, 1.0], [18.5, 0.8], [20.9, 3.2], [22.2, 2.0], [25.9, 0.6], [28.3, 1.8], [29.6, 1.3], [37.5, 0.7]];

// ---------------------------------------------------------------- reading holds: real beats -> story beats
// [storyBeat, extraBeats]: at storyBeat the picture holds still for extraBeats (text stays up to be read);
// a negative extra skips that many story beats (a cut). Hits are written in story beats and mapped to real beats.
function warp(u) {
  let off = 0;
  for (const [s0, e] of HOLDS) {
    const r0 = s0 + off;
    if (u < r0) break;
    if (e > 0 && u < r0 + e) return s0;
    off += e;
  }
  return u - off;
}
function unwarp(s) {
  let off = 0;
  for (const [s0, e] of HOLDS) {
    if (s < s0) break;
    if (e < 0 && s < s0 - e) return null;  // inside a cut
    off += e;
  }
  return s + off;
}
const realHits = (hits) => hits.map(([b, ...r]) => [unwarp(b), ...r]).filter(([b]) => b !== null);

// ---------------------------------------------------------------- the room: a counter at night under one lamp
function room(ctx, u) {
  const wall = ctx.createLinearGradient(0, 0, 0, H * 0.45);
  wall.addColorStop(0, '#0a0610'); wall.addColorStop(1, '#16100c');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H * 0.45);
  const top = ctx.createLinearGradient(0, H * 0.45, 0, H);
  top.addColorStop(0, '#2b1b10'); top.addColorStop(1, '#0d0805');
  ctx.fillStyle = top; ctx.fillRect(0, H * 0.45, W, H * 0.55);
  // wood grain, seeded
  ctx.globalAlpha = 0.18; ctx.strokeStyle = '#000';
  for (let i = 0; i < 26; i++) {
    const y = H * 0.45 + i * 42 + M.hash01(i, 5) * 20;
    ctx.lineWidth = 1 + M.hash01(i, 6) * 3;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * 0.3, y + 18 * noise1(i, 2), W * 0.7, y - 14, W, y + 10 * noise1(i, 3)); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // warm lamp pool, breathing a touch
  const lx = 760 + noise1(u * 0.15, 4) * 10, ly = 1050;
  const lamp = ctx.createRadialGradient(lx, ly, 40, lx, ly, 900);
  lamp.addColorStop(0, 'rgba(255,196,130,.30)'); lamp.addColorStop(0.5, 'rgba(255,170,90,.10)'); lamp.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lamp; ctx.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- phone + screens
function phone(ctx, cx, cy, s, rot, tilt, screen) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s * (1 - tilt)); ctx.transform(1, 0, -tilt * 0.6, 1, 0, 0);
  ctx.save(); ctx.translate(26, 40); rrect(ctx, -270, -550, 540, 1100, 78); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.filter = 'blur(26px)'; ctx.fill(); ctx.restore();
  rrect(ctx, -270, -550, 540, 1100, 78); ctx.fillStyle = '#16131d'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,200,150,.25)'; ctx.stroke();
  ctx.save(); rrect(ctx, -SW / 2, -SH / 2, SW, SH, 56); ctx.clip(); ctx.translate(-SW / 2, -SH / 2);
  screen(ctx);
  ctx.restore();
  rrect(ctx, -60, -520, 120, 32, 16); ctx.fillStyle = '#000'; ctx.fill();
  ctx.restore();
}

function lockScreen(ctx, time, notes, dim = 0, smear = 0, inner = false) {
  const g = ctx.createLinearGradient(0, 0, SW, SH); g.addColorStop(0, '#2c1a4f'); g.addColorStop(1, '#0d0820');
  ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH);
  const day = time >= '12' ? 'segunda-feira' : 'terça-feira';
  text(ctx, day, SW / 2, 150, font(26, 500, UI), 'rgba(255,255,255,.8)', 'center');
  // the clock smears vertically while the night rewinds
  for (let k = smear > 0 ? -3 : 0; k <= (smear > 0 ? 3 : 0); k++) {
    ctx.globalAlpha = k === 0 ? 1 : 0.22;
    text(ctx, time, SW / 2, 290 + k * smear * 14, font(138, 800, D), C.branco, 'center', -4);
  }
  ctx.globalAlpha = 1;
  notes.forEach(([who, msg, k], i) => {
    if (k <= 0) return;
    const ty0 = 380 + i * 150, y = i ? lerp(ty0 - 90, ty0, k) : lerp(-140, ty0, k);
    ctx.globalAlpha = clamp(k * 2);
    rrect(ctx, 22, y, SW - 44, 130, 30); ctx.fillStyle = 'rgba(245,242,252,.95)'; ctx.fill();
    rrect(ctx, 40, y + 22, 54, 54, 14); ctx.fillStyle = '#25d366'; ctx.fill();
    rrect(ctx, 54, y + 36, 26, 20, 6); ctx.fillStyle = '#fff'; ctx.fill();
    text(ctx, who, 110, y + 50, font(30, 700, UI), C.tinta);
    ctx.font = font(28, 500, UI); const ms = Math.min(28, Math.floor(28 * 342 / ctx.measureText(msg).width));
    text(ctx, msg, 110, y + 96, font(ms, 500, UI), '#3a3350');
    ctx.globalAlpha = 1;
  });
  if (inner) text(ctx, 'Conversa ilustrativa. Nomes de exemplo.', SW / 2, 345, font(18, 600, UI), 'rgba(255,255,255,.82)', 'center');
  if (dim > 0) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(0, 0, SW, SH); }
}

function bubble(ctx, y, str, mine, k, who) {
  if (k <= 0) return 0;
  ctx.font = font(30, 500, UI);
  const lines = []; let line = '';
  for (const w of str.split(' ')) { const tl = line ? line + ' ' + w : w; if (ctx.measureText(tl).width > 350) { lines.push(line); line = w; } else line = tl; }
  lines.push(line);
  const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 48, bh = lines.length * 40 + 44 + (who ? 30 : 0);
  const x = mine ? SW - 20 - bw : 20;
  ctx.save(); zoomAbout(ctx, lerp(0.7, 1, k), mine ? x + bw : x, y + bh);
  ctx.globalAlpha = clamp(k * 1.5);
  rrect(ctx, x, y, bw, bh, 22); ctx.fillStyle = mine ? '#0f5a52' : '#ffffff'; ctx.fill();
  let ty = y + 46;
  if (who) { text(ctx, who, x + 24, y + 38, font(22, 700, UI), C.ciano); ty += 32; }
  lines.forEach((l, i) => text(ctx, l, x + 24, ty + i * 40, font(30, 500, UI), mine ? '#fff' : C.tinta));
  ctx.restore();
  return bh + 16;
}

function chat(ctx, u) {
  ctx.fillStyle = '#0b141a'; ctx.fillRect(0, 0, SW, SH);
  // conversation, clipped below the app header so nothing slides over the camera or the name
  ctx.save(); ctx.beginPath(); ctx.rect(0, 150, SW, SH - 150); ctx.clip();
  // WhatsApp-style system notice: the disclaimer lives inside the chat
  ctx.font = font(22, 600, UI);
  const nt = 'Conversa ilustrativa. Nomes de exemplo.', nw = ctx.measureText(nt).width + 40;
  rrect(ctx, (SW - nw) / 2, 168, nw, 44, 14); ctx.fillStyle = '#1d2a30'; ctx.fill();
  text(ctx, nt, SW / 2, 198, font(22, 600, UI), '#e9d9a6', 'center');
  let y = 240;
  y += bubble(ctx, y, 'Tem horário amanhã cedo?', false, 1, '');
  const ty = springU(u, 21.0, SPRING.snappy) * (1 - prog(u, 21.35, 21.5));
  if (ty > 0.02) {
    ctx.globalAlpha = ty; rrect(ctx, SW - 150, y, 130, 64, 22); ctx.fillStyle = '#0f5a52'; ctx.fill();
    for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin((u - 21.0 - i * 0.2) * Math.PI * 2.4)) * 8; ctx.beginPath(); ctx.arc(SW - 115 + i * 30, y + 34 - b, 8, 0, M.TAU); ctx.fillStyle = '#cde'; ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  y += bubble(ctx, y, 'Oi, Lucas! Amanhã tenho 8h ou 9h30. Qual prefere?', true, springU(u, 21.5, SPRING.bouncy), 'Thays (IA) · 22:47');
  y += bubble(ctx, y, '8h!', false, springU(u, 24.8, SPRING.bouncy), '');
  y += bubble(ctx, y, 'Pronto: amanhã às 8h. Até lá!', true, springU(u, 26.3, SPRING.bouncy), 'Thays (IA) · 22:48');
  ctx.restore();
  // app header on top
  ctx.fillStyle = '#1f2c34'; ctx.fillRect(0, 0, SW, 150);
  ctx.beginPath(); ctx.arc(70, 100, 30, 0, M.TAU); ctx.fillStyle = '#8fb3ff'; ctx.fill();
  text(ctx, 'L', 70, 110, font(28, 700, UI), '#0b141a', 'center');
  text(ctx, 'Lucas', 120, 96, font(28, 700, UI), '#e9edef');
  text(ctx, 'online', 120, 128, font(20, 500, UI), '#8696a0');
}

// a stamp that lands over the phone: the time is in the agenda
function stamp(ctx, u, cx, cy) {
  const k = springU(u, 29, SPRING.bouncy);
  if (k <= 0) return;
  ctx.save(); shake(ctx, u, 29.05, 16, 9, 0.12);
  ctx.translate(cx, cy); ctx.rotate(-0.06 * (1 - k) - 0.03); ctx.scale(lerp(1.5, 1, k), lerp(1.5, 1, k));
  ctx.globalAlpha = clamp(k * 2);
  rrect(ctx, -380, -130, 760, 260, 40); ctx.fillStyle = C.ciano; ctx.fill();
  // check mark drawn as a path (no emoji), right beside the time
  ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.bg;
  const d = prog(u, 29.15, 29.55);
  ctx.beginPath(); ctx.moveTo(-318, -30); ctx.lineTo(-318 + 36 * Math.min(1, d * 2), -30 + 36 * Math.min(1, d * 2));
  if (d > 0.5) ctx.lineTo(-282 + 76 * (d - 0.5) * 2, 6 - 96 * (d - 0.5) * 2);
  ctx.stroke();
  text(ctx, '08:00', -168, 5, font(150, 900, D), C.bg, 'left', -5);
  text(ctx, 'NA AGENDA, SEM VOCÊ', 0, 96, font(52, 900, D), C.bg, 'center', -1);
  ctx.restore();
}

// ---------------------------------------------------------------- captions: centred, low, like subtitles over the scene
function caption(ctx, lines, u0, u, size = 64) {
  const n = lines.length, y0 = 1490 - (n - 1) * size * 1.12 - 20;
  const band = ctx.createLinearGradient(0, y0 - size * 1.6, 0, 1520);
  band.addColorStop(0, 'rgba(5,1,15,0)'); band.addColorStop(0.35, 'rgba(5,1,15,.78)'); band.addColorStop(1, 'rgba(5,1,15,.9)');
  ctx.fillStyle = band; ctx.fillRect(0, y0 - size * 1.6, W, 1520 - (y0 - size * 1.6));
  lines.forEach((l, i) => {
    const k = springU(u, u0 + i * 0.45, SPRING.snappy);
    if (k <= 0) return;
    const y = y0 + i * size * 1.12;
    ctx.save(); ctx.beginPath(); ctx.rect(0, y - size, W, size * 1.3); ctx.clip();
    text(ctx, l[0], 540, y + (1 - k) * size * 1.2, font(size, 900, D), l[1] || C.branco, 'center', -1.5);
    ctx.restore();
  });
}
function note(ctx) { rrect(ctx, X0 - 14, 226, 650, 58, 29); ctx.fillStyle = 'rgba(5,1,15,.88)'; ctx.fill(); text(ctx, 'Conversa ilustrativa. Nomes de exemplo.', X0 + 6, 266, font(30, 600, UI), '#e4dcff'); }

// ---------------------------------------------------------------- the film
function clockAt(u) {
  if (u < 8) return '22:47';
  if (u < 16.2) { let s = '22:47'; for (const [b, v] of [[8, '23:58'], [9, '06:30'], [10, '08:01']]) if (u >= b) s = v; return s; }
  const seq = ['08:01', '07:12', '06:30', '05:05', '04:05', '02:40', '01:15', '00:20', '23:58', '23:10', '22:47'];
  return seq[Math.min(seq.length - 1, Math.floor(E.inOutCubic(prog(u, 16.2, 17.8)) * (seq.length - 1)))];
}

function draw(ctx, u) {
  room(ctx, u);
  if (u >= 32.8) return endCard(ctx, u);
  // camera keys: [scale, cy, tilt, rot]; a small tilt only, so the text on screen stays level enough to read
  const MAC = [1.75, 1230, 0, 0], WIDE = [1.4, 1020, 0.02, -0.02], PUSH = [1.62, 1080, 0, 0], CHAT = [1.6, 960, 0, 0], BACK = [0.92, 850, 0, 0];
  const mix = (A, B, p) => [A[0] * (B[0] / A[0]) ** p, lerp(A[1], B[1], p), lerp(A[2], B[2], p), lerp(A[3], B[3], p)];
  const cam = (b) => {
    if (b < 4) return MAC;
    if (b < 11.4) return mix(MAC, WIDE, E.inOutCubic(prog(b, 4, 5.4)));
    if (b < 16) return mix(WIDE, PUSH, E.inOutCubic(prog(b, 11.4, 12.1)));
    if (b < 19.4) return mix(PUSH, WIDE, E.inOutCubic(prog(b, 16, 16.5)));
    if (b < 28.4) {
      const c = mix(WIDE, CHAT, E.inOutCubic(prog(b, 19.4, 20.2)));
      return c;
    }
    return mix(CHAT, BACK, E.inOutCubic(prog(b, 28.4, 29)));
  };
  let [s, cy, tilt, rot] = cam(u);
  cy += E.inBack(prog(u, 32.4, 32.8), 1.4) * 1700;
  ctx.save();
  shake(ctx, u, 0, 6, 9, 0.15);
  shake(ctx, u, 11.4, 12, 6, 0.1);
  const dim = u >= 7.5 && u < 8 ? 0.75 * prog(u, 7.5, 7.65) : 0;
  const smear = u >= 16.2 && u < 17.8 ? Math.sin(Math.PI * prog(u, 16.2, 17.8)) : 0;
  const scr = (c) => {
    if (u >= 19.4) return chat(c, u);
    const notes = [['Lucas', 'Tem horário amanhã cedo?', 1]];
    if (u >= 12.3 && u < 16.2) notes.push(['Lucas', 'Deixa, achei outro horário.', Math.min(1, springU(u, 12.4, SPRING.snappy))]);
    lockScreen(c, clockAt(u), notes, dim, smear, u >= 11.4 && u < 16.5);
    if (smear > 0) { c.fillStyle = 'rgba(0,212,255,.10)'; for (let i = 0; i < 14; i++) c.fillRect(0, (i * 80 + u * 1200) % SH, SW, 6); }
  };
  phone(ctx, 540, cy, s, rot, tilt, scr);
  const tp = prog(u, 18.95, 19.45);
  if (tp > 0 && tp < 1) { ctx.beginPath(); ctx.arc(540, cy - 75 * s, 30 + 90 * tp, 0, M.TAU); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(255,255,255,${1 - tp})`; ctx.stroke(); }
  if (u >= 28.9) stamp(ctx, u, 540, 1360);
  ctx.restore();
  // subtitles
  if (u < 4) caption(ctx, [['22h47.'], ['Cliente querendo marcar.', C.ciano]], -0.7, u, 60);
  else if (u < 7.6) caption(ctx, [['Você já fechou.'], ['Ele não espera.', C.ciano]], 5.4, u);
  else if (u < 11.4) caption(ctx, [['A noite passa…']], 7.8, u);
  else if (u < 16) caption(ctx, [['Às 8h01,'], ['ele já foi.', C.ciano]], 12.4, u);
  else if (u < 19.4) caption(ctx, [['E se alguém respondesse'], ['às 22h47?', C.ciano]], 16, u, 60);
  else if (u < 21.0) caption(ctx, [['Com a Thays,'], ['atendente de IA da CH:', C.ciano]], 20.2, u, 56);
  if (u < 11.4 || (u >= 16.5 && u < 19.4)) note(ctx);
}

function endCard(ctx, u) {
  ctx.fillStyle = 'rgba(5,1,15,.82)'; ctx.fillRect(0, 0, W, H);
  const k = springU(u, 32.85, SPRING.bouncy);
  const s = 200, ly = 450;
  ctx.save(); zoomAbout(ctx, lerp(0.3, 1, k), X0 + s / 2, ly + s / 2);
  const gr = ctx.createLinearGradient(X0, ly, X0 + s, ly + s); gr.addColorStop(0, C.roxo); gr.addColorStop(1, '#2a0b5e');
  rrect(ctx, X0, ly, s, s, 52); ctx.fillStyle = gr; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,212,255,.6)'; ctx.stroke();
  text(ctx, 'CH', X0 + s / 2, ly + s / 2 + 36, font(100, 900, D), C.ciano, 'center', -2);
  ctx.restore();
  ctx.globalAlpha = prog(u, 33.0, 33.4); text(ctx, 'CH Automações', X0 + s + 40, ly + s / 2 + 22, font(64, 800, D), C.branco, 'left', -1); ctx.globalAlpha = 1;
  const lines = [['Seu WhatsApp', C.branco], ['responde enquanto', C.branco], ['você descansa.', C.ciano]];
  ctx.font = font(100, 900, D);
  const w100 = Math.max(...lines.map(([l]) => ctx.measureText(l).width));
  const size = Math.min(150, Math.floor((100 * XW) / w100));
  lines.forEach(([l, c], i) => {
    const a = springU(u, 33.1 + i * 0.2, SPRING.snappy);
    const y = 870 + i * size * 1.12;
    ctx.save(); ctx.beginPath(); ctx.rect(0, y - size, W, size * 1.3); ctx.clip();
    text(ctx, l, X0, y + (1 - a) * size * 1.3, font(size, 900, D), c, 'left', -2);
    ctx.restore();
  });
  const p = springU(u, 33.6, SPRING.snappy);
  if (p > 0) {
    const w = XW * p, py = 1260;
    rrect(ctx, X0, py, w, 126, 63); ctx.fillStyle = C.ciano; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(X0, py, w, 126); ctx.clip();
    text(ctx, 'Teste grátis por 15 dias', X0 + XW / 2, py + 84, font(58, 800, D), C.bg, 'center');
    ctx.restore();
  }
  const l = prog(u, 33.9, 34.3);
  ctx.globalAlpha = l; text(ctx, 'link na bio · @chautomacoes', X0, 1460, font(48, 500, UI), C.mut); ctx.globalAlpha = 1;
}

M.film({
  fonts: [font(100, 900, D), font(100, 800, D), font(40, 500, UI), font(40, 600, UI), font(40, 700, UI)],
  hits: realHits(HITS),
  samples: (t) => 10,
  draw(ctx, u) { draw(ctx, warp(u)); },
  post(ctx, u) {
    const f = Math.floor(u * 8);
    ctx.globalAlpha = 0.045;
    for (let i = 0; i < 700; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#000'; ctx.fillRect(M.hash01(i, f) * W, M.hash01(i + 999, f) * H, 2, 2); }
    ctx.globalAlpha = 1;
    const v = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1200);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  },
});
