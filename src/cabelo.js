// Física das mechas. Cada mecha tem uma forma de repouso e dois pontos presos por mola
// (meio e ponta); o cabelo inteiro balança somando esse desvio à forma original.
import { porPontos } from './matematica.js';
import { fita, PERFIL, somarFita, somarLinha } from './traco.js';

export class Mecha {
  constructor({ chaves, largura, tom = 0, onda = 5, fase = 0, peso = 1, nos = 16, brilho = 1 }) {
    this.repouso = porPontos(chaves, nos);
    this.largura = largura;
    this.tom = tom;
    this.onda = onda;
    this.fase = fase;
    this.peso = peso;
    this.brilho = brilho;
    this.meio = { x: 0, y: 0, vx: 0, vy: 0 };
    this.ponta = { x: 0, y: 0, vx: 0, vy: 0 };
  }

  passo(dt, fx, fy) {
    empurrar(this.meio, dt, fx * 0.6, fy * 0.6, 70 / this.peso, 9);
    empurrar(this.ponta, dt, fx, fy, 26 / this.peso, 5.2);
  }

  pontos(t, crescer = 0) {
    const n = this.repouso.length - 1;
    const saida = new Array(n + 1);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const [x, y] = this.repouso[i];
      const a = 2 * u * (1 - u);
      const b = u * u;
      const balanco = Math.sin(t * 1.15 + this.fase - u * 3.2) * this.onda * 0.55 * u;
      const cacho = Math.sin(u * 8.5 + this.fase) * this.onda * u;
      saida[i] = [
        x + a * this.meio.x + b * this.ponta.x + balanco + cacho,
        y + a * this.meio.y + b * this.ponta.y + crescer * b,
      ];
    }
    return saida;
  }
}

function empurrar(p, dt, fx, fy, rigidez, amortecimento) {
  p.vx += (fx - p.x * rigidez - p.vx * amortecimento) * dt;
  p.vy += (fy - p.y * rigidez - p.vy * amortecimento) * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
}

// Linha paralela à mecha, afastada pela normal: é o que dá a textura de fio.
function paralela(pontos, ini, fim, desvio) {
  const n = pontos.length - 1;
  const saida = [];
  for (let i = Math.round(ini * n); i <= Math.round(fim * n); i++) {
    const a = pontos[Math.max(0, i - 1)];
    const b = pontos[Math.min(n, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const m = Math.hypot(dx, dy) || 1;
    saida.push([pontos[i][0] - (dy / m) * desvio, pontos[i][1] + (dx / m) * desvio]);
  }
  return saida;
}

// estilo: { preenchimento, contorno, brilho, traco, perfil }
export function desenharMecha(ctx, pontos, largura, estilo, forcaDoBrilho = 1) {
  ctx.fillStyle = estilo.preenchimento;
  fita(ctx, pontos, largura, estilo.perfil ?? PERFIL.mecha);
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = estilo.contorno;
  ctx.lineWidth = estilo.traco;
  ctx.globalAlpha = estilo.alfaContorno ?? 0.8;
  ctx.stroke();

  // Fios escuros entre os claros. Tudo em um traço só, porque são muitas mechas por quadro.
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = estilo.traco * 0.75;
  ctx.beginPath();
  for (const d of [-0.26, 0.04, 0.3]) somarLinha(ctx, paralela(pontos, 0.08, 0.86, d * largura));
  ctx.stroke();
  if (forcaDoBrilho > 0) {
    ctx.fillStyle = estilo.brilho;
    ctx.globalAlpha = 0.55 * forcaDoBrilho;
    ctx.beginPath();
    for (const [ini, fim, d, esp] of BRILHOS) somarFita(ctx, paralela(pontos, ini, fim, d * largura), largura * esp, PERFIL.folha);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Começo, fim, afastamento do centro e grossura de cada reflexo.
const BRILHOS = [
  [0.12, 0.46, -0.12, 0.14],
  [0.18, 0.42, 0.17, 0.08],
  [0.5, 0.84, 0.12, 0.09],
];
