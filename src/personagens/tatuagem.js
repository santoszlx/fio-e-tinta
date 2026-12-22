// As tatuagens, em preto e cinza. O braço dele segue as fotos: letras no ombro, querubim,
// asa, as duas mãos com raios de luz, pombas, nuvens e as cruzes no punho.
import { bezier } from '../matematica.js';
import { pincel, PERFIL } from '../traco.js';

const TINTA = '#25242b';
const CINZA = 'rgba(56,54,64,0.42)';
const CLARO = 'rgba(56,54,64,0.2)';

function traco(ctx, esp = 1.7) {
  ctx.strokeStyle = TINTA;
  ctx.lineWidth = esp;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

export function letrasDoOmbro(ctx) {
  const g = (p0, c1, c2, p1, w) => pincel(ctx, bezier(p0, c1, c2, p1, 12), w, TINTA);
  g([-30, 22], [-34, 2], [-22, -8], [-14, 6], 7);
  g([-14, 6], [-12, 16], [-20, 22], [-24, 14], 4);
  g([-10, 14], [-6, -8], [2, -20], [6, -4], 7.5);
  g([6, -4], [8, 6], [2, 12], [-2, 6], 4);
  g([12, 4], [12, -14], [22, -18], [24, -4], 7);
  g([24, -4], [26, 6], [34, 2], [34, -8], 5);
  g([-34, 26], [-20, 20], [10, 8], [36, 12], 2.4);
}

function cacho(ctx, x, y, r, sentido = 1) {
  ctx.fillStyle = CINZA;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
  ctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * 7.6 * sentido;
    const rr = r * (1 - i / 17);
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.stroke();
}

export function asa(ctx, x, y, escala, abrir = 1, penas = 6) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);
  traco(ctx, 1.6 / Math.abs(escala) ** 0.5);
  for (let camada = 1; camada >= 0; camada--) {
    for (let i = 0; i < penas; i++) {
      const u = i / (penas - 1);
      const ang = -2.75 + u * 1.75 * abrir;
      const comp = (camada ? 34 : 20) * (1 - u * 0.35);
      const cx = Math.cos(ang) * comp;
      const cy = -Math.sin(ang) * comp * 0.9 - u * 3;
      ctx.beginPath();
      ctx.moveTo(-u * 3, -u * 7);
      ctx.quadraticCurveTo(cx * 0.55 - 5, cy * 0.4 - 3, cx, cy);
      ctx.quadraticCurveTo(cx * 0.62 + 5, cy * 0.72 + 5, -u * 3, -u * 7 + 3);
      ctx.fillStyle = camada ? CINZA : CLARO;
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

// cor: quando o querubim sai do braço, ele ganha fundo claro para aparecer na parede.
export function querubim(ctx, { solto = false } = {}) {
  traco(ctx, 1.8);
  asa(ctx, -20, 8, 0.86, 1, 6);
  if (solto) {
    ctx.save();
    ctx.scale(-1, 1);
    asa(ctx, -20, 8, 0.86, 1, 6);
    ctx.restore();
  }
  // Ombros e braços juntos.
  ctx.beginPath();
  ctx.moveTo(-10, 18);
  ctx.bezierCurveTo(-28, 24, -34, 38, -34, 56);
  ctx.quadraticCurveTo(-8, 64, 32, 54);
  ctx.bezierCurveTo(32, 36, 26, 24, 12, 18);
  ctx.closePath();
  ctx.fillStyle = solto ? '#e9dfcf' : CLARO;
  ctx.fill();
  ctx.stroke();
  pincel(ctx, bezier([-26, 40], [-14, 36], [-2, 44], [4, 56], 10), 5, CINZA);
  pincel(ctx, bezier([26, 34], [18, 38], [12, 46], [10, 56], 10), 5, CINZA);
  // Rosto.
  ctx.beginPath();
  ctx.moveTo(-18, -8);
  ctx.bezierCurveTo(-20, 10, -12, 20, 1, 22);
  ctx.bezierCurveTo(14, 21, 21, 9, 19, -9);
  ctx.bezierCurveTo(14, -26, -14, -26, -18, -8);
  ctx.closePath();
  ctx.fillStyle = solto ? '#efe5d5' : 'rgba(80,76,84,0.22)';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CINZA;
  ctx.beginPath();
  ctx.ellipse(-11, 7, 5, 6, 0.3, 0, 7);
  ctx.ellipse(14, 6, 4, 6, -0.2, 0, 7);
  ctx.fill();
  // Olhos, nariz e boca.
  pincel(ctx, bezier([-12, -3], [-9, -7], [-5, -7], [-3, -3], 8), 2.4, TINTA);
  pincel(ctx, bezier([4, -4], [7, -8], [11, -8], [14, -4], 8), 2.4, TINTA);
  ctx.fillStyle = TINTA;
  ctx.beginPath();
  ctx.arc(-7.5, -2.6, 1.9, 0, 7);
  ctx.arc(8.8, -3.4, 1.9, 0, 7);
  ctx.fill();
  pincel(ctx, bezier([-1, 4], [-3, 8], [3, 9], [3, 5], 8), 2, TINTA);
  pincel(ctx, bezier([-5, 13], [-1, 10.5], [3, 10.5], [7, 12.5], 8), 2.6, TINTA);
  pincel(ctx, bezier([-3, 16], [0, 18], [3, 18], [5, 15.5], 8), 1.8, TINTA);
  // Cachos.
  traco(ctx, 1.5);
  [[-19, -9, 6], [-17, -18, 7], [-8, -25, 7.5], [3, -27, 7.5], [14, -23, 7], [21, -14, 6.5], [22, -4, 5]].forEach(([x, y, r], i) =>
    cacho(ctx, x, y, r, i % 2 ? 1 : -1),
  );
}

// bater: -1 asa embaixo, 1 asa em cima.
export function pomba(ctx, bater = 0.6, solta = false) {
  traco(ctx, 1.7);
  const corpo = solta ? '#f1eadc' : 'rgba(255,255,255,0.12)';
  const asaP = (lado) => {
    ctx.save();
    ctx.scale(lado, 1);
    const topo = -30 * bater;
    ctx.beginPath();
    ctx.moveTo(4, -3);
    ctx.bezierCurveTo(14, topo * 0.9 - 6, 30, topo - 6, 44, topo);
    const penas = 7;
    for (let i = 0; i < penas; i++) {
      const u0 = i / penas;
      const u1 = (i + 1) / penas;
      const x1 = 44 - u1 * 38;
      const y1 = topo * (1 - u1) + 15 * u1;
      ctx.quadraticCurveTo(44 - u0 * 34 + 3, topo * (1 - u0) + 13, x1, y1 + 3);
    }
    ctx.closePath();
    ctx.fillStyle = corpo;
    ctx.fill();
    ctx.fillStyle = CINZA;
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1;
    for (let i = 1; i < penas; i++) {
      const u = i / penas;
      ctx.beginPath();
      ctx.moveTo(44 - u * 38, topo * (1 - u) + 15 * u + 2);
      ctx.lineTo(30 - u * 24, topo * (1 - u) * 0.82 + 2);
      ctx.stroke();
    }
    ctx.restore();
  };
  asaP(-1);
  asaP(1);
  traco(ctx, 1.7);
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.bezierCurveTo(9, -17, 9, -6, 8, 2);
  ctx.bezierCurveTo(8, 14, 5, 18, 12, 30);
  ctx.quadraticCurveTo(0, 25, -12, 30);
  ctx.bezierCurveTo(-5, 18, -8, 14, -8, 2);
  ctx.bezierCurveTo(-9, -6, -9, -17, 0, -17);
  ctx.closePath();
  ctx.fillStyle = solta ? '#f6f0e4' : 'rgba(240,215,195,0.75)';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-3, -15);
  ctx.lineTo(0, -22);
  ctx.lineTo(3, -15);
  ctx.fillStyle = TINTA;
  ctx.fill();
  for (const x of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.moveTo(x * 0.5, 17);
    ctx.lineTo(x * 1.2, 27);
    ctx.stroke();
  }
}

function mao(ctx) {
  // Mão apontando para a direita, com o indicador esticado.
  ctx.beginPath();
  ctx.moveTo(-34, -5);
  ctx.bezierCurveTo(-24, -9, -18, -9, -11, -7);
  ctx.bezierCurveTo(-6, -7, -3, -3, 0, -1.6);
  ctx.quadraticCurveTo(1.5, 0.4, -1, 0.8);
  ctx.quadraticCurveTo(-6, 0, -9, -1);
  ctx.quadraticCurveTo(-6, 4, -9, 5);
  ctx.quadraticCurveTo(-11, 3, -12, 2.4);
  ctx.quadraticCurveTo(-10, 7, -13.5, 7.4);
  ctx.quadraticCurveTo(-17, 5, -20, 5);
  ctx.lineTo(-34, 7);
  ctx.closePath();
  ctx.fillStyle = 'rgba(238,212,190,0.85)';
  ctx.fill();
  ctx.fillStyle = CLARO;
  ctx.fill();
  ctx.stroke();
}

// brilho acende o ponto onde os dedos quase se tocam.
export function raiosEMaos(ctx, brilho = 0, distancia = 3) {
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + 0.07;
    const r0 = 9;
    const r1 = i % 2 ? 50 : 40;
    const m = i % 2 ? 0.055 : 0.09;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a - m) * r1, Math.sin(a - m) * r1);
    ctx.lineTo(Math.cos(a + m) * r1, Math.sin(a + m) * r1);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? 'rgba(37,36,43,0.72)' : CINZA;
    ctx.fill();
  }
  traco(ctx, 1.4);
  ctx.save();
  ctx.translate(-distancia, 1);
  ctx.rotate(0.12);
  mao(ctx);
  ctx.restore();
  ctx.save();
  ctx.translate(distancia, -1);
  ctx.scale(-1, 1);
  ctx.rotate(0.18);
  mao(ctx);
  ctx.restore();
  if (brilho > 0.01) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 34);
    g.addColorStop(0, `rgba(255,236,170,${0.95 * brilho})`);
    g.addColorStop(0.3, `rgba(255,170,80,${0.55 * brilho})`);
    g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.fillRect(-34, -34, 68, 68);
  }
  ctx.restore();
}

