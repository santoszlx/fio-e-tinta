// Liga a cena à página e cuida do laço de animação.
import { FONTES } from './config.js';
import { Cena } from './cena.js';
import { Som } from './app/som.js';
import { Roteiro } from './app/roteiro.js';
import { ligarInteracao } from './app/interacao.js';
import { ligarUi } from './app/ui.js';
import { ALTURA, baixar, DENSIDADE, formatoAceito, gravar, LARGURA } from './app/gravador.js';

const canvas = document.querySelector('#cena');
const cena = new Cena(canvas);
const som = new Som();
const roteiro = new Roteiro(cena);
let gravando = false;
let nitidez = Math.min(2, devicePixelRatio || 1);

cena.calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
cena.aoBater = (amor) => som.batida(amor);
cena.aoAcertar = () => som.corda(1);

function ajustar() {
  if (gravando) return;
  cena.redimensionar(innerWidth, innerHeight, nitidez);
}

// Se o aparelho não acompanha, a imagem perde um pouco de nitidez em vez de travar.
let lentos = 0;
function cuidarDoRitmo(dt) {
  if (gravando || document.hidden || dt > 0.2) return;
  lentos = dt > 1 / 38 ? lentos + 1 : Math.max(0, lentos - 2);
  if (lentos < 50 || nitidez <= 0.8) return;
  lentos = 0;
  nitidez = Math.max(0.8, nitidez * 0.8);
  ajustar();
}

async function aoGravar(avisar) {
  if (gravando) return;
  if (!formatoAceito()) return avisar('Este navegador não grava vídeo. Tente no Chrome.');
  roteiro.parar();
  gravando = true;
  document.body.classList.add('gravando');
  cena.redimensionar(LARGURA, ALTURA, DENSIDADE);
  cena.reiniciar();
  const tinhaVapor = cena.vaporLigado;
  cena.vaporLigado = false;
  const estavaLigado = som.ligado;
  som.ligado = true;
  const gravacao = gravar(canvas, som.faixa());
  roteiro.comecar(() => gravacao.parar());
  const { arquivo, extensao } = await gravacao.pronto;
  som.ligado = estavaLigado;
  cena.vaporLigado = tinhaVapor;
  gravando = false;
  document.body.classList.remove('gravando');
  ajustar();
  baixar(arquivo, `fio-e-tinta.${extensao}`);
  avisar('Vídeo salvo nos downloads');
}

const ui = ligarUi(cena, { som, roteiro, aoGravar });
ligarInteracao(canvas, cena, { som, roteiro, controle: ui.controle, abrirLetra: ui.abrirLetra, bloqueado: () => gravando });
document.querySelector('#parar').onclick = () => roteiro.parar();

let anterior = 0;
function quadro(agora) {
  // Passos curtos: depois de uma aba parada, a física não dá salto.
  cuidarDoRitmo((agora - anterior) / 1000);
  let falta = Math.min(0.1, (agora - anterior) / 1000 || 0);
  anterior = agora;
  while (falta > 0) {
    const dt = Math.min(1 / 60, falta);
    roteiro.passo(dt);
    cena.passo(dt);
    falta -= dt;
  }
  cena.desenhar();
  ui.moverFoco(cena.posicaoDoNo);
  requestAnimationFrame(quadro);
}

let relogio;
addEventListener('resize', () => {
  clearTimeout(relogio);
  relogio = setTimeout(ajustar, 120);
});

ajustar();
cena.passo(1 / 60);
const fontes = [`600 20px ${FONTES.gotica}`, `700 20px ${FONTES.gotica}`, `20px ${FONTES.batom}`].map((f) => document.fonts.load(f, 'Fio e Tinta nó'));
Promise.race([Promise.allSettled(fontes), new Promise((r) => setTimeout(r, 1500))]).then(() => requestAnimationFrame(quadro));

// Útil no console: app.cena, app.roteiro.
window.app = { cena, roteiro, som };
