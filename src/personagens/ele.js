// Ele: cabelo escuro volumoso jogado para o lado, sobrancelha grossa, bigode fino,
// cavanhaque, três pintas na bochecha e o braço fechado de tatuagem.
import { bezier, cotovelo, misturar, sorteio, suave } from '../matematica.js';
import { coracao, pincel, PERFIL } from '../traco.js';
import { Mecha, desenharMecha } from '../cabelo.js';
import { CORES, PELE } from '../config.js';
import { boca, gotaDeSuor, olho, palidez, Piscada, rubor, sobrancelha, sombraNaTesta, vinco } from './rosto.js';
import { Humor } from './humor.js';
import { asa, cruzes, letrasDoOmbro, nuvens, pomba, querubim, raiosEMaos } from './tatuagem.js';

const P = PELE.ele;
const ROSTO = { x: 152, y: 214, escala: 1.12 };
const OMBRO = [286, 420];
const PUNHO = [402, 322];
const OSSO1 = 142;
const OSSO2 = 206;
const BRACO = 1.14; // grossura do braço
const PRETO = '#19181d';

export class Ele {
  constructor(semente = 7) {
    const sorte = sorteio(semente);
    this.piscada = new Piscada(sorte);
    this.mechas = criarCabelo(sorte);
    this.pelos = criarPelos(sorte);
    this.punho = [...PUNHO];
    this.humor = new Humor('ele', sorte);
    this.saiu = { querubim: 0, pombas: 0 }; // 1 = a tatuagem saiu da pele
  }

  passo(dt, amb) {
    const { rosto, velocidade } = this.humor;
    this.piscada.passo(dt * (1 - Math.min(0.85, rosto.tremor))); // quem encara quase não pisca
    // A franja atrasa quando a cabeça se mexe.
    const puxa = -(velocidade.lado + velocidade.giro * 60) * 5;
    for (const m of this.mechas) m.passo(dt, amb.vento * 620 + puxa, Math.abs(amb.vento) * -260 - velocidade.alto * 4);
    const alvo = [PUNHO[0] + amb.puxar[0] * 13, PUNHO[1] + amb.puxar[1] * 13 + Math.sin(amb.t * 1.3) * 1.6 - rosto.ombro * 5];
    this.punho[0] += (alvo[0] - this.punho[0]) * (1 - Math.exp(-9 * dt));
    this.punho[1] += (alvo[1] - this.punho[1]) * (1 - Math.exp(-9 * dt));
  }

  desenhar(ctx, amb) {
    const e = this.humor.rosto;
    const respiro = Math.sin(amb.t * 1.6) * 1.4;
    const treme = e.tremor * Math.sin(amb.t * 46) * 0.9;
    ctx.save();
    ctx.translate(ROSTO.x, ROSTO.y + respiro);
    ctx.scale(ROSTO.escala, ROSTO.escala);
    ctx.save();
    ctx.translate(0, -e.ombro * 8);
    this.#tronco(ctx, amb);
    ctx.restore();
    ctx.save();
    ctx.translate(e.lado + treme, 112 + e.alto);
    ctx.rotate(e.giro + Math.sin(amb.t * 0.8) * 0.012);
    const zoom = 1 + e.perto * 0.04;
    ctx.scale(zoom, zoom);
    ctx.translate(0, -112);
    this.#cabeca(ctx, amb, e);
    ctx.restore();
    ctx.restore();
    this.braco(ctx, amb);
  }

