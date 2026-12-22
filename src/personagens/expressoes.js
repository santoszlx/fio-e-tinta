// As caras dos dois. Cada nível de paixão tem uma pose própria e quem não corresponde
// passa por outras três. "Perto" é o lado do rosto voltado para a outra pessoa.
import { limitar, misturar, suave } from '../matematica.js';

export const NEUTRA = {
  // boca
  sorriso: 0, // -1 triste, 1 sorrisão
  aberta: 0,
  largura: 1,
  torto: 0, // levanta só o canto de perto
  dentes: 0, // dentes cerrados, de quem está sem graça
  bico: 0,
  onda: 0, // boca tremida
  morde: 0, // morde o lábio
  // olhos
  abertura: 1,
  baixo: 0, // pálpebra de baixo sobe: é o que faz o olho sorrir
  pisca: 0, // fecha só o olho de perto
  pupila: 1,
  coracao: 0,
  brilho: 0,
  foco: 0, // 0 olha para o nada, 1 encara a outra pessoa, negativo desvia
  // sobrancelhas
  sobPerto: 0,
  sobLonge: 0,
  aflicao: 0, // pontas de dentro para cima
  brava: 0, // pontas de dentro para baixo
  // pele e corpo
  rubor: 0,
  palidez: 0,
  suor: 0,
  giro: 0, // inclina a cabeça, positivo para o lado da outra pessoa
  lado: 0,
  alto: 0,
  perto: 0, // chega mais perto do vidro
  ombro: 0,
  tremor: 0,
  // o rosto do amor
  sonho: 0, // olho redondo e colorido, boca em meia-lua
  febre: 0, // a íris vai de rosa a vermelho
  sombra: 0, // testa escura e olheira
  longe: 0, // olha para cima, perdido no pensamento
};

const pose = (mudancas) => ({ ...NEUTRA, ...mudancas });

// Em que ponto da paixão, de 0 a 1, cada pose fica inteira.
export const PONTOS = [0, 0.17, 0.34, 0.5, 0.67, 0.85, 1];

// Do "caidinho" em diante o rosto muda de desenho: olho redondo e colorido virado para
// cima, boca em meia-lua e, na obsessão, sombra na testa e sorriso torto.
const amor = (mudancas) => pose({ sonho: 1, longe: 1, sorriso: 0.8, aberta: 0.42, pupila: 1.2, rubor: 0.8, sobPerto: 0.35, sobLonge: 0.35, giro: 0.09, lado: 4, perto: 0.25, ...mudancas });
const febril = (mudancas) => amor({ febre: 1, sorriso: 0.9, aberta: 0.52, pupila: 1.62, rubor: 1, aflicao: 0.3, giro: 0.16, lado: 7, perto: 0.5, ...mudancas });
const obsessao = (mudancas) => febril({ sombra: 0.75, sorriso: 0.95, torto: 0.5, aberta: 0.78, largura: 1.24, abertura: 1.1, pupila: 0.85, aflicao: 0, brava: 0.25, sobPerto: 0.75, sobLonge: 0.2, giro: -0.12, lado: 1, perto: 0.75, tremor: 0.25, ...mudancas });
const semVolta = (mudancas) => obsessao({ sombra: 1, sorriso: 1.05, torto: 0.85, aberta: 1.02, largura: 1.4, abertura: 1.2, pupila: 0.68, brava: 0.4, giro: -0.19, lado: 0, perto: 1, tremor: 0.5, alto: 2, ...mudancas });

