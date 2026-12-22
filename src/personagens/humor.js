// Leva o rosto de uma pose a outra com molas e encaixa gestos curtos no meio:
// risinho, suspiro, piscadela, susto. É o que impede o rosto de parecer parado.
import { limitar } from '../matematica.js';
import { NEUTRA, poseDe } from './expressoes.js';

// Apaga os sinais de susto durante um gesto.
const CALMA = { dentes: 0, onda: 0, morde: 0, suor: 0, palidez: 0, tremor: 0, aflicao: 0, aberta: 0, ombro: 0, perto: 0 };

// Cada gesto é uma lista de fases. Só o que aparece na fase muda; o resto segue a pose.
// olhar: [x, y], com x positivo na direção da outra pessoa.
export const GESTOS = {
  olhadela: [
    { dura: 0.9, pose: { foco: 1, sobPerto: 0.5 } },
    { dura: 0.8, pose: { alto: 1 }, olhar: [-0.75, 0.3] },
  ],
  entediado: [
    { dura: 0.8, pose: { abertura: 0.7, torto: -0.35 }, olhar: [-0.5, -0.85] },
    { dura: 0.7, pose: { ombro: 0.7, abertura: 0.55, sorriso: -0.2 }, olhar: [0.3, 0.5] },
  ],
  disfarca: [
    { dura: 0.35, pose: { abertura: 1.15, sobPerto: 0.8, sobLonge: 0.8 } },
    { dura: 1.1, pose: { giro: -0.1, rubor: 0.9, bico: 0.5, sorriso: 0.2, morde: 0 }, olhar: [-0.9, -0.35] },
    { dura: 0.5, pose: { foco: 1, sorriso: 0.6 } },
  ],
  risinho: [
    { dura: 0.16, pose: { abertura: 0.05, baixo: 1, sorriso: 1, aberta: 0.35, morde: 0, dentes: 0, alto: -4, ombro: 0.7 } },
    { dura: 0.16, pose: { abertura: 0.05, baixo: 1, sorriso: 1, aberta: 0.45, morde: 0, dentes: 0, alto: 3 } },
    { dura: 0.16, pose: { abertura: 0.05, baixo: 1, sorriso: 1, aberta: 0.35, morde: 0, dentes: 0, alto: -4, ombro: 0.7 } },
    { dura: 0.45, pose: { abertura: 0.05, baixo: 1, sorriso: 1, aberta: 0.4, morde: 0, dentes: 0, alto: 2, giro: 0.12 } },
  ],
  suspiro: [
    { dura: 0.7, pose: { ombro: 1, alto: -5, abertura: 0.4, aflicao: 0.9, sorriso: 0.5, aberta: 0.05 } },
    { dura: 1, pose: { ombro: -0.4, alto: 4, abertura: 0.3, sorriso: 0.85, aberta: 0.12, bico: 0.4, giro: 0.16 } },
  ],
  piscadela: [
    { dura: 0.2, pose: { sobPerto: 0.9, sobLonge: 0.9, foco: 1, longe: 0 } },
    { dura: 0.5, pose: { pisca: 1, baixo: 0.35, sorriso: 0.8, torto: 1, aberta: 0, morde: 0, sobPerto: -0.4, sobLonge: 1, giro: 0.12, foco: 1, longe: 0 } },
    { dura: 0.4, pose: { sorriso: 0.6, torto: 0.9, foco: 1, longe: 0 } },
  ],
  engole: [
    { dura: 0.4, pose: { onda: 0.4, bico: 0.6, alto: -3, ombro: 1 } },
    { dura: 0.35, pose: { bico: 0.9, alto: 5, abertura: 1.5 } },
  ],
  procuraSaida: [
    { dura: 0.45, pose: { dentes: 1, onda: 0 }, olhar: [-1, 0.1] },
    { dura: 0.4, pose: { dentes: 1, onda: 0 }, olhar: [0.9, 0] },
    { dura: 0.5, pose: { dentes: 1, onda: 0 }, olhar: [-1, -0.4] },
  ],
  // Reviravolta de olhos quando a flecha não cola.
  deboche: [
    { dura: 0.3, pose: { ...CALMA, abertura: 0.75, sobPerto: 0.4, sobLonge: 0.4 }, olhar: [0.8, -0.4] },
    { dura: 0.5, pose: { ...CALMA, abertura: 1.05, sobPerto: 0.8, sobLonge: 0.8, giro: -0.08, sorriso: -0.25, bico: 0.35 }, olhar: [0.1, -1.7] },
    { dura: 0.9, pose: { ...CALMA, abertura: 0.62, baixo: 0.2, torto: -0.9, sorriso: 0.12, giro: -0.13, sobLonge: 0.6, sobPerto: -0.2 }, olhar: [-0.9, 0.1] },
  ],
  // Levou a flechada: susto e depois derrete.
  flechada: [
    { dura: 0.5, pose: { abertura: 1.45, pupila: 0.5, coracao: 0, bico: 1, aberta: 0.6, sorriso: 0, dentes: 0, onda: 0, morde: 0, sobPerto: 1.2, sobLonge: 1.2, alto: -8, ombro: 1, foco: 0.2 } },
    { dura: 1.6, pose: { coracao: 1, abertura: 1.15, baixo: 0.3, sorriso: 1, aberta: 0.6, largura: 1.15, aflicao: 0.9, dentes: 0, onda: 0, morde: 0, suor: 0, palidez: 0, tremor: 0, rubor: 1, giro: 0.17, sobPerto: 0.7, sobLonge: 0.7 } },
    { dura: 0.6, pose: { rubor: 1, sorriso: 0.9, aflicao: 0.7, dentes: 0, onda: 0 } },
  ],
  // O vento dos cílios chegou nele.
  derrete: [
    { dura: 0.45, pose: { abertura: 1.4, sobPerto: 1, sobLonge: 1, bico: 0.7, aberta: 0.3, rubor: 0.9, foco: 1, longe: 0 } },
    { dura: 1.1, pose: { abertura: 0.72, baixo: 0.4, aflicao: 1, sorriso: 0.9, dentes: 0, onda: 0, palidez: 0, rubor: 1, giro: 0.17, foco: 1, longe: 0, brilho: 1 } },
  ],
};

