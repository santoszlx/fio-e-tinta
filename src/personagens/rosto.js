// Partes do rosto que os dois usam: olho, cílios, sobrancelha, boca e rubor.
// Coordenadas: (0,0) fica entre os olhos, x para a direita, y para baixo.
import { bezier, limitar, misturar, suave } from '../matematica.js';
import { coracao, fita, pincel, PERFIL } from '../traco.js';
import { CORES } from '../config.js';

export function olho(ctx, lado, o) {
  ctx.save();
  ctx.translate(lado * o.x, o.y);
  ctx.scale(lado, 1); // daqui em diante, +x é sempre o canto de fora
  const w = o.largura / 2;
  const dentroP = [-w, o.cantoDentro ?? 3];
  const foraP = [w, o.cantoFora ?? -3];
  const h = misturar(-o.alturaBaixo * 0.85, o.alturaCima, limitar(o.abertura, 0, 1.45));
  const cima = bezier(dentroP, [-w * 0.5, -h * 1.3], [w * 0.5, -h * 1.42], foraP, 18);
  const baixo = bezier(foraP, [w * 0.55, o.alturaBaixo * 1.3], [-w * 0.5, o.alturaBaixo * 1.25], dentroP, 14);

  // Sombra da pálpebra.
  const vinco = bezier([-w * 0.95, -h * 0.35 - 3], [-w * 0.5, -h * 1.3 - 9], [w * 0.55, -h * 1.42 - 9], [w * 1.12, -6 - h * 0.1], 14);
  ctx.beginPath();
  vinco.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  [...cima].reverse().forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = o.corPalpebra;
  ctx.fill();

  // Globo e íris.
  if (o.abertura > 0.06) {
    ctx.save();
    ctx.beginPath();
    cima.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    baixo.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = '#fbf4ea';
    ctx.fill();
    ctx.clip();
    const ix = o.olharX * lado;
    const iy = o.olharY - 1.5;
    const r = o.raioIris;
    const g = ctx.createRadialGradient(ix, iy + r * 0.35, r * 0.1, ix, iy, r);
    g.addColorStop(0, o.iris[0]);
    g.addColorStop(0.72, o.iris[1]);
    g.addColorStop(1, CORES.tinta);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ix, iy, r, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#0d0a0c';
    ctx.beginPath();
    ctx.arc(ix, iy, r * 0.42 * o.pupila * (1 - o.coracao), 0, 7);
    ctx.fill();
    if (o.coracao > 0.02) {
      ctx.fillStyle = '#ff3b3f';
      coracao(ctx, ix, iy + 0.5, r * 0.78 * o.coracao);
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = CORES.fioEscuro;
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ix - lado * r * 0.36, iy - r * 0.4, r * 0.25, 0, 7);
    ctx.arc(ix + lado * r * 0.36, iy + r * 0.4, r * 0.11, 0, 7);
    ctx.fill();
    // Sombra que a pálpebra faz no olho.
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#5a2f2c';
    fita(ctx, cima.map(([x, y]) => [x, y + 2.5]), 7);
    ctx.fill();
    ctx.restore();
  }

  pincel(ctx, baixo, o.linhaBaixo ?? 1.6, o.corLinha, PERFIL.folha);
  pincel(ctx, vinco, 1.8, o.corLinha, PERFIL.folha);
  pincel(ctx, cima, o.delineado, CORES.tinta, (u) => 0.35 + 0.65 * Math.pow(u, 0.8));
  if (o.gatinho) {
    ctx.fillStyle = CORES.tinta;
    ctx.beginPath();
    ctx.moveTo(w * 0.62, foraP[1] - 5 - h * 0.25);
    ctx.quadraticCurveTo(w * 1.05, foraP[1] - 3, w + o.gatinho, foraP[1] - o.gatinho * 0.72);
    ctx.quadraticCurveTo(w * 1.12, foraP[1] + 2, w * 0.86, foraP[1] + 2.5);
    ctx.closePath();
    ctx.fill();
  }

  cilios(ctx, cima, baixo, o);
  ctx.restore();
}