export const PAIXAO = {
  ele: [
    // de boa: olho pesado, nem aí
    pose({ sorriso: 0.02, abertura: 0.88, sobLonge: -0.1, sobPerto: -0.1 }),
    // curioso: uma sobrancelha sobe
    pose({ sorriso: 0.12, torto: 0.45, abertura: 1.12, sobPerto: 1, sobLonge: -0.3, foco: 0.75, giro: 0.05, rubor: 0.12 }),
    // balançado: sorriso de canto, tentando disfarçar
    pose({ sorriso: 0.42, torto: 0.95, largura: 1.02, abertura: 0.9, baixo: 0.3, sobPerto: 0.45, sobLonge: 0.05, foco: 0.6, giro: -0.045, rubor: 0.45, alto: 2 }),
    amor(), // caidinho
    febril(), // apaixonado
    obsessao(), // obcecado
    semVolta(), // sem volta
  ],
  ela: [
    // de boa: séria e linda
    pose({ sorriso: 0.06, abertura: 0.92 }),
    // curiosa: olha de rabo de olho
    pose({ sorriso: 0.2, torto: 0.5, abertura: 0.95, baixo: 0.12, sobPerto: 0.1, sobLonge: 0.95, foco: 0.95, giro: -0.06, rubor: 0.15 }),
    // balançada: morde o lábio
    pose({ sorriso: 0.45, morde: 1, abertura: 0.9, baixo: 0.25, aflicao: 0.3, sobPerto: 0.35, sobLonge: 0.35, foco: 0.7, giro: 0.07, rubor: 0.5, alto: 2 }),
    amor(),
    febril(),
    obsessao(),
    semVolta(),
  ],
};

// Quanto a outra pessoa gosta a mais, até onde a cara vai.
export const PONTOS_REACAO = [0.26, 0.6, 0.95];

export const REACAO = {
  ele: [
    // desconfiado
    pose({ sorriso: -0.2, torto: -0.5, abertura: 0.8, baixo: 0.35, sobPerto: 1.05, sobLonge: -0.5, brava: 0.2, foco: 0.9, giro: -0.05, lado: -2 }),
    // sem graça: dentes cerrados e olhar fugindo
    pose({ sorriso: 0.35, dentes: 1, largura: 1.2, abertura: 1.1, aflicao: 0.9, sobPerto: 0.5, sobLonge: 0.5, foco: -0.55, giro: -0.09, lado: -6, perto: -0.3, suor: 0.8, ombro: 0.6, pupila: 0.85 }),
    // apavorado
    pose({ sorriso: -0.7, onda: 1, largura: 1.08, abertura: 1.45, aflicao: 1.1, sobPerto: 1.1, sobLonge: 1.1, foco: 1, giro: -0.1, lado: -11, perto: -1, suor: 1, palidez: 1, ombro: 1, pupila: 0.42, tremor: 1, alto: 3 }),
  ],
  ela: [
    pose({ sorriso: -0.15, torto: -0.5, abertura: 0.72, baixo: 0.3, sobPerto: -0.3, sobLonge: 1.15, brava: 0.15, foco: 0.95, giro: -0.07, lado: -2 }),
    pose({ sorriso: 0.3, dentes: 1, largura: 1.14, abertura: 1.12, aflicao: 0.9, sobPerto: 0.55, sobLonge: 0.55, foco: -0.6, giro: -0.1, lado: -6, perto: -0.3, suor: 0.8, ombro: 0.6, pupila: 0.85 }),
    pose({ sorriso: -0.7, onda: 1, largura: 1.06, abertura: 1.42, aflicao: 1.1, sobPerto: 1.15, sobLonge: 1.15, foco: 1, giro: -0.12, lado: -11, perto: -1, suor: 1, palidez: 1, ombro: 1, pupila: 0.42, tremor: 1, alto: 3 }),
  ],
};

export function misturarPoses(a, b, t) {
  const saida = {};
  for (const k in NEUTRA) saida[k] = misturar(a[k], b[k], t);
  return saida;
}

// Fica um tempo em cada pose e troca depressa, para a mudança de cara ser notada.
export function naEscala(poses, pontos, valor) {
  let i = 0;
  while (i < pontos.length - 2 && valor > pontos[i + 1]) i++;
  const t = limitar((valor - pontos[i]) / (pontos[i + 1] - pontos[i]));
  return misturarPoses(poses[i], poses[i + 1], suave(0.2, 0.8, t));
}

// proprio: quanto a pessoa gosta. outro: quanto gostam dela.
export function poseDe(quem, proprio, outro) {
  const base = naEscala(PAIXAO[quem], PONTOS, limitar(proprio));
  const sobra = limitar(outro - proprio);
  const reage = suave(0.1, 0.24, sobra);
  if (reage === 0) return base;
  return misturarPoses(base, naEscala(REACAO[quem], PONTOS_REACAO, sobra), reage);
}
