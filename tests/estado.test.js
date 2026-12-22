import test from 'node:test';
import assert from 'node:assert/strict';
import { Estado, expressaoDe, fraseDe, indiceDoNivel, intensidades, nomeDoNivel } from '../src/estado.js';
import { CORTES, FRASES, NIVEIS } from '../src/config.js';

test('nó no meio deixa os dois calmos', () => {
  assert.deepEqual(intensidades(0, 0), { ele: 0, ela: 0, juntos: 0 });
});

test('cada lado do nó mexe só com uma pessoa', () => {
  assert.equal(intensidades(-0.7, 0).ele, 0.7);
  assert.equal(intensidades(-0.7, 0).ela, 0);
  assert.equal(intensidades(0.4, 0).ela, 0.4);
  assert.equal(intensidades(0.4, 0).ele, 0);
});

test('esticar o fio puxa os dois juntos', () => {
  const { ele, ela, juntos } = intensidades(0.2, 1);
  assert.deepEqual([ele, ela, juntos], [1, 1, 1]);
});

test('há um nome para cada corte, dos dois lados', () => {
  assert.equal(NIVEIS.ele.length, CORTES.length);
  assert.equal(NIVEIS.ela.length, CORTES.length);
  assert.equal(nomeDoNivel('ele', 0), 'de boa');
  assert.equal(nomeDoNivel('ela', 1), 'sem volta');
  for (let i = 1; i < CORTES.length; i++) assert.equal(indiceDoNivel(CORTES[i]), i);
});

test('a frase acompanha quem está mais apaixonado', () => {
  assert.equal(fraseDe({ ele: 0, ela: 0, juntos: 0 }), FRASES.calmo[0]);
  assert.equal(fraseDe({ ele: 1, ela: 0, juntos: 0 }), FRASES.ele.at(-1));
  assert.equal(fraseDe({ ele: 0, ela: 1, juntos: 0 }), FRASES.ela.at(-1));
  assert.equal(fraseDe({ ele: 1, ela: 1, juntos: 1 }), FRASES.juntos.at(-1));
});

test('quem não corresponde se assusta e quem corresponde sorri', () => {
  const assustado = expressaoDe(0, 1);
  assert.ok(assustado.susto > 0.95);
  assert.ok(assustado.sorriso < 0);
  const apaixonado = expressaoDe(1, 1);
  assert.equal(apaixonado.susto, 0);
  assert.ok(apaixonado.sorriso > 0.9 && apaixonado.coracao === 1);
});

test('a tinta demora mais que o rosto para chegar', () => {
  const e = new Estado();
  e.mover(-1, 0);
  for (let i = 0; i < 30; i++) e.passo(1 / 60);
  assert.ok(e.ele > e.tinta);
  for (let i = 0; i < 600; i++) e.passo(1 / 60);
  assert.ok(e.tinta > 0.99);
  assert.ok(e.cabelo < 0.01);
});
