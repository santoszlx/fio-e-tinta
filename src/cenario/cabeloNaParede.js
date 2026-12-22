// A força dela: mechas que passam por cima da moldura e tomam a parede.
import { bezier, misturar, sorteio } from '../matematica.js';
import { desenharMecha } from '../cabelo.js';
import { PERFIL } from '../traco.js';

const base = { traco: 1.7, perfil: PERFIL.longa, alfaContorno: 0.7 };
const ESTILOS = [
  { preenchimento: '189,22,32', contorno: '74,7,13', brilho: '255,95,72' },
  { preenchimento: '151,15,26', contorno: '58,6,11', brilho: '234,68,51' },
  { preenchimento: '207,34,38', contorno: '86,10,16', brilho: '255,132,101' },
];

// A raiz começa transparente, então a mecha parece nascer do cabelo que está no espelho.
function estiloComRaiz(ctx, tom, [x, y], [vx, vy]) {
  const degrade = (rgb) => {
    const g = ctx.createLinearGradient(x, y, x + vx, y + vy);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(1, `rgb(${rgb})`);
    return g;
  };
  return { ...base, preenchimento: degrade(tom.preenchimento), contorno: degrade(tom.contorno), brilho: degrade(tom.brilho) };
}

export class CabeloNaParede {
  constructor(lay, semente = 52) {
    this.raiz = lay.ela.h * (lay.emPe ? 0.24 : 0.3);
    this.mechas = lay.emPe ? emPe(lay, sorteio(semente)) : deitado(lay, sorteio(semente));
  }

  desenhar(ctx, quanto, t, vento) {
    this.mechas.forEach((m, i) => {
      const inicio = (i / this.mechas.length) * 0.5;
      const v = Math.min(1, (quanto - inicio) / 0.5);
      if (v <= 0.02) return;
      const n = m.curva.length - 1;
      const fim = Math.max(4, Math.round(n * v));
      const pontos = [];
      for (let j = 0; j <= fim; j++) {
        const u = (j / fim) * v;
        const pos = u * n;
        const a = m.curva[Math.floor(pos)];
        const b = m.curva[Math.min(n, Math.floor(pos) + 1)];
        const f = pos - Math.floor(pos);
        const solto = u * u;
        pontos.push([
          misturar(a[0], b[0], f) + Math.sin(t * 0.9 + m.fase + u * 7) * m.onda * u + vento * 26 * solto,
          misturar(a[1], b[1], f) + Math.cos(t * 0.8 + m.fase + u * 6) * m.onda * 0.5 * u,
        ]);
      }
      m.estilo ??= estiloComRaiz(ctx, ESTILOS[i % 3], m.curva[0], m.trepadeira ? [-this.raiz * 0.6, this.raiz * 0.5] : [0, this.raiz]);
      desenharMecha(ctx, pontos, m.largura * misturar(0.55, 1, v), m.estilo);
    });
  }
}

// Deitado: nasce escondido no cabelo dela, desce, passa por cima da moldura e se espalha.
// As últimas mechas sobem pela parede como trepadeira e chegam no espelho dele.
function deitado({ largura: L, altura: A, ele, ela, unidade: k }, sorte) {
  const m = [];
  const n = 26;
  const piso = A + 24 * k;
  const entre = (a, b) => misturar(a, b, sorte());
  const beirada = ele.x + ele.w + ele.moldura;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const tipo = i % 4 === 3 ? 'direita' : i % 4 === 1 && u > 0.35 ? 'trepadeira' : 'chao';
    const naDireita = tipo === 'direita';
    const p0 = [ela.x + ela.w * (naDireita ? entre(0.74, 0.88) : entre(0.15, 0.31)), ela.y + ela.h * entre(0.36, 0.56)];
    const c1 = [p0[0] + (naDireita ? entre(0, 46) : -entre(0, 40)) * k, ela.y + ela.h * entre(1.0, 1.24)];
    let c2;
    let p3;
    if (naDireita) {
      p3 = [entre(ela.x + ela.w * 0.6, L + 30 * k), piso];
      c2 = [p3[0] + entre(-60, 60) * k, piso - 90 * k];
    } else if (tipo === 'trepadeira') {
      p3 = [beirada + entre(-26, 40) * k, ele.y + ele.h * entre(0.3, 0.85)];
      c2 = [entre(beirada + 20 * k, ela.x - 60 * k), piso + entre(-10, 90) * k];
    } else {
      p3 = [misturar(ela.x + 20 * k, ele.x - 30 * k, Math.pow(u, 0.85)), piso - entre(0, 40) * k];
      c2 = [misturar(p3[0], ela.x, 0.4), piso - entre(-10, 60) * k];
    }
    m.push({ curva: bezier(p0, c1, c2, p3, 26), largura: entre(26, 42) * k, fase: u * 5 + sorte(), onda: entre(9, 15) * k, trepadeira: tipo === 'trepadeira' });
  }
  return m;
}

// Em pé: cai do espelho dela por cima da moldura dele, pelos dois lados do rosto.
function emPe({ largura: L, altura: A, ele, ela, unidade: k }, sorte) {
  const m = [];
  const n = 20;
  const entre = (a, b) => misturar(a, b, sorte());
  for (let i = 0; i < n; i++) {
    const naDireita = i % 2 === 1;
    const p0 = [ela.x + ela.w * (naDireita ? entre(0.68, 0.78) : entre(0.22, 0.34)), ela.y + ela.h * entre(0.5, 0.66)];
    const x3 = naDireita ? entre(ele.x + ele.w * 0.96, L + 4) : entre(-4, ele.x + ele.w * 0.07);
    const p3 = [x3, entre(ele.y + ele.h * 0.1, A + 12)];
    m.push({
      curva: bezier(p0, [p0[0], ela.y + ela.h * entre(1.02, 1.12)], [x3 + entre(-14, 14) * k, ele.y - entre(20, 60) * k], p3, 26),
      largura: entre(20, 31) * k,
      fase: i * 0.35 + sorte(),
      onda: entre(5, 9) * k,
    });
  }
  return m;
}