  #tronco(ctx, amb) {
    ctx.beginPath();
    ctx.moveTo(-34, 72);
    ctx.lineTo(-37, 122);
    ctx.bezierCurveTo(-54, 146, -104, 150, -134, 176);
    ctx.bezierCurveTo(-154, 200, -158, 260, -162, 340);
    ctx.lineTo(118, 340);
    ctx.lineTo(124, 176);
    ctx.bezierCurveTo(100, 150, 54, 146, 37, 122);
    ctx.lineTo(34, 72);
    ctx.closePath();
    ctx.fillStyle = P.base;
    ctx.fill();
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = CORES.tinta;
    ctx.stroke();
    // Sombra do queixo e músculos do pescoço.
    ctx.fillStyle = P.sombra;
    ctx.beginPath();
    ctx.moveTo(-34, 84);
    ctx.quadraticCurveTo(-30, 126, 6, 138);
    ctx.quadraticCurveTo(28, 124, 35, 84);
    ctx.closePath();
    ctx.fill();
    pincel(ctx, bezier([-24, 116], [-18, 140], [-10, 152], [-4, 160], 10), 3, P.linha);
    pincel(ctx, bezier([26, 116], [22, 138], [14, 150], [8, 160], 10), 3, P.linha);
    pincel(ctx, bezier([-14, 164], [-40, 154], [-70, 158], [-98, 164], 12), 3.4, P.linha);
    pincel(ctx, bezier([14, 164], [40, 154], [66, 158], [92, 162], 12), 3.4, P.linha);
    // Regata preta.
    ctx.beginPath();
    ctx.moveTo(-88, 154);
    ctx.lineTo(-58, 147);
    ctx.bezierCurveTo(-52, 190, -28, 212, 0, 213);
    ctx.bezierCurveTo(28, 212, 52, 190, 58, 147);
    ctx.lineTo(86, 153);
    ctx.bezierCurveTo(86, 196, 92, 220, 112, 236);
    ctx.lineTo(112, 345);
    ctx.lineTo(-128, 345);
    ctx.lineTo(-122, 240);
    ctx.bezierCurveTo(-96, 220, -88, 196, -88, 154);
    ctx.closePath();
    ctx.fillStyle = PRETO;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.globalAlpha = 0.5;
    pincel(ctx, bezier([-78, 170], [-72, 214], [-40, 240], [-6, 244], 14), 3, '#474a58');
    pincel(ctx, bezier([78, 170], [72, 214], [44, 238], [14, 244], 14), 3, '#474a58');
    pincel(ctx, bezier([-100, 250], [-70, 262], [-60, 290], [-64, 330], 12), 4, '#3a3d4a');
    pincel(ctx, bezier([92, 246], [66, 258], [52, 288], [50, 330], 12), 4, '#3a3d4a');
    ctx.globalAlpha = 1;
    // Quando ele perde a cabeça, aparece uma tatuagem nova no peito.
    const nova = suave(0.7, 1, amb.tinta);
    if (nova > 0) {
      ctx.save();
      ctx.globalAlpha = 0.9 * nova;
      ctx.translate(0, 187);
      ctx.fillStyle = 'rgba(200,20,31,0.75)';
      coracao(ctx, 0, 0, 14 * nova);
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#25242b';
      ctx.stroke();
      for (const lado of [-1, 1]) {
        pincel(ctx, bezier([lado * 17, 0], [lado * 26, -9], [lado * 34, -3], [lado * 42, -8], 8), 2.6, '#25242b', PERFIL.afina);
        pincel(ctx, bezier([lado * 16, 5], [lado * 25, 0], [lado * 30, 5], [lado * 36, 2], 8), 2.2, '#25242b', PERFIL.afina);
      }
      ctx.restore();
    }
  }

  #cabeca(ctx, amb, e) {
    const q = Math.max(e.aberta * 9, e.dentes * 2.5); // quanto o queixo desce
    const gx = amb.olhar[0];
    const gy = amb.olhar[1];
    const vira = gx * 5 * (1 - e.sonho * 0.7); // o rosto acompanha o olhar um pouco

    // Orelhas.
    for (const lado of [-1, 1]) {
      ctx.save();
      ctx.translate(lado * 72 - vira * 0.4, 14);
      ctx.scale(lado, 1);
      ctx.beginPath();
      ctx.moveTo(-6, -20);
      ctx.bezierCurveTo(10, -32, 21, -16, 15, 2);
      ctx.bezierCurveTo(12, 14, 8, 26, -4, 24);
      ctx.closePath();
      ctx.fillStyle = P.base;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = CORES.tinta;
      ctx.stroke();
      if (e.rubor > 0.5) {
        ctx.globalAlpha = (e.rubor - 0.5) * 0.7;
        ctx.fillStyle = P.rubor;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      pincel(ctx, bezier([0, -14], [11, -20], [12, -4], [5, 10], 10), 2.6, P.linha);
      ctx.restore();
    }

    // Rosto.
    contornoDoRosto(ctx, q);
    ctx.fillStyle = P.base;
    ctx.fill();
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = CORES.tinta;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    // Sombra lateral e sombra da franja.
    ctx.fillStyle = P.sombra;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(-80, -60);
    ctx.lineTo(-54, -60);
    ctx.bezierCurveTo(-64, 0, -60, 50, -46, 74);
    ctx.quadraticCurveTo(-34, 98, -10, 122);
    ctx.lineTo(-80, 122);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(vira, -56, 82, 22, -0.05, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(vira, 0);
    rubor(ctx, 46, 38 - e.baixo * 3, 27 + e.sonho * 3, P.rubor, 0.14 + e.rubor * 0.84, e.sonho);
    ctx.restore();
    palidez(ctx, e.palidez, 72);
    ctx.restore();

    ctx.save();
    ctx.translate(vira, gy * 2.5);
    this.#barba(ctx, e, q);
    vinco(ctx, -13, e.brava, P.linha);

    // Nariz.
    pincel(ctx, bezier([-9, 4], [-10, 22], [-16, 36], [-17, 44], 12), 3, P.sombra);
    pincel(ctx, bezier([-17, 44], [-15, 53], [-7, 50], [-1, 54], 10), 3.2, P.linha);
    pincel(ctx, bezier([-1, 54], [7, 51], [14, 53], [16, 44], 10), 3.2, P.linha);
    pincel(ctx, bezier([16, 44], [16, 40], [14, 37], [12, 36], 6), 2.2, P.linha);
    ctx.globalAlpha = 0.7;
    pincel(ctx, bezier([2, 10], [4, 22], [4, 32], [2, 40], 8), 5, P.luz);
    ctx.globalAlpha = 1;

    // Três pintas na bochecha.
    ctx.fillStyle = '#7a4632';
    for (const [x, y, r] of [[-43, 43, 2], [-46, 57, 1.5], [-38, 70, 1.4]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    }

    for (const lado of [-1, 1]) {
      olho(ctx, lado, {
        x: 36,
        y: 6,
        largura: 41,
        alturaCima: 13,
        alturaBaixo: 7.5,
        cantoDentro: 3,
        cantoFora: 1.5,
        abertura: misturar(0.8, 1, e.sonho) * e.abertura * this.piscada.aberto * (lado > 0 ? 1 - Math.min(1, e.pisca) : 1),
        sobe: Math.max(e.baixo, lado > 0 ? e.pisca * 0.85 : 0),
        brilho: e.brilho,
        olharX: gx * 7.5,
        olharY: gy * 5 + 0.5,
        raioIris: 10.6,
        iris: ['#6e4527', '#2c170f'],
        pupila: e.pupila,
        coracao: e.coracao,
        sonho: e.sonho,
        febre: e.febre,
        sombra: e.sombra,
        delineado: 3.6,
        corLinha: P.linha,
        corPalpebra: '#deaa8c',
        cilios: { n: 3, comp: 3.6, esp: 1.8, baixo: 0 },
      });
      sobrancelha(ctx, lado, {
        x: 38,
        y: -20,
        w: 47,
        arco: 7,
        queda: 5,
        grossura: 11.5,
        cor: PRETO,
        perfil: (u) => Math.min(1, 0.6 + u * 1.6) * Math.pow(1 - u, 0.42),
        fios: 9,
        subir: lado > 0 ? e.sobPerto : e.sobLonge,
        aflicao: e.aflicao,
        brava: e.brava,
      });
    }
    ctx.restore();
    if (e.sombra > 0.02) {
      ctx.save();
      contornoDoRosto(ctx, q);
      ctx.clip();
      sombraNaTesta(ctx, e.sombra, 74);
      ctx.restore();
    }

    this.#cabelo(ctx, amb);
    gotaDeSuor(ctx, -70, -20 + ((amb.t * 14) % 22), 7, e.suor * 0.95);
    gotaDeSuor(ctx, 66, -34 + ((amb.t * 11 + 9) % 24), 5.5, (e.suor - 0.6) * 2);
  }

  // Bigode e cavanhaque são feitos fio a fio e acompanham cada canto da boca.
  #barba(ctx, e, desce) {
    const { esquerda, direita } = boca(ctx, { x: 0, y: 75, w: 22, cima: 5.6, baixo: 7.4, dir: 1, rosto: e, cor: '#cf7a6c', corLinha: '#5d2622', luz: '#f1b3a4' });

    ctx.lineCap = 'round';
    ctx.strokeStyle = PRETO;
    ctx.fillStyle = 'rgba(25,24,29,0.62)';
    const sobe = Math.max(0, e.sorriso) * 1.6 + e.bico * 1.5;
    const pontas = { [-1]: esquerda, 1: direita };
    for (const lado of [-1, 1]) {
      const [cx, cy] = pontas[lado];
      const fimX = cx + lado * 9;
      const topo = bezier([lado * 1.8, 62.5 - sobe], [lado * 11, 57.5 - sobe], [cx + lado * 1.5, cy - 11], [fimX, cy + 3], 14);
      ctx.beginPath();
      ctx.moveTo(lado * 1.8, 63 - sobe);
      topo.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.bezierCurveTo(cx + lado * 2, cy - 4, lado * 13, 68.5 - sobe, lado * 1.8, 68 - sobe);
      ctx.closePath();
      ctx.fill();
    }
    for (const f of this.pelos.bigode) {
      const [cx, cy] = pontas[f.lado];
      const x = misturar(f.lado * 2, cx + f.lado * 8, f.u);
      const y = misturar(63 - sobe, cy, Math.pow(f.u, 1.9)) - Math.sin(f.u * Math.PI) * 2.5 + f.dy;
      ctx.lineWidth = f.esp;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + f.lado * 2.5, y + 2, x + f.lado * misturar(3, 5, f.u), y + f.comp);
      ctx.stroke();
    }

    // Cavanhaque: meia-lua embaixo do queixo.
    ctx.fillStyle = 'rgba(25,24,29,0.66)';
    ctx.beginPath();
    ctx.moveTo(-31, 98 + desce);
    ctx.bezierCurveTo(-20, 105 + desce, -9, 99 + desce, 0, 99.5 + desce);
    ctx.bezierCurveTo(9, 99 + desce, 20, 105 + desce, 31, 98 + desce);
    ctx.bezierCurveTo(26, 114 + desce, 14, 123 + desce, 0, 124 + desce);
    ctx.bezierCurveTo(-14, 123 + desce, -26, 114 + desce, -31, 98 + desce);
    ctx.fill();
    for (const f of this.pelos.cavanhaque) {
      ctx.lineWidth = f.esp;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y + desce);
      ctx.quadraticCurveTo(f.x * 1.04, f.y + desce + f.comp * 0.6, f.x * 0.93, f.y + desce + f.comp);
      ctx.stroke();
    }
  }

  #cabelo(ctx, amb) {
    // Laterais curtas.
    for (const lado of [-1, 1]) {
      ctx.fillStyle = PRETO;
      ctx.beginPath();
      ctx.moveTo(lado * 56, -62);
      ctx.bezierCurveTo(lado * 80, -56, lado * 81, -24, lado * 73, 6);
      ctx.quadraticCurveTo(lado * 66, -8, lado * 63, -34);
      ctx.closePath();
      ctx.fill();
    }
    // Massa principal; as mechas por cima quebram o contorno.
    ctx.fillStyle = PRETO;
    ctx.beginPath();
    ctx.moveTo(-74, -20);
    ctx.bezierCurveTo(-92, -50, -84, -96, -48, -112);
    ctx.bezierCurveTo(-22, -126, 34, -126, 58, -106);
    ctx.bezierCurveTo(86, -90, 88, -46, 75, -18);
    ctx.bezierCurveTo(66, -36, 44, -50, 14, -56);
    ctx.bezierCurveTo(-6, -58, -20, -64, -28, -70);
    ctx.bezierCurveTo(-46, -58, -64, -44, -74, -20);
    ctx.closePath();
    ctx.fill();
    const base = { contorno: '#08080b', traco: 1.5, alfaContorno: 0.9 };
    const estilos = [
      { ...base, preenchimento: '#1b1b21', brilho: '#66788a' },
      { ...base, preenchimento: '#24252d', brilho: '#8b9dae' },
      { ...base, preenchimento: '#131318', brilho: '#4c5b6a' },
    ];
    for (const m of this.mechas) desenharMecha(ctx, m.pontos(amb.t), m.largura, estilos[m.tom], m.brilho);
  }

  // O braço fica por cima de tudo porque a mão atravessa a moldura.
  braco(ctx, amb) {
    const punho = this.punho;
    const ombro = [OMBRO[0], OMBRO[1] - this.humor.rosto.ombro * 9];
    const cot = cotovelo(ombro, punho, OSSO1, OSSO2, 1);
    this.#bracoDeCima(ctx, ombro, cot);
    this.#antebraco(ctx, cot, punho, amb);
    this.mao(ctx, amb);
  }

  #bracoDeCima(ctx, ombro, cot) {
    const ang = Math.atan2(-(cot[0] - ombro[0]), cot[1] - ombro[1]);
    ctx.save();
    ctx.translate(ombro[0], ombro[1]);
    ctx.rotate(ang);
    ctx.scale(BRACO, 1);
    ctx.beginPath();
    ctx.moveTo(-34, 150);
    ctx.bezierCurveTo(-40, 100, -42, 60, -40, 22);
    ctx.bezierCurveTo(-38, -14, -18, -36, 8, -36);
    ctx.bezierCurveTo(38, -34, 50, -4, 48, 30);
    ctx.bezierCurveTo(47, 70, 38, 110, 36, 150);
    ctx.closePath();
    ctx.fillStyle = P.base;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = P.sombra;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(-46, -20);
    ctx.bezierCurveTo(-24, 20, -26, 90, -14, 160);
    ctx.lineTo(-50, 160);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.96;
    ctx.rotate(-ang * 0.55);
    ctx.save();
    ctx.translate(2, 2);
    ctx.scale(1.15, 1.3);
    letrasDoOmbro(ctx);
    ctx.restore();
    ctx.globalAlpha = 0.96 * (1 - this.saiu.querubim * 0.86);
    ctx.save();
    ctx.translate(3, 62);
    ctx.scale(1.16, 1.32);
    querubim(ctx);
    ctx.restore();
    ctx.globalAlpha = 0.96;
    asa(ctx, 30, 118, 1.15, 1.1, 7);
    ctx.restore();
    this.#contorno(ctx);
    ctx.restore();
  }

  #antebraco(ctx, cot, punho, amb) {
    const ang = Math.atan2(punho[0] - cot[0], -(punho[1] - cot[1]));
    ctx.save();
    ctx.translate(cot[0], cot[1]);
    ctx.rotate(ang);
    ctx.scale(BRACO, 1);
    ctx.beginPath();
    ctx.moveTo(-31, 14);
    ctx.bezierCurveTo(-42, -40, -36, -90, -21, -OSSO2);
    ctx.lineTo(20, -OSSO2);
    ctx.bezierCurveTo(31, -100, 40, -52, 33, 12);
    ctx.quadraticCurveTo(4, 36, -31, 14);
    ctx.closePath();
    ctx.fillStyle = P.base;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = P.sombra;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(-24, -OSSO2);
    ctx.bezierCurveTo(-20, -110, -26, -50, -10, 40);
    ctx.lineTo(-50, 40);
    ctx.lineTo(-50, -OSSO2);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.96;
    ctx.save();
    ctx.translate(0, -OSSO2 + 32);
    cruzes(ctx);
    ctx.restore();
    ctx.save();
    ctx.translate(-1, -116);
    ctx.scale(1.08, 1.22);
    raiosEMaos(ctx, amb.toque, misturar(5, 0.5, amb.toque));
    ctx.restore();
    ctx.globalAlpha = 0.96 * (1 - this.saiu.pombas * 0.86);
    ctx.save();
    ctx.translate(0, -44);
    ctx.scale(0.9, 1.02);
    pomba(ctx, 0.62);
    ctx.restore();
    ctx.globalAlpha = 0.96;
    ctx.save();
    ctx.translate(0, 4);
    nuvens(ctx, 80);
    ctx.restore();
    ctx.restore();
    this.#contorno(ctx);
    ctx.restore();
  }

  #contorno(ctx) {
    ctx.lineWidth = 3.4;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = CORES.tinta;
    ctx.stroke();
  }

  // Punho fechado segurando o fio.
  mao(ctx, amb) {
    const [x, y] = this.punho;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.1 + amb.puxar[0] * 0.08);
    ctx.lineWidth = 3;
    ctx.strokeStyle = CORES.tinta;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, 5);
    ctx.bezierCurveTo(-27, -8, -30, -22, -27, -38);
    ctx.lineTo(27, -38);
    ctx.bezierCurveTo(30, -20, 25, -6, 20, 5);
    ctx.closePath();
    ctx.fillStyle = P.base;
    ctx.fill();
    ctx.stroke();
    const dedos = [[-21, -56, 13, 34], [-7.5, -61, 14, 40], [7, -59, 13.5, 38], [20, -52, 12, 32]];
    for (const [dx, dy, w, h] of dedos) {
      ctx.beginPath();
      ctx.roundRect(dx - w / 2, dy, w, h, 6.5);
      ctx.fillStyle = P.base;
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 0.8;
      pincel(ctx, bezier([dx - w * 0.28, dy + h * 0.44], [dx - 2, dy + h * 0.5], [dx + 2, dy + h * 0.5], [dx + w * 0.28, dy + h * 0.44], 6), 2, P.linha);
      ctx.globalAlpha = 1;
    }
    // Polegar por cima dos dedos.
    ctx.beginPath();
    ctx.moveTo(-27, -10);
    ctx.bezierCurveTo(-31, -24, -24, -32, -13, -31);
    ctx.bezierCurveTo(-2, -31, 8, -30, 14, -27);
    ctx.bezierCurveTo(21, -23, 18, -13, 9, -14);
    ctx.bezierCurveTo(0, -15, -6, -14, -10, -8);
    ctx.quadraticCurveTo(-16, -2, -22, 0);
    ctx.fillStyle = P.base;
    ctx.fill();
    ctx.stroke();
    pincel(ctx, bezier([5, -26], [11, -26], [15, -23], [13, -19], 6), 2, P.luz);
    ctx.restore();
  }

  // De onde o fio sai, em coordenadas do palco.
  get pontoDoFio() {
    return [this.punho[0] + 14, this.punho[1] - 24];
  }
}

