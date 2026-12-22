// Contas pequenas usadas no projeto inteiro. Nada aqui conhece canvas ou DOM.

export const limitar = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const misturar = (a, b, t) => a + (b - a) * t;

export const suave = (inicio, fim, v) => {
  const t = limitar((v - inicio) / (fim - inicio));
  return t * t * (3 - 2 * t);
};

// Mistura duas cores no formato #rrggbb.
export function misturarCor(a, b, t) {
  const canal = (cor, i) => parseInt(cor.slice(i, i + 2), 16);
  return `#${[1, 3, 5].map((i) => Math.round(misturar(canal(a, i), canal(b, i), limitar(t))).toString(16).padStart(2, '0')).join('')}`;
}

// Aproxima um valor do alvo sem depender da taxa de quadros.
export const seguir = (atual, alvo, velocidade, dt) =>
  misturar(alvo, atual, Math.exp(-velocidade * dt));

// Sorteio com semente (mulberry32): o mesmo número dá sempre a mesma cena.
export function sorteio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Mola {
  constructor(valor = 0, rigidez = 90, amortecimento = 12) {
    this.valor = valor;
    this.alvo = valor;
    this.velocidade = 0;
    this.rigidez = rigidez;
    this.amortecimento = amortecimento;
  }

  passo(dt) {
    const forca = (this.alvo - this.valor) * this.rigidez - this.velocidade * this.amortecimento;
    this.velocidade += forca * dt;
    this.valor += this.velocidade * dt;
    return this.valor;
  }
}

export function bezier(p0, c1, c2, p1, n = 16) {
  const pontos = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s = 1 - t;
    const a = s * s * s;
    const b = 3 * s * s * t;
    const c = 3 * s * t * t;
    const d = t * t * t;
    pontos.push([
      a * p0[0] + b * c1[0] + c * c2[0] + d * p1[0],
      a * p0[1] + b * c1[1] + c * c2[1] + d * p1[1],
    ]);
  }
  return pontos;
}

// Curva de Catmull-Rom: passa por todos os pontos dados.
export function porPontos(chaves, n = 16) {
  const saida = [];
  const total = chaves.length - 1;
  for (let i = 0; i <= n; i++) {
    const pos = (i / n) * total;
    const k = Math.min(total - 1, Math.floor(pos));
    const t = pos - k;
    const p0 = chaves[Math.max(0, k - 1)];
    const p1 = chaves[k];
    const p2 = chaves[k + 1];
    const p3 = chaves[Math.min(total, k + 2)];
    const eixo = (j) =>
      0.5 *
      (2 * p1[j] +
        (p2[j] - p0[j]) * t +
        (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t +
        (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t);
    saida.push([eixo(0), eixo(1)]);
  }
  return saida;
}

// Braço de dois ossos: dado ombro e punho, devolve onde fica o cotovelo.
export function cotovelo(ombro, punho, osso1, osso2, dobra = 1) {
  const dx = punho[0] - ombro[0];
  const dy = punho[1] - ombro[1];
  const d = limitar(Math.hypot(dx, dy), Math.abs(osso1 - osso2) + 0.01, osso1 + osso2 - 0.01);
  const ux = dx / (Math.hypot(dx, dy) || 1);
  const uy = dy / (Math.hypot(dx, dy) || 1);
  const a = (osso1 * osso1 - osso2 * osso2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, osso1 * osso1 - a * a)) * dobra;
  return [ombro[0] + ux * a - uy * h, ombro[1] + uy * a + ux * h];
}
