// Grava o roteiro em vídeo vertical (1080 x 1920) direto do canvas, sem servidor.
const FORMATOS = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];

export const LARGURA = 540;
export const ALTURA = 960;
export const DENSIDADE = 2;
const QUADROS = 30; // ritmo que os aparelhos seguram sem oscilar enquanto codificam

export const formatoAceito = () => (typeof MediaRecorder === 'undefined' ? null : FORMATOS.find((f) => MediaRecorder.isTypeSupported(f)) ?? null);

export function gravar(canvas, faixaDeSom) {
  const tipo = formatoAceito();
  const fluxo = canvas.captureStream(QUADROS);
  if (faixaDeSom) fluxo.addTrack(faixaDeSom);
  const gravador = new MediaRecorder(fluxo, { mimeType: tipo, videoBitsPerSecond: 14_000_000 });
  const partes = [];
  gravador.ondataavailable = (ev) => ev.data.size && partes.push(ev.data);
  // Com a janela escondida a animação para, então a gravação espera junto.
  const acompanhar = () => {
    if (document.hidden && gravador.state === 'recording') gravador.pause();
    else if (!document.hidden && gravador.state === 'paused') gravador.resume();
  };
  document.addEventListener('visibilitychange', acompanhar);
  const pronto = new Promise((resolver) => {
    gravador.onstop = () => {
      document.removeEventListener('visibilitychange', acompanhar);
      fluxo.getVideoTracks().forEach((f) => f.stop());
      resolver({ arquivo: new Blob(partes, { type: tipo }), extensao: tipo.includes('mp4') ? 'mp4' : 'webm' });
    };
  });
  gravador.start(500);
  return { parar: () => gravador.state !== 'inactive' && gravador.stop(), pronto };
}

export function baixar(arquivo, nome) {
  const url = URL.createObjectURL(arquivo);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
