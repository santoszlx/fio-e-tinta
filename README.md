# Fio e Tinta

Dois espelhos na mesma parede, ligados por um fio com um nó no meio. Você puxa o nó e vê quem se apaixona.

**Abrir o app:** https://santoszlx.github.io/fio-e-tinta/

![Animação: o nó vai para o lado dele e a parede se enche de tatuagens, depois vai para o lado dela e o cabelo sai do espelho](docs/fio-e-tinta.webp)

## Como funciona

O nó decide tudo:

- **Para o lado dele:** ele se apaixona. As tatuagens saem do braço e vão cobrindo a parede, traço por traço, e as pombas do antebraço levantam voo.
- **Para o lado dela:** ela se apaixona. O cabelo vermelho cresce, passa por cima da moldura e toma a parede. A luz vira fim de tarde.
- **Para baixo ou para cima, esticando o fio:** os dois se apaixonam ao mesmo tempo. O querubim tatuado sai do ombro, vira cupido e solta uma flecha.

## As caras

Cada nível tem uma expressão própria:

![Os sete níveis de cada um, do "de boa" ao "sem volta"](docs/expressoes.jpg)

Do quarto nível em diante o desenho do rosto muda. O olho fica redondo e rosa, virado para cima, e a boca vira uma meia-lua. Depois a pupila cresce e a íris avermelha. Na obsessão a testa escurece, aparece olheira e o sorriso entorta.

Quem não corresponde vai de desconfiado a sem graça, e depois a apavorado. Antes de se apaixonar, os dois também soltam gestos curtos, como olhadela e disfarce, e acompanham o nó com os olhos enquanto você o segura.

## O balão

Cada um tem um balão de pensamento com uma letra. O dele começa com M e o dela com um coração. A cor segue o sentimento: branco, rosa, preto com espinhos na obsessão e verde quando a outra pessoa gosta e ele ou ela não.

Para trocar a letra, toque no balão ou use o botão **Letra**. A escolha fica guardada no link.

## O que dá para fazer

| Ação | Resultado |
|---|---|
| Tocar nela | ela bate os cílios, o vento bagunça o cabelo dele e ele derrete |
| Tocar no braço dele | o querubim sai da pele e atira. Se a outra pessoa não estiver nem um pouco interessada, a flecha bate no vidro, cai e quem levou revira os olhos |
| Tocar no rosto dele | ele dá uma piscadela |
| Tocar em um balão, ou **Letra** | abre o alfabeto para trocar a letra. No teclado, basta apertar a tecla |
| **Nomes** | troca os nomes das plaquinhas. Eles ficam só no link |
| **Vapor** | embaça os espelhos para escrever com o dedo |
| **Som** | liga o coração, que acelera com a paixão |
| **Assistir** | roda uma sequência pronta de 24 segundos |
| **Gravar** | salva essa sequência em vídeo vertical, 1080 × 1920 |

No teclado, com o foco no nó: setas para os lados escolhem a pessoa, setas para cima e para baixo esticam o fio. `C` bate os cílios, `T` solta o cupido, `V` liga o vapor, `S` liga o som e `L` abre as letras.

Em pé, no celular, o espelho dela fica em cima e o cabelo cai sobre o dele.

![Versão em pé, com o cabelo dela caindo sobre o espelho dele](docs/celular.jpg)

## Rodar no computador

É HTML, CSS e JavaScript puro, sem instalação e sem etapa de build. Os módulos não abrem direto do arquivo, então use um servidor local:

```bash
python -m http.server 8741
```

Depois abra http://localhost:8741.

Testes (Node 22 ou mais novo):

```bash
npm test
```

## Organização do código

```
index.html               página, botões e janelas de nomes e de letra
estilo.css               aparência dos controles
src/
  main.js                laço de animação e gravação
  cena.js                ordem das camadas e ligação entre as partes
  config.js              cores, nomes dos níveis e frases
  estado.js              posição do nó -> intensidade, nível e expressão
  layout.js              lugar dos espelhos, deitado e em pé
  fio.js                 fio, laço e leitura do ponteiro
  cabelo.js              física e desenho das mechas
  traco.js               pincel e fitas de largura variável
  matematica.js          curvas, molas e sorteio com semente
  personagens/
    ele.js               rosto, bigode, cavanhaque e braço
    ela.js               rosto, cabelo, jaqueta e colar
    rosto.js             olhos, cílios, sobrancelhas e boca
    expressoes.js        a pose de cada nível e de cada reação
    humor.js             molas entre as poses e gestos curtos
    tatuagem.js          querubim, pombas, raios, cruzes e letras
  cenario/
    parede.js            azulejos, pastilhas e faixa decorada
    espelho.js           molduras e reflexos
    flash.js             desenhos que vão para a parede
    tintaNaParede.js     tatuagens sendo traçadas
    cabeloNaParede.js    mechas fora do espelho
    vapor.js             vidro embaçado
  efeitos/
    voos.js              cupido e pombas
    particulas.js        corações, gotas e cílios soltos
    balao.js             balão de pensamento com a letra
  app/
    interacao.js         toque, arraste e cursor
    ui.js                botões, nomes, letras e teclado
    roteiro.js           sequência automática
    som.js               batimento e corda, com Web Audio
    gravador.js          vídeo a partir do canvas
tests/                   regras, expressões, layout, fio e roteiro
```

Os personagens não usam imagem nenhuma. Cada quadro é desenhado no canvas: os cílios são traços separados que giram quando o olho fecha, o bigode é feito fio a fio e acompanha a boca, e cada mecha tem duas molas, uma no meio e outra na ponta.

Para mudar o texto, os níveis ou as cores, comece por `src/config.js`.

## Licença

MIT.
