// Sequência automática usada pelos botões Assistir e Gravar.
import { suave, misturar } from '../matematica.js';

export const DURACAO = 24;

// tempo em segundos, eixo (-1 ele, 1 ela) e puxão (0 a 1).
export const MARCAS = [
  [0, 0, 0],
  [1.2, 0, 0],
  [3.4, -0.35, 0],
  [4.6, -0.4, 0],
  [7.2, -1, 0],
  [9, -1, 0],
  [11, 0, 0],
  [13.2, 0.5, 0],
  [15.4, 1, 0],
  [17, 1, 0],
  [18.6, 0.1, 0.3],
  [20.2, 0, 1],
  [24, 0, 1],
];

// Gestos que acontecem uma vez, no segundo marcado.
export const GESTOS = [
  [4.2, 'provocar'],
  [14, 'cilios'],
];

export function posicaoEm(tempo) {
  let i = 0;
  while (i < MARCAS.length - 2 && tempo >= MARCAS[i + 1][0]) i++;
  const [t0, e0, p0] = MARCAS[i];
  const [t1, e1, p1] = MARCAS[i + 1];
  const u = suave(t0, t1, tempo);
  return { eixo: misturar(e0, e1, u), puxao: misturar(p0, p1, u) };
}

export class Roteiro {
  constructor(cena) {
    this.cena = cena;
    this.tempo = -1;
  }

  get ativo() {
    return this.tempo >= 0;
  }

  comecar(aoTerminar) {
    this.tempo = 0;
    this.gestos = [...GESTOS];
    this.aoTerminar = aoTerminar;
  }

  parar() {
    if (!this.ativo) return;
    this.tempo = -1;
    const fim = this.aoTerminar;
    this.aoTerminar = null;
    fim?.();
  }

  passo(dt) {
    if (!this.ativo) return;
    this.tempo += dt;
    const { eixo, puxao } = posicaoEm(this.tempo);
    // Até o primeiro movimento, a plaquinha continua mostrando "puxe o nó".
    if (this.tempo > MARCAS[1][0]) this.cena.puxarNo(eixo, puxao, 1);
    while (this.gestos.length && this.tempo >= this.gestos[0][0]) {
      const [, gesto] = this.gestos.shift();
      if (gesto === 'cilios') this.cena.baterCilios();
      if (gesto === 'provocar') this.cena.provocar();
    }
    if (this.tempo >= DURACAO) this.parar();
  }
}
