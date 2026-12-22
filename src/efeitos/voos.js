// As tatuagens que saem do braço: o querubim, que vira cupido, e as pombas.
import { CORES } from '../config.js';
import { limitar, misturar, seguir, suave } from '../matematica.js';
import { pomba, querubim } from '../personagens/tatuagem.js';

const DURACAO = 5.2;

export class Cupido {
  constructor() {
    this.tempo = -1;
    this.acertou = false;
    this.ricochete = false;
  }

  get ativo() {
    return this.tempo >= 0;
  }

  // Quanto do querubim está fora da pele (0 a 1).
  get fora() {
    if (!this.ativo) return 0;
    return suave(0, 0.08, this.tempo) * (1 - suave(0.92, 1, this.tempo));
  }

  soltar(alvo, vaiAcertar) {
    if (this.ativo) return false;
    this.tempo = 0;
    this.alvo = alvo;
    this.acertou = false;
    this.ricochete = !vaiAcertar;
    return true;
  }

  passo(dt, aoAcertar) {
    if (!this.ativo) return;
    this.tempo += dt / DURACAO;
    if (!this.acertou && this.tempo >= 0.6) {
      this.acertou = true;
      aoAcertar(this.alvo, this.ricochete);
    }
    if (this.tempo >= 1) this.tempo = -1;
  }

  desenhar(ctx, { braco, poleiro, destino, t, k }) {
    if (!this.ativo) return;
    const v = this.tempo;
    const ida = suave(0, 0.26, v) * (1 - suave(0.74, 1, v));
    const x = misturar(braco[0], poleiro[0], ida);
    const y = misturar(braco[1], poleiro[1], ida) - Math.sin(Math.PI * ida) * 40 * k + Math.sin(t * 5) * 5 * k * ida;
    const ang = Math.atan2(destino[1] - poleiro[1], destino[0] - poleiro[0]);
    const para = Math.cos(ang) >= 0 ? 1 : -1;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k * misturar(0.95, 1.35, ida), k * misturar(0.95, 1.35, ida));
    ctx.rotate(Math.sin(t * 5) * 0.06);
    ctx.save();
    ctx.scale(para, 1 + Math.sin(t * 22) * 0.02);
    querubim(ctx, { solto: true });
    ctx.restore();
    const mira = suave(0.22, 0.32, v) * (1 - suave(0.66, 0.76, v));
    if (mira > 0) arco(ctx, ang, mira, suave(0.32, 0.46, v) * (v < 0.48 ? 1 : 0));
    ctx.restore();

    if (v > 0.48 && v < 0.92) this.#flecha(ctx, x, y, destino, ang, suave(0.48, 0.6, v), v, k);
  }

  #flecha(ctx, x, y, destino, ang, u, v, k) {
    ctx.save();
    if (this.ricochete && u >= 1) {
      // Não colou: bate no vidro, gira e cai.
      const q = (v - 0.6) / 0.32;
      ctx.translate(destino[0] - Math.cos(ang) * 90 * k * q, destino[1] - 60 * k * q + 520 * k * q * q);
      ctx.rotate(ang + q * 9);
      ctx.globalAlpha = 1 - suave(0.7, 1, q);
    } else {
      ctx.translate(misturar(x, destino[0], u), misturar(y + 34 * k, destino[1], u) - Math.sin(Math.PI * u) * 24 * k);
      ctx.rotate(ang + (u >= 1 ? Math.sin(v * 160) * 0.05 * (1 - suave(0.6, 0.7, v)) : 0));
      ctx.globalAlpha = 1 - suave(0.8, 0.9, v);
    }
    ctx.scale(k * 1.3, k * 1.3);
    flecha(ctx);
    ctx.restore();
  }
}

function arco(ctx, ang, alfa, puxada) {
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.translate(0, 34);
  ctx.rotate(ang);
  ctx.lineCap = 'round';
  for (const [cor, esp] of [[CORES.tinta, 7], [CORES.ouro, 3.4]]) {
    ctx.strokeStyle = cor;
    ctx.lineWidth = esp;
    ctx.beginPath();
    ctx.moveTo(8, -34);
    ctx.bezierCurveTo(30, -24, 20, -8, 26, 0);
    ctx.bezierCurveTo(20, 8, 30, 24, 8, 34);
    ctx.stroke();
  }
  ctx.strokeStyle = CORES.tinta;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(8, -34);
  ctx.lineTo(8 - puxada * 24, 0);
  ctx.lineTo(8, 34);
  ctx.stroke();
  if (puxada > 0) {
    ctx.translate(38 - puxada * 24, 0);
    flecha(ctx);
  }
  ctx.restore();
}

function flecha(ctx) {
  ctx.strokeStyle = CORES.tinta;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-44, 0);
  ctx.lineTo(-4, 0);
  ctx.stroke();
  ctx.fillStyle = CORES.fio;
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.bezierCurveTo(-4, -16, -18, -8, -8, 0);
  ctx.bezierCurveTo(-18, 8, -4, 16, 8, 0);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-36, 0);
    ctx.lineTo(-46, s * 7);
    ctx.lineTo(-52, s * 7);
    ctx.lineTo(-44, 0);
    ctx.closePath();
    ctx.fillStyle = '#f1eadc';
    ctx.fill();
    ctx.stroke();
  }
}

export class Pombas {
  constructor() {
    this.fora = 0;
    this.susto = 0;
  }

  espantar() {
    this.susto = 7;
  }

  passo(dt, nivel) {
    this.susto = Math.max(0, this.susto - dt);
    this.fora = seguir(this.fora, nivel > 0.62 || this.susto > 0 ? 1 : 0, 1.2, dt);
    if (this.fora < 0.004) this.fora = 0;
  }

  desenhar(ctx, { braco, centro, raio, t, k }) {
    if (this.fora < 0.01) return;
    for (let i = 0; i < 2; i++) {
      const f = t * (0.42 + i * 0.07) + i * 2.6;
      const cx = centro[0] + Math.sin(f) * raio[0];
      const cy = centro[1] + Math.sin(f * 2 + i) * raio[1];
      const u = suave(0, 1, this.fora);
      const x = misturar(braco[0], cx, u);
      const y = misturar(braco[1], cy, u);
      const rumo = Math.cos(f);
      ctx.save();
      ctx.globalAlpha = limitar(this.fora * 3);
      ctx.translate(x, y);
      ctx.rotate(rumo * 0.75);
      const s = k * misturar(0.8, 1.05 - i * 0.18, u);
      ctx.scale(s, s);
      pomba(ctx, Math.sin(t * 9 + i * 2) * 0.75 + 0.15, true);
      ctx.restore();
    }
  }
}
