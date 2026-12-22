// Botões, janelas de nomes e de letra, endereço compartilhável e o controle para teclado.
import { CORACAO, LETRAS_PADRAO, NOMES_PADRAO } from '../config.js';
import { indiceDoNivel, nomeDoNivel } from '../estado.js';
import { limitar } from '../matematica.js';

const $ = (seletor) => document.querySelector(seletor);

// Os nomes ficam depois do # no endereço, então não são enviados a servidor nenhum.
export function lerNomes(hash) {
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  const limpar = (v, padrao) => (v ?? '').trim().slice(0, 14) || padrao;
  return { ele: limpar(p.get('ele'), NOMES_PADRAO.ele), ela: limpar(p.get('ela'), NOMES_PADRAO.ela) };
}

export function escreverNomes({ ele, ela }) {
  const p = new URLSearchParams();
  if (ele !== NOMES_PADRAO.ele) p.set('ele', ele);
  if (ela !== NOMES_PADRAO.ela) p.set('ela', ela);
  return p.toString();
}

// A letra de cada balão também mora no endereço. Vale uma letra, um número ou o coração.
export function limparLetra(texto, padrao) {
  const letra = [...(texto ?? '').trim().normalize('NFC')][0]?.toLocaleUpperCase('pt-BR') ?? '';
  return letra === CORACAO || /^[\p{L}\d]$/u.test(letra) ? letra : padrao;
}

export function lerLetras(hash) {
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  return { ele: limparLetra(p.get('balao-ele'), LETRAS_PADRAO.ele), ela: limparLetra(p.get('balao-ela'), LETRAS_PADRAO.ela) };
}

export function escreverLetras({ ele, ela }) {
  const p = new URLSearchParams();
  if (ele !== LETRAS_PADRAO.ele) p.set('balao-ele', ele);
  if (ela !== LETRAS_PADRAO.ela) p.set('balao-ela', ela);
  return p.toString();
}

