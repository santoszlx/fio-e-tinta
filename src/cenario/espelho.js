// Molduras e o que aparece refletido atrás de cada um.
import { CORES } from '../config.js';
import { sorteio } from '../matematica.js';
import { criarTela, pastilhas } from './parede.js';

export function pintarMoldura(e, dpr, tipo) {
  const m = e.moldura;
  const w = e.w + m * 2;
  const h = e.h + m * 2;
  const { tela, ctx } = criarTela(w, h, dpr);
  // Os quatro lados, cortados em 45 graus nos cantos.
  const lados = [
    [w, 0, 0, 0],
    [h, w, 0, Math.PI / 2],
    [w, w, h, Math.PI],
    [h, 0, h, -Math.PI / 2],
  ];
  lados.forEach(([comp, x, y, giro], i) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(giro);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(comp, 0);
    ctx.lineTo(comp - m, m);
    ctx.lineTo(m, m);
    ctx.closePath();
    ctx.clip();
    if (tipo === 'entalhada') entalhada(ctx, comp, m, i);
    else lisa(ctx, comp, m, i);
    ctx.restore();
  });
  ctx.strokeStyle = CORES.tinta;
  ctx.lineWidth = Math.max(1.5, m * 0.07);
  ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
  ctx.strokeRect(m - ctx.lineWidth / 2, m - ctx.lineWidth / 2, e.w + ctx.lineWidth, e.h + ctx.lineWidth);
  if (tipo === 'entalhada') for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) florao(ctx, x, y, m, w, h);
  return tela;
}

function entalhada(ctx, comp, m, i) {
  const g = ctx.createLinearGradient(0, 0, 0, m);
  const claro = i === 0 || i === 3;
  g.addColorStop(0, CORES.ouroEscuro);
  g.addColorStop(0.12, claro ? CORES.ouroClaro : CORES.ouro);
  g.addColorStop(0.26, '#7c4d1c');
  g.addColorStop(0.55, claro ? '#a8712c' : '#8f5d24');
  g.addColorStop(0.8, '#6a4018');
  g.addColorStop(0.92, CORES.ouroClaro);
  g.addColorStop(1, CORES.ouroEscuro);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, comp, m);
  // Folhas.
  const n = Math.max(2, Math.round((comp - m * 2) / (m * 1.7)));
  const passo = (comp - m * 2) / n;
  ctx.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    ctx.save();
    ctx.translate(m + passo * (k + 0.5), m * 0.52);
    const s = passo / 100;
    ctx.scale(s, m / 60);
    for (const [dx, dy, cor, esp] of [[2, 3, 'rgba(40,20,6,0.75)', 8], [0, 0, CORES.ouroClaro, 5]]) {
      ctx.strokeStyle = cor;
      ctx.fillStyle = cor;
      ctx.lineWidth = esp;
      ctx.beginPath();
      ctx.moveTo(-46 + dx, 6 + dy);
      ctx.bezierCurveTo(-30 + dx, -20 + dy, 0 + dx, -18 + dy, 4 + dx, 0 + dy);
      ctx.bezierCurveTo(6 + dx, 14 + dy, -14 + dx, 14 + dy, -12 + dx, 2 + dy);
      ctx.stroke();
      for (const [x, y, a] of [[18, -8, -0.5], [28, 2, 0], [18, 11, 0.5], [40, -7, -0.4], [42, 9, 0.4]]) {
        ctx.beginPath();
        ctx.ellipse(x + dx, y + dy, 10, 3.6, a, 0, 7);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  // Fieira de contas na borda de dentro.
  const r = m * 0.062;
  for (let x = m; x < comp - m * 0.5; x += r * 2.7) {
    ctx.fillStyle = 'rgba(40,20,6,0.7)';
    ctx.beginPath();
    ctx.arc(x + r * 0.4, m * 0.9 + r * 0.4, r, 0, 7);
    ctx.fill();
    ctx.fillStyle = CORES.ouroClaro;
    ctx.beginPath();
    ctx.arc(x, m * 0.9, r, 0, 7);
    ctx.fill();
  }
}

function florao(ctx, x, y, m, w, h) {
  const cx = x === 0 ? m * 0.52 : w - m * 0.52;
  const cy = y === 0 ? m * 0.52 : h - m * 0.52;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * m * 0.22, cy + Math.sin(a) * m * 0.22);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, m * 0.2, m * 0.1, 0, 0, 7);
    ctx.fillStyle = i % 2 ? CORES.ouro : CORES.ouroClaro;
    ctx.fill();
    ctx.lineWidth = Math.max(0.8, m * 0.03);
    ctx.strokeStyle = CORES.ouroEscuro;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, m * 0.12, 0, 7);
  ctx.fillStyle = CORES.ouroClaro;
  ctx.fill();
  ctx.stroke();
}

