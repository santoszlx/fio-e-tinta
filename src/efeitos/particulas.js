// Coisas pequenas soltas no ar: corações de linha, gotas de tinta e cílios caídos.
import { CORES } from '../config.js';
import { coracao, pincel, PERFIL } from '../traco.js';

const LIMITE = 140;

export class Particulas {
  constructor() {
    this.lista = [];
  }

  soltar(tipo, x, y, opcoes = {}) {
    if (this.lista.length >= LIMITE) this.lista.shift();
    this.lista.push({
      tipo,
      x,
      y,
      vx: (Math.random() - 0.5) * 60,
      vy: -30 - Math.random() * 50,
      r: 7 + Math.random() * 8,
      giro: Math.random() * 6,
      vgiro: (Math.random() - 0.5) * 2.4,
      vida: 0,
      dura: 2.4 + Math.random() * 1.6,
      peso: 0,
      ...opcoes,
    });
  }

  explosao(tipo, x, y, n, k) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random();
      const v = (80 + Math.random() * 170) * k;
      this.soltar(tipo, x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40 * k, r: (6 + Math.random() * 10) * k, peso: 90 * k });
    }
  }

  passo(dt, vento) {
    for (const p of this.lista) {
      p.vida += dt / p.dura;
      p.vx += vento * 260 * dt;
      p.vy += p.peso * dt;
      p.vx *= Math.exp(-0.9 * dt);
      p.vy *= Math.exp(-0.5 * dt);
      p.x += (p.vx + Math.sin(p.vida * 9 + p.giro) * 14) * dt;
      p.y += p.vy * dt;
      p.giro += p.vgiro * dt;
    }
    this.lista = this.lista.filter((p) => p.vida < 1);
  }

  desenhar(ctx) {
    for (const p of this.lista) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.vida * 6) * Math.min(1, (1 - p.vida) * 2.5);
      ctx.translate(p.x, p.y);
      if (p.tipo === 'coracao') {
        ctx.rotate(Math.sin(p.giro) * 0.35);
        coracao(ctx, 0, 0, p.r);
        ctx.fillStyle = CORES.fio;
        ctx.fill();
        ctx.lineWidth = Math.max(1.4, p.r * 0.18);
        ctx.strokeStyle = CORES.tinta;
        ctx.stroke();
      } else if (p.tipo === 'gota') {
        ctx.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2);
        ctx.fillStyle = CORES.tinta;
        ctx.beginPath();
        ctx.moveTo(0, -p.r * 1.1);
        ctx.bezierCurveTo(p.r * 0.7, 0, p.r * 0.5, p.r * 0.6, 0, p.r * 0.6);
        ctx.bezierCurveTo(-p.r * 0.5, p.r * 0.6, -p.r * 0.7, 0, 0, -p.r * 1.1);
        ctx.fill();
      } else {
        ctx.rotate(p.giro);
        pincel(ctx, [[-p.r, 0], [-p.r * 0.3, -p.r * 0.45], [p.r * 0.4, -p.r * 0.4], [p.r, p.r * 0.1]], p.r * 0.34, CORES.tinta, PERFIL.afina);
      }
      ctx.restore();
    }
  }
}
