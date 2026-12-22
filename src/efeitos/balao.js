// O balão de pensamento com a letra de quem não sai da cabeça.
// Muda com o sentimento: verde e azedo, branco, rosa e, na obsessão, preto com espinhos.
import { limitar, misturar, misturarCor, Mola, suave } from '../matematica.js';
import { coracao } from '../traco.js';
import { CORACAO, FONTES } from '../config.js';

const GOMOS = 11;
const PASSOS = GOMOS * 12; // múltiplo dos gomos, para a ponta do espinho não sumir
const TAMANHO = [49, 43];

// Centro do balão no palco. lado: para onde ele fica em relação à cabeça.
// Em pé, o fio cruza o canto direito do espelho dele, então o balão passa para a esquerda.
export function lugarDoBalao(quem, emPe) {
  if (quem === 'ela') return { x: 66, y: 98, lado: -1 };
  return emPe ? { x: 24, y: 98, lado: -1 } : { x: 352, y: 96, lado: 1 };
}

const CARAS = {
  neutro: { fundo: '#f5f6f8', borda: '#c9ced6', letra: '#15171d' },
  azedo: { fundo: '#def79c', borda: '#8fc62f', letra: '#26381b' },
  amor: { fundo: '#fdeff3', borda: '#ff5f8f', letra: '#d61f5c' },
  obsessao: { fundo: '#170307', borda: '#ff2d3a', letra: '#ffffff' },
};

// Quanto de cada cara aparece, dado o quanto a pessoa gosta e o quanto gostam dela.
export function humorDoBalao(proprio, outro) {
  return {
    azedo: suave(0.3, 0.7, outro - proprio),
    amor: suave(0.4, 0.5, proprio),
    obsessao: suave(0.74, 0.85, proprio),
  };
}

export class Balao {
  constructor(quem) {
    this.quem = quem;
    this.posicionar(false);
    this.letra = null;
    this.pulo = new Mola(1, 190, 13);
    this.humor = humorDoBalao(0, 0);
    this.desvio = 0;
    this.pulso = 0;
  }

  posicionar(emPe) {
    this.lugar = lugarDoBalao(this.quem, emPe);
  }

  // cabeca: quanto a cabeça andou para o lado, em unidades do palco.
  passo(dt, { proprio, outro, letra, cabeca, pulso }) {
    this.humor = humorDoBalao(proprio, outro);
    this.desvio = cabeca * 0.7;
    this.pulso = pulso;
    // Letra nova: o balão encolhe e estufa de volta.
    if (this.letra !== null && letra !== this.letra) this.pulo.valor = 0.45;
    this.letra = letra;
    this.pulo.passo(dt);
  }

  contem(x, y) {
    const { x: cx, y: cy } = this.lugar;
    return Math.hypot((x - cx - this.desvio) / TAMANHO[0], (y - cy) / TAMANHO[1]) < 1.25;
  }

  desenhar(ctx, t) {
    const { azedo, amor, obsessao } = this.humor;
    const { x, y, lado } = this.lugar;
    const cor = (parte) => {
      const base = misturarCor(CARAS.neutro[parte], CARAS.azedo[parte], azedo);
      return misturarCor(misturarCor(base, CARAS.amor[parte], amor), CARAS.obsessao[parte], obsessao);
    };
    const [fundo, borda, letra] = [cor('fundo'), cor('borda'), cor('letra')];
    const espinho = Math.max(azedo * 0.55, obsessao);
    const flutua = Math.sin(t * 1.7 + lado) * 3;

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.fillStyle = fundo;
    ctx.strokeStyle = borda;
    ctx.shadowColor = borda;
    ctx.shadowBlur = 6 + Math.max(amor, azedo) * 10 + obsessao * 8;

    // As duas bolinhas que sobem da cabeça até o balão.
    const cx = x + this.desvio;
    const cy = y + flutua;
    ctx.lineWidth = misturar(1.6, 2.6, Math.max(amor, obsessao));
    for (const [dx, dy, r, atraso] of [[47, 71, 5.5, 0.9], [31, 51, 9, 0.45]]) {
      ctx.beginPath();
      ctx.arc(cx - dx * lado, y + dy + Math.sin(t * 1.7 + lado - atraso) * 2.4, r, 0, 7);
      ctx.fill();
      ctx.stroke();
    }

    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(t * 1.1 + lado) * 0.035 + obsessao * Math.sin(t * 31) * 0.008);
    const tam = this.pulo.valor * (1 + this.pulso * (amor * 0.05 + obsessao * 0.05)) * (1 + obsessao * 0.1);
    ctx.scale(tam, tam);
    contorno(ctx, espinho, t);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();

    this.#enfeites(ctx, t, borda, letra);
    ctx.fillStyle = letra;
    if (this.letra === CORACAO) {
      coracao(ctx, 0, 1, 16);
      ctx.fill();
    } else {
      ctx.font = `800 41px ${FONTES.balao}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      // Centraliza pela tinta da letra: acento e cedilha não empurram o resto.
      const m = ctx.measureText(this.letra);
      ctx.fillText(this.letra, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    }
    ctx.restore();
  }

  #enfeites(ctx, t, borda, letra) {
    const { azedo, amor, obsessao } = this.humor;
    const nojo = azedo * (1 - amor);
    if (nojo > 0.02) {
      // > < de careta.
      ctx.globalAlpha = nojo * 0.8;
      ctx.strokeStyle = letra;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const l of [-1, 1]) {
        ctx.moveTo(l * 33, -10);
        ctx.lineTo(l * 24, -4);
        ctx.lineTo(l * 32, 3);
      }
      ctx.stroke();
    }
    const carinho = amor * (1 - obsessao);
    if (carinho > 0.02) {
      ctx.fillStyle = borda;
      for (const [x, y, r, fase] of [[-26, -18, 4, 0], [27, 13, 3.4, 2]]) {
        ctx.globalAlpha = carinho * (0.65 + Math.sin(t * 2.6 + fase) * 0.35);
        coracao(ctx, x, y, r);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}

// O mesmo contorno serve de nuvem (gomos para fora) e de espinheiro (pontas para fora).
function contorno(ctx, espinho, t) {
  const [rx, ry] = TAMANHO;
  ctx.beginPath();
  for (let i = 0; i < PASSOS; i++) {
    const a = (i / PASSOS) * Math.PI * 2;
    const gomo = Math.abs(Math.sin((a * GOMOS) / 2));
    const nuvem = 0.87 + 0.13 * gomo ** 0.7;
    const vivo = Math.sin(t * 5 + Math.round((a * GOMOS) / (Math.PI * 2)) * 2.1) * 0.03;
    const ponta = 1.14 + vivo - 0.27 * gomo ** 0.72;
    const r = misturar(nuvem, ponta, limitar(espinho));
    ctx.lineTo(Math.cos(a) * rx * r, Math.sin(a) * ry * r);
  }
  ctx.closePath();
}
