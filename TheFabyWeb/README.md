# The Faby — Site Oficial

## Como configurar as imagens

Coloque suas imagens na pasta `images/` com **exatamente** estes nomes:

| Arquivo              | Qual imagem                                      |
|----------------------|--------------------------------------------------|
| `images/arcane.jpg`  | A protagonista com energia arcana azul/roxa      |
| `images/confronto.jpg` | A protagonista vs. o ser de fogo                |
| `images/family.jpg`  | A família ao pôr do sol                          |

## Como adicionar a música

Coloque o arquivo de música na pasta `music/` com o nome:

- `music/theme.mp3` (preferencial)
- ou `music/theme.ogg` (alternativo)

Você também pode **carregar qualquer arquivo de áudio diretamente no player** clicando em "📂 Carregar Música" — sem precisar reiniciar o site.

## Configurações visuais (botão ⚙ no site)

| Opção           | Descrição                                           |
|-----------------|-----------------------------------------------------|
| Partículas      | Liga/desliga as partículas animadas                 |
| Tema do Fundo   | Arcano (azul/roxo), Fogo (laranja/vermelho), Crepúsculo (dourado) |
| Intensidade     | Quantidade de partículas (20–300)                   |
| Velocidade      | Velocidade de movimento das partículas              |
| Efeito de Brilho | Liga/desliga o glow/sombra das partículas          |
| Paralaxe no Mouse | Partículas reagem ao movimento do mouse           |

## Link de download da demo

No arquivo `script.js`, linha com `const demoUrl = ''`, substitua pela URL do arquivo de download:

```js
const demoUrl = 'https://seu-link-de-download.com/thefaby-demo.zip';
```

## Redes sociais

No `index.html`, nas âncoras `<a href="#">`, substitua `#` pelos links reais de cada rede social.
