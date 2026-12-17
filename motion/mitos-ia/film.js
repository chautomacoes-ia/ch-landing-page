// Mitos da IA no atendimento · tela dividida "O que dizem" x "O que é" (CH Automações).
// Narrated film: timed in SECONDS to the ElevenLabs narration (voice "Marianne", eleven_v4, 46.4 s).
// The music grid is 96 bpm (1 beat = 0.625 s); draw() converts beats to seconds.
// Style (new for the CH feed): horizontal split screen, grey "rumour" panel on top, brand panel below,
// a cyan divider that sweeps down when the truth is spoken. No strike-throughs, no Thays face.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, shake, font, text, fill, rrect, zoomAbout, noise1 } = M;

const BEAT = 60 / 96;
const C = { bg: '#05010f', roxo: '#7c3aed', roxo2: '#9d4edd', ciano: '#00d4ff', branco: '#ffffff', mut: '#b7abd9', cinza: '#94a3b8', boato: '#1a1722' };
const D = 'Display', UI = 'UI';
const X0 = 72, XW = 936;          // safe box x 72..1008

// narration timeline (seconds, from the word timestamps)
const T = {
  hook1: 0.14, hook2: 4.6, m1: 7.2, t1: 10.5, t1b: 15.7, m2: 19.2, t2: 22.6, t2b: 26.9,
  m3: 30.1, t3: 34.0, t3b: 36.3, close: 38.9, cta: 42.9, end: 48,
};

// hits in seconds, converted to beats for the SFX pass
const HS = [
  [0.1, 'abre', 'impact'],
  [4.6, 'não são verdade', 'pop', { pitch: 'E6' }],
  [7.2, 'mito 1', 'whoosh', { len: 0.4, from: 2400, to: 600 }],
  [10.5, 'verdade 1', 'swell'],
  [19.2, 'mito 2', 'whoosh', { len: 0.4, from: 2400, to: 600 }],
  [22.6, 'verdade 2', 'swell'],
  [30.1, 'mito 3', 'whoosh', { len: 0.4, from: 2400, to: 600 }],
  [34.0, 'verdade 3', 'swell'],
  [38.9, 'para todos', 'impact'],
  [42.9, 'cta', 'pop', { pitch: 'C6' }],
];
const HITS = HS.map(([s, ...r]) => [s / BEAT, ...r]);

// ---------------------------------------------------------------- helpers
function wrap(ctx, str, f, maxW) {
  ctx.font = f;
  const out = []; let line = '';
  for (const w of str.split(' ')) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
  }
  out.push(line);
  return out;
}
// a block of lines rising in, word-block by line
function block(ctx, str, x, y, size, color, t, t0, maxW, weight = 800, fam = D, lh = 1.14, align = 'left') {
  const f = font(size, weight, fam);
  const lines = wrap(ctx, str, f, maxW);
  lines.forEach((l, i) => {
    const k = springU(t / BEAT, (t0 + i * 0.12) / BEAT, SPRING.snappy);
    if (k <= 0) return;
    const yy = y + i * size * lh;
    ctx.save(); ctx.beginPath(); ctx.rect(0, yy - size * 1.05, W, size * 1.45); ctx.clip();
    text(ctx, l, x, yy + (1 - k) * size * 1.2, f, color, align, -0.5);
    ctx.restore();
  });
  return lines.length * size * lh;
}
const kOf = (t, t0, s = SPRING.snappy) => springU(t / BEAT, t0 / BEAT, s);

// ---------------------------------------------------------------- backgrounds
function grain(ctx, t, alpha) {
  const f = Math.floor(t * 12);
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 900; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#000'; ctx.fillRect(M.hash01(i, f) * W, M.hash01(i + 77, f) * H * 0.5, 3, 3); }
  ctx.globalAlpha = 1;
}

