// Ela: cabelo vermelho comprido com raiz escura, cílios longos com delineado,
// argola no nariz, jaqueta jeans e colar de contas.
import { bezier, misturar, porPontos, sorteio, suave } from '../matematica.js';
import { linha, pincel, PERFIL } from '../traco.js';
import { Mecha, desenharMecha } from '../cabelo.js';
import { CORES, PELE } from '../config.js';
import { boca, gotaDeSuor, olho, palidez, Piscada, rubor, sobrancelha, sombraNaTesta, vinco } from './rosto.js';
import { Humor } from './humor.js';

const P = PELE.ela;
const ROSTO = { x: 226, y: 212, escala: 1.14 };
const MECHA_DO_FIO = 10; // a mais da frente, do lado do espelho dele

export class Ela {
  constructor(semente = 21) {
    const sorte = sorteio(semente);
    this.piscada = new Piscada(sorte);
    this.tras = criarTras(sorte);
    this.frente = criarFrente(sorte);
    this.humor = new Humor('ela', sorte);
    this.batida = 0; // 1 logo depois da batida de cílios
  }

  baterCilios() {
    this.piscada.bater(3);
    this.batida = 1;
  }

  passo(dt, amb) {
    const { rosto, velocidade } = this.humor;
    this.piscada.passo(dt * (this.batida > 0 ? 1 : 1 - Math.min(0.85, rosto.tremor)));
    this.batida = Math.max(0, this.batida - dt * 0.75);
    // O cabelo atrasa quando a cabeça se mexe.
    const puxa = (velocidade.lado + velocidade.giro * 60) * 6;
    for (const m of [...this.tras, ...this.frente]) {
      m.passo(dt, amb.vento * 760 + puxa + amb.puxar[0] * 130, -Math.abs(amb.vento) * 160 - velocidade.alto * 5);
    }
  }

  desenhar(ctx, amb) {
    const e = this.humor.rosto;
    const respiro = Math.sin(amb.t * 1.45 + 1) * 1.4;
    const treme = e.tremor * Math.sin(amb.t * 43) * 0.9;
    const crescer = amb.cabelo * 210;
    ctx.save();
    ctx.translate(ROSTO.x, ROSTO.y + respiro);
    ctx.scale(ROSTO.escala, ROSTO.escala);
    const estilos = tons(ctx);
    const cabeca = (desenho) => {
      ctx.save();
      // Ela olha para a esquerda da tela, onde ele está.
      ctx.translate(-e.lado + treme, 108 + e.alto);
      ctx.rotate(-e.giro + Math.sin(amb.t * 0.7 + 2) * 0.012);
      const zoom = 1 + e.perto * 0.04;
      ctx.scale(zoom, zoom);
      ctx.translate(0, -108);
      desenho();
      ctx.restore();
    };
    const volume = 1 + amb.cabelo * 0.28;

    cabeca(() => {
      this.#massa(ctx, amb, volume);
      for (const m of this.tras) desenharMecha(ctx, m.pontos(amb.t, crescer), m.largura * volume, estilos[m.tom], m.brilho);
    });
    ctx.save();
    ctx.translate(0, -e.ombro * 7);
    this.#tronco(ctx, amb);
    ctx.restore();
    cabeca(() => {
      this.#rosto(ctx, amb, e);
      this.frente.forEach((m, i) => {
        const pontos = m.pontos(amb.t, crescer * 0.55);
        // Apaixonada, o cabelo do lado de fora abre para mostrar o olho grande.
        if (i % 2) pontos.forEach((p, k) => (p[0] += e.sonho * 19 * suave(0, 0.36, k / (pontos.length - 1))));
        desenharMecha(ctx, pontos, m.largura * misturar(1, volume, 0.5), estilos[m.tom], m.brilho);
      });
      gotaDeSuor(ctx, 56, -32 + ((amb.t * 14) % 22), 7, e.suor * 0.95);
      gotaDeSuor(ctx, -52, -44 + ((amb.t * 11 + 9) % 24), 5.5, (e.suor - 0.6) * 2);
    });
    ctx.restore();
  }