// Risca à esquerda: a parte maior cai para a direita sobre a testa, a menor cobre a têmpora.
function criarCabelo(sorte) {
  const m = [];
  const add = (chaves, largura, tom, brilho = 1, peso = 0.8) =>
    m.push(new Mecha({ chaves, largura, tom, onda: 2.4, fase: sorte() * 6, peso, nos: 12, brilho }));
  // Pontas que saem do contorno, dos dois lados.
  add([[-40, -104], [-74, -100], [-92, -74], [-98, -52]], 15, 2, 0.4, 1.3);
  add([[-58, -84], [-84, -70], [-92, -44], [-88, -22]], 17, 0, 0.6, 1.3);
  add([[-62, -66], [-82, -48], [-86, -22], [-79, -2]], 15, 2, 0.5, 1.2);
  add([[44, -108], [76, -100], [92, -74], [96, -50]], 16, 2, 0.4, 1.3);
  add([[60, -88], [84, -72], [90, -44], [85, -20]], 17, 0, 0.6, 1.3);
  add([[62, -66], [80, -48], [84, -22], [77, 0]], 15, 2, 0.5, 1.2);
  // Topo.
  add([[-22, -112], [-46, -122], [-72, -104], [-84, -70]], 24, 0, 0.7);
  add([[-14, -116], [18, -130], [56, -118], [82, -78]], 26, 0, 0.8);
  add([[-18, -114], [6, -128], [42, -122], [70, -94]], 20, 1, 0.8);
  // Lado menor.
  add([[-23, -110], [-50, -108], [-72, -78], [-78, -36]], 23, 1, 0.9);
  add([[-24, -104], [-46, -98], [-64, -70], [-73, -26]], 20, 0, 1);
  add([[-25, -98], [-42, -88], [-55, -64], [-66, -30]], 17, 1, 0.9, 1);
  add([[-26, -92], [-37, -80], [-47, -62], [-60, -42]], 13, 2, 0.7, 1.1);
  // Franja, da de trás para a da frente. As pontas viram para cima, como na foto.
  add([[-16, -116], [20, -120], [60, -96], [79, -40]], 27, 0, 1);
  add([[-18, -113], [16, -114], [54, -86], [77, -26]], 25, 1, 1);
  add([[-20, -110], [10, -106], [46, -76], [72, -28]], 24, 0, 1);
  add([[-21, -106], [4, -97], [36, -66], [66, -33]], 23, 1, 1, 0.9);
  add([[-22, -102], [-2, -88], [24, -57], [57, -36]], 21, 0, 1, 0.9);
  add([[-23, -98], [-8, -80], [12, -52], [45, -38]], 19, 1, 1, 1);
  add([[-24, -94], [-14, -74], [2, -50], [30, -41]], 16, 0, 0.9, 1);
  add([[-25, -90], [-20, -72], [-8, -52], [14, -45]], 12, 2, 0.8, 1.1);
  // Pontinhas da franja que caem na testa.
  add([[-8, -72], [4, -58], [16, -47], [32, -44]], 9, 2, 0.5, 1.2);
  add([[8, -70], [24, -54], [38, -42], [54, -40]], 10, 0, 0.6, 1.2);
  add([[-30, -84], [-38, -66], [-42, -52], [-54, -40]], 10, 0, 0.5, 1.2);
  // Fios soltos no alto.
  add([[-10, -120], [6, -134], [28, -136], [46, -128]], 6, 0, 0, 1.5);
  add([[-28, -116], [-48, -130], [-68, -124], [-82, -110]], 6, 0, 0, 1.5);
  add([[20, -124], [44, -132], [66, -122], [78, -106]], 6, 0, 0, 1.5);
  return m;
}

