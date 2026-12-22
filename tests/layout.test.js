import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularLayout, paraPalco, paraTela } from '../src/layout.js';
import { distribuir } from '../src/cenario/tintaNaParede.js';
import { sorteio } from '../src/matematica.js';

const TELAS = [[1920, 1080], [1440, 900], [1280, 640], [1024, 768], [844, 390], [768, 1024], [540, 960], [390, 844], [360, 640]];
const caixa = (e) => [e.x - e.moldura, e.y - e.moldura, e.x + e.w + e.moldura, e.y + e.h + e.moldura];

for (const [L, A] of TELAS) {
  test(`espelhos cabem e não se encostam em ${L}x${A}`, () => {
    const lay = calcularLayout(L, A);
    const a = caixa(lay.ele);
    const b = caixa(lay.ela);
    for (const c of [a, b]) {
      assert.ok(c[0] >= 0 && c[1] >= 0 && c[2] <= L && c[3] <= A, `saiu da tela: ${c}`);
    }
    const separados = a[2] < b[0] || b[2] < a[0] || a[3] < b[1] || b[3] < a[1];
    assert.ok(separados);
    assert.equal(lay.emPe, A > L);
  });
}

test('tela e palco convertem um no outro', () => {
  const { ela } = calcularLayout(1440, 900);
  const [x, y] = paraPalco(ela, ...paraTela(ela, 123, 321));
  assert.ok(Math.abs(x - 123) < 1e-9 && Math.abs(y - 321) < 1e-9);
});

test('os desenhos da parede não ficam atrás dos espelhos', () => {
  const lay = calcularLayout(1440, 900);
  const itens = distribuir(lay, sorteio(33));
  assert.ok(itens.length > 40);
  for (const o of itens) {
    for (const e of [lay.ele, lay.ela]) {
      const dentro = o.x > e.x && o.x < e.x + e.w && o.y > e.y && o.y < e.y + e.h;
      assert.ok(!dentro);
    }
  }
});
