// Ferramentas de desenho: fitas de largura variável, pincel e formas prontas.

export const PERFIL = {
  cheio: () => 1,
  afina: (u) => 1 - u * 0.96,
  cresce: (u) => 0.25 + u * 0.75,
  folha: (u) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.65),
  // Cabelo comprido: cheio quase até o fim, com a ponta fechando de uma vez.
  longa: (u) => Math.min(1, 0.12 + u * 4.2) * (u < 0.7 ? 1 : 1 - 0.9 * Math.pow((u - 0.7) / 0.3, 1.6)),
  mecha: (u) => Math.min(1, 0.42 + u * 2.2) * Math.pow(Math.max(0, 1 - u * u * u * u), 0.7),
};

// Monta o contorno de uma fita em volta da linha central. Quem chama decide se pinta ou contorna.
export function fita(ctx, pontos, largura, perfil = PERFIL.cheio) {
  ctx.beginPath();
  somarFita(ctx, pontos, largura, perfil);
}

// Igual à fita, mas soma ao caminho aberto: várias fitas saem em uma pintura só.
export function somarFita(ctx, pontos, largura, perfil) {
  const n = pontos.length - 1;
  const esq = [];
  const dir = [];
  for (let i = 0; i <= n; i++) {
    const a = pontos[Math.max(0, i - 1)];
    const b = pontos[Math.min(n, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const m = Math.hypot(dx, dy) || 1;
    dx /= m;
    dy /= m;
    const w = (largura * perfil(i / n)) / 2;
    esq.push([pontos[i][0] - dy * w, pontos[i][1] + dx * w]);
    dir.push([pontos[i][0] + dy * w, pontos[i][1] - dx * w]);
  }
  ctx.moveTo(esq[0][0], esq[0][1]);
  suavizar(ctx, esq);
  ctx.lineTo(dir[n][0], dir[n][1]);
  suavizar(ctx, dir.reverse());
  ctx.closePath();
}

function suavizar(ctx, pts) {
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const f = pts[pts.length - 1];
  ctx.lineTo(f[0], f[1]);
}

export function pincel(ctx, pontos, largura, cor, perfil = PERFIL.folha) {
  ctx.fillStyle = cor;
  fita(ctx, pontos, largura, perfil);
  ctx.fill();
}

export function linha(ctx, pontos) {
  ctx.beginPath();
  somarLinha(ctx, pontos);
}

export function somarLinha(ctx, pontos) {
  ctx.moveTo(pontos[0][0], pontos[0][1]);
  suavizar(ctx, pontos);
}

export function coracao(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.95);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.05, x - r * 0.85, y - r * 1.15, x, y - r * 0.38);
  ctx.bezierCurveTo(x + r * 0.85, y - r * 1.15, x + r * 1.5, y - r * 0.05, x, y + r * 0.95);
  ctx.closePath();
}

export function retangulo(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function comAlfa(ctx, alfa, desenhar) {
  if (alfa <= 0.003) return;
  ctx.save();
  ctx.globalAlpha *= alfa;
  desenhar();
  ctx.restore();
}
