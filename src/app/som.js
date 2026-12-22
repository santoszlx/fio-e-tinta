// Som feito na hora com Web Audio: o coração batendo e a corda do fio.
export class Som {
  constructor() {
    this.ligado = false;
    this.ctx = null;
  }

  preparar() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.saida = this.ctx.createGain();
      this.saida.gain.value = 0.9;
      this.saida.connect(this.ctx.destination);
    }
    this.ctx.resume();
  }

  alternar() {
    this.ligado = !this.ligado;
    if (this.ligado) this.preparar();
    return this.ligado;
  }

  // Trilha que o gravador junta ao vídeo.
  faixa() {
    this.preparar();
    this.destino ??= this.ctx.createMediaStreamDestination();
    this.saida.connect(this.destino);
    return this.destino.stream.getAudioTracks()[0];
  }

  batida(amor) {
    if (!this.ligado) return;
    this.#tum(0, 62 + amor * 14, 0.5 + amor * 0.4);
    this.#tum(0.17 - amor * 0.05, 50 + amor * 10, 0.32 + amor * 0.3);
  }

  #tum(atraso, freq, volume) {
    const t = this.ctx.currentTime + atraso;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.frequency.setValueAtTime(freq * 1.7, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.06);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    osc.connect(g).connect(this.saida);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  corda(tensao) {
    if (!this.ligado) return;
    const t = this.ctx.currentTime;
    const base = 196 * Math.pow(2, Math.round(tensao * 10) / 12);
    [1, 2.01, 3.02].forEach((h, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = base * h;
      g.gain.setValueAtTime(0.16 / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1 / (i + 1));
      osc.connect(g).connect(this.saida);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }
}
