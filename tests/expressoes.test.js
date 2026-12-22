import test from 'node:test';
import assert from 'node:assert/strict';
import { NEUTRA, PAIXAO, PONTOS, poseDe, REACAO } from '../src/personagens/expressoes.js';
import { GESTOS, Humor } from '../src/personagens/humor.js';
import { humorDoBalao, lugarDoBalao } from '../src/efeitos/balao.js';
import { NIVEIS } from '../src/config.js';
import { sorteio } from '../src/matematica.js';

const CAMPOS = Object.keys(NEUTRA);
const distancia = (a, b) => CAMPOS.reduce((s, k) => s + Math.min(1, Math.abs(a[k] - b[k])), 0);
const andar = (humor, segundos, proprio, outro, quieto = true) => {
  for (let i = 0; i < segundos * 60; i++) humor.passo(1 / 60, proprio, outro, quieto);
};

for (const quem of ['ele', 'ela']) {
  test(`${quem}: cada nível tem uma cara e nenhuma repete a vizinha`, () => {
    assert.equal(PAIXAO[quem].length, NIVEIS[quem].length);
    for (let i = 1; i < PONTOS.length; i++) {
      assert.ok(distancia(PAIXAO[quem][i], PAIXAO[quem][i - 1]) > 1.2, `níveis ${i - 1} e ${i} parecidos demais`);
    }
  });

  test(`${quem}: amor não correspondido vai de desconfiança a pavor`, () => {
    const [desconfia, , pavor] = REACAO[quem];
    assert.ok(Math.abs(desconfia.sobPerto - desconfia.sobLonge) > 1, 'desconfiança pede uma sobrancelha só');
    assert.ok(distancia(poseDe(quem, 0, 1), pavor) < 1e-9);
    assert.ok(poseDe(quem, 0, 1).pupila < 0.5);
    assert.ok(distancia(poseDe(quem, 1, 1), PAIXAO[quem].at(-1)) < 1e-9);
  });
}

test('os gestos só usam campos que o rosto conhece', () => {
  for (const [nome, fases] of Object.entries(GESTOS)) {
    for (const f of fases) {
      assert.ok(f.dura > 0);
      for (const k of Object.keys(f.pose)) assert.ok(CAMPOS.includes(k), `${nome}: ${k}`);
    }
  }
});

test('o rosto chega na pose e volta dela', () => {
  const h = new Humor('ele', sorteio(3));
  andar(h, 4, 1, 0);
  assert.ok(h.rosto.sonho > 0.95 && h.rosto.sombra > 0.95 && h.rosto.sorriso > 0.95);
  andar(h, 4, 0, 0);
  assert.ok(h.rosto.sonho < 0.02 && h.rosto.sombra < 0.02 && Math.abs(h.rosto.sorriso) < 0.1);
});

test('um gesto passa e devolve o rosto à pose', () => {
  const h = new Humor('ela', sorteio(4));
  andar(h, 3, 0, 0);
  h.gesto('flechada', true);
  andar(h, 0.4, 0, 0);
  assert.ok(h.rosto.bico > 0.6, 'primeiro o susto');
  andar(h, 1.4, 0, 0);
  assert.ok(h.rosto.coracao > 0.8, 'depois o coração');
  andar(h, 4, 0, 0);
  assert.ok(h.rosto.coracao < 0.05);
  assert.equal(h.fases.length, 0);
});

for (const quem of ['ele', 'ela']) {
  test(`${quem}: do caidinho em diante o rosto segue amor, febre e obsessão`, () => {
    const [balancado, amor, febre, obsessao, fim] = PAIXAO[quem].slice(2);
    assert.equal(balancado.sonho, 0);
    for (const p of [amor, febre, obsessao, fim]) assert.ok(p.sonho === 1 && p.longe === 1 && p.coracao === 0);
    assert.ok(amor.febre === 0 && febre.febre === 1);
    assert.ok(febre.pupila > amor.pupila && obsessao.pupila < amor.pupila, 'a pupila cresce na febre e fecha na obsessão');
    assert.ok(febre.giro > 0 && obsessao.giro < 0, 'a cabeça vira para o outro lado na obsessão');
    assert.ok(febre.sombra === 0 && obsessao.sombra > 0.5 && fim.sombra === 1);
  });
}

test('apaixonado, o rosto não troca de cara sozinho', () => {
  const h = new Humor('ele', sorteio(5));
  andar(h, 3, 0.7, 0, false);
  for (let i = 0; i < 20 * 60; i++) {
    h.passo(1 / 60, 0.7, 0);
    assert.equal(h.fases.length, 0);
  }
});

test('o balão muda junto com o sentimento', () => {
  assert.deepEqual(humorDoBalao(0, 0), { azedo: 0, amor: 0, obsessao: 0 });
  assert.deepEqual(humorDoBalao(0, 1), { azedo: 1, amor: 0, obsessao: 0 });
  assert.deepEqual(humorDoBalao(0.6, 0), { azedo: 0, amor: 1, obsessao: 0 });
  assert.deepEqual(humorDoBalao(1, 1), { azedo: 0, amor: 1, obsessao: 1 });
});

test('em pé, o balão dele sai do caminho do fio', () => {
  assert.ok(lugarDoBalao('ele', false).x > 300);
  assert.ok(lugarDoBalao('ele', true).x < 60);
  assert.deepEqual(lugarDoBalao('ela', true), lugarDoBalao('ela', false));
});