// Cada cílio é um traço curvo próprio. Ao fechar o olho, eles giram para baixo.
function cilios(ctx, cima, baixo, o) {
  const giro = suave(0.02, 0.6, o.abertura);
  const n = o.cilios.n;
  for (let i = 0; i < n; i++) {
    const u = misturar(0.1, 0.99, i / (n - 1));
    const p = cima[Math.round(u * (cima.length - 1))];
    const paraCima = misturar(-1.95, -0.42, Math.pow(u, 0.9));
    const paraBaixo = misturar(1.95, 0.5, u);
    const ang = misturar(paraBaixo, paraCima, giro);
    const comp = o.cilios.comp * misturar(0.55, 1.12, Math.pow(u, 0.8)) * (i % 2 ? 0.84 : 1);
    const curva = misturar(-0.35, 0.5, giro);
    const meio = [p[0] + Math.cos(ang) * comp * 0.55, p[1] + Math.sin(ang) * comp * 0.55];
    const fim = [meio[0] + Math.cos(ang - curva) * comp * 0.5, meio[1] + Math.sin(ang - curva) * comp * 0.5];
    pincel(ctx, bezier(p, meio, meio, fim, 6), o.cilios.esp, CORES.tinta, PERFIL.afina);
  }
  const m = o.cilios.baixo ?? 0;
  for (let i = 0; i < m; i++) {
    const u = misturar(0.06, 0.72, i / (m - 1 || 1));
    const p = baixo[Math.round(u * (baixo.length - 1))];
    const ang = misturar(0.55, 1.75, u);
    const comp = o.cilios.comp * 0.38 * (i % 2 ? 0.8 : 1);
    pincel(ctx, [p, [p[0] + Math.cos(ang) * comp * 0.5, p[1] + Math.sin(ang) * comp * 0.5], [p[0] + Math.cos(ang - 0.3) * comp, p[1] + Math.sin(ang - 0.3) * comp]], o.cilios.esp * 0.6, CORES.tinta, PERFIL.afina);
  }
}

export function sobrancelha(ctx, lado, o) {
  ctx.save();
  ctx.translate(lado * o.x, o.y - o.subir * 11);
  ctx.scale(lado, 1);
  const d = o.aflicao * 9 - o.brava * 5; // ponta de dentro sobe no susto e desce na braveza
  const pts = bezier([-o.w * 0.5, 4 - d], [-o.w * 0.18, -o.arco * 0.7 - d * 0.5], [o.w * 0.16, -o.arco * 1.35], [o.w * 0.62, o.queda], 16);
  pincel(ctx, pts, o.grossura, o.cor, o.perfil);
  ctx.strokeStyle = CORES.tinta;
  ctx.lineWidth = 1.1;
  ctx.globalAlpha = 0.6;
  for (let i = 1; i < o.fios; i++) {
    const u = i / o.fios;
    const p = pts[Math.round(u * 15)];
    ctx.beginPath();
    ctx.moveTo(p[0] - 2.5, p[1] + o.grossura * 0.36);
    ctx.lineTo(p[0] + 3.5, p[1] - o.grossura * 0.4 * (1 - u * 0.5));
    ctx.stroke();
  }
  ctx.restore();
}

