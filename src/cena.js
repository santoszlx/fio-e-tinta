// Junta tudo: recebe o estado, avança a animação e desenha as camadas na ordem certa.
import { CORES, FONTES, LETRAS_PADRAO, NOMES_PADRAO } from './config.js';
import { calcularLayout, paraPalco, paraTela } from './layout.js';
import { Estado, fraseDe, nomeDoNivel } from './estado.js';
import { limitar, misturar, seguir, suave } from './matematica.js';
import { comAlfa, retangulo } from './traco.js';
import { Ele } from './personagens/ele.js';
import { Ela } from './personagens/ela.js';
import { Fio, posicaoDoNo } from './fio.js';
import { pintarParede } from './cenario/parede.js';
import { pintarFundoDela, pintarFundoDele, pintarMoldura, vidro } from './cenario/espelho.js';
import { TintaNaParede } from './cenario/tintaNaParede.js';
import { CabeloNaParede } from './cenario/cabeloNaParede.js';
import { Vapor } from './cenario/vapor.js';
import { Cupido, Pombas } from './efeitos/voos.js';
import { Particulas } from './efeitos/particulas.js';
import { Balao } from './efeitos/balao.js';

export class Cena {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.estado = new Estado();
    this.ele = new Ele();
    this.ela = new Ela();
    this.fio = new Fio();
    this.cupido = new Cupido();
    this.pombas = new Pombas();
    this.particulas = new Particulas();
    this.nomes = { ...NOMES_PADRAO };
    this.letras = { ...LETRAS_PADRAO };
    this.baloes = { ele: new Balao('ele'), ela: new Balao('ela') };
    this.t = 0;
    this.vento = 0;
    this.rajada = 0;
    this.lado = 1;
    this.dica = 1;
    this.vaporLigado = false;
    this.calmo = false; // movimento reduzido
    this.batimento = 0;
    this.pulso = 0;
    this.aoBater = null;
    this.cupidoArmado = true;
    this.olhares = {};
    this.dt = 0;
    this.segurando = false; // a pessoa está com o nó na mão
    this.agenda = []; // reações que chegam com atraso: [segundos, função]
  }

  redimensionar(largura, altura, dpr) {
    this.canvas.width = Math.round(largura * dpr);
    this.canvas.height = Math.round(altura * dpr);
    this.dpr = dpr;
    const lay = (this.lay = calcularLayout(largura, altura));
    this.parede = pintarParede(lay, dpr);
    this.molduras = { ele: pintarMoldura(lay.ele, dpr, 'entalhada'), ela: pintarMoldura(lay.ela, dpr, 'lisa') };
    this.fundos = { ele: pintarFundoDele(lay.ele, dpr), ela: pintarFundoDela(lay.ela, dpr) };
    this.tinta = new TintaNaParede(lay, dpr);
    this.cabelo = new CabeloNaParede(lay);
    this.vapor = { ele: new Vapor(lay.ele), ela: new Vapor(lay.ela) };
    this.fio.pronto = false;
    this.baloes.ele.posicionar(lay.emPe);
    this.baloes.ela.posicionar(lay.emPe);
    const de = paraTela(lay.ele, 418, 298);
    const ate = paraTela(lay.ela, ...this.ela.pontoDaMecha(lay.emPe));
    this.trilho = { de, ate, puxaoMax: lay.emPe ? largura * 0.3 : Math.min(lay.ele.h * 0.36, (altura - Math.max(de[1], ate[1])) * 0.62) };
  }

  // Volta ao começo: nó no meio e nada fora do lugar.
  reiniciar() {
    this.estado = new Estado();
    this.cupido = new Cupido();
    this.pombas = new Pombas();
    this.particulas = new Particulas();
    this.ele.humor.fases = [];
    this.ela.humor.fases = [];
    this.agenda = [];
    this.cupidoArmado = true;
    this.rajada = 0;
    this.dica = 1;
    this.dicaVisivel = 1;
    this.lado = 1;
    this.fio.pronto = false;
  }

  get posicaoDoNo() {
    return this.fio.posicao;
  }

  // De quem é o balão que está nesse ponto da tela, se houver.
  balaoEm(x, y) {
    return ['ele', 'ela'].find((quem) => this.baloes[quem].contem(...paraPalco(this.lay[quem], x, y)));
  }

  puxarNo(eixo, puxao, lado) {
    this.estado.mover(eixo, puxao);
    if (puxao > 0.02) this.lado = lado;
    this.dica = 0;
  }

  // Ela bate os cílios e o vento chega nele.
  baterCilios() {
    this.ela.baterCilios();
    this.rajada = 1;
    this.agenda.push([0.45, () => this.ele.humor.gesto('derrete', true)]);
    const [x, y] = paraTela(this.lay.ela, 190, 210);
    const k = this.lay.unidade;
    for (let i = 0; i < 5; i++) {
      this.particulas.soltar('cilio', x + (Math.random() - 0.5) * 90 * k, y, { r: (7 + Math.random() * 4) * k, vx: -(120 + Math.random() * 180) * k, vy: (this.lay.emPe ? 120 : -20) * k * Math.random(), dura: 3.4 });
    }
  }

  soltarCupido() {
    const { ele, ela } = this.estado;
    const alvo = ela <= ele ? 'ela' : 'ele';
    const gosta = alvo === 'ela' ? ela : ele;
    this.pombas.espantar();
    return this.cupido.soltar(alvo, gosta > 0.1);
  }

  provocar() {
    this.ele.humor.gesto('piscadela', true);
  }

  passo(dt) {
    const e = this.estado;
    const k = this.lay.unidade;
    this.t += dt;
    this.dt = dt;
    e.passo(dt);
    this.rajada = Math.max(0, this.rajada - dt * 0.55);
    const brisa = this.calmo ? 0 : Math.sin(this.t * 0.5) * 0.03 + Math.sin(this.t * 1.23) * 0.02;
    const sopro = suave(0, 0.25, this.rajada) * (0.75 + Math.sin(this.t * 13) * 0.2);
    this.vento = seguir(this.vento, brisa - sopro, 8, dt);
    this.dicaVisivel = seguir(this.dicaVisivel ?? 1, this.dica, 4, dt);

    // Coração: acelera com quem está mais apaixonado.
    const amor = Math.max(e.ele, e.ela);
    this.batimento += dt * misturar(0.95, 2.35, amor);
    if (this.batimento >= 1) {
      this.batimento %= 1;
      this.pulso = 1;
      this.aoBater?.(amor);
    }
    this.pulso *= Math.exp(-6 * dt);

    const alvoNo = posicaoDoNo(this.trilho, e.eixo, e.puxao, this.lado);
    this.fio.passo(dt, alvoNo);
    const [nx, ny] = this.fio.posicao;
    const [mx, my] = paraTela(this.lay.ele, ...this.ele.pontoDoFio);
    const d = Math.hypot(nx - mx, ny - my) || 1;
    this.tensao = seguir(this.tensao ?? 0, limitar(Math.abs(e.eixo) * 0.75 + e.puxao), 6, dt);
    const forca = this.tensao;
    this.puxar = [((nx - mx) / d) * forca, ((ny - my) / d) * forca];

    for (const item of this.agenda) item[0] -= dt;
    this.agenda.filter(([falta]) => falta <= 0).forEach(([, reagir]) => reagir());
    this.agenda = this.agenda.filter(([falta]) => falta > 0);
    this.ele.humor.passo(dt, e.ele, e.ela, this.calmo);
    this.ela.humor.passo(dt, e.ela, e.ele, this.calmo);
    this.ambEle = this.#ambiente('ele');
    this.ambEla = this.#ambiente('ela');
    this.ele.saiu.querubim = this.cupido.fora;
    this.ele.saiu.pombas = Math.min(1, this.pombas.fora * 1.4);
    this.ele.passo(dt, this.ambEle);
    this.ela.passo(dt, this.ambEla);
    for (const [quem, outro] of [['ele', 'ela'], ['ela', 'ele']]) {
      this.baloes[quem].passo(dt, { proprio: e[quem], outro: e[outro], letra: this.letras[quem], cabeca: this[quem].humor.rosto.lado * (quem === 'ele' ? 1 : -1), pulso: this.pulso });
    }

    this.cupido.passo(dt, (alvo, ricochete) => {
      const [x, y] = this.#peito(alvo);
      this.particulas.explosao(ricochete ? 'gota' : 'coracao', x, y, ricochete ? 6 : 16, k);
      this[alvo].humor.gesto(ricochete ? 'deboche' : 'flechada', true);
      this.fio.dedilhar(1);
      this.aoAcertar?.(ricochete);
    });
    // Quando os dois puxam, o cupido sai sozinho uma vez.
    if (e.juntos > 0.85 && this.cupidoArmado) this.cupidoArmado = !this.soltarCupido();
    if (e.juntos < 0.4) this.cupidoArmado = true;
    this.pombas.passo(dt, e.ele);
    this.#chuva(dt, e, k);
    this.particulas.passo(dt, this.vento);
    // Pelo botão, embaça tudo. Quando os dois puxam, só as beiradas.
    const nevoa = this.vaporLigado ? 1 : suave(0.55, 1, e.juntos) * 0.9;
    for (const v of [this.vapor.ele, this.vapor.ela]) v.passo(dt, nevoa, this.vaporLigado ? 0 : 1);
  }

  #chuva(dt, e, k) {
    const vez = (valor, ritmo) => Math.random() < dt * suave(0.5, 1, valor) * ritmo;
    for (const quem of ['ele', 'ela']) {
      if (!vez(e[quem], 5)) continue;
      // Sobem pelas beiradas do espelho, para não cobrir o rosto.
      const m = this.lay[quem];
      const x = Math.random() < 0.5 ? misturar(-0.06, 0.14, Math.random()) : misturar(0.86, 1.06, Math.random());
      this.particulas.soltar('coracao', m.x + x * m.w, m.y + m.h * (0.45 + Math.random() * 0.5), { r: (6 + Math.random() * 9) * k, vy: -(40 + Math.random() * 70) * k, dura: 2.6 + Math.random() * 1.6 });
    }
    // A tinta pinga do cotovelo dele.
    if (vez(e.ele, 3)) {
      const [x, y] = paraTela(this.lay.ele, 340 + Math.random() * 70, 545);
      this.particulas.soltar('gota', x, y, { r: (4 + Math.random() * 6) * k, vx: 0, vy: 20 * k, vgiro: 0, peso: 420 * k, dura: 1.5 });
    }
  }

  #ambiente(quem) {
    return {
      t: this.t,
      olhar: this.#olhar(quem),
      vento: this.vento,
      puxar: this.puxar,
      tinta: this.estado.tinta,
      cabelo: this.estado.cabelo,
      sol: suave(0.25, 0.9, this.estado.ela),
      toque: suave(0.55, 1, this.estado.juntos),
    };
  }

  // Para onde os olhos vão: gesto, nó na mão da pessoa, outra pessoa ou o nada.
  #olhar(quem) {
    const { humor } = this[quem];
    const dir = quem === 'ele' ? 1 : -1;
    const { foco } = humor.rosto;
    const outro = this.lay.emPe ? [0.3 * dir, quem === 'ele' ? -0.95 : 0.95] : [0.95 * dir, 0.05];
    let alvo;
    if (humor.olharDoGesto) {
      const [x, y] = humor.olharDoGesto;
      alvo = [x * dir, y];
    } else if (this.segurando) {
      const [cx, cy] = paraTela(this.lay[quem], quem === 'ele' ? 152 : 226, 220);
      const [nx, ny] = this.fio.posicao;
      const d = Math.hypot(nx - cx, ny - cy) || 1;
      const forca = Math.min(1, d / (160 * this.lay.unidade));
      alvo = [((nx - cx) / d) * forca, ((ny - cy) / d) * forca];
    } else {
      const vago = [Math.sin(this.t * 0.37 + dir) * 0.3, Math.sin(this.t * 0.29) * 0.15];
      const quanto = Math.abs(foco);
      const rumo = foco < 0 ? [-outro[0], -Math.abs(outro[1]) * 0.6 - 0.2] : outro;
      alvo = [misturar(vago[0], rumo[0], quanto), misturar(vago[1], rumo[1], quanto)];
    }
    // Apaixonado, sobe os olhos para o lado contrário ao do balão e fica lá.
    if (!humor.olharDoGesto) alvo = [misturar(alvo[0], -this.baloes[quem].lugar.lado, humor.rosto.longe), misturar(alvo[1], -1, humor.rosto.longe)];
    // Olho de verdade chega rápido e para.
    const atual = (this.olhares[quem] ??= [...alvo]);
    atual[0] = seguir(atual[0], alvo[0] + humor.salto[0], 16, this.dt);
    atual[1] = seguir(atual[1], alvo[1] + humor.salto[1], 16, this.dt);
    return [limitar(atual[0], -1.1, 1.1), limitar(atual[1], -1.7, 1.1)];
  }

  #peito(quem) {
    return quem === 'ele' ? paraTela(this.lay.ele, 160, 440) : paraTela(this.lay.ela, 226, 440);
  }

  desenhar() {
    const { ctx, lay, estado: e } = this;
    const { largura: L, altura: A, unidade: k } = lay;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.drawImage(this.parede, 0, 0, L, A);
    this.tinta.desenhar(ctx, e.tinta);
    this.#luz(ctx, L, A);

    this.#espelho('ele', () => this.ele.desenhar(ctx, this.ambEle));
    this.#espelho('ela', () => this.ela.desenhar(ctx, this.ambEla));

    this.cabelo.desenhar(ctx, e.cabelo, this.t, this.vento);
    // A mão dele passa por cima da moldura.
    this.#noPalco('ele', () => this.ele.mao(ctx, this.ambEle));
    this.#placas(ctx);

    this.fio.desenhar(ctx, {
      mao: paraTela(lay.ele, ...this.ele.pontoDoFio),
      mecha: paraTela(lay.ela, ...this.ela.pontoDaMecha(lay.emPe, this.t)),
      ele: e.ele,
      ela: e.ela,
      tensao: this.tensao,
      t: this.t,
      k: k * (lay.emPe ? 0.95 : 1.1),
      pulso: this.pulso * Math.max(e.ele, e.ela, 0.25),
      dica: this.dicaVisivel,
    });

    const meio = lay.emPe ? [L * 0.5, lay.divisa] : [lay.divisa, lay.ele.y + lay.ele.h * 0.42];
    this.pombas.desenhar(ctx, { braco: paraTela(lay.ele, 386, 482), centro: meio, raio: lay.emPe ? [L * 0.42, A * 0.035] : [(lay.ela.x - lay.ele.x - lay.ele.w) * 0.46, A * 0.27], t: this.t, k: lay.emPe ? k * 0.8 : k });
    this.cupido.desenhar(ctx, { braco: paraTela(lay.ele, 306, 476), poleiro: lay.emPe ? [L * 0.52, lay.divisa - 8 * k] : [lay.divisa, lay.ele.y + lay.ele.h * 0.22], destino: this.#peito(this.cupido.alvo ?? 'ela'), t: this.t, k: lay.emPe ? k * 0.72 : k });
    this.particulas.desenhar(ctx);
    // Por cima dos corações, para a letra nunca sumir.
    for (const quem of ['ele', 'ela']) this.#noPalco(quem, () => this.baloes[quem].desenhar(ctx, this.t));
    this.#letreiro(ctx);
  }

  #espelho(quem, personagem) {
    const { ctx } = this;
    const e = this.lay[quem];
    ctx.save();
    ctx.beginPath();
    ctx.rect(e.x, e.y, e.w, e.h);
    ctx.clip();
    ctx.drawImage(this.fundos[quem], e.x, e.y, e.w, e.h);
    this.#noPalco(quem, personagem);
    vidro(ctx, e);
    this.vapor[quem].desenhar(ctx);
    ctx.restore();
    const m = e.moldura;
    ctx.drawImage(this.molduras[quem], e.x - m, e.y - m, e.w + m * 2, e.h + m * 2);
  }

  #noPalco(quem, desenho) {
    const e = this.lay[quem];
    this.ctx.save();
    this.ctx.translate(e.origemX, e.origemY);
    this.ctx.scale(e.escala, e.escala);
    desenho();
    this.ctx.restore();
  }

  // Fim de tarde quando ela se apaixona, noite quando é ele. Juntos, o sol ganha.
  #luz(ctx, L, A) {
    const { ele, ela } = this.estado;
    const sol = suave(0.1, 0.95, ela);
    const noite = suave(0.15, 1, ele) * (1 - sol * 0.75);
    comAlfa(ctx, noite * 0.62, () => {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = CORES.noite;
      ctx.fillRect(0, 0, L, A);
    });
    comAlfa(ctx, sol, () => {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(168,104,92,0.42)';
      ctx.fillRect(0, 0, L, A);
      // Duas folhas de janela projetadas na parede.
      const desloca = misturar(0.35, 0, sol) * L;
      for (const [x0, larg] of [[0.42, 0.3], [0.76, 0.42]]) {
        ctx.beginPath();
        ctx.moveTo(x0 * L + desloca, 0);
        ctx.lineTo((x0 + larg) * L + desloca, 0);
        ctx.lineTo((x0 + larg - 0.38) * L + desloca, A);
        ctx.lineTo((x0 - 0.38) * L + desloca, A);
        ctx.closePath();
        ctx.globalCompositeOperation = 'overlay';
        ctx.fillStyle = 'rgba(255,150,70,0.6)';
        ctx.fill();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = 'rgba(255,172,112,0.75)';
        ctx.fill();
      }
    });
  }

  #placas(ctx) {
    const { lay } = this;
    for (const quem of ['ele', 'ela']) {
      const e = lay[quem];
      const valor = this.estado[quem];
      const tam = Math.max(14, e.moldura * 0.6);
      const nome = this.nomes[quem];
      const nivel = nomeDoNivel(quem, valor);
      ctx.save();
      ctx.font = `600 ${tam}px ${FONTES.gotica}`;
      const wNome = ctx.measureText(nome).width;
      const wNivel = ctx.measureText(nivel).width;
      const folga = tam * 0.75;
      const w = wNome + wNivel + folga * 3.2;
      const h = tam * 1.75;
      // Em pé, o fio passa pelo meio da moldura dela; a placa vai para a direita.
      const x = e.x + e.w * (lay.emPe && quem === 'ela' ? 0.72 : 0.5) - w / 2;
      const y = e.y + e.h + e.moldura / 2 - h / 2;
      ctx.shadowColor = 'rgba(20,12,8,0.5)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;
      retangulo(ctx, x, y, w, h, h * 0.22);
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, quem === 'ele' ? '#f3d991' : '#fffdf5');
      g.addColorStop(1, quem === 'ele' ? '#c5933f' : '#e2dac8');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = Math.max(1.5, tam * 0.1);
      ctx.strokeStyle = CORES.tinta;
      ctx.stroke();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = CORES.tinta;
      ctx.fillText(nome, x + folga, y + h * 0.53);
      ctx.fillStyle = quem === 'ele' ? '#5b1016' : '#a80f1a';
      ctx.fillText(nivel, x + folga * 2.2 + wNome, y + h * 0.53);
      ctx.beginPath();
      ctx.arc(x + folga * 1.6 + wNome, y + h * 0.53, tam * 0.1, 0, 7);
      ctx.fill();
      ctx.restore();
    }
  }

  // Plaquinha de cerâmica com o título e a frase do momento.
  #letreiro(ctx) {
    const { lay } = this;
    const { largura: L, emPe, unidade: k } = lay;
    const frase = fraseDe(this.estado);
    if (frase !== this.frase) {
      this.frase = frase;
      this.fraseAlfa = 0;
      this.aoMudarFrase?.(frase);
    }
    this.fraseAlfa = Math.min(1, this.fraseAlfa + 0.06);
    const tam = emPe ? Math.max(19, 21 * k) : 40 * k;
    const vao = lay.ela.x - lay.ele.x - lay.ele.w - lay.ele.moldura * 2;
    const w = emPe ? Math.min(L * 0.78, 330 * k) : Math.min(vao * 0.86, 330 * k);
    const h = emPe ? tam * 1.75 : tam * 2.25;
    const x = L / 2 - w / 2;
    const y = emPe ? Math.max(4, (lay.ela.y - lay.ela.moldura - h) / 2) : lay.ele.y - lay.ele.moldura;
    ctx.save();
    ctx.shadowColor = 'rgba(20,12,8,0.45)';
    ctx.shadowBlur = 10 * k;
    ctx.shadowOffsetY = 4 * k;
    retangulo(ctx, x, y, w, h, 8 * k);
    ctx.fillStyle = '#f4efe2';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 2.4 * k;
    ctx.strokeStyle = CORES.tinta;
    ctx.stroke();
    ctx.lineWidth = 1 * k;
    retangulo(ctx, x + 5 * k, y + 5 * k, w - 10 * k, h - 10 * k, 5 * k);
    ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${tam}px ${FONTES.gotica}`;
    ctx.textAlign = 'left';
    const partes = [['Fio', CORES.fio], [' e ', '#6b6458'], ['Tinta', CORES.tinta]];
    const total = partes.reduce((s, [p]) => s + ctx.measureText(p).width, 0);
    const tamFrase = emPe ? Math.max(13, tam * 0.62) : tam * 0.5;
    let px;
    let py;
    if (emPe) {
      px = x + 14 * k;
      py = y + h * 0.53;
    } else {
      px = L / 2 - total / 2;
      py = y + h * 0.37;
    }
    for (const [p, cor] of partes) {
      ctx.fillStyle = cor;
      ctx.fillText(p, px, py);
      px += ctx.measureText(p).width;
    }
    ctx.globalAlpha = this.fraseAlfa;
    ctx.fillStyle = '#3a332c';
    ctx.font = `400 ${tamFrase}px ${FONTES.batom}`;
    const texto = this.dicaVisivel > 0.5 ? 'puxe o nó' : frase;
    if (emPe) {
      ctx.textAlign = 'right';
      ctx.fillText(texto, x + w - 13 * k, y + h * 0.54, w - total - 38 * k);
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(texto, L / 2, y + h * 0.75, w - 24 * k);
    }
    ctx.restore();
  }
}