// the split: top rumour panel (0..splitY), bottom truth panel; divider sweeps when the truth is spoken
function split(ctx, t, tm, tv, myth, idx) {
  const SPLIT = 860;
  // top: grey rumour
  ctx.fillStyle = C.boato; ctx.fillRect(0, 0, W, SPLIT);
  grain(ctx, t, 0.05);
  const dimTop = 0.55 * prog(t, tv, tv + 0.6);
  // label + number
  const kl = kOf(t, tm - 0.1);
  ctx.globalAlpha = clamp(kl);
  text(ctx, `MITO ${idx}`, X0, 330, font(34, 800, D), C.cinza, 'left', 3);
  text(ctx, 'O QUE DIZEM', X0 + XW, 330, font(30, 600, UI), '#6f6880', 'right', 2);
  ctx.globalAlpha = 1;
  // giant quote marks
  ctx.globalAlpha = 0.18 * clamp(kl); text(ctx, '“', X0 - 10, 600, font(360, 900, D), C.cinza); ctx.globalAlpha = 1;
  ctx.save(); ctx.globalAlpha = 1 - dimTop;
  block(ctx, `“${myth}”`, X0, 560, 92, '#d6d1e0', t, tm + 0.1, XW, 800, D, 1.08);
  ctx.restore();

  // bottom: brand panel
  ctx.fillStyle = C.bg; ctx.fillRect(0, SPLIT, W, H - SPLIT);
  const g = ctx.createRadialGradient(W * 0.8, H * 0.78, 40, W * 0.8, H * 0.78, 900);
  g.addColorStop(0, 'rgba(124,58,237,.28)'); g.addColorStop(1, 'rgba(124,58,237,0)');
  ctx.fillStyle = g; ctx.fillRect(0, SPLIT, W, H - SPLIT);
  // divider: a cyan line that sweeps across when the truth arrives
  const sw = E.inOutCubic(prog(t, tv - 0.15, tv + 0.45));
  ctx.fillStyle = '#2a2535'; ctx.fillRect(0, SPLIT - 3, W, 6);
  ctx.fillStyle = C.ciano; ctx.fillRect(0, SPLIT - 4, W * sw, 8);
  if (sw > 0 && sw < 1) { ctx.globalAlpha = 0.5; ctx.fillRect(W * sw - 60, SPLIT - 14, 60, 28); ctx.globalAlpha = 1; }
  const kv = kOf(t, tv);
  ctx.globalAlpha = clamp(kv);
  text(ctx, 'O QUE É', X0, 960, font(34, 800, D), C.ciano, 'left', 3);
  ctx.globalAlpha = 1;
  return SPLIT;
}