// Devolve os cantos da boca, que o bigode usa para se mexer junto.
export function boca(ctx, o) {
  const { x, y, w, sorriso: s, aberta: a } = o;
  const canto = y - s * 5.5;
  const torto = o.torto ?? 0;
  const E = [x - w, canto + torto];
  const D = [x + w, canto - torto];
  const gc = o.cima;
  const gb = o.baixo;
  const meioY = y + s * 5;

  ctx.beginPath();
  ctx.moveTo(E[0], E[1]);
  ctx.bezierCurveTo(x - w * 0.6, y - gc * 0.55 - s * 1.5, x - w * 0.36, y - gc * 1.06, x - w * 0.17, y - gc);
  ctx.quadraticCurveTo(x, y - gc * 0.45, x + w * 0.17, y - gc);
  ctx.bezierCurveTo(x + w * 0.36, y - gc * 1.06, x + w * 0.6, y - gc * 0.55 - s * 1.5, D[0], D[1]);
  ctx.bezierCurveTo(x + w * 0.55, meioY + gb * 1.25 + a * 27, x - w * 0.55, meioY + gb * 1.25 + a * 27, E[0], E[1]);
  ctx.closePath();
  ctx.fillStyle = o.cor;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = o.corLinha;
  ctx.stroke();

  if (a > 0.05) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(E[0] + 3, E[1] + 0.5);
    ctx.quadraticCurveTo(x, meioY - 1, D[0] - 3, D[1] + 0.5);
    ctx.bezierCurveTo(x + w * 0.55, meioY + a * 30, x - w * 0.55, meioY + a * 30, E[0] + 3, E[1] + 0.5);
    ctx.closePath();
    ctx.fillStyle = '#4a0c14';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.ellipse(x, meioY - 2, w * 0.78, 4.2 + a * 7, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#d5575b';
    ctx.beginPath();
    ctx.ellipse(x, meioY + a * 25 + 3, w * 0.5, a * 11, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  } else {
    const l = bezier(E, [x - w * 0.4, meioY - 1], [x + w * 0.4, meioY - 1], D, 14);
    pincel(ctx, l, 3, o.corLinha, (u) => 0.45 + 0.55 * Math.sin(Math.PI * u));
  }
  ctx.globalAlpha = 0.6;
  pincel(ctx, bezier([x - w * 0.34, meioY + gb * 0.55 + a * 23], [x - 4, meioY + gb * 0.85 + a * 24], [x + 4, meioY + gb * 0.85 + a * 24], [x + w * 0.28, meioY + gb * 0.5 + a * 23], 8), 2.6, o.luz);
  ctx.globalAlpha = 1;
  return { esquerda: E, direita: D, meio: y };
}

export function rubor(ctx, x, y, r, cor, forca) {
  if (forca < 0.01) return;
  for (const lado of [-1, 1]) {
    const cx = lado * x;
    const g = ctx.createRadialGradient(cx, y, 0, cx, y, r);
    g.addColorStop(0, cor);
    g.addColorStop(1, 'rgba(220,80,60,0)');
    ctx.globalAlpha = 0.5 * forca;
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 0.6 * forca;
    ctx.strokeStyle = cor;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 7 + 2, y - 4);
      ctx.lineTo(cx + i * 7 - 2, y + 4);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

export function gotaDeSuor(ctx, x, y, r, alfa) {
  if (alfa < 0.02) return;
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.7);
  ctx.bezierCurveTo(x + r * 1.3, y, x + r * 0.9, y + r, x, y + r);
  ctx.bezierCurveTo(x - r * 0.9, y + r, x - r * 1.3, y, x, y - r * 1.7);
  ctx.fillStyle = '#cfe6ea';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = CORES.tinta;
  ctx.stroke();
  ctx.restore();
}

// Pisca sozinho de vez em quando e também sob encomenda (a batida de cílios).
export class Piscada {
  constructor(sorte) {
    this.sorte = sorte;
    this.espera = 1 + sorte() * 3;
    this.tempo = -1;
    this.fila = 0;
    this.duracao = 0.17;
  }

  bater(vezes = 3) {
    this.fila = vezes;
    this.espera = 0;
  }

  passo(dt) {
    if (this.tempo >= 0) {
      this.tempo += dt / this.duracao;
      if (this.tempo >= 1) this.tempo = -1;
    } else if ((this.espera -= dt) <= 0) {
      this.tempo = 0;
      this.duracao = this.fila > 0 ? 0.34 : 0.17;
      if (this.fila > 0) this.fila--;
      this.espera = this.fila > 0 ? 0.03 : 1.6 + this.sorte() * 3.6;
    }
  }

  get aberto() {
    return this.tempo < 0 ? 1 : 1 - Math.sin(Math.PI * limitar(this.tempo));
  }
}
