// A parede é o encontro de dois banheiros: azulejo grande no lado dele, pastilha verde no dela.
// É desenhada uma vez só e reaproveitada em todos os quadros.
import { CORES } from '../config.js';
import { sorteio } from '../matematica.js';

export function criarTela(largura, altura, dpr) {
  const tela = document.createElement('canvas');
  tela.width = Math.max(1, Math.round(largura * dpr));
  tela.height = Math.max(1, Math.round(altura * dpr));
  const ctx = tela.getContext('2d');
  ctx.scale(dpr, dpr);
  return { tela, ctx };
}

export function pintarParede(lay, dpr) {
  const { largura: L, altura: A, emPe, divisa, unidade: k } = lay;
  const { tela, ctx } = criarTela(L, A, dpr);
  const sorte = sorteio(11);

  const ladoDele = emPe ? [0, divisa, L, A - divisa] : [0, 0, divisa, A];
  const ladoDela = emPe ? [0, 0, L, divisa] : [divisa, 0, L - divisa, A];
  azulejos(ctx, ladoDele, 128 * k, sorte, emPe);
  pastilhas(ctx, ladoDela, 21 * k, sorte);
  faixaDecorada(ctx, lay, 34 * k);
  sombraDosEspelhos(ctx, lay);
  return tela;
}

function azulejos(ctx, [x0, y0, w, h], t, sorte, emPe) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, w, h);
  ctx.clip();
  ctx.fillStyle = CORES.rejunte;
  ctx.fillRect(x0, y0, w, h);
  const vao = Math.max(1.5, t * 0.02);
  const alt = t * 1.25;
  const inicioX = emPe ? x0 - t * 0.3 : x0 + w - Math.ceil(w / t) * t;
  for (let y = y0 - alt * 0.35; y < y0 + h; y += alt) {
    for (let x = inicioX; x < x0 + w; x += t) {
      const v = Math.round((sorte() - 0.5) * 9);
      ctx.fillStyle = `rgb(${221 + v},${214 + v},${197 + v})`;
      ctx.beginPath();
      ctx.roundRect(x + vao / 2, y + vao / 2, t - vao, alt - vao, vao * 1.4);
      ctx.fill();
      const g = ctx.createLinearGradient(x, y, x + t, y + alt);
      g.addColorStop(0, 'rgba(255,252,240,0.55)');
      g.addColorStop(0.35, 'rgba(255,252,240,0)');
      g.addColorStop(1, 'rgba(110,88,60,0.16)');
      ctx.fillStyle = g;
      ctx.fill();
    }
  }
  ctx.restore();
}

export function pastilhas(ctx, [x0, y0, w, h], t, sorte, escurecer = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, w, h);
  ctx.clip();
  ctx.fillStyle = CORES.rejunteVerde;
  ctx.fillRect(x0, y0, w, h);
  const pesos = [0.34, 0.6, 0.76, 0.87, 0.95, 1];
  const vao = t * 0.13;
  for (let y = y0; y < y0 + h; y += t) {
    for (let x = x0; x < x0 + w; x += t) {
      const s = sorte();
      ctx.fillStyle = CORES.pastilhas[pesos.findIndex((p) => s <= p)];
      ctx.fillRect(x + vao / 2, y + vao / 2, t - vao, t - vao);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(x + vao / 2, y + vao / 2, t - vao, (t - vao) * 0.16);
    }
  }
  if (escurecer) {
    ctx.fillStyle = `rgba(20,30,22,${escurecer})`;
    ctx.fillRect(x0, y0, w, h);
  }
  ctx.restore();
}

// Filete com arabescos que separa os dois lados.
function faixaDecorada(ctx, { largura: L, altura: A, emPe, divisa }, e) {
  ctx.save();
  if (emPe) {
    ctx.translate(0, divisa);
  } else {
    ctx.translate(divisa, 0);
    ctx.rotate(Math.PI / 2);
  }
  const comp = emPe ? L : A;
  ctx.fillStyle = '#2b2a28';
  ctx.fillRect(0, -e / 2 - 2, comp, e + 4);
  ctx.fillStyle = '#d8d2c2';
  ctx.fillRect(0, -e / 2, comp, e);
  ctx.strokeStyle = '#55514a';
  ctx.lineCap = 'round';
  const passo = e * 1.5;
  for (let x = passo / 2; x < comp + passo; x += passo) {
    for (const s of [-1, 1]) {
      ctx.lineWidth = e * 0.07;
      ctx.beginPath();
      ctx.moveTo(x - passo / 2, 0);
      ctx.bezierCurveTo(x - passo * 0.3, s * e * 0.5, x + passo * 0.05, s * e * 0.48, x, s * e * 0.12);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x + passo * 0.24, s * e * 0.23, e * 0.16, e * 0.07, s * 0.7, 0, 7);
      ctx.fillStyle = '#6d685e';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x - passo / 2, 0, e * 0.09, 0, 7);
    ctx.fillStyle = '#3d3a35';
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(43,42,40,0.7)';
  ctx.fillRect(0, -e / 2 + e * 0.05, comp, e * 0.045);
  ctx.fillRect(0, e / 2 - e * 0.1, comp, e * 0.045);
  ctx.restore();
}

function sombraDosEspelhos(ctx, lay) {
  for (const e of [lay.ele, lay.ela]) {
    const m = e.moldura;
    ctx.save();
    ctx.shadowColor = 'rgba(35,24,16,0.6)';
    ctx.shadowBlur = m * 1.5;
    ctx.shadowOffsetX = m * 0.35;
    ctx.shadowOffsetY = m * 0.7;
    ctx.fillStyle = '#2b1d12';
    ctx.fillRect(e.x - m + 2, e.y - m + 2, e.w + m * 2 - 4, e.h + m * 2 - 4);
    ctx.restore();
  }
}