export function cruzes(ctx) {
  ctx.fillStyle = TINTA;
  const cruz = (x, y, h) => {
    ctx.fillRect(x - h * 0.07, y - h, h * 0.14, h);
    ctx.fillRect(x - h * 0.28, y - h * 0.76, h * 0.56, h * 0.13);
  };
  cruz(-11, 6, 18);
  cruz(1, 4, 25);
  cruz(12, 7, 17);
  ctx.beginPath();
  ctx.moveTo(-26, 14);
  ctx.quadraticCurveTo(-12, 2, 0, 4);
  ctx.quadraticCurveTo(14, 2, 26, 15);
  ctx.quadraticCurveTo(0, 9, -26, 14);
  ctx.fill();
}

export function nuvens(ctx, largura = 60) {
  traco(ctx, 1.6);
  for (let camada = 0; camada < 2; camada++) {
    ctx.beginPath();
    const y = camada * 11;
    ctx.moveTo(-largura / 2, y + 6);
    const n = 5 - camada;
    for (let i = 0; i < n; i++) {
      const x0 = -largura / 2 + (i / n) * largura;
      const x1 = -largura / 2 + ((i + 1) / n) * largura;
      ctx.bezierCurveTo(x0 - 1, y - 10 - (i % 2) * 5, x1 + 1, y - 10 - (i % 2) * 5, x1, y + 6);
    }
    ctx.quadraticCurveTo(0, y + 14, -largura / 2, y + 6);
    ctx.fillStyle = camada ? CINZA : CLARO;
    ctx.fill();
    ctx.stroke();
  }
}
