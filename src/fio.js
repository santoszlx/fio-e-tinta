// O fio que liga os dois e o nó que a pessoa puxa. Do lado dela é cabelo, do lado dele é tinta.
import { CORES } from './config.js';
import { limitar, misturar, Mola } from './matematica.js';
import { fita, linha } from './traco.js';

const FOLGA = 0.13; // o nó não encosta nas pontas do fio

// Conta a posição do nó a partir de (eixo, puxao) e faz o caminho de volta a partir do ponteiro.
export function posicaoDoNo(trilho, eixo, puxao, lado = 1) {
  const { de, ate, puxaoMax } = trilho;
  const t = misturar(FOLGA, 1 - FOLGA, (eixo + 1) / 2);
  const [nx, ny] = normal(de, ate);
  return [
    misturar(de[0], ate[0], t) + nx * puxao * puxaoMax * lado,
    misturar(de[1], ate[1], t) + ny * puxao * puxaoMax * lado,
  ];
}

export function lerNo(trilho, x, y) {
  const { de, ate, puxaoMax } = trilho;
  const dx = ate[0] - de[0];
  const dy = ate[1] - de[1];
  const t = ((x - de[0]) * dx + (y - de[1]) * dy) / (dx * dx + dy * dy || 1);
  const [nx, ny] = normal(de, ate);
  const fora = (x - de[0]) * nx + (y - de[1]) * ny;
  const morto = puxaoMax * 0.08; // perto da linha, conta como fio reto
  return {
    eixo: limitar(((t - FOLGA) / (1 - 2 * FOLGA)) * 2 - 1, -1, 1),
    puxao: limitar((Math.abs(fora) - morto) / (puxaoMax - morto)),
    lado: fora < 0 ? -1 : 1,
  };
}

function normal(de, ate) {
  const dx = ate[0] - de[0];
  const dy = ate[1] - de[1];
  const m = Math.hypot(dx, dy) || 1;
  return [-dy / m, dx / m];
}

export class Fio {
  constructor() {
    this.no = { x: new Mola(0, 260, 22), y: new Mola(0, 260, 22) };
    this.tremor = 0;
    this.fase = 0;
    this.pronto = false;
  }

  dedilhar(forca = 1) {
    this.tremor = Math.max(this.tremor, forca);
  }

  passo(dt, alvo) {
    this.no.x.alvo = alvo[0];
    this.no.y.alvo = alvo[1];
    if (!this.pronto) {
      this.no.x.valor = alvo[0];
      this.no.y.valor = alvo[1];
      this.pronto = true;
    }
    this.no.x.passo(dt);
    this.no.y.passo(dt);
    this.tremor *= Math.exp(-2.6 * dt);
    this.fase += dt * 46;
  }

  get posicao() {
    return [this.no.x.valor, this.no.y.valor];
  }

  metade(a, b, folga, k, sinal) {
    const n = 26;
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const barriga = folga * Math.min(70 * k, d * 0.3);
    const [nx, ny] = normal(a, b);
    const pontos = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const s = Math.sin(Math.PI * u);
      const vib = s * Math.sin(this.fase + sinal) * this.tremor * 9 * k;
      pontos.push([misturar(a[0], b[0], u) + nx * vib, misturar(a[1], b[1], u) + ny * vib + s * barriga]);
    }
    return pontos;
  }

  desenhar(ctx, { mao, mecha, ele, ela, tensao, t, k, pulso, dica }) {
    const no = this.posicao;
    const folga = 1 - tensao;
    // Lado dele: mais tinta. Lado dela: mais cabelo.
    corda(ctx, this.metade(mao, no, folga, k, 0), k, [0.92, 0.5], ele, t);
    corda(ctx, this.metade(no, mecha, folga, k, 2), k, [0.5, 0.04], ela, t);
    amarra(ctx, mecha, k);
    desenharNo(ctx, no, k * (1 + pulso * 0.14), t, dica);
  }
}

// Voltas do fio em torno da mecha dela.
function amarra(ctx, [x, y], k) {
  for (let i = -2; i <= 2; i++) {
    const pts = [[x - 19 * k, y + i * 5 * k + 1 * k], [x - 7 * k, y + i * 5 * k + 5 * k], [x + 8 * k, y + i * 5 * k + 4 * k], [x + 19 * k, y + i * 5 * k - 2 * k]];
    ctx.lineCap = 'round';
    for (const [cor, esp] of [[CORES.tinta, 6.4], [i % 2 ? '#3a3a46' : CORES.fio, 3.6]]) {
      ctx.strokeStyle = cor;
      ctx.lineWidth = esp * k;
      linha(ctx, pts);
      ctx.stroke();
    }
  }
}

