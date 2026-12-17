// Teste A v3 · Tipografia no beat (CH Automações). Pure function of time: window.seek(t) paints frame t.
// 100 bpm grid, 54 story beats, S2 cut, plus reading holds = 63.2 beats (37.92 s). Every message is held long enough to read (2 s or more for the key lines).
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, shake, font, layout, glyph, text, fill, rrect, zoomAbout } = M;

const C = { bg: '#05010f', roxo: '#7c3aed', ciano: '#00d4ff', branco: '#ffffff', mut: '#b7abd9', tinta: '#05010f' };
const D = 'Display', UI = 'UI';
const X0 = 72, XW = 858;          // safe box: x 72..930
const Y_NOTE = 1452;

const HITS = [
  [0, '22:47 slam', 'impact'],
  [0, 'nova mensagem', 'blip', { pitch: 'E6' }],
  [0.3, 'vibra', 'thud', { pitch: 70, to: 50 }],
  [0.6, 'e você já fechou', 'type', { len: 0.5, n: 6 }],
  [5, 'OI,', 'pop', { pitch: 'A5' }],
  [5.5, 'TEM', 'pop', { pitch: 'C6' }],
  [5.75, 'HORÁRIO', 'pop', { pitch: 'D6' }],
  [6.25, 'AMANHÃ?', 'pop', { pitch: 'E6' }],
  [9.2, 'enviada', 'click'],
  [10.5, 'e nada', 'thud', { pitch: 90, to: 60 }],
  [15, 'sobe', 'whoosh', { len: 0.35, from: 500, to: 2600 }],
  [16.3, 'RESPONDE.', 'thud'],
  [19.5, '23:00', 'tick'],
  [20.5, '01:00', 'tick'],
  [21.5, '06:00', 'tick'],
  [22.5, '09:12', 'click'],
  [26, 'balão cai', 'thud'],
  [26.02, 'peso', 'sub', { len: 0.5 }],
  [27.5, 'cliente perdido', 'pop', { pitch: 'A4' }],
  [31, 'rebobina', 'whoosh', { len: 1.0, from: 3200, to: 300 }],
  [32.6, 'volta às 22:47', 'swell'],
  [34, 'com a thays', 'whoosh', { len: 0.35, from: 600, to: 2400 }],
  [38, 'pergunta', 'blip', { pitch: 'C6' }],
  [38.75, 'thays responde', 'pop', { pitch: 'E6' }],
  [41.5, '8h!', 'pop', { pitch: 'A5' }],
  [43.5, '08:00', 'impact'],
  [49, 'cartão final', 'whoosh', { len: 0.35 }],
  [49.4, 'logo', 'bell', { pitch: 'E6' }],
];
// S2 is cut (it repeated the notification); every key line gets a reading hold
const HOLDS = [[4.5, 1.0], [5, -4], [19, 1.5], [25.5, 1.6], [30.5, 1.5], [33.6, 3.3], [37.5, 1.4], [41.2, 1.0], [48, 0.3], [50.5, 1.6]];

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

// words laid out one by one so the space between them stays open (tight tracking only inside a word)
function line(ctx, str, x, base, size, color, u, u0, mode = 'slam', weight = 900) {
  const f = font(size, weight, D);
  const gap = size * 0.28;
  let cx = x;
  str.split(' ').forEach((w, wi) => {
    const L = layout(ctx, w, f, -0.03 * size);
    L.glyphs.forEach((g, j) => {
      const k = springU(u, u0 - 0.05 + (wi * 4 + j) * 0.012, mode === 'slam' ? SPRING.snappy : SPRING.bouncy);
      if (k <= 0) return;
      const s = mode === 'slam' ? lerp(1.35, 1, k) : k;
      glyph(ctx, g.ch, cx + g.cx, base + (mode === 'slam' ? 0 : (1 - k) * 140), f, color, s, s);
    });
    cx += L.width + gap;
  });
}
function lineW(ctx, str, size) {
  const f = font(size, 900, D);
  return str.split(' ').reduce((a, w, i) => a + layout(ctx, w, f, -0.03 * size).width + (i ? size * 0.28 : 0), 0);
}
function fitLines(ctx, lines, maxW, max = 300) {
  const w100 = Math.max(...lines.map((l) => lineW(ctx, l, 100)));
  return Math.min(max, Math.floor((100 * maxW) / w100));
}

