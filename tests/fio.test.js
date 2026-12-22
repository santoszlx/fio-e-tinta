import test from 'node:test';
import assert from 'node:assert/strict';
import { lerNo, posicaoDoNo } from '../src/fio.js';

const deitado = { de: [400, 300], ate: [900, 320], puxaoMax: 200 };
const emPe = { de: [300, 600], ate: [150, 240], puxaoMax: 110 };
const perto = (a, b, folga = 0.02) => assert.ok(Math.abs(a - b) < folga, `${a} longe de ${b}`);

test('ida e volta: a posição lida é a posição desenhada', () => {
  for (const trilho of [deitado, emPe]) {
    for (const eixo of [-1, -0.5, 0, 0.5, 1]) {
      for (const puxao of [0.3, 0.7, 1]) {
        const lido = lerNo(trilho, ...posicaoDoNo(trilho, eixo, puxao, 1));
        perto(lido.eixo, eixo);
        perto(lido.puxao, puxao, 0.07);
      }
    }
  }
});

test('longe demais, o nó para no limite', () => {
  const lido = lerNo(deitado, 5000, 5000);
  assert.equal(lido.eixo, 1);
  assert.equal(lido.puxao, 1);
});

test('dá para puxar para os dois lados do fio', () => {
  const [x, y] = posicaoDoNo(deitado, 0, 0.8, -1);
  const lido = lerNo(deitado, x, y);
  assert.equal(lido.lado, -1);
  assert.ok(lido.puxao > 0.7);
});
