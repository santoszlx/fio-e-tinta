// Botões, janela de nomes, endereço compartilhável e o controle para teclado.
import { NOMES_PADRAO } from '../config.js';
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

export function ligarUi(cena, { som, roteiro, aoGravar }) {
  const botoes = { nomes: $('#nomes'), vapor: $('#vapor'), som: $('#som'), assistir: $('#assistir'), gravar: $('#gravar') };
  const janela = $('#janela-nomes');
  const aviso = $('#aviso');
  const faixa = $('#no');

  cena.nomes = lerNomes(location.hash);
  addEventListener('hashchange', () => (cena.nomes = lerNomes(location.hash)));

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
    const hash = escreverNomes(cena.nomes);
    history.replaceState(null, '', hash ? `#${hash}` : location.pathname + location.search);
  });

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
    if (janela.open || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.matches?.('input')) return;
    const acao = { c: () => cena.baterCilios(), t: () => cena.soltarCupido(), v: () => botoes.vapor.click(), s: () => botoes.som.click() }[ev.key.toLowerCase()];
    acao?.();
  });

  controle.sincronizar();
  return { botoes, controle, avisar, moverFoco: ([x, y]) => (faixa.style.transform = `translate(${x}px, ${y}px)`) };
}
