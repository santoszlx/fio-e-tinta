// A força dele: os desenhos saem do braço e vão cobrindo a parede, traço por traço.
import { CORES } from '../config.js';
import { limitar, sorteio, suave } from '../matematica.js';
import { FLASH, MIUDOS } from './flash.js';
import { criarTela } from './parede.js';

const cache = new Map();
function compilar(desenho) {
  if (!cache.has(desenho)) {
    const medir = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    cache.set(desenho, {
      linhas: desenho.linhas.map((d) => {
        medir.setAttribute('d', d);
        return { p: new Path2D(d), n: medir.getTotalLength() };
      }),
      cheios: desenho.cheios.map((d) => new Path2D(d)),
      vermelhos: desenho.vermelhos.map((d) => new Path2D(d)),
    });
  }
  return cache.get(desenho);
}

const JANELA = 0.17; // quanto do progresso cada desenho leva para ficar pronto

export class TintaNaParede {
  constructor(lay, dpr = 1, semente = 33) {
    this.itens = distribuir(lay, sorteio(semente));
    this.lay = lay;
    // Desenho terminado vai para esta camada e não é refeito a cada quadro.
    this.camada = criarTela(lay.largura, lay.altura, dpr);
    this.prontos = 0;
  }

  desenhar(ctx, quanto) {
    if (quanto < 0.004) return;
    const n = this.itens.length;
    const progresso = (i) => limitar((quanto - (i / n) * 0.82) / JANELA);
    let prontos = 0;
    while (prontos < n && progresso(prontos) >= 1) prontos++;

    const { ctx: c } = this.camada;
    if (prontos < this.prontos) {
      c.clearRect(0, 0, this.lay.largura, this.lay.altura);
      this.prontos = 0;
    }
    for (; this.prontos < prontos; this.prontos++) desenharItem(c, this.itens[this.prontos], 1);
    if (prontos) ctx.drawImage(this.camada.tela, 0, 0, this.lay.largura, this.lay.altura);
    for (let i = prontos; i < n; i++) {
      const v = progresso(i);
      if (v <= 0) break;
      desenharItem(ctx, this.itens[i], v);
    }
  }
}

// v vai de 0 a 1: primeiro o contorno se traça, depois entram a sombra e o vermelho.
function desenharItem(ctx, item, v) {
  const d = compilar(item.desenho);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.translate(item.x, item.y);
  ctx.rotate(item.giro);
  ctx.scale(item.t / 100, item.t / 100);
  ctx.translate(-50, -50);
  const sombra = suave(0.65, 1, v);
  if (sombra > 0) {
    ctx.globalAlpha = 0.92 * sombra;
    ctx.fillStyle = CORES.fio;
    d.vermelhos.forEach((p) => ctx.fill(p));
    ctx.globalAlpha = 0.86 * sombra;
    ctx.fillStyle = CORES.tinta;
    d.cheios.forEach((p) => ctx.fill(p));
  }
  ctx.globalAlpha = 0.95;
  ctx.strokeStyle = CORES.tinta;
  ctx.lineWidth = item.miudo ? 6 : 3.1;
  d.linhas.forEach(({ p, n: total }, j) => {
    const k = limitar(v * 1.5 - (j / d.linhas.length) * 0.5);
    if (k <= 0) return;
    ctx.setLineDash(k >= 1 ? [] : [total * k, total]);
    ctx.stroke(p);
  });
  ctx.restore();
}

// Espalha os desenhos nos vãos da parede, sem encostar nos espelhos nem uns nos outros.
export function distribuir(lay, sorte) {
  const { largura: L, altura: A, ele, ela, unidade: k } = lay;
  const itens = [];
  const livre = (x, y, r) => {
    for (const e of [ele, ela]) {
      const m = e.moldura + r * 0.72;
      if (x > e.x - m && x < e.x + e.w + m && y > e.y - m && y < e.y + e.h + m) return false;
    }
    return itens.every((o) => Math.hypot(o.x - x, o.y - y) > (o.t / 2 + r) * 0.92);
  };
  const tentar = (lista, vezes, min, max, miudo) => {
    let j = 0;
    for (let i = 0; i < vezes; i++) {
      const t = (min + sorte() * (max - min)) * k;
      const x = sorte() * L;
      const y = sorte() * A;
      if (!livre(x, y, t / 2)) continue;
      itens.push({ desenho: lista[j++ % lista.length], x, y, t, giro: (sorte() - 0.5) * 0.6, miudo });
    }
  };
  tentar(FLASH, 260, 92, 132, false);
  tentar(FLASH, 420, 58, 84, false);
  tentar(MIUDOS, 700, 18, 34, true);
  const cx = ele.x + ele.w / 2;
  const cy = ele.y + ele.h / 2;
  const dist = (o) => Math.hypot(o.x - cx, o.y - cy);
  return itens.sort((a, b) => dist(a) - dist(b));
}
