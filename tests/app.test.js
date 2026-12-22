import test from 'node:test';
import assert from 'node:assert/strict';
import { DURACAO, MARCAS, posicaoEm } from '../src/app/roteiro.js';
import { escreverLetras, escreverNomes, lerLetras, lerNomes, limparLetra } from '../src/app/ui.js';
import { CORACAO } from '../src/config.js';
import { cotovelo, Mola, porPontos, sorteio } from '../src/matematica.js';

test('o roteiro passa por ele, por ela e termina com os dois', () => {
  assert.equal(posicaoEm(8).eixo, -1);
  assert.equal(posicaoEm(16).eixo, 1);
  assert.equal(posicaoEm(DURACAO).puxao, 1);
  for (let i = 1; i < MARCAS.length; i++) assert.ok(MARCAS[i][0] > MARCAS[i - 1][0]);
});

test('nomes vão e voltam pelo endereço', () => {
  const hash = escreverNomes({ ele: 'Zé', ela: 'Ana & Lu' });
  assert.deepEqual(lerNomes(`#${hash}`), { ele: 'Zé', ela: 'Ana & Lu' });
  assert.equal(escreverNomes({ ele: 'ele', ela: 'ela' }), '');
  assert.deepEqual(lerNomes(''), { ele: 'ele', ela: 'ela' });
  assert.equal(lerNomes('#ele=' + 'x'.repeat(80)).ele.length, 14);
});

test('o cotovelo respeita o tamanho dos ossos', () => {
  const c = cotovelo([286, 420], [402, 322], 142, 206);
  assert.ok(Math.abs(Math.hypot(c[0] - 286, c[1] - 420) - 142) < 1e-6);
  assert.ok(Math.abs(Math.hypot(c[0] - 402, c[1] - 322) - 206) < 1e-6);
});

test('a curva passa pelos pontos dados', () => {
  const p = porPontos([[0, 0], [10, 5], [20, 0]], 10);
  assert.deepEqual(p[0], [0, 0]);
  assert.deepEqual(p[5], [10, 5]);
  assert.deepEqual(p[10], [20, 0]);
});

test('a mola chega no alvo e o sorteio se repete', () => {
  const m = new Mola(0);
  m.alvo = 3;
  for (let i = 0; i < 600; i++) m.passo(1 / 60);
  assert.ok(Math.abs(m.valor - 3) < 1e-3);
  const a = sorteio(5);
  const b = sorteio(5);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test('a letra do balão começa em M, muda e volta igual pelo endereço', () => {
  assert.deepEqual(lerLetras(''), { ele: 'M', ela: CORACAO });
  assert.equal(escreverLetras({ ele: 'M', ela: CORACAO }), '');
  const letras = { ele: 'É', ela: 'K' };
  const hash = [escreverNomes({ ele: 'Zé', ela: 'Ana' }), escreverLetras(letras)].join('&');
  assert.deepEqual(lerLetras(`#${hash}`), letras);
  assert.deepEqual(lerNomes(`#${hash}`), { ele: 'Zé', ela: 'Ana' });
});

test('o balão só aceita uma letra, um número ou o coração', () => {
  assert.equal(limparLetra(' julia', 'M'), 'J');
  assert.equal(limparLetra(CORACAO, 'M'), CORACAO);
  for (const ruim of ['', '  ', '<', '!', null, undefined]) assert.equal(limparLetra(ruim, 'M'), 'M');
});
