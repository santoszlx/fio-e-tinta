// A regra do jogo: a posição do nó vira a intensidade de cada um,
// e a intensidade vira nível, frase e expressão do rosto.
import { CORTES, FRASES, NIVEIS } from './config.js';
import { limitar, misturar, seguir, suave } from './matematica.js';

// eixo: -1 é o lado dele, 1 é o lado dela. puxao: 0 parado, 1 esticado ao máximo.
export function intensidades(eixo, puxao) {
  const junto = limitar(puxao);
  return {
    ele: Math.max(limitar(-eixo), junto),
    ela: Math.max(limitar(eixo), junto),
    juntos: junto,
  };
}

export function indiceDoNivel(valor) {
  let indice = 0;
  for (let i = 0; i < CORTES.length; i++) if (valor >= CORTES[i]) indice = i;
  return indice;
}

export const nomeDoNivel = (quem, valor) => NIVEIS[quem][indiceDoNivel(valor)];

export function fraseDe({ ele, ela, juntos }) {
  const escolher = (lista, v) => lista[Math.min(lista.length - 1, Math.floor(v * lista.length))];
  if (juntos > 0.3 && Math.abs(ele - ela) < 0.35) return escolher(FRASES.juntos, suave(0.3, 1.02, juntos));
  if (Math.max(ele, ela) < 0.1) return FRASES.calmo[0];
  return ele > ela ? escolher(FRASES.ele, ele) : escolher(FRASES.ela, ela);
}

// proprio: quanto a pessoa gosta. outro: quanto gostam dela.
export function expressaoDe(proprio, outro) {
  const susto = suave(0.3, 0.95, outro - proprio);
  const paixao = suave(0.05, 1, proprio);
  return {
    susto,
    paixao,
    sorriso: misturar(misturar(0.12, 1, suave(0.08, 0.8, proprio)), -0.75, susto),
    aberta: Math.max(suave(0.6, 0.95, proprio) * 0.62, susto * 0.3),
    abertura: 1 + suave(0.5, 1, proprio) * 0.12 + susto * 0.34,
    pupila: 1 + suave(0.3, 0.9, proprio) * 0.45 - susto * 0.45,
    coracao: suave(0.84, 0.95, proprio),
    rubor: suave(0.15, 0.85, proprio),
    sobrancelha: suave(0.2, 0.7, proprio) * 0.35 + susto,
    aflicao: susto,
    aproximar: suave(0.2, 1, proprio) - susto * 0.8,
  };
}

export class Estado {
  constructor() {
    this.eixo = 0;
    this.puxao = 0;
    this.ele = 0;
    this.ela = 0;
    this.juntos = 0;
    // A tinta e o cabelo demoram mais que o rosto: crescem e recolhem devagar.
    this.tinta = 0;
    this.cabelo = 0;
  }

  mover(eixo, puxao) {
    this.eixo = limitar(eixo, -1, 1);
    this.puxao = limitar(puxao);
  }

  passo(dt) {
    const alvo = intensidades(this.eixo, this.puxao);
    this.ele = seguir(this.ele, alvo.ele, 7, dt);
    this.ela = seguir(this.ela, alvo.ela, 7, dt);
    this.juntos = seguir(this.juntos, alvo.juntos, 5, dt);
    this.tinta = seguir(this.tinta, suave(0.22, 1, alvo.ele), 1.7, dt);
    this.cabelo = seguir(this.cabelo, suave(0.22, 1, alvo.ela), 1.7, dt);
  }
}