function note(ctx, str, color = '#d9d0f7', y = Y_NOTE) { text(ctx, str, X0, y, font(38, 600, UI), color); }

// ---------------------------------------------------------------- S1 22:47, a mensagem chega, você já fechou (u 0..5)
function s1(ctx, u) {
  fill(ctx, C.bg);
  ctx.save(); shake(ctx, u, 0, 30, 5, 0.18);
  const size = fitLines(ctx, ['22:47'], XW, 330);
  const f = font(size, 900, D);
  const L = layout(ctx, '22:47', f, -0.04 * size);
  L.glyphs.forEach((g, j) => {
    const k = springU(u, -0.15 + j * 0.05, SPRING.snappy);
    glyph(ctx, g.ch, X0 + g.cx, 1000 - (1 - k) * 900, f, j < 3 ? C.branco : C.ciano, 1, lerp(1.3, 1, k));
  });
  ctx.restore();
  // the notification is already there on frame 0
  const p = springU(u, -0.45, SPRING.bouncy);
  ctx.save(); shake(ctx, u, 0.3, 10, 5, 0.1);
  const y = lerp(200, 400, p), h = 160;
  rrect(ctx, X0, y, XW, h, 40); ctx.fillStyle = '#1c1433'; ctx.fill();
  ctx.beginPath(); ctx.arc(X0 + 70, y + h / 2, 34, 0, M.TAU); ctx.fillStyle = '#25d366'; ctx.fill();
  text(ctx, 'WhatsApp · Nova mensagem', X0 + 130, y + 68, font(46, 700, UI), C.branco);
  text(ctx, 'Oi, tem horário amanhã?', X0 + 130, y + 124, font(42, 500, UI), '#d9d0f7');
  ctx.restore();
  line(ctx, 'E você já fechou.', X0, 1250, 92, C.branco, u, 0.6);
  note(ctx, 'Mensagem ilustrativa.');
}

// ---------------------------------------------------------------- S2 a mensagem (u 5..9)
function s2(ctx, u) {
  fill(ctx, C.roxo);
  const size = fitLines(ctx, ['AMANHÃ?'], XW, 300);
  ctx.save(); zoomAbout(ctx, 1 + 0.03 * prog(u, 5, 9), X0, 900);
  [['OI,', C.branco, 4.95], ['TEM', C.branco, 5.5], ['HORÁRIO', C.branco, 5.75], ['AMANHÃ?', C.bg, 6.25]]
    .forEach(([s, c, u0], i) => line(ctx, s, X0, 720 + i * size * 1.04, size, c, u, u0));
  ctx.restore();
  note(ctx, 'Mensagem ilustrativa.', '#ffffff');
}

// ---------------------------------------------------------------- S3 visto, digitando, e nada (u 9..15.5)
function s3(ctx, u) {
  fill(ctx, C.branco);
  const up = E.inBack(prog(u, 15, 15.5), 1.6) * -1500;
  ctx.save(); ctx.translate(0, up);
  rrect(ctx, X0, 360, XW, 190, 56); ctx.fillStyle = '#efeaf7'; ctx.fill();
  text(ctx, 'Oi, tem horário amanhã?', X0 + 56, 478, font(64, 700, UI), C.tinta);
  const v = springU(u, 9.15, SPRING.snappy);
  ctx.globalAlpha = clamp(v);
  text(ctx, 'Recebida às 22:47 · não lida', X0 + 10, 640, font(56, 600, UI), '#6b5f8a');
  ctx.globalAlpha = 1;
  if (u >= 10.4) { const size = fitLines(ctx, ['…e nada.'], 780, 240); line(ctx, '…e nada.', X0, 1100, size, C.tinta, u, 10.5); }
  ctx.restore();
  note(ctx, 'Mensagem ilustrativa.', '#4a3f6b');
}