function criarPelos(sorte) {
  const bigode = [];
  for (let i = 0; i < 64; i++) {
    bigode.push({ lado: i % 2 ? 1 : -1, u: Math.pow(sorte(), 0.85), dy: (sorte() - 0.5) * 2.6, comp: 3 + sorte() * 3, esp: 0.9 + sorte() * 0.7 });
  }
  const cavanhaque = [];
  for (let i = 0; i < 74; i++) {
    const x = (sorte() * 2 - 1) * 28;
    const queda = Math.abs(x) / 28;
    cavanhaque.push({ x, y: 100 + sorte() * 14 * (1 - queda * 0.75), comp: misturar(11, 5, queda) * (0.7 + sorte() * 0.5), esp: 0.9 + sorte() * 0.9 });
  }
  return { bigode, cavanhaque };
}

function contornoDoRosto(ctx, q) {
  ctx.beginPath();
  ctx.moveTo(-71, -44);
  ctx.bezierCurveTo(-74, -6, -71, 34, -63, 60);
  ctx.bezierCurveTo(-56, 82 + q * 0.5, -34, 107 + q, -17, 117 + q);
  ctx.bezierCurveTo(-8, 121 + q, 8, 121 + q, 17, 117 + q);
  ctx.bezierCurveTo(34, 107 + q, 56, 82 + q * 0.5, 63, 60);
  ctx.bezierCurveTo(71, 34, 74, -6, 71, -44);
  ctx.bezierCurveTo(62, -102, -62, -102, -71, -44);
  ctx.closePath();
}