function lisa(ctx, comp, m, i) {
  const tons = [
    ['#fffdf6', '#efe8da'],
    ['#ddd4c3', '#cbc1ae'],
    ['#d6ccb9', '#c4b9a4'],
    ['#f7f1e5', '#e6dece'],
  ][i];
  const g = ctx.createLinearGradient(0, 0, 0, m);
  g.addColorStop(0, tons[0]);
  g.addColorStop(0.72, tons[1]);
  g.addColorStop(0.74, 'rgba(90,72,50,0.9)');
  g.addColorStop(0.78, tons[0]);
  g.addColorStop(1, tons[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, comp, m);
  ctx.strokeStyle = 'rgba(70,55,38,0.8)';
  ctx.lineWidth = Math.max(1, m * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(m, m);
  ctx.moveTo(comp, 0);
  ctx.lineTo(comp - m, m);
  ctx.stroke();
}

// Reflexo atrás dele: armário azul-petróleo e armário branco.
export function pintarFundoDele(e, dpr) {
  const { tela, ctx } = criarTela(e.w, e.h, dpr);
  const { w, h } = e;
  const corte = w * 0.4;
  let g = ctx.createLinearGradient(0, 0, corte, h);
  g.addColorStop(0, '#1d4a5c');
  g.addColorStop(0.5, CORES.petroleo);
  g.addColorStop(1, '#0a1d27');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, corte, h);
  ctx.fillStyle = 'rgba(160,205,215,0.09)';
  ctx.beginPath();
  ctx.moveTo(corte * 0.35, 0);
  ctx.lineTo(corte * 0.8, 0);
  ctx.lineTo(corte * 0.3, h);
  ctx.lineTo(0, h);
  ctx.lineTo(0, h * 0.8);
  ctx.fill();
  g = ctx.createLinearGradient(corte, 0, w, h);
  g.addColorStop(0, '#e9e7df');
  g.addColorStop(1, '#b9b8b0');
  ctx.fillStyle = g;
  ctx.fillRect(corte, 0, w - corte, h);
  ctx.fillStyle = '#8d8c86';
  ctx.fillRect(corte, 0, w * 0.02, h);
  ctx.fillRect(corte + (w - corte) * 0.55, 0, w * 0.008, h);
  // Puxadores.
  const barra = (x, y, a) => {
    ctx.fillStyle = 'rgba(20,20,24,0.3)';
    ctx.fillRect(x + w * 0.012, y + h * 0.01, w * 0.016, a);
    ctx.fillStyle = '#cfd3d4';
    ctx.fillRect(x, y, w * 0.016, a);
    ctx.strokeStyle = 'rgba(21,21,27,0.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w * 0.016, a);
  };
  barra(w * 0.045, h * 0.14, h * 0.46);
  barra(corte + (w - corte) * 0.48, h * 0.1, h * 0.26);
  barra(corte + (w - corte) * 0.6, h * 0.1, h * 0.26);
  return tela;
}

// Reflexo atrás dela: porta de madeira e pastilhas verdes.
export function pintarFundoDela(e, dpr) {
  const { tela, ctx } = criarTela(e.w, e.h, dpr);
  const { w, h } = e;
  const corte = w * 0.42;
  const sorte = sorteio(5);
  pastilhas(ctx, [corte, 0, w - corte, h], w * 0.037, sorte, 0.2);
  const g = ctx.createLinearGradient(0, 0, corte, 0);
  g.addColorStop(0, '#8a4a22');
  g.addColorStop(0.7, '#6f3818');
  g.addColorStop(1, '#4d250f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, corte, h);
  ctx.strokeStyle = 'rgba(40,16,5,0.3)';
  for (let i = 0; i < 16; i++) {
    const x = sorte() * corte;
    ctx.lineWidth = 0.6 + sorte() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 6, h * 0.3, x - 7, h * 0.6, x + 3, h);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a1a0a';
  ctx.fillRect(corte - w * 0.022, 0, w * 0.022, h);
  return tela;
}

// Brilho do vidro e sombra que a moldura faz por dentro.
export function vidro(ctx, e) {
  const { x, y, w, h } = e;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0.1, 'rgba(255,255,255,0)');
  g.addColorStop(0.2, 'rgba(255,255,255,0.15)');
  g.addColorStop(0.27, 'rgba(255,255,255,0.03)');
  g.addColorStop(0.3, 'rgba(255,255,255,0.11)');
  g.addColorStop(0.34, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  const s = e.moldura * 0.7;
  for (const [x0, y0, x1, y1, a] of [[x, y, x, y + s, 0.5], [x, y, x + s, y, 0.4]]) {
    const sg = ctx.createLinearGradient(x0, y0, x1, y1);
    sg.addColorStop(0, `rgba(18,12,10,${a})`);
    sg.addColorStop(1, 'rgba(18,12,10,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, y, w, h);
  }
}
