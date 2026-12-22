// A regra do jogo: a posição do nó vira a intensidade de cada um,
// e a intensidade vira nível e frase. As caras ficam em personagens/expressoes.js.
import { CORTES, FRASES, NIVEIS } from './config.js';
import { limitar, seguir, suave } from './matematica.js';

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