// ---------------------------------------------------------------- S4 ninguém responde (u 15.5..19.5)
function s4(ctx, u) {
  fill(ctx, C.bg);
  const size = fitLines(ctx, ['RESPONDE.', 'NINGUÉM'], 790, 300);
  const f = font(size, 900, D);
  const a = springU(u, 15.3, SPRING.snappy), b = springU(u, 16.3, SPRING.snappy);
  ctx.save();
  text(ctx, 'NINGUÉM', X0 - (1 - a) * 1300, 860, f, C.branco, 'left', -0.03 * size);
  text(ctx, 'RESPONDE.', X0 + (1 - b) * 1300, 860 + size * 0.98, f, C.ciano, 'left', -0.03 * size);
  ctx.restore();
}

// ---------------------------------------------------------------- clock helpers: hands agree with the time shown
const KEYS = [[19.5, 23 * 60], [20.5, 25 * 60], [21.5, 30 * 60], [22.5, 33 * 60 + 12]];
function minutesAt(u) {
  // night forward, from 22:47
  let m = 22 * 60 + 47;
  for (let i = 0; i < KEYS.length; i++) {
    const [b, v] = KEYS[i];
    const prev = i ? KEYS[i - 1][1] : m;
    if (u >= b) m = lerp(prev, v, E.inOutCubic(prog(u, b, b + 0.5)));
  }
  return m;
}
function clockFace(ctx, cx, cy, r, mins, col) {
  ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(cx, cy, r, 0, M.TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * M.TAU; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r - 40), cy + Math.sin(a) * (r - 40)); ctx.lineTo(cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14)); ctx.stroke();
  }
  const ha = -Math.PI / 2 + M.TAU * ((mins / 60) % 12) / 12, ma = -Math.PI / 2 + M.TAU * (mins % 60) / 60;
  ctx.lineCap = 'round';
  ctx.lineWidth = 22; ctx.strokeStyle = C.branco; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * r * 0.5, cy + Math.sin(ha) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 12; ctx.strokeStyle = C.roxo; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ma) * r * 0.78, cy + Math.sin(ma) * r * 0.78); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 18, 0, M.TAU); ctx.fillStyle = col; ctx.fill();
}
const hhmm = (m) => { m = Math.round(m) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

// ---------------------------------------------------------------- S5 o tempo passa (u 19.5..26)
function s5(ctx, u) {
  fill(ctx, C.bg);
  const cx = 540, cy = 760, r = 330;
  const ent = springU(u, 19.4, SPRING.snappy);
  ctx.save(); zoomAbout(ctx, lerp(0.6, 1, ent), cx, cy);
  const m = minutesAt(u);
  clockFace(ctx, cx, cy, r, m, u >= 22.5 ? C.ciano : '#5b4f86');
  ctx.restore();
  const i = clamp(Math.floor(u - 19.5), 0, 3);
  const k = springU(u, 19.5 + i, SPRING.snappy);
  const times = ['23:00', '01:00', '06:00', '09:12'];
  ctx.save(); zoomAbout(ctx, lerp(1.25, 1, k), cx, 1230);
  text(ctx, times[i], cx, 1290, font(170, 900, D), i === 3 ? C.ciano : C.branco, 'center', -6);
  ctx.restore();
  text(ctx, i === 3 ? 'A resposta sai às 9h12.' : 'A noite passa…', cx, 1440, font(70, 900, D), i === 3 ? C.ciano : C.mut, 'center', -2);
}

// ---------------------------------------------------------------- S6 a perda (u 26..31)
function s6(ctx, u) {
  fill(ctx, C.roxo);
  const k = springU(u, 25.75, SPRING.bouncy);
  const y = lerp(-500, 330, k);
  const q = 0.06 * wobble(u - 26, 2.4, 6);
  const bh = 380;
  ctx.save(); ctx.translate(X0, y + bh); ctx.scale(1 + q, 1 - q); ctx.translate(-X0, -(y + bh));
  rrect(ctx, X0, y, XW, bh, 48); ctx.fillStyle = C.branco; ctx.fill();
  text(ctx, 'Cliente · 09:14', X0 + 56, y + 90, font(44, 600, UI), '#6b5f8a');
  text(ctx, 'Deixa, já marquei', X0 + 56, y + 200, font(74, 700, UI), C.tinta);
  text(ctx, 'em outro lugar.', X0 + 56, y + 300, font(74, 700, UI), C.tinta);
  ctx.restore();
  if (u >= 27.3) {
    const size = fitLines(ctx, ['PERDIDO.'], XW, 300);
    line(ctx, 'CLIENTE', X0, 1060, size, C.branco, u, 27.5);
    line(ctx, 'PERDIDO.', X0, 1060 + size * 0.95, size, C.bg, u, 27.7);
  }
  note(ctx, 'Mensagem ilustrativa.', '#ffffff');
}

// ---------------------------------------------------------------- S7 rebobina a noite: 09:12 volta para 22:47 (u 31..34)
function s7(ctx, u) {
  fill(ctx, '#0b0618');
  const p = E.inOutCubic(prog(u, 31.1, 32.6));
  const m = lerp(33 * 60 + 12, 22 * 60 + 47, p);
  const blur = Math.sin(Math.PI * p);
  // scan lines while rewinding
  ctx.fillStyle = 'rgba(0,212,255,.08)';
  for (let i = 0; i < 18; i++) ctx.fillRect(0, (i * 120 + u * 1500) % H, W, 8 + 10 * blur);
  const cx = 540, cy = 640, r = 260;
  clockFace(ctx, cx, cy, r, m, p >= 1 ? C.ciano : '#5b4f86');
  const t = hhmm(m);
  for (let k = blur > 0.05 ? -3 : 0; k <= (blur > 0.05 ? 3 : 0); k++) {
    ctx.globalAlpha = k === 0 ? 1 : 0.2;
    text(ctx, t, cx, 1160 + k * blur * 26, font(200, 900, D), p >= 1 ? C.ciano : C.branco, 'center', -6);
  }
  ctx.globalAlpha = 1;
  const q = springU(u, 32.7, SPRING.snappy);
  if (q > 0) {
    ctx.globalAlpha = clamp(q * 1.5);
    text(ctx, 'E se alguém respondesse', cx, 1380 + (1 - q) * 60, font(64, 900, D), C.branco, 'center', -2);
    text(ctx, 'às 22h47?', cx, 1462 + (1 - q) * 60, font(64, 900, D), C.ciano, 'center', -2);
    ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- S8 com a Thays (u 34..38)
function s8(ctx, u) {
  fill(ctx, C.ciano);
  const size = fitLines(ctx, ['THAYS,'], XW, 320);
  line(ctx, 'COM A', X0, 760, Math.round(size * 0.62), C.bg, u, 33.9);
  line(ctx, 'THAYS,', X0, 760 + size * 0.98, size, C.bg, u, 34.2);
  const k = springU(u, 34.7, SPRING.snappy);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 1080, W, 200); ctx.clip();
  text(ctx, 'atendente de IA da CH:', X0, 1200 + (1 - k) * 140, font(72, 800, D), C.bg, 'left', -1);
  ctx.restore();
}

// ---------------------------------------------------------------- S9 a Thays responde (u 38..49)
function bubbleBig(ctx, x, y, w, lines, bg, fg, size, k, label, right = false) {
  if (k <= 0) return;
  const h = lines.length * size * 1.22 + 70 + (label ? 56 : 0);
  ctx.save(); zoomAbout(ctx, lerp(0.6, 1, k), right ? x + w : x, y + h); ctx.globalAlpha = clamp(k * 1.6);
  rrect(ctx, x, y, w, h, 44); ctx.fillStyle = bg; ctx.fill();
  let ty = y + 40 + size;
  if (label) { text(ctx, label, x + 44, y + 64, font(36, 700, UI), fg === C.branco ? C.ciano : C.roxo); ty += 50; }
  lines.forEach((l, i) => text(ctx, l, x + 44, ty + i * size * 1.22, font(size, 700, UI), fg));
  ctx.restore();
}
function s9(ctx, u) {
  fill(ctx, C.branco);
  note(ctx, 'Conversa ilustrativa.', '#4a3f6b', 290);
  bubbleBig(ctx, X0, 340, 680, ['Oi, tem horário amanhã?'], '#efeaf7', C.tinta, 48, springU(u, 37.9, SPRING.snappy), 'Cliente · 22:47');
  const tw = 720;
  bubbleBig(ctx, X0 + XW - tw, 590, tw, ['Oi! Amanhã tenho', '8h ou 9h30.', 'Qual prefere?'], C.roxo, C.branco, 66, springU(u, 38.75, SPRING.bouncy), 'Thays (IA) · 22:47', true);
  bubbleBig(ctx, X0, 1000, 250, ['8h!'], '#efeaf7', C.tinta, 64, springU(u, 41.5, SPRING.bouncy), '');
  const k = springU(u, 43.5, SPRING.snappy);
  if (k > 0) {
    ctx.save(); shake(ctx, u, 43.5, 14, 9, 0.12);
    const y0 = 1180;
    rrect(ctx, X0 + 300 * (1 - k), y0, XW - 300 * (1 - k), 290, 48); ctx.fillStyle = C.bg; ctx.fill();
    ctx.globalAlpha = clamp(k * 1.5);
    text(ctx, '08:00', X0 + 50, y0 + 165, font(150, 900, D), C.ciano, 'left', -5);
    text(ctx, 'NA AGENDA.', X0 + 54, y0 + 240, font(54, 900, D), C.branco, 'left', -1);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S10 end card (u 49..54)
function s10(ctx, u) {
  fill(ctx, C.bg);
  const k = springU(u, 48.9, SPRING.bouncy);
  const s = 200, ly = 420;
  ctx.save(); zoomAbout(ctx, lerp(0.3, 1, k), X0 + s / 2, ly + s / 2);
  const gr = ctx.createLinearGradient(X0, ly, X0 + s, ly + s); gr.addColorStop(0, C.roxo); gr.addColorStop(1, '#2a0b5e');
  rrect(ctx, X0, ly, s, s, 52); ctx.fillStyle = gr; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,212,255,.6)'; ctx.stroke();
  text(ctx, 'CH', X0 + s / 2, ly + s / 2 + 36, font(100, 900, D), C.ciano, 'center', -2);
  ctx.restore();
  ctx.globalAlpha = clamp(k); text(ctx, 'CH Automações', X0 + s + 36, ly + s / 2 + 22, font(56, 900, D), C.branco, 'left', -1); ctx.globalAlpha = 1;
  const size = fitLines(ctx, ['responde às 22h47.', 'Seu WhatsApp'], XW, 150);
  line(ctx, 'Seu WhatsApp', X0, 880, size, C.branco, u, 49.1);
  line(ctx, 'responde às 22h47.', X0, 880 + size * 1.08, size, C.ciano, u, 49.3);
  const p = springU(u, 49.5, SPRING.snappy);
  const py = 1180;
  if (p > 0) {
    const w = XW * p;
    rrect(ctx, X0, py, w, 140, 70); ctx.fillStyle = C.ciano; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(X0, py, w, 140); ctx.clip();
    text(ctx, 'Teste grátis por 15 dias', X0 + XW / 2, py + 93, font(66, 800, D), C.bg, 'center');
    ctx.restore();
  }
  const l = prog(u, 49.7, 50.1);
  ctx.globalAlpha = l; text(ctx, 'link na bio · @chautomacoes', X0, 1430, font(50, 500, UI), '#d9d0f7'); ctx.globalAlpha = 1;
}

M.film({
  fonts: [font(100, 900, D), font(100, 800, D), font(40, 500, UI), font(40, 600, UI), font(40, 700, UI)],
  hits: realHits(HITS),
  draw(ctx, u) {
    u = warp(u);
    if (u < 5) s1(ctx, u);
    else if (u < 9) s2(ctx, u);
    else if (u < 15.5) s3(ctx, u);
    else if (u < 19.5) s4(ctx, u);
    else if (u < 26) s5(ctx, u);
    else if (u < 31) s6(ctx, u);
    else if (u < 34) s7(ctx, u);
    else if (u < 38) s8(ctx, u);
    else if (u < 49) s9(ctx, u);
    else s10(ctx, u);
  },
  post(ctx, u) {
    const f = Math.floor(u * 8);
    ctx.globalAlpha = 0.05;
    for (let i = 0; i < 600; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#000'; ctx.fillRect(M.hash01(i, f) * W, M.hash01(i + 999, f) * H, 2, 2); }
    ctx.globalAlpha = 1;
  },
});