export function ligarUi(cena, { som, roteiro, aoGravar }) {
  const botoes = { nomes: $('#nomes'), letra: $('#letra'), vapor: $('#vapor'), som: $('#som'), assistir: $('#assistir'), gravar: $('#gravar') };
  const janela = $('#janela-nomes');
  const aviso = $('#aviso');
  const faixa = $('#no');

  const lerEndereco = () => {
    cena.nomes = lerNomes(location.hash);
    cena.letras = lerLetras(location.hash);
  };
  const guardarEndereco = () => {
    const hash = [escreverNomes(cena.nomes), escreverLetras(cena.letras)].filter(Boolean).join('&');
    history.replaceState(null, '', hash ? `#${hash}` : location.pathname + location.search);
  };
  lerEndereco();
  addEventListener('hashchange', lerEndereco);

  const avisar = (texto, tempo = 3200) => {
    aviso.textContent = texto;
    aviso.dataset.visivel = 'sim';
    clearTimeout(avisar.relogio);
    avisar.relogio = setTimeout(() => (aviso.dataset.visivel = 'nao'), tempo);
  };

  botoes.nomes.onclick = () => {
    const atuais = cena.nomes;
    janela.querySelector('[name=ele]').value = atuais.ele === NOMES_PADRAO.ele ? '' : atuais.ele;
    janela.querySelector('[name=ela]').value = atuais.ela === NOMES_PADRAO.ela ? '' : atuais.ela;
    janela.returnValue = '';
    janela.showModal();
  };
  $('#cancelar-nomes').onclick = () => janela.close('cancelar');
  janela.addEventListener('close', () => {
    if (janela.returnValue !== 'salvar') return;
    const dados = new FormData(janela.querySelector('form'));
    cena.nomes = lerNomes(new URLSearchParams({ ele: dados.get('ele'), ela: dados.get('ela') }).toString());
    guardarEndereco();
  });

  const janelaLetra = $('#janela-letra');
  const abrirLetra = ligarLetras(janelaLetra, cena, guardarEndereco);
  botoes.letra.onclick = () => abrirLetra('ele');

  botoes.vapor.onclick = () => {
    cena.vaporLigado = !cena.vaporLigado;
    botoes.vapor.setAttribute('aria-pressed', cena.vaporLigado);
    if (cena.vaporLigado) avisar('Escreva no vidro com o dedo ou o mouse');
  };
  botoes.som.onclick = () => botoes.som.setAttribute('aria-pressed', som.alternar());
  botoes.assistir.onclick = () => {
    if (roteiro.ativo) return roteiro.parar();
    botoes.assistir.setAttribute('aria-pressed', 'true');
    roteiro.comecar(() => {
      botoes.assistir.setAttribute('aria-pressed', 'false');
      controle.sincronizar();
    });
  };
  botoes.gravar.onclick = () => aoGravar(avisar);

  // Um controle invisível sobre o nó deixa a cena acessível por teclado e leitor de tela.
  const controle = {
    sincronizar() {
      const { eixo, puxao, ele, ela } = cena.estado;
      faixa.setAttribute('aria-valuenow', Math.round(eixo * 100));
      faixa.setAttribute('aria-valuetext', `${cena.nomes.ele} ${nomeDoNivel('ele', Math.max(-eixo, puxao, 0))}, ${cena.nomes.ela} ${nomeDoNivel('ela', Math.max(eixo, puxao, 0))}`);
      return indiceDoNivel(Math.max(ele, ela));
    },
  };
  faixa.addEventListener('keydown', (ev) => {
    const { eixo, puxao } = cena.estado;
    const passos = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowDown: [0, 0.1], ArrowUp: [0, -0.1] };
    if (ev.key === 'Home' || ev.key === 'End') cena.puxarNo(ev.key === 'Home' ? -1 : 1, puxao, 1);
    else if (passos[ev.key]) cena.puxarNo(limitar(eixo + passos[ev.key][0], -1, 1), limitar(puxao + passos[ev.key][1]), 1);
    else return;
    ev.preventDefault();
    roteiro.parar();
    cena.fio.dedilhar(0.3);
    controle.sincronizar();
  });
  addEventListener('keydown', (ev) => {
    if (ev.defaultPrevented || janela.open || janelaLetra.open || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.matches?.('input')) return;
    const acao = { c: () => cena.baterCilios(), t: () => cena.soltarCupido(), v: () => botoes.vapor.click(), s: () => botoes.som.click(), l: () => botoes.letra.click() }[ev.key.toLowerCase()];
    acao?.();
  });

  controle.sincronizar();
  return { botoes, controle, avisar, abrirLetra, moverFoco: ([x, y]) => (faixa.style.transform = `translate(${x}px, ${y}px)`) };
}

// Janela com o alfabeto. Um toque troca a letra; no teclado, basta apertar a tecla.
function ligarLetras(janela, cena, guardar) {
  const grade = janela.querySelector('.letras');
  const donos = [...janela.querySelectorAll('[name=balao]')];
  const dono = () => donos.find((d) => d.checked).value;
  const teclas = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', CORACAO].map((letra) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = letra;
    if (letra === CORACAO) b.setAttribute('aria-label', 'coração');
    b.onclick = () => escolher(letra);
    grade.append(b);
    return b;
  });
  const marcar = () => teclas.forEach((b) => b.setAttribute('aria-pressed', b.textContent === cena.letras[dono()]));
  const escolher = (letra) => {
    cena.letras = { ...cena.letras, [dono()]: letra };
    guardar();
    janela.close();
  };
  donos.forEach((d) => (d.onchange = marcar));
  janela.addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1) return;
    const letra = limparLetra(ev.key, null);
    if (!letra) return;
    ev.preventDefault();
    escolher(letra);
  });
  // O toque fora da janela também fecha.
  janela.addEventListener('click', (ev) => ev.target === janela && janela.close());

  return (quem) => {
    donos.forEach((d) => (d.checked = d.value === quem));
    marcar();
    janela.showModal();
    (teclas.find((b) => b.getAttribute('aria-pressed') === 'true') ?? teclas[0]).focus();
  };
}
