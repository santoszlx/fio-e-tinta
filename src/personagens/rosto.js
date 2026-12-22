// Partes do rosto que os dois usam: olho, cílios, sobrancelha, boca e rubor.
// Coordenadas: (0,0) fica entre os olhos, x para a direita, y para baixo.
import { bezier, limitar, misturar, misturarCor, suave } from '../matematica.js';
import { coracao, fita, pincel, PERFIL } from '../traco.js';
import { CORES } from '../config.js';

// Íris do amor: rosa no começo, vermelha na febre. Do centro para a borda.
const IRIS_AMOR = [['#d2659f', '#e0566a'], ['#a8327c', '#c3284c'], ['#4a1038', '#5a0c1c']];

// sonho: 0 é o olho de sempre, 1 é o olho grande e redondo de quem está apaixonado.
export function olho(ctx, lado, medidas) {
  const sonho = limitar(medidas.sonho ?? 0);
  const o = {
    ...medidas,
    alturaCima: misturar(medidas.alturaCima, 21, sonho),
    alturaBaixo: misturar(medidas.alturaBaixo, 14, sonho),
    raioIris: misturar(medidas.raioIris, 14.6, sonho),
    delineado: Math.max(medidas.delineado, 5 * sonho),
  };
  const febre = limitar(o.febre ?? 0);
  const cores = [o.iris[0], o.iris[1], CORES.tinta].map((c, i) => misturarCor(c, misturarCor(...IRIS_AMOR[i], febre), sonho));
  ctx.save();
  ctx.translate(lado * o.x, o.y);
  ctx.scale(lado, 1); // daqui em diante, +x é sempre o canto de fora
  const w = o.largura / 2;
  const dentroP = [-w, o.cantoDentro ?? 3];
  const foraP = [w, o.cantoFora ?? -3];
  // sobe: a pálpebra de baixo sobe com o sorriso. Fechado assim, o olho vira um arco feliz.
  const sobe = limitar(o.sobe ?? 0);
  const encontro = misturar(-o.alturaBaixo * 0.85, o.alturaCima * 0.62, sobe);
  const h = misturar(encontro, o.alturaCima, limitar(o.abertura, 0, 1.45));
  const b = misturar(o.alturaBaixo, -o.alturaCima * 0.4, sobe * 0.9);
  const redondo = misturar(0.5, 0.92, sonho); // quanto o contorno abre antes de subir
  const cima = bezier(dentroP, [-w * redondo, -h * 1.3], [w * redondo, -h * 1.42], foraP, 18);
  const baixo = bezier(foraP, [w * (redondo + 0.05), b * 1.3], [-w * redondo, b * 1.25], dentroP, 14);

  // Sombra da pálpebra.
  const vinco = bezier([-w * 0.95, -h * 0.35 - 3], [-w * 0.5, -h * 1.3 - 9], [w * 0.55, -h * 1.42 - 9], [w * 1.12, -6 - h * 0.1], 14);
  ctx.beginPath();
  vinco.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  [...cima].reverse().forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = o.corPalpebra;
  ctx.globalAlpha = 1 - sonho * 0.75;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Globo e íris.
  if (o.abertura > 0.06) {
    ctx.save();
    ctx.beginPath();
    cima.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    baixo.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = '#fbf4ea';
    ctx.fill();
    ctx.clip();
    const ix = o.olharX * lado;
    const iy = o.olharY - 1.5;
    const r = o.raioIris;
    const g = ctx.createRadialGradient(ix, iy + r * 0.35, r * 0.1, ix, iy, r);
    g.addColorStop(0, cores[0]);
    g.addColorStop(misturar(0.72, 0.8, sonho), cores[1]);
    g.addColorStop(1, cores[2]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ix, iy, r, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#0d0a0c';
    ctx.beginPath();
    ctx.arc(ix, iy, r * 0.42 * o.pupila * (1 - o.coracao), 0, 7);
    ctx.fill();
    if (o.coracao > 0.02) {
      ctx.fillStyle = '#ff3b3f';
      coracao(ctx, ix, iy + 0.5, r * 0.78 * o.coracao);
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = CORES.fioEscuro;
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ix - lado * r * 0.36, iy - r * 0.4, r * 0.25, 0, 7);
    ctx.arc(ix + lado * r * 0.36, iy + r * 0.4, r * (0.11 + 0.1 * (o.brilho ?? 0)), 0, 7);
    ctx.fill();
    if (sonho > 0.05) {
      ctx.beginPath();
      ctx.arc(ix + lado * r * 0.12, iy + r * 0.52, r * 0.075 * sonho, 0, 7);
      ctx.fill();
    }
    if (o.brilho > 0.3 && o.coracao < 0.5) estrela(ctx, ix - lado * r * 0.34, iy - r * 0.4, r * 0.62 * o.brilho);
    // Sombra que a pálpebra faz no olho.
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#5a2f2c';
    fita(ctx, cima.map(([x, y]) => [x, y + 2.5]), 7);
    ctx.fill();
    ctx.restore();
  }

  pincel(ctx, baixo, o.linhaBaixo ?? 1.6, o.corLinha, PERFIL.folha);
  if (sobe > 0.25) {
    // Bochecha empurrando o olho.
    ctx.globalAlpha = Math.min(1, (sobe - 0.25) * 1.6) * 0.75;
    pincel(ctx, bezier([-w * 0.7, b * 0.6 + 9], [-w * 0.3, b + 12], [w * 0.3, b + 12], [w * 0.8, b * 0.5 + 7], 10), 2, o.corLinha);
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 1 - sonho * 0.85;
  pincel(ctx, vinco, 1.8, o.corLinha, PERFIL.folha);
  ctx.globalAlpha = 1;
  olheira(ctx, w, b, limitar(o.sombra ?? 0), o.corLinha);
  pincel(ctx, cima, o.delineado, CORES.tinta, (u) => 0.35 + 0.65 * Math.pow(u, 0.8));
  if (o.gatinho) {
    ctx.fillStyle = CORES.tinta;
    ctx.beginPath();
    ctx.moveTo(w * 0.62, foraP[1] - 5 - h * 0.25);
    ctx.quadraticCurveTo(w * 1.05, foraP[1] - 3, w + o.gatinho, foraP[1] - o.gatinho * 0.72);
    ctx.quadraticCurveTo(w * 1.12, foraP[1] + 2, w * 0.86, foraP[1] + 2.5);
    ctx.closePath();
    ctx.fill();
  }

  cilios(ctx, cima, baixo, o);
  ctx.restore();
}

// Riscos curtos embaixo do olho de quem não dorme.
function olheira(ctx, w, b, forca, cor) {
  if (forca < 0.02) return;
  const g = ctx.createRadialGradient(0, b + 3, 2, 0, b + 3, w * 1.1);
  g.addColorStop(0, 'rgba(58,34,58,0.5)');
  g.addColorStop(1, 'rgba(58,34,58,0)');
  ctx.save();
  ctx.globalAlpha = forca;
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, b + 4, w, 9, 0, 0, 7);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = forca * 0.8;
  pincel(ctx, bezier([-w * 0.62, b + 3], [-w * 0.2, b + 7.5], [w * 0.3, b + 7], [w * 0.72, b + 1.5], 10), 1.7, cor);
  pincel(ctx, bezier([-w * 0.3, b + 8], [0, b + 10.5], [w * 0.25, b + 10], [w * 0.5, b + 7], 10), 1.5, cor);
  ctx.globalAlpha = 1;
}

function estrela(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const d = i % 2 ? r * 0.28 : r;
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.fill();
}

// Cada cílio é um traço curvo próprio. Ao fechar o olho, eles giram para baixo.
function cilios(ctx, cima, baixo, o) {
  const giro = Math.max(suave(0.02, 0.6, o.abertura), limitar(o.sobe ?? 0) * 0.75);
  const n = o.cilios.n;
  for (let i = 0; i < n; i++) {
    const u = misturar(0.1, 0.99, i / (n - 1));
    const p = cima[Math.round(u * (cima.length - 1))];
    const paraCima = misturar(-1.95, -0.42, Math.pow(u, 0.9));
    const paraBaixo = misturar(1.95, 0.5, u);
    const ang = misturar(paraBaixo, paraCima, giro);
    const comp = o.cilios.comp * misturar(0.55, 1.12, Math.pow(u, 0.8)) * (i % 2 ? 0.84 : 1);
    const curva = misturar(-0.35, 0.5, giro);
    const meio = [p[0] + Math.cos(ang) * comp * 0.55, p[1] + Math.sin(ang) * comp * 0.55];
    const fim = [meio[0] + Math.cos(ang - curva) * comp * 0.5, meio[1] + Math.sin(ang - curva) * comp * 0.5];
    pincel(ctx, bezier(p, meio, meio, fim, 6), o.cilios.esp, CORES.tinta, PERFIL.afina);
  }
  const m = o.cilios.baixo ?? 0;
  for (let i = 0; i < m; i++) {
    const u = misturar(0.06, 0.72, i / (m - 1 || 1));
    const p = baixo[Math.round(u * (baixo.length - 1))];
    const ang = misturar(0.55, 1.75, u);
    const comp = o.cilios.comp * 0.38 * (i % 2 ? 0.8 : 1);
    pincel(ctx, [p, [p[0] + Math.cos(ang) * comp * 0.5, p[1] + Math.sin(ang) * comp * 0.5], [p[0] + Math.cos(ang - 0.3) * comp, p[1] + Math.sin(ang - 0.3) * comp]], o.cilios.esp * 0.6, CORES.tinta, PERFIL.afina);
  }
}

export function sobrancelha(ctx, lado, o) {
  ctx.save();
  ctx.translate(lado * o.x, o.y - o.subir * 12);
  ctx.scale(lado, 1);
  const d = o.aflicao * 10 - o.brava * 9; // ponta de dentro sobe no susto e desce na braveza
  const pts = bezier([-o.w * 0.5, 4 - d], [-o.w * 0.18, -o.arco * (0.7 + o.subir * 0.3) - d * 0.5], [o.w * 0.16, -o.arco * (1.35 + Math.max(0, o.subir) * 0.45)], [o.w * 0.62, o.queda], 16);
  pincel(ctx, pts, o.grossura, o.cor, o.perfil);
  ctx.strokeStyle = CORES.tinta;
  ctx.lineWidth = 1.1;
  ctx.globalAlpha = 0.6;
  for (let i = 1; i < o.fios; i++) {
    const u = i / o.fios;
    const p = pts[Math.round(u * 15)];
    ctx.beginPath();
    ctx.moveTo(p[0] - 2.5, p[1] + o.grossura * 0.36);
    ctx.lineTo(p[0] + 3.5, p[1] - o.grossura * 0.4 * (1 - u * 0.5));
    ctx.stroke();
  }
  ctx.restore();
}

const LINHA_DA_LUA = '#2b0b10';

// Devolve os cantos da boca, que o bigode usa para se mexer junto.
// dir: de que lado está a outra pessoa (1 direita, -1 esquerda).
export function boca(ctx, o) {
  const e = o.rosto;
  // Bico, dentes cerrados e afins continuam com a boca de sempre.
  const lua = limitar(e.sonho) * (1 - limitar(Math.max(e.bico, e.onda, e.dentes, e.morde)));
  if (lua > 0.5) return meiaLua(ctx, o, lua);
  const s = e.sorriso;
  const bico = limitar(e.bico);
  const a = Math.max(0, e.aberta);
  const w = o.w * e.largura * (1 + Math.max(0, s) * 0.12) * (1 - bico * 0.42);
  const x = o.x + e.torto * o.dir * 2.2;
  const y = o.y;
  const canto = (lado) => y - (s + e.torto * o.dir * lado * 0.62) * 7.5;
  const E = [x - w, canto(-1)];
  const D = [x + w, canto(1)];
  const gc = o.cima * (1 - lua) * (1 + bico * 0.45) * (1 - Math.max(0, s) * 0.16);
  const gb = o.baixo * (1 - lua) * (1 + bico * 0.4) * (1 - limitar(e.morde) * 0.35) * (1 - limitar(s) * (a > 0.1 ? 0.12 : 0.36));
  const meio = y + s * 4.6;
  const dentes = limitar(e.dentes);
  const abre = Math.max(a * 26, dentes * 11);
  const onda = limitar(e.onda);
  const fundoL = meio + gb * 1.2 + abre * 1.08; // borda de baixo do lábio
  if (onda > 0.35) return bocaTremida(ctx, o, x, y, w, onda);

  // Lábios.
  ctx.beginPath();
  ctx.moveTo(E[0], E[1]);
  ctx.bezierCurveTo(x - w * 0.62, y - gc * 0.5 - s, x - w * 0.36, y - gc * 1.06, x - w * 0.17, y - gc);
  ctx.quadraticCurveTo(x, y - gc * 0.5, x + w * 0.17, y - gc);
  ctx.bezierCurveTo(x + w * 0.36, y - gc * 1.06, x + w * 0.62, y - gc * 0.5 - s, D[0], D[1]);
  ctx.bezierCurveTo(x + w * 0.88, misturar(D[1], fundoL, 0.78), x + w * 0.46, fundoL, x, fundoL);
  ctx.bezierCurveTo(x - w * 0.46, fundoL, x - w * 0.88, misturar(E[1], fundoL, 0.78), E[0], E[1]);
  ctx.closePath();
  ctx.fillStyle = o.cor;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = o.corLinha;
  ctx.stroke();

  if (abre > 1.2) {
    const topo = meio - 1.5;
    const chao = topo + abre;
    const p = 0.86; // a abertura é um pouco menor que os lábios
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(misturar(x, E[0], p), misturar(topo, E[1], 0.72));
    ctx.quadraticCurveTo(x, topo + 1, misturar(x, D[0], p), misturar(topo, D[1], 0.72));
    ctx.bezierCurveTo(x + w * 0.78, misturar(D[1], chao, 0.82), x + w * 0.42, chao, x, chao);
    ctx.bezierCurveTo(x - w * 0.42, chao, x - w * 0.78, misturar(E[1], chao, 0.82), misturar(x, E[0], p), misturar(topo, E[1], 0.72));
    ctx.closePath();
    ctx.fillStyle = '#4a0c14';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle = '#d5575b';
    ctx.globalAlpha = 1 - dentes;
    ctx.beginPath();
    ctx.ellipse(x, chao + 1, w * 0.5, abre * 0.4, 0, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fffaf0';
    const altura = misturar((3.5 + a * 7) * (1 - bico * 0.7), abre + 14, dentes);
    ctx.beginPath();
    ctx.moveTo(x - w, topo - 14);
    ctx.lineTo(x + w, topo - 14);
    ctx.lineTo(x + w, misturar(topo, D[1], 0.7) + altura * 0.7);
    ctx.quadraticCurveTo(x, topo + altura * 1.3, x - w, misturar(topo, E[1], 0.7) + altura * 0.7);
    ctx.fill();
    if (dentes > 0.2) {
      ctx.globalAlpha = dentes * 0.75;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x - w, misturar(topo, E[1], 0.7) + abre * 0.45);
      ctx.quadraticCurveTo(x, topo + abre * 0.62, x + w, misturar(topo, D[1], 0.7) + abre * 0.45);
      for (let i = -3; i <= 3; i++) {
        ctx.moveTo(x + (i * w) / 4, topo - 8);
        ctx.lineTo(x + (i * w) / 4.2, chao + 6);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  } else {
    // Boca fechada: linha do meio, que treme quando dá medo.
    const l = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const reta = misturar(E[1], D[1], u);
      const arco = Math.sin(Math.PI * u);
      l.push([misturar(E[0], D[0], u), misturar(reta, meio + (meio - reta) * 0.15, arco) + Math.sin(u * Math.PI * 5) * 2.7 * onda * arco ** 0.4]);
    }
    pincel(ctx, l, 3.1, o.corLinha, (u) => 0.45 + 0.55 * Math.sin(Math.PI * u));
  }

  if (e.morde > 0.1) {
    // Uma fileira curta de dentes prende o lábio de baixo, mais para um lado.
    ctx.globalAlpha = limitar(e.morde * 1.3);
    ctx.fillStyle = '#fffaf0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const bx = x + o.dir * 4;
    ctx.moveTo(bx - 10, meio - 1.4);
    ctx.quadraticCurveTo(bx, meio + 0.6, bx + 10, meio - 1.4);
    ctx.quadraticCurveTo(bx + 8.5, meio + 4.2, bx, meio + 4.8);
    ctx.quadraticCurveTo(bx - 8.5, meio + 4.2, bx - 10, meio - 1.4);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha *= 0.35;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (const d of [-5, 0, 5]) {
      ctx.moveTo(bx + d, meio - 0.6);
      ctx.lineTo(bx + d, meio + 4.4);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Reflexo no lábio e covinhas do sorriso.
  ctx.globalAlpha = 0.6 * (1 - limitar(e.morde));
  const ry = fundoL - gb * 0.52;
  pincel(ctx, bezier([x - w * 0.32, ry - 1], [x - 4, ry + 1.4], [x + 4, ry + 1.4], [x + w * 0.26, ry - 1.4], 8), 2.4, o.luz);
  for (const [cx, cy, lado, forca] of [[E[0], E[1], -1, s - e.torto * o.dir * 0.5], [D[0], D[1], 1, s + e.torto * o.dir * 0.5]]) {
    if (forca < 0.35) continue;
    ctx.globalAlpha = Math.min(0.85, (forca - 0.35) * 1.5);
    pincel(ctx, bezier([cx + lado * 4, cy - 6], [cx + lado * 8.5, cy - 2], [cx + lado * 8, cy + 4], [cx + lado * 4.5, cy + 8], 8), 2.2, o.corLinha);
  }
  ctx.globalAlpha = 1;
  return { esquerda: E, direita: D, queixo: abre * 0.42 };
}

// Boca do amor: traço grosso em cima, faixa de dentes e fundo escuro em meia-lua.
function meiaLua(ctx, o, forca) {
  const e = o.rosto;
  const w = o.w * e.largura;
  const torce = e.torto * o.dir;
  const x = o.x + torce * 3;
  const canto = (lado) => o.y - (e.sorriso + torce * lado * 0.7) * 6.5;
  const E = [x - w, canto(-1)];
  const D = [x + w, canto(1)];
  const meio = (E[1] + D[1]) / 2;
  const abre = Math.max(0, e.aberta) * 29;
  const curva = meio + 4 + e.sorriso * 8; // puxa a linha de cima para baixo
  const bx = x + torce * 4;
  const chao = meio + 5 + abre;
  const labio = (o.labio ?? 0) * misturar(1.6, 1, forca);
  const caminho = () => {
    ctx.beginPath();
    ctx.moveTo(E[0], E[1]);
    ctx.quadraticCurveTo(x, curva, D[0], D[1]);
    ctx.bezierCurveTo(x + w * 0.8, misturar(D[1], chao, 0.78), bx + w * 0.42, chao, bx, chao);
    ctx.bezierCurveTo(bx - w * 0.42, chao, x - w * 0.8, misturar(E[1], chao, 0.78), E[0], E[1]);
    ctx.closePath();
  };
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (labio) {
    caminho();
    ctx.lineWidth = labio * 2 + 3;
    ctx.strokeStyle = o.corLinha;
    ctx.stroke();
    ctx.lineWidth = labio * 2;
    ctx.strokeStyle = o.cor;
    ctx.stroke();
  }
  if (abre > 1.5) {
    caminho();
    ctx.fillStyle = '#481318';
    ctx.fill();
    ctx.save();
    ctx.clip();
    const faixa = 1.6 + abre * 0.24;
    ctx.beginPath();
    ctx.moveTo(E[0], E[1]);
    ctx.quadraticCurveTo(x, curva, D[0], D[1]);
    ctx.quadraticCurveTo(x, curva + faixa * 2, E[0], E[1]);
    ctx.fillStyle = '#fffaf4';
    ctx.fill();
    ctx.restore();
    caminho();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = LINHA_DA_LUA;
    ctx.stroke();
  }
  // O traço de cima passa um pouco dos cantos.
  ctx.beginPath();
  ctx.moveTo(E[0] - 1.5, E[1] - 1.8);
  ctx.quadraticCurveTo(x, curva + 0.6, D[0] + 1.5, D[1] - 1.8);
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = LINHA_DA_LUA;
  ctx.stroke();
  ctx.restore();
  return { esquerda: E, direita: D, queixo: abre * 0.42 };
}

// Boca de pavor: aberta, com os lábios ondulando.
function bocaTremida(ctx, o, x, y, w, onda) {
  const n = 22;
  const contorno = (folga) => {
    const cima = [];
    const baixo = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const px = misturar(x - w - folga, x + w + folga, u);
      const cheio = Math.sin(Math.PI * u) ** 0.6;
      const eixo = y + 4 + Math.abs(u - 0.5) * 7; // cantos caídos
      const ondula = Math.sin(u * Math.PI * 6 + 0.6) * 2 * onda;
      cima.push([px, eixo - (3.2 + folga) * cheio + ondula]);
      baixo.push([px, eixo + (5 + folga) * cheio + ondula]);
    }
    ctx.beginPath();
    [...cima, ...baixo.reverse()].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  ctx.strokeStyle = o.corLinha;
  contorno(3.4);
  ctx.fillStyle = o.cor;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.stroke();
  contorno(0);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.lineWidth = 1.2;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  for (let i = -3; i <= 3; i++) {
    ctx.moveTo(x + (i * w) / 3.6, y - 8);
    ctx.lineTo(x + (i * w) / 3.6, y + 20);
  }
  ctx.stroke();
  ctx.restore();
  return { esquerda: [x - w, y + 6], direita: [x + w, y + 6], queixo: 0 };
}

// Rosto que perde a cor: sombra fria na testa com riscos, como em quadrinho.
export function palidez(ctx, forca, largura) {
  if (forca < 0.02) return;
  const g = ctx.createLinearGradient(0, -80, 0, 36);
  g.addColorStop(0, `rgba(70,96,140,${0.62 * forca})`);
  g.addColorStop(1, 'rgba(70,96,140,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-largura, -110, largura * 2, 150);
  ctx.globalAlpha = 0.5 * forca;
  for (let i = 0; i < 9; i++) {
    const x = misturar(-largura * 0.78, largura * 0.78, i / 8);
    pincel(ctx, [[x, -80], [x + 0.4, -52], [x, -24 - (i % 3) * 7]], 2, '#33425f', PERFIL.afina);
  }
  ctx.globalAlpha = 1;
}

// Sombra de obsessão: desce da franja e passa por cima dos olhos.
export function sombraNaTesta(ctx, forca, largura) {
  if (forca < 0.02) return;
  const g = ctx.createLinearGradient(0, -62, 0, 34);
  g.addColorStop(0, `rgba(22,20,38,${0.82 * forca})`);
  g.addColorStop(0.55, `rgba(30,26,46,${0.4 * forca})`);
  g.addColorStop(1, 'rgba(34,28,48,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-largura, -110, largura * 2, 146);
}

// Vinco entre as sobrancelhas.
export function vinco(ctx, y, forca, cor) {
  if (forca < 0.25) return;
  ctx.globalAlpha = Math.min(1, forca) * 0.8;
  for (const lado of [-1, 1]) pincel(ctx, bezier([lado * 4, y - 6], [lado * 5.5, y - 1], [lado * 5, y + 3], [lado * 3, y + 7], 6), 2.2, cor);
  ctx.globalAlpha = 1;
}

// sonho: mancha mais larga e rosada, com riscos compridos.
export function rubor(ctx, x, y, r, cor, forca, sonho = 0) {
  if (forca < 0.01) return;
  for (const lado of [-1, 1]) {
    const cx = lado * x;
    const g = ctx.createRadialGradient(cx, y, 0, cx, y, r);
    g.addColorStop(0, misturarCor(cor, '#ff4a62', sonho));
    g.addColorStop(1, 'rgba(240,80,90,0)');
    ctx.globalAlpha = Math.min(1, misturar(0.5, 0.78, sonho) * forca);
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 0.6 * forca;
    ctx.strokeStyle = misturarCor(cor, '#b3263c', sonho);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    const dx = misturar(2, 3.6, sonho);
    const dy = misturar(4, 5.6, sonho);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 7 + dx, y - dy);
      ctx.lineTo(cx + i * 7 - dx, y + dy);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

export function gotaDeSuor(ctx, x, y, r, alfa) {
  if (alfa < 0.02) return;
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.7);
  ctx.bezierCurveTo(x + r * 1.3, y, x + r * 0.9, y + r, x, y + r);
  ctx.bezierCurveTo(x - r * 0.9, y + r, x - r * 1.3, y, x, y - r * 1.7);
  ctx.fillStyle = '#cfe6ea';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = CORES.tinta;
  ctx.stroke();
  ctx.restore();
}

// Pisca sozinho de vez em quando e também sob encomenda (a batida de cílios).
export class Piscada {
  constructor(sorte) {
    this.sorte = sorte;
    this.espera = 1 + sorte() * 3;
    this.tempo = -1;
    this.fila = 0;
    this.duracao = 0.17;
  }

  bater(vezes = 3) {
    this.fila = vezes;
    this.espera = 0;
  }

  passo(dt) {
    if (this.tempo >= 0) {
      this.tempo += dt / this.duracao;
      if (this.tempo >= 1) this.tempo = -1;
    } else if ((this.espera -= dt) <= 0) {
      this.tempo = 0;
      this.duracao = this.fila > 0 ? 0.34 : 0.17;
      if (this.fila > 0) this.fila--;
      this.espera = this.fila > 0 ? 0.03 : 1.6 + this.sorte() * 3.6;
    }
  }

  get aberto() {
    return this.tempo < 0 ? 1 : 1 - Math.sin(Math.PI * limitar(this.tempo));
  }
}
