// Onde cada espelho fica na tela. Deitado: lado a lado. Em pé: ela em cima, ele embaixo.
import { limitar } from './matematica.js';

// Espaço em que os personagens são desenhados. O espelho mostra um recorte dele.
export const PALCO = { largura: 440, altura: 540, topo: 34 };

function espelho(x, y, w, h, moldura, enquadre) {
  const escala = enquadre === 'altura' ? h / 486 : Math.max(w / PALCO.largura, h / PALCO.altura);
  return {
    x,
    y,
    w,
    h,
    moldura,
    escala,
    // Canto do palco em coordenadas da tela.
    origemX: x + w / 2 - (PALCO.largura / 2) * escala,
    origemY: y - PALCO.topo * escala,
  };
}

export function calcularLayout(largura, altura) {
  const emPe = altura > largura * 1.02;
  const menor = Math.min(largura, altura);

  if (emPe) {
    const moldura = limitar(menor * 0.05, 14, 34);
    const topo = limitar(altura * 0.062, 40, 84);
    const rodape = limitar(altura * 0.085, 62, 100);
    const vao = limitar(altura * 0.075, 40, 110);
    const h = (altura - topo - rodape - vao - moldura * 4) / 2;
    const w = Math.min(largura * 0.86 - moldura * 2, h * 1.12);
    const sobra = largura - w - moldura * 2;
    const ela = espelho(sobra * 0.72 + moldura, topo + moldura, w, h, moldura, 'altura');
    const ele = espelho(sobra * 0.28 + moldura, topo + moldura * 3 + h + vao, w, h, moldura, 'altura');
    return { largura, altura, emPe, ele, ela, divisa: ela.y + h + moldura + vao / 2, unidade: menor / 420 };
  }

  const moldura = limitar(menor * 0.046, 14, 42);
  const topo = limitar(altura * 0.05, 14, 48);
  const rodape = limitar(altura * 0.12, 58, 104);
  const hMax = altura - topo - rodape - moldura * 2;
  const w = Math.min(hMax * 0.8, largura * 0.32);
  const h = Math.min(hMax, w / 0.8);
  const vao = Math.min(largura - (w + moldura * 2) * 2 - 28, w * 0.8);
  const total = (w + moldura * 2) * 2 + vao;
  const esquerda = (largura - total) / 2;
  const y = topo + moldura + (hMax - h) / 2;
  const ele = espelho(esquerda + moldura, y, w, h, moldura, 'cobrir');
  const ela = espelho(esquerda + total - moldura - w, y, w, h, moldura, 'cobrir');
  return { largura, altura, emPe, ele, ela, divisa: largura / 2, unidade: limitar(menor / 820, 0.55, 1.5) };
}

export const paraTela = (e, x, y) => [e.origemX + x * e.escala, e.origemY + y * e.escala];
export const paraPalco = (e, x, y) => [(x - e.origemX) / e.escala, (y - e.origemY) / e.escala];
export const dentro = (e, x, y) => x >= e.x && x <= e.x + e.w && y >= e.y && y <= e.y + e.h;
