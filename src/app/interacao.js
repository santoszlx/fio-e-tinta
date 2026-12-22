// Ponteiro e teclado: puxar o nó, escrever no vapor, tocar nos dois e nos balões.
import { lerNo } from '../fio.js';
import { dentro, paraPalco } from '../layout.js';

export function ligarInteracao(canvas, cena, { som, roteiro, controle, bloqueado, abrirLetra }) {
  let modo = null;
  let desvio = [0, 0];

  const ponto = (ev) => {
    const r = canvas.getBoundingClientRect();
    return [((ev.clientX - r.left) / r.width) * cena.lay.largura, ((ev.clientY - r.top) / r.height) * cena.lay.altura];
  };
  const pertoDoNo = (x, y) => {
    const [nx, ny] = cena.posicaoDoNo;
    return Math.hypot(x - nx, y - (ny - 6)) < Math.max(40, 46 * cena.lay.unidade);
  };

  canvas.addEventListener('pointerdown', (ev) => {
    if (bloqueado()) return;
    const [x, y] = ponto(ev);
    canvas.setPointerCapture(ev.pointerId);
    if (pertoDoNo(x, y)) {
      roteiro.parar();
      const [nx, ny] = cena.posicaoDoNo;
      desvio = [nx - x, ny - y];
      modo = { tipo: 'no' };
      cena.segurando = true;
      canvas.style.cursor = 'grabbing';
      return;
    }
    const balao = cena.balaoEm(x, y);
    if (balao) {
      modo = { tipo: 'balao', quem: balao };
      return;
    }
    for (const quem of ['ele', 'ela']) {
      if (!dentro(cena.lay[quem], x, y)) continue;
      if (cena.vaporLigado && cena.vapor[quem].nivel > 0.3) {
        modo = { tipo: 'vapor', quem };
        cena.vapor[quem].riscar(x, y, true);
      } else {
        modo = { tipo: 'toque', quem, x, y };
      }
      return;
    }
    modo = null;
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (bloqueado()) return;
    const [x, y] = ponto(ev);
    if (modo?.tipo === 'no') {
      const { eixo, puxao, lado } = lerNo(cena.trilho, x + desvio[0], y + desvio[1]);
      cena.puxarNo(eixo, puxao, lado);
      controle.sincronizar();
    } else if (modo?.tipo === 'vapor') {
      cena.vapor[modo.quem].riscar(x, y, false);
    } else if (!modo) {
      const mirror = ['ele', 'ela'].some((q) => dentro(cena.lay[q], x, y));
      canvas.style.cursor = pertoDoNo(x, y) ? 'grab' : mirror || cena.balaoEm(x, y) ? 'pointer' : 'default';
    }
  });

  const soltar = (ev) => {
    cena.segurando = false;
    if (modo?.tipo === 'no') {
      const forca = Math.max(Math.abs(cena.estado.eixo), cena.estado.puxao);
      cena.fio.dedilhar(0.4 + forca * 0.6);
      som.corda(forca);
      canvas.style.cursor = 'grab';
    } else if (modo?.tipo === 'toque' && ev.type === 'pointerup') {
      tocar(cena, modo);
    } else if (modo?.tipo === 'balao' && ev.type === 'pointerup') {
      abrirLetra(modo.quem);
    }
    modo = null;
  };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);
}

function tocar(cena, { quem, x, y }) {
  const [px, py] = paraPalco(cena.lay[quem], x, y);
  if (quem === 'ela') cena.baterCilios();
  else if (px > 262 || py > 400) cena.soltarCupido();
  else cena.provocar();
}