// Duas pernas torcidas: uma vermelha (cabelo) e uma preta (tinta).
function corda(ctx, pontos, k, [tinta0, tinta1], amor, t) {
  const n = pontos.length - 1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(20,14,12,0.28)';
  ctx.lineWidth = 7 * k;
  linha(ctx, pontos.map(([x, y]) => [x + 3 * k, y + 7 * k]));
  ctx.stroke();

  const finos = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) {
      const f = j / 3;
      finos.push([misturar(pontos[i][0], pontos[i + 1][0], f), misturar(pontos[i][1], pontos[i + 1][1], f)]);
    }
  }
  finos.push(pontos[n]);
  let comp = 0;
  const perna = (desvio) =>
    finos.map((p, i) => {
      const q = finos[Math.min(finos.length - 1, i + 1)];
      const o = finos[Math.max(0, i - 1)];
      const [nx, ny] = normal(o, q);
      comp = i ? comp + Math.hypot(p[0] - o[0], p[1] - o[1]) : 0;
      const s = Math.sin(comp / (7.5 * k) + desvio) * 2.5 * k;
      return [p[0] + nx * s, p[1] + ny * s];
    });
  const vermelha = perna(0);
  const preta = perna(Math.PI);
  const pTinta = (u) => misturar(tinta0, tinta1, u);

  ctx.strokeStyle = CORES.tinta;
  ctx.lineWidth = 7.6 * k;
  linha(ctx, finos);
  ctx.stroke();
  const pintar = (pts, cor, perfil) => {
    ctx.fillStyle = cor;
    fita(ctx, pts, 5 * k, perfil);
    ctx.fill();
  };
  pintar(preta, '#3a3a46', (u) => 0.35 + 0.65 * pTinta(u));
  pintar(vermelha, CORES.fio, (u) => 0.4 + 0.75 * (1 - pTinta(u)));
  pintar(vermelha.map(([x, y]) => [x - 0.6 * k, y - 0.9 * k]), CORES.fioClaro, (u) => 0.2 * (1.1 - pTinta(u)));

  // Batimento correndo pelo fio.
  if (amor > 0.12) {
    const total = finos.length - 1;
    const u = (t * (0.45 + amor * 0.9)) % 1;
    const p = finos[Math.round((tinta0 > 0.7 ? u : 1 - u) * total)];
    const r = (9 + amor * 10) * k;
    const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    g.addColorStop(0, `rgba(255,214,150,${0.95 * amor})`);
    g.addColorStop(1, 'rgba(255,90,50,0)');
    ctx.fillStyle = g;
    ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
  }
}

// As duas alças do laço formam um coração.
function desenharNo(ctx, [x, y], k, t, dica) {
  ctx.save();
  ctx.translate(x, y);
  if (dica > 0.01) {
    const v = (t * 0.7) % 1;
    ctx.strokeStyle = `rgba(200,20,31,${(1 - v) * dica})`;
    ctx.lineWidth = 3 * k;
    ctx.beginPath();
    ctx.arc(0, -6 * k, (28 + v * 30) * k, 0, 7);
    ctx.stroke();
  }
  ctx.scale(k * 1.18, k * 1.18);
  ctx.rotate(Math.sin(t * 1.4) * 0.05);
  const alcas = () => {
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-34, -6, -31, -36, -13, -32);
    ctx.bezierCurveTo(-3, -29, 0, -14, 0, 6);
    ctx.bezierCurveTo(0, -14, 3, -29, 13, -32);
    ctx.bezierCurveTo(31, -36, 34, -6, 0, 6);
  };
  const pontas = () => {
    ctx.beginPath();
    ctx.moveTo(-1, 6);
    ctx.bezierCurveTo(-4, 18, -16, 20, -17, 36);
    ctx.moveTo(1, 6);
    ctx.bezierCurveTo(5, 18, 13, 22, 17, 33);
  };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.save();
  ctx.translate(3, 7);
  ctx.strokeStyle = 'rgba(20,14,12,0.3)';
  ctx.lineWidth = 11;
  alcas();
  ctx.stroke();
  pontas();
  ctx.stroke();
  ctx.restore();
  for (const [cor, esp] of [[CORES.tinta, 11.5], [CORES.fio, 7.2]]) {
    ctx.strokeStyle = cor;
    ctx.lineWidth = esp;
    pontas();
    ctx.stroke();
    alcas();
    ctx.stroke();
  }
  ctx.strokeStyle = CORES.fioClaro;
  ctx.lineWidth = 1.8;
  ctx.setLineDash([7, 8]);
  alcas();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.ellipse(0, 4, 9.5, 8, 0, 0, 7);
  ctx.fillStyle = CORES.fio;
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = CORES.tinta;
  ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = CORES.fioEscuro;
  for (const d of [-3, 1.5]) {
    ctx.beginPath();
    ctx.moveTo(d - 2, -2);
    ctx.quadraticCurveTo(d + 3, 4, d, 10);
    ctx.stroke();
  }
  ctx.restore();
}