// ---------------------------------------------------------------- pictograms
function person(ctx, x, y, s, col) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(x, y - 34 * s, 16 * s, 0, M.TAU); ctx.fill();
  rrect(ctx, x - 22 * s, y - 14 * s, 44 * s, 46 * s, 18 * s); ctx.fill();
}
function sizes(ctx, t, t0) {
  // three businesses, growing: one person (CPF), a small team, a company
  const groups = [[1, 'Autônomo'], [3, 'Pequena empresa'], [6, 'Empresa com equipe']];
  const cx = [X0 + 140, X0 + XW / 2, X0 + XW - 140];
  groups.forEach(([n, label], gi) => {
    const k = kOf(t, t0 + gi * 0.35, SPRING.bouncy);
    if (k <= 0) return;
    ctx.save(); zoomAbout(ctx, lerp(0.4, 1, k), cx[gi], 1330); ctx.globalAlpha = clamp(k * 1.5);
    const cols = Math.min(n, 3), rows = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / 3), c = i % 3;
      const nc = r === rows - 1 ? n - r * 3 : cols;
      const x = cx[gi] + (c - (nc - 1) / 2) * 62, y = 1290 + r * 86 - (rows - 1) * 43;
      person(ctx, x, y, 1, gi === 0 ? C.ciano : gi === 1 ? '#7fe7ff' : C.branco);
    }
    text(ctx, label, cx[gi], 1440, font(32, 600, UI), C.mut, 'center');
    ctx.restore();
  });
  // a thin connector arrow
  const a = prog(t, t0 + 0.2, t0 + 1.2);
  if (a > 0) { ctx.strokeStyle = 'rgba(0,212,255,.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx[0] + 70, 1300); ctx.lineTo(cx[0] + 70 + (cx[2] - cx[0] - 140) * a, 1300); ctx.stroke(); }
}
function chips(ctx, t, t0, t1) {
  const rows = [
    ['THAYS', 'Responde no WhatsApp, tira dúvidas e marca horários.', C.ciano, t0],
    ['SUA EQUIPE', 'Fica com o que só ela sabe fazer.', C.roxo2, t1],
  ];
  rows.forEach(([tag, body, col, tt], i) => {
    const k = kOf(t, tt, SPRING.bouncy);
    if (k <= 0) return;
    const y = 1030 + i * 230;
    ctx.save(); ctx.translate((1 - k) * 200, 0); ctx.globalAlpha = clamp(k * 1.6);
    rrect(ctx, X0, y, XW, 200, 36); ctx.fillStyle = '#120a24'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
    text(ctx, tag, X0 + 40, y + 62, font(32, 800, D), col, 'left', 2);
    const lines = wrap(ctx, body, font(46, 700, UI), XW - 80);
    lines.forEach((l, j) => text(ctx, l, X0 + 40, y + 122 + j * 54, font(46, 700, UI), C.branco));
    ctx.restore();
  });
}
function orb(ctx, t, t0) {
  // a day/night dial: the sun sets, the moon rises, the dot (Thays) keeps answering
  const k = kOf(t, t0, SPRING.bouncy);
  if (k <= 0) return;
  const cx = X0 + XW - 170, cy = 1180, r = 130;
  ctx.save(); zoomAbout(ctx, lerp(0.5, 1, k), cx, cy); ctx.globalAlpha = clamp(k * 1.5);
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, M.TAU); ctx.stroke();
  const a = -Math.PI / 2 + (t - t0) * 0.9;
  const night = (Math.sin(a) + 1) / 2;
  ctx.fillStyle = `rgb(${lerp(255, 180, night)},${lerp(200, 190, night)},${lerp(80, 255, night)})`;
  ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 26, 0, M.TAU); ctx.fill();
  ctx.fillStyle = C.ciano; ctx.beginPath(); ctx.arc(cx, cy, 20 + 4 * Math.sin(t * 6), 0, M.TAU); ctx.fill();
  ctx.globalAlpha = 0.35 * clamp(k); ctx.beginPath(); ctx.arc(cx, cy, 44 + 10 * ((t * 1.2) % 1), 0, M.TAU); ctx.strokeStyle = C.ciano; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- scenes
