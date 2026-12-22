// Vapor no vidro. Passar o dedo limpa o caminho e, aos poucos, o vidro embaça de novo.
import { seguir } from '../matematica.js';

export class Vapor {
  constructor(e) {
    this.e = e;
    this.nivel = 0;
    this.borda = 1; // 1 = só nas beiradas, 0 = vidro inteiro
    this.w = Math.max(1, Math.round(e.w / 1.5));
    this.h = Math.max(1, Math.round(e.h / 1.5));
    this.limpo = tela(this.w, this.h);
    this.camada = tela(this.w, this.h);
    this.nevoa = this.#criarNevoa();
    this.ultimo = null;
    this.usado = false;
  }

  #criarNevoa() {
    const c = tela(this.w, this.h);
    const g = c.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, 'rgba(226,232,224,0.66)');
    g.addColorStop(1, 'rgba(238,240,232,0.86)');
    c.fillStyle = g;
    c.fillRect(0, 0, this.w, this.h);
    // Gotinhas.
    let s = 9;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(120,132,124,0.2)';
      c.beginPath();
      c.arc(r() * this.w, r() * this.h, 0.5 + r() * 1.3, 0, 7);
      c.fill();
    }
    return c;
  }

  riscar(x, y, inicio) {
    const px = ((x - this.e.x) / this.e.w) * this.w;
    const py = ((y - this.e.y) / this.e.h) * this.h;
    const c = this.limpo;
    c.strokeStyle = '#000';
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = this.w * 0.055;
    c.beginPath();
    if (inicio || !this.ultimo) c.moveTo(px, py);
    else c.moveTo(...this.ultimo);
    c.lineTo(px + 0.01, py);
    c.stroke();
    this.ultimo = [px, py];
    this.usado = true;
  }

  passo(dt, alvo, borda = 0) {
    this.nivel = seguir(this.nivel, alvo, 1.6, dt);
    this.borda = seguir(this.borda, borda, 2.2, dt);
    this.relogio = (this.relogio ?? 0) + dt;
    if (this.usado && this.relogio > 0.25) {
      this.relogio = 0;
      this.limpo.save();
      this.limpo.globalCompositeOperation = 'destination-out';
      this.limpo.fillStyle = 'rgba(0,0,0,0.022)';
      this.limpo.fillRect(0, 0, this.w, this.h);
      this.limpo.restore();
    }
  }

  desenhar(ctx) {
    if (this.nivel < 0.01) return;
    const c = this.camada;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, this.w, this.h);
    c.drawImage(this.nevoa.canvas, 0, 0);
    c.globalCompositeOperation = 'destination-out';
    c.drawImage(this.limpo.canvas, 0, 0);
    if (this.borda > 0.01) {
      const g = c.createRadialGradient(this.w / 2, this.h * 0.46, this.h * 0.3, this.w / 2, this.h * 0.46, this.h * 0.68);
      g.addColorStop(0, `rgba(0,0,0,${this.borda})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, this.w, this.h);
    }
    ctx.save();
    ctx.globalAlpha = this.nivel;
    ctx.drawImage(c.canvas, this.e.x, this.e.y, this.e.w, this.e.h);
    ctx.restore();
  }
}

function tela(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d');
}
