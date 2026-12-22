// Cores, níveis e frases. Para mudar o tom do projeto, comece por aqui.

export const CORES = {
  tinta: '#15151b',
  tintaSuave: '#3b3a42',
  azulejo: '#ddd6c4',
  rejunte: '#7a6a58',
  pastilhas: ['#e6ead9', '#dfe5d2', '#d3dcc4', '#a9bf98', '#7d9a70', '#4d6b4a'],
  rejunteVerde: '#c4ccb6',
  ouro: '#c38f3f',
  ouroClaro: '#efcf83',
  ouroEscuro: '#5a3613',
  branco: '#f6f1e6',
  brancoSombra: '#cbc2b1',
  fio: '#c8141f',
  fioClaro: '#ff5a4a',
  fioEscuro: '#5e0710',
  sol: '#ff7a2b',
  noite: '#33425f',
  petroleo: '#123442',
  porta: '#5a2a16',
};

export const PELE = {
  ela: { base: '#eab28d', sombra: '#cf8662', luz: '#f8d0b0', linha: '#5c2a20', rubor: '#e2503f' },
  ele: { base: '#eec1a2', sombra: '#cd9374', luz: '#fbdcc4', linha: '#4a2a22', rubor: '#de5a48' },
};

export const FONTES = {
  gotica: '"Grenze Gotisch", "Old English Text MT", serif',
  batom: '"Covered By Your Grace", "Segoe Print", cursive',
  balao: '"Helvetica Neue", Arial, Roboto, sans-serif',
};

export const NIVEIS = {
  ele: ['de boa', 'curioso', 'balançado', 'caidinho', 'apaixonado', 'obcecado', 'sem volta'],
  ela: ['de boa', 'curiosa', 'balançada', 'caidinha', 'apaixonada', 'obcecada', 'sem volta'],
};

// Onde cada nível começa, de 0 a 1.
export const CORTES = [0, 0.1, 0.26, 0.42, 0.58, 0.75, 0.93];

export const FRASES = {
  calmo: ['cada um no seu espelho'],
  ele: [
    'ele olhou de novo',
    'ele decorou o cílio dela',
    'a tinta não cabe mais no braço',
    'ele tatuou a parede inteira',
  ],
  ela: [
    'ela mexeu no cabelo',
    'ela piscou mais devagar',
    'o cabelo passou da moldura',
    'não sobrou parede sem cabelo',
  ],
  juntos: ['os dois puxaram', 'o nó apertou', 'um fio só'],
};

export const NOMES_PADRAO = { ele: 'ele', ela: 'ela' };

// O que aparece no balão de pensamento de cada um: uma letra ou o coração.
export const CORACAO = '♥';
export const LETRAS_PADRAO = { ele: 'M', ela: CORACAO };