function hook(ctx, t) {
  fill(ctx, C.bg);
  // three grey rumour bubbles drifting behind
  const bub = [['É só para empresa grande', 300, -1], ['Vai substituir a equipe', 520, 1], ['Fora do horário, não dá', 740, -1]];
  bub.forEach(([s, y, d], i) => {
    const k = kOf(t, -0.3 + i * 0.25);
    const x = X0 + (d > 0 ? 160 : 0) + noise1(t * 0.3, i) * 12;
    ctx.save(); ctx.globalAlpha = 0.55 * clamp(k);
    ctx.font = font(40, 600, UI); const w = ctx.measureText(s).width + 70;
    rrect(ctx, x, y, w, 92, 46); ctx.fillStyle = C.boato; ctx.fill();
    text(ctx, s, x + 35, y + 60, font(40, 600, UI), '#8d86a0');
    ctx.restore();
  });
  block(ctx, '3 coisas que te disseram sobre inteligência artificial no atendimento…', X0, 960, 82, C.branco, t, -0.2, XW, 900, D, 1.1);
  block(ctx, '…e que não são verdade.', X0, 1370, 82, C.ciano, t, T.hook2, XW, 900, D, 1.1);
}
function myth1(ctx, t) {
  split(ctx, t, T.m1, T.t1, 'Isso é só para empresa grande.', 1);
  block(ctx, 'A Thays, atendente de IA da CH, atende do CPF ao CNPJ.', X0, 1060, 58, C.branco, t, T.t1 + 0.1, XW, 800);
  sizes(ctx, t, T.t1b - 1.2);
}
function myth2(ctx, t) {
  split(ctx, t, T.m2, T.t2, 'Vai substituir a minha equipe.', 2);
  chips(ctx, t, T.t2 + 0.1, T.t2b);
}
function myth3(ctx, t) {
  split(ctx, t, T.m3, T.t3, 'Fora do horário, não tem como atender.', 3);
  block(ctx, 'A Thays responde a qualquer hora.', X0, 1110, 66, C.branco, t, T.t3 + 0.1, 560, 900);
  block(ctx, 'Até de madrugada e no fim de semana.', X0, 1380, 46, C.mut, t, T.t3b, 600, 600, UI);
  orb(ctx, t, T.t3 + 0.3);
}
function close(ctx, t) {
  fill(ctx, C.bg);
  const g = ctx.createRadialGradient(W / 2, 900, 50, W / 2, 900, 1000);
  g.addColorStop(0, 'rgba(124,58,237,.35)'); g.addColorStop(1, 'rgba(124,58,237,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // logo
  const k = kOf(t, T.close - 0.1, SPRING.bouncy);
  const s = 170, ly = 330;
  ctx.save(); zoomAbout(ctx, lerp(0.3, 1, k), X0 + s / 2, ly + s / 2);
  const gr = ctx.createLinearGradient(X0, ly, X0 + s, ly + s); gr.addColorStop(0, C.roxo); gr.addColorStop(1, '#2a0b5e');
  rrect(ctx, X0, ly, s, s, 44); ctx.fillStyle = gr; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,212,255,.6)'; ctx.stroke();
  text(ctx, 'CH', X0 + s / 2, ly + s / 2 + 30, font(84, 900, D), C.ciano, 'center', -2);
  ctx.restore();
  ctx.globalAlpha = clamp(k); text(ctx, 'CH Automações', X0 + s + 36, ly + s / 2 + 20, font(56, 800, D), C.branco, 'left', -1); ctx.globalAlpha = 1;
  block(ctx, 'Inteligência artificial no atendimento já é para todos.', X0, 760, 92, C.branco, t, T.close, XW, 900, D, 1.08);
  const p = kOf(t, T.cta, SPRING.snappy);
  if (p > 0) {
    const py = 1180, w = XW * p;
    rrect(ctx, X0, py, w, 140, 70); ctx.fillStyle = C.ciano; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(X0, py, w, 140); ctx.clip();
    text(ctx, 'Teste grátis por 15 dias', X0 + XW / 2, py + 93, font(64, 800, D), C.bg, 'center');
    ctx.restore();
  }
  const l = prog(t, T.cta + 0.5, T.cta + 0.9);
  ctx.globalAlpha = l; text(ctx, 'link na bio · @chautomacoes', X0, 1400, font(50, 500, UI), '#d9d0f7'); ctx.globalAlpha = 1;
}

M.film({
  fonts: [font(100, 900, D), font(100, 800, D), font(40, 500, UI), font(40, 600, UI), font(40, 700, UI)],
  hits: HITS,
  draw(ctx, u) {
    const t = u * BEAT;
    if (t < T.m1 - 0.25) hook(ctx, t);
    else if (t < T.m2 - 0.25) myth1(ctx, t);
    else if (t < T.m3 - 0.25) myth2(ctx, t);
    else if (t < T.close - 0.2) myth3(ctx, t);
    else close(ctx, t);
    // permanent, small AI-voice disclosure in the safe area
    text(ctx, 'Narração com voz criada por IA.', X0, 1540, font(30, 500, UI), 'rgba(217,208,247,.75)');
  },
  post(ctx, u) {
    const f = Math.floor(u * 8);
    ctx.globalAlpha = 0.04;
    for (let i = 0; i < 500; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#000'; ctx.fillRect(M.hash01(i, f) * W, M.hash01(i + 999, f) * H, 2, 2); }
    ctx.globalAlpha = 1;
  },
});