// O que cada momento pode puxar sozinho.
function repertorio(proprio, outro) {
  const sobra = outro - proprio;
  if (sobra > 0.7) return ['engole', 'procuraSaida'];
  if (sobra > 0.3) return ['procuraSaida', 'olhadela'];
  if (proprio < 0.1) return ['entediado', 'olhadela'];
  if (proprio < 0.42) return ['olhadela', 'disfarca'];
  return []; // daí em diante o rosto fica preso no pensamento
}

const RAPIDOS = new Set(['sobPerto', 'sobLonge', 'abertura', 'baixo', 'pisca', 'aberta', 'bico']);
const LENTOS = new Set(['rubor', 'palidez', 'coracao', 'perto', 'lado', 'sonho', 'febre', 'sombra', 'longe']);
const NEGATIVOS = new Set(['sorriso', 'torto', 'foco', 'sobPerto', 'sobLonge', 'giro', 'lado', 'alto', 'perto', 'ombro']);

export class Humor {
  constructor(quem, sorte) {
    this.quem = quem;
    this.sorte = sorte;
    this.rosto = { ...NEUTRA };
    this.velocidade = Object.fromEntries(Object.keys(NEUTRA).map((k) => [k, 0]));
    this.fases = [];
    this.tempo = 0;
    this.espera = 2 + sorte() * 2;
    this.salto = [0, 0];
    this.proximoSalto = 0;
  }

  // forcar: interrompe o gesto que estiver acontecendo.
  gesto(nome, forcar = false) {
    if (this.fases.length && !forcar) return;
    this.fases = [...GESTOS[nome]];
    this.tempo = 0;
  }

  get olharDoGesto() {
    return this.fases[0]?.olhar ?? null;
  }

  passo(dt, proprio, outro, quieto = false) {
    const alvo = poseDe(this.quem, proprio, outro);
    if (this.fases.length) {
      Object.assign(alvo, this.fases[0].pose);
      this.tempo += dt;
      if (this.tempo >= this.fases[0].dura) {
        this.fases.shift();
        this.tempo = 0;
      }
    } else if (!quieto && (this.espera -= dt) <= 0) {
      const opcoes = repertorio(proprio, outro);
      if (opcoes.length) this.gesto(opcoes[Math.floor(this.sorte() * opcoes.length)]);
      this.espera = 2.4 + this.sorte() * 3;
    }
    if (quieto) alvo.tremor = 0;

    for (const k in alvo) {
      const rigidez = RAPIDOS.has(k) ? 260 : LENTOS.has(k) ? 55 : 130;
      // Um pouco abaixo do crítico: passa do ponto e volta, como músculo de verdade.
      const freio = 2 * Math.sqrt(rigidez) * (LENTOS.has(k) ? 1 : 0.72);
      this.velocidade[k] += ((alvo[k] - this.rosto[k]) * rigidez - this.velocidade[k] * freio) * dt;
      this.rosto[k] += this.velocidade[k] * dt;
      if (!NEGATIVOS.has(k)) this.rosto[k] = Math.max(0, this.rosto[k]);
    }
    this.rosto.coracao = limitar(this.rosto.coracao);

    // Os olhos nunca ficam colados em um ponto só.
    if ((this.proximoSalto -= dt) <= 0) {
      this.salto = [(this.sorte() - 0.5) * 0.16, (this.sorte() - 0.5) * 0.12];
      this.proximoSalto = 0.5 + this.sorte() * 1.3;
    }
  }
}