  // Fundo cheio atrás das mechas, para não abrir buraco quando o vento bate.
  #massa(ctx, amb, volume) {
    const v = volume;
    const d = this.tras[2].ponta.x * 0.6;
    ctx.beginPath();
    ctx.moveTo(-64, -84);
    ctx.bezierCurveTo(-34, -139, 36, -139, 66, -84);
    ctx.bezierCurveTo(108 * v, -30, 116 * v, 120, 124 * v + d, 380);
    ctx.lineTo(-124 * v + d, 380);
    ctx.bezierCurveTo(-116 * v, 120, -106 * v, -30, -64, -84);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -120, 0, 60);
    g.addColorStop(0, '#2a0b0e');
    g.addColorStop(1, '#5a0a12');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#2a060a';
    ctx.stroke();
  }

  #tronco(ctx, amb) {
    // Pescoço.
    ctx.beginPath();
    ctx.moveTo(-26, 66);
    ctx.lineTo(-28, 122);
    ctx.quadraticCurveTo(-40, 146, -84, 158);
    ctx.lineTo(84, 158);
    ctx.quadraticCurveTo(40, 146, 28, 122);
    ctx.lineTo(26, 66);
    ctx.closePath();
    ctx.fillStyle = P.base;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = CORES.tinta;
    ctx.stroke();
    ctx.fillStyle = P.sombra;
    ctx.beginPath();
    ctx.moveTo(-26, 76);
    ctx.quadraticCurveTo(-18, 120, 4, 128);
    ctx.quadraticCurveTo(22, 116, 27, 76);
    ctx.closePath();
    ctx.fill();

    // Blusa preta de gola alta.
    ctx.beginPath();
    ctx.moveTo(-34, 138);
    ctx.quadraticCurveTo(0, 158, 34, 138);
    ctx.bezierCurveTo(60, 146, 92, 156, 104, 170);
    ctx.lineTo(100, 360);
    ctx.lineTo(-100, 360);
    ctx.lineTo(-104, 170);
    ctx.bezierCurveTo(-92, 156, -60, 146, -34, 138);
    ctx.closePath();
    ctx.fillStyle = '#1f2027';
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 0.7;
    pincel(ctx, bezier([-33, 145], [-12, 164], [12, 164], [33, 145], 12), 2.6, '#4b4d5b');
    pincel(ctx, bezier([-44, 236], [-22, 252], [18, 252], [42, 234], 12), 3, '#3b3d4a');
    ctx.globalAlpha = 1;

    this.#colar(ctx, amb);
    this.#jaqueta(ctx);
  }

  #colar(ctx, amb) {
    const s = Math.sin(amb.t * 1.45 + 1) * 1.5 + this.tras[1].ponta.x * 0.08;
    const conta = (x, y, r) => {
      ctx.fillStyle = '#d9dde2';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = CORES.tinta;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7);
      ctx.fill();
    };
    const lado = (sg) => porPontos([[sg * 33, 140], [sg * 29, 172], [sg * 15, 208], [3 + s, 232]], 17);
    for (const pts of [lado(-1), lado(1)]) pts.forEach(([x, y]) => conta(x, y, 2.5));
    conta(3 + s, 238, 4.4);
    for (let i = 1; i < 11; i++) conta(3 + s * (1 + i * 0.12), 240 + i * 7.4, 2.5);
  }

  #jaqueta(ctx) {
    for (const lado of [-1, 1]) {
      ctx.save();
      ctx.scale(lado, 1);
      // Corpo e manga.
      ctx.beginPath();
      ctx.moveTo(42, 142);
      ctx.bezierCurveTo(78, 150, 122, 160, 142, 186);
      ctx.bezierCurveTo(166, 222, 174, 290, 178, 360);
      ctx.lineTo(56, 360);
      ctx.bezierCurveTo(62, 300, 56, 240, 42, 200);
      ctx.closePath();
      ctx.fillStyle = '#51708a';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = CORES.tinta;
      ctx.stroke();
      ctx.fillStyle = 'rgba(24,42,62,0.35)';
      ctx.beginPath();
      ctx.moveTo(142, 190);
      ctx.bezierCurveTo(120, 220, 118, 300, 122, 360);
      ctx.lineTo(180, 360);
      ctx.bezierCurveTo(174, 290, 166, 222, 142, 190);
      ctx.fill();
      ctx.fillStyle = 'rgba(190,212,226,0.35)';
      ctx.beginPath();
      ctx.ellipse(98, 178, 26, 9, 0.35, 0, 7);
      ctx.fill();
      pincel(ctx, bezier([126, 196], [112, 230], [114, 300], [118, 360], 14), 3, CORES.tinta);
      // Pesponto.
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#d9b377';
      for (const pts of [
        bezier([120, 198], [106, 230], [108, 300], [112, 360], 14),
        bezier([64, 244], [80, 250], [92, 250], [104, 246], 8),
        bezier([52, 222], [64, 260], [68, 310], [64, 360], 10),
      ]) {
        linha(ctx, pts);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      // Bolso com botão.
      ctx.beginPath();
      ctx.moveTo(68, 252);
      ctx.lineTo(108, 250);
      ctx.lineTo(107, 266);
      ctx.lineTo(88, 276);
      ctx.lineTo(69, 267);
      ctx.closePath();
      ctx.fillStyle = '#48657d';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = CORES.tinta;
      ctx.stroke();
      for (const [x, y] of [[88, 266], [58, 236], [64, 300]]) {
        ctx.beginPath();
        ctx.arc(x, y, 3.6, 0, 7);
        ctx.fillStyle = '#cfa86a';
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      // Gola.
      ctx.beginPath();
      ctx.moveTo(34, 128);
      ctx.bezierCurveTo(58, 134, 84, 146, 100, 164);
      ctx.lineTo(74, 200);
      ctx.bezierCurveTo(58, 184, 44, 176, 34, 172);
      ctx.closePath();
      ctx.fillStyle = '#5f8099';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#d9b377';
      linha(ctx, bezier([39, 136], [58, 142], [78, 152], [92, 165], 10));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  #rosto(ctx, amb, e) {
    const q = Math.max(e.aberta * 8, e.dentes * 2.5); // quanto o queixo desce
    const gx = amb.olhar[0];
    const gy = amb.olhar[1];
    const vira = gx * 5 * (1 - e.sonho * 0.7);

    contornoDoRosto(ctx, q);
    ctx.fillStyle = P.base;
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = CORES.tinta;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = P.sombra;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(80, -70);
    ctx.lineTo(54, -60);
    ctx.bezierCurveTo(62, 10, 54, 58, 34, 80);
    ctx.quadraticCurveTo(20, 98, 0, 110);
    ctx.lineTo(80, 110);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -84, 66, 26, 0, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(vira, 0);
    rubor(ctx, 43, 38 - e.baixo * 3, 29, P.rubor, (0.28 + e.rubor * 0.78) * (1 - e.palidez * 0.7), e.sonho);
    ctx.restore();
    palidez(ctx, e.palidez, 70);
    // Faixa de pôr do sol no rosto, como na foto.
    if (amb.sol > 0.01) {
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = amb.sol * 0.6;
      ctx.fillStyle = CORES.sol;
      ctx.beginPath();
      ctx.moveTo(-90, -100);
      ctx.lineTo(40, -100);
      ctx.lineTo(26, 120);
      ctx.lineTo(-90, 120);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(vira, gy * 2.5);
    // Nariz.
    pincel(ctx, bezier([-7, 14], [-7, 26], [-11, 34], [-11, 41], 10), 2.2, P.sombra);
    pincel(ctx, bezier([-12, 42], [-10, 49], [-5, 46], [0, 49], 8), 2.6, P.linha);
    pincel(ctx, bezier([0, 49], [5, 46], [10, 49], [12, 42], 8), 2.6, P.linha);
    ctx.globalAlpha = 0.8;
    pincel(ctx, bezier([0, 18], [1, 28], [1, 34], [0, 40], 8), 4.6, P.luz);
    ctx.globalAlpha = 1;
    // Argola.
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = CORES.tinta;
    ctx.beginPath();
    ctx.arc(11.5, 45.5, 4.6, -1.25, 2.35);
    ctx.stroke();
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = '#eef2f5';
    ctx.stroke();

    vinco(ctx, -14, e.brava, P.linha);
    const cilio = 17.5 + amb.cabelo * 5 + this.batida * 5;
    const aberto = 0.93 * e.abertura * this.piscada.aberto * (1 - this.batida * 0.12);
    for (const lado of [-1, 1]) {
      olho(ctx, lado, {
        x: 35,
        y: 4,
        largura: 45,
        alturaCima: 17,
        alturaBaixo: 9,
        cantoDentro: 5,
        cantoFora: -4,
        abertura: aberto * (lado < 0 ? 1 - Math.min(1, e.pisca) : 1),
        sobe: Math.max(e.baixo, lado < 0 ? e.pisca * 0.85 : 0),
        brilho: e.brilho,
        olharX: gx * 7.5,
        olharY: gy * 6,
        raioIris: 12.6,
        iris: ['#8a4e28', '#38190e'],
        pupila: e.pupila,
        coracao: e.coracao,
        sonho: e.sonho,
        febre: e.febre,
        sombra: e.sombra,
        delineado: 6.4,
        gatinho: 13,
        corLinha: P.linha,
        corPalpebra: '#b9694c',
        cilios: { n: 13, comp: cilio, esp: 3.2, baixo: 7 },
      });
      sobrancelha(ctx, lado, {
        x: 36,
        y: -25,
        w: 46,
        arco: 8,
        queda: 2,
        grossura: 7.4,
        cor: '#3a1a16',
        perfil: (u) => Math.min(1, 0.5 + u * 2) * Math.pow(1 - u, 0.6),
        fios: 0,
        subir: lado < 0 ? e.sobPerto : e.sobLonge,
        aflicao: e.aflicao,
        brava: e.brava,
      });
    }
    boca(ctx, {
      x: 0,
      y: 70,
      w: 21.5,
      dir: -1,
      rosto: e,
      cima: 9.5,
      baixo: 12,
      cor: '#d23c40',
      corLinha: '#5e1018',
      luz: '#ffb3a6',
      labio: 2.4,
    });
    ctx.restore();
    if (e.sombra > 0.02) {
      ctx.save();
      contornoDoRosto(ctx, q);
      ctx.clip();
      sombraNaTesta(ctx, e.sombra, 74);
      ctx.restore();
    }
  }

  // Onde o fio é amarrado na mecha da frente, em coordenadas do palco.
  pontoDaMecha(emPe, t = 0) {
    const pontos = this.frente[MECHA_DO_FIO].pontos(t);
    const [x, y] = pontos[emPe ? 12 : 10];
    return [ROSTO.x + x * ROSTO.escala, ROSTO.y + y * ROSTO.escala];
  }
}

// Degradê único da raiz escura até a ponta, em três tons que se alternam.
function tons(ctx) {
  const criar = (cores) => {
    const g = ctx.createLinearGradient(0, -122, 0, 390);
    cores.forEach(([p, c]) => g.addColorStop(p, c));
    return g;
  };
  const base = { traco: 1.7, perfil: PERFIL.longa, alfaContorno: 0.6 };
  return [
    { ...base, preenchimento: criar([[0, '#2a0b0e'], [0.09, '#4f0b12'], [0.22, '#a5111b'], [0.55, '#c71a23'], [1, '#8b0d17']]), contorno: '#4a070d', brilho: '#ff5f48' },
    { ...base, preenchimento: criar([[0, '#220a0c'], [0.1, '#430910'], [0.26, '#8c0e18'], [0.6, '#a81420'], [1, '#6a0a13']]), contorno: '#3a060b', brilho: '#ea4433' },
    { ...base, preenchimento: criar([[0, '#330c10'], [0.09, '#640d15'], [0.2, '#bd1620'], [0.5, '#d92a2a'], [1, '#a5101b']]), contorno: '#560a10', brilho: '#ff8465' },
  ];
}

// As fases vizinhas são parecidas para as ondas correrem juntas, como um cabelo só.
function criarTras(sorte) {
  const m = [];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * 2 - 1;
    const x = u * 104;
    m.push(
      new Mecha({
        chaves: [[u * 40, -112 + Math.abs(u) * 10], [u * 84, -62 + Math.abs(u) * 12], [x, 60], [x * 1.14, 190], [x * 1.2 + (sorte() - 0.5) * 10, 330 + sorte() * 40]],
        largura: 50,
        tom: i % 2,
        onda: 15 + sorte() * 4,
        fase: u * 2.4 + sorte() * 0.7,
        peso: 1 + sorte() * 0.6,
        brilho: 0.55,
        nos: 14,
      }),
    );
  }
  return m.sort((a, b) => Math.abs(a.repouso[4][0]) - Math.abs(b.repouso[4][0]));
}

function criarFrente(sorte) {
  const m = [];
  const n = 6;
  for (let k = n - 1; k >= 0; k--) {
    for (const lado of [-1, 1]) {
      const s = k / (n - 1);
      const r = () => (sorte() - 0.5) * 6;
      m.push(
        new Mecha({
          chaves: [
            [lado * (2 + s * 6), -97 - s * 21],
            [lado * (31 + s * 22), -84 - s * 23],
            [lado * (61 + s * 25), -42 - s * 14],
            [lado * (74 + s * 27), 18 + r()],
            [lado * (80 + s * 36), 104 + r()],
            [lado * (74 + s * 50), 196],
            [lado * (70 + s * 58) + r(), 292 + sorte() * 26 + s * 22],
          ],
          largura: 35 + s * 9,
          tom: [2, 0, 1][(k + (lado > 0 ? 1 : 0)) % 3],
          onda: 14 + sorte() * 4,
          fase: lado * 0.9 + s * 1.5 + sorte() * 0.5,
          peso: 0.8 + sorte() * 0.7,
          nos: 17,
        }),
      );
    }
  }
  return m;
}

function contornoDoRosto(ctx, q) {
  ctx.beginPath();
  ctx.moveTo(-70, -36);
  ctx.bezierCurveTo(-75, 2, -72, 32, -60, 58);
  ctx.bezierCurveTo(-48, 82 + q * 0.6, -20, 104 + q, 0, 106 + q);
  ctx.bezierCurveTo(20, 104 + q, 48, 82 + q * 0.6, 60, 58);
  ctx.bezierCurveTo(72, 32, 75, 2, 70, -36);
  ctx.bezierCurveTo(62, -96, -62, -96, -70, -36);
  ctx.closePath();
}
