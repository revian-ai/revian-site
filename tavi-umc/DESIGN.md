---
name: TAVI UMC
description: Orientação institucional clara, acolhedora e legível para pacientes e familiares.
colors:
  ink: "#173b41"
  teal: "#006872"
  deep: "#004f58"
  muted: "#4c656a"
  line: "#cddfe0"
  wash: "#edf6f5"
  soft: "#f6f9f8"
  white: "#fff"
  danger: "#9a2733"
  focus: "#b97500"
  preview-background: "#fff5d6"
  preview-text: "#624700"
typography:
  display:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "clamp(2.5rem, 4.3vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "clamp(2.15rem, 3.3vw, 3.3rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  question:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "1.55rem"
    fontWeight: 600
    lineHeight: 1.23
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.65
  action:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 650
    lineHeight: 1.35
rounded:
  panel: "14px"
  action: "8px"
  field: "6px"
  progress: "4px"
  portrait: "50%"
spacing:
  inline: "16px"
  content: "24px"
  group: "32px"
  section-desktop: "104px"
  section-tablet: "68px"
  section-mobile: "56px"
components:
  button-primary:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.white}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "15px 25px"
  button-primary-hover:
    backgroundColor: "{colors.deep}"
  button-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.deep}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "15px 25px"
  button-urgent:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.white}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "15px 25px"
  button-back:
    backgroundColor: "transparent"
    textColor: "{colors.teal}"
    padding: "10px 0"
  quiz-panel:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "34px"
  quiz-option:
    textColor: "{colors.ink}"
    rounded: "{rounded.action}"
    padding: "15px"
  contact-input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "12px"
    height: "50px"
    width: "100%"
  preview-notice:
    backgroundColor: "{colors.preview-background}"
    textColor: "{colors.preview-text}"
    rounded: "{rounded.field}"
    padding: "12px"
---

# Design System: TAVI UMC

## Overview

**Creative North Star: "Orientação institucional UMC"**

Uma presença institucional clara e acolhedora, com leitura confortável para
adultos e familiares. A identidade UMC aparece no logo oficial, na fotografia
real do complexo e na combinação de azul-petróleo, branco e superfícies claras.
O texto apresenta as informações em português simples, com títulos expressivos
e espaço para leitura.

A página alterna fotografia, conteúdo editorial, linhas de comparação e um
painel de orientação. A hierarquia depende de tipografia, contraste e ritmo; a
interação progressiva recebe o principal tratamento de profundidade. Revian
aparece como assinatura discreta no rodapé.

**Key Characteristics:**

- Identidade UMC e fotografias institucionais reais.
- Títulos geométricos com texto amplo e legível.
- Conteúdo editorial separado por espaço e linhas discretas.
- Um painel de orientação com foco, progresso e estados explícitos.
- Movimento breve, funcional e dispensável para compreender a página.

Escopo: somente `/tavi-umc/`. Este documento registra o código construído em
`index.html`, `styles.css`, `script.js`, `quiz-model.js` e `config.js` em
2026-11-30. O contexto durável está em `../PRODUCT.md`; a estratégia desta
superfície está em `../docs/tavi-umc/design.md`. Não redefine a identidade Revian
da raiz ou de `/lp/`. Não registra uma preferência permanente de workflow.
Os tokens acima são normativos; o sidecar local `.impeccable/design.json`
complementa os estados e exemplos de componentes.

## Colors

O azul-petróleo conduz a ação, enquanto branco e verdes quase brancos organizam
a leitura. As cores de estado têm finalidade específica.

### Primary

- **Teal — azul-petróleo institucional:** ações principais, links, controles
  selecionados, progresso e destaque de palavras.
- **Deep — azul-petróleo profundo:** fundo da orientação, legenda fotográfica,
  texto de botão claro e hover do botão principal.

### Secondary

- **Danger — vermelho de urgência:** título e ação da saída de urgência e erros
  de validação; nunca um destaque promocional.
- **Focus — âmbar de foco:** contorno visível para navegação por teclado.
- **Preview background / preview text — aviso âmbar claro:** faixa de prévia e
  aviso de demonstração no painel.

### Neutral

- **Ink:** títulos e texto de maior ênfase.
- **Muted:** explicações, legendas, ajuda de campo e informações auxiliares.
- **White:** página, painel, campos e texto sobre fundos escuros.
- **Wash:** abertura e monogramas dos profissionais.
- **Soft:** fundo da comparação de procedimentos.
- **Line:** divisórias editoriais, FAQ e separações institucionais.

**The State Color Rule.** Reserve o vermelho para urgência e erros, e o âmbar
para foco e avisos de demonstração.

O CSS também declara turquesa vivo e dourado, mas não os aplica aos componentes
atuais. Eles não constituem uma segunda hierarquia de ações neste sistema.

## Typography

**Display Font:** Space Grotesk, com fallback Inter/sans-serif.
**Body Font:** Inter, com fallback Arial/sans-serif.

As duas famílias são servidas localmente em WOFF2 com `font-display: swap`.
Títulos usam formas geométricas e espaçamento levemente fechado; o corpo usa
ritmo aberto. Não há fonte de ícones, família monoespaçada ou texto de interface
transformado em caixa-alta.

### Hierarchy

- **Display:** abertura principal; sua segunda parte usa peso regular (400).
- **Headline:** títulos das seções. O balanceamento de linhas mantém grupos
  curtos; a informação essencial permanece texto HTML.
- **Title:** subtítulos editoriais. A comparação usa títulos maiores (1.8rem)
  para que os nomes dos procedimentos sustentem a hierarquia sozinhos.
- **Question:** pergunta ativa, contato e resultados do painel.
- **Body:** parágrafos principais. Explicações e dados institucionais variam
  entre 1rem e 1.0625rem; textos introdutórios chegam a 1.2rem.
- **Label:** rótulos explícitos de campo. Ações usam peso intermediário (650).
- **Auxiliar:** avisos, fontes e legendas usam 0.8125rem a 0.9375rem conforme
  contexto; não transferir informação principal para esse nível.

O texto de abertura e as introduções têm largura próxima de 49ch; observações
longas podem chegar a 65ch. Em telas de até 480px, a abertura usa 2.55rem, os
títulos de seção 2.1rem e as perguntas 1.4rem. Preserve as exceções locais do
CSS em vez de reduzir toda a escala de forma uniforme.

## Layout

O conteúdo fica centralizado em um contêiner máximo de 1220px. A largura padrão
reserva 44px de cada lado. Seções principais usam o espaçamento vertical
registrado nos tokens, com intervalos menores dentro de cada grupo.

No desktop, a abertura combina texto e fotografia em duas colunas próximas de
igual largura, com intervalo de 54px. Explicação, hospital, orientação e FAQ
usam duas colunas com proporções próprias e intervalos de 85px a 96px. A
comparação é uma sequência de linhas de três colunas: nome, explicação e ação.
Não é uma grade de cartões. Os nomes aparecem diretamente, sem pequenas
etiquetas acima deles.

| Limite observado | Comportamento |
| --- | --- |
| A partir de 1500px | Mais respiro na abertura e fotografia com altura mínima de 530px. |
| Até 1100px | Margens de 28px; intervalos menores; ocultação do descritor ao lado do logo. |
| Até 800px | Margens de 20px; seções principais em uma coluna; navegação textual oculta; CTA do cabeçalho permanece. |
| Até 480px | Margens de 18px; comparação, fatos institucionais e faixa de confiança em uma coluna; ações principais largas. |

O cabeçalho é fixo durante a rolagem: 88px no desktop, 76px até 800px e 72px
até 480px. A fotografia principal troca a composição vertical do desktop por
recortes horizontais de 290px e 225px nos limites menores. O painel usa 34px
de preenchimento no desktop, 30px até 800px e 25px/20px até 480px.

Até 800px, o CTA inferior fica a 20px das laterais e respeita a área segura do
dispositivo. Ele começa oculto e só aparece fora da abertura e da seção de
orientação, conforme a observação de interseção; qualquer uma dessas seções
visível o oculta. Sem `IntersectionObserver`, permanece oculto. O rodapé tem
espaço inferior adicional para essa ação.

Âncoras comuns usam rolagem suave com compensação do cabeçalho. Mudanças de
etapa focam o título sem rolagem automática do navegador e, até 800px, alinham
o painel instantaneamente. Não animar esse reposicionamento de foco.

## Elevation & Depth

As seções editoriais são planas, diferenciadas por tonalidade, espaço e
divisórias finas. As sombras são restritas ao painel interativo, ao CTA móvel
e à resposta de hover dos botões.

### Shadow Vocabulary

- **Painel de orientação** (`0 15px 38px #001c2529`): separação da superfície
  branca sobre o fundo profundo.
- **Hover de ação** (`0 5px 15px #003c451a`): resposta discreta ao apontador.
- **CTA móvel** (`0 6px 28px #003c4533`): ação flutuante sobre conteúdo rolável.

**The Editorial Surface Rule.** Preserve a leitura plana das seções; reserve a
elevação para o painel e as ações que já a utilizam.

## Shapes

Botões e opções têm cantos suavemente arredondados; campos e avisos são um
pouco mais contidos. O painel recebe o raio mais amplo da interface. Não há
pílulas decorativas ou selos ao redor dos nomes dos procedimentos.

A fotografia é a assinatura formal: cantos quase retos e apenas o inferior
direito amplo. A abertura usa `2px 2px 72px 2px`, reduzidos para
`2px 2px 38px 2px` até 800px; a recepção usa `2px 2px 56px 2px`. Retratos e
monogramas dos profissionais são círculos de 58px.

As divisórias têm espessura de 1px. Indicadores de FAQ são chevrons geométricos
feitos com duas bordas de 2px em um quadrado de 9px, girado conforme o estado.
Não são caracteres tipográficos. O aviso de urgência usa um SVG linear.

## Components

### Buttons and links

As ações principais têm altura mínima de 56px, texto centralizado e uma
superfície sólida. O cabeçalho usa a variante compacta de 46px. A variante
clara aparece no encerramento sobre fundo institucional; a vermelha pertence
à saída de urgência. Links textuais e ações de retorno têm área vertical mínima
de 44px e sublinhado ou resposta de sublinhado.

Hover escurece a ação principal e acrescenta sombra, com transição de 0.18s.
A variante clara passa para verde muito claro. O foco usa contorno âmbar de
3px e afastamento de 5px. O botão desabilitado tem fundo e texto apagados,
cursor de espera e nenhuma sombra; o retorno desabilitado fica invisível,
preservando o espaço.

### Header and institutional imagery

Logo oficial UMC à esquerda, âncoras no desktop e uma ação de orientação à
direita. O logo não é redesenhado nem recolorido. Fotografias reais do hospital
e da recepção sustentam a apresentação; retrato confirmado ou monograma simples
representam os profissionais. Legendas e atribuições são texto acessível.

### Orientation panel

Um painel branco mostra uma pergunta por vez, uma indicação textual de etapa
e uma barra nativa de progresso de 4px. A contagem vai de 20% a 100% durante as
cinco perguntas. Cada pergunta usa `fieldset`/`legend` e opções de rádio
nativas; a seleção fica visível pelo controle, pelo fundo claro e pela borda.
Não há avanço automático ao selecionar: o visitante confirma em Continuar.
Voltar conserva as respostas durante o fluxo.

As opções têm altura mínima de 58px, borda de 1px, preenchimento amplo e foco
de 3px no contêiner. Hover e seleção usam fundos claros distintos; o estado
selecionado mantém a borda institucional. A transição de conteúdo dura 0.25s,
com deslocamento horizontal de 8px e opacidade inicial de 0.65. A preferência
por movimento reduzido desliga animações, transições e rolagem suave.

### Functional states

- **Prévia ativa:** faixa no topo e aviso no painel identificam a demonstração.
  A ação final é “Concluir demonstração”; a conclusão declara que nenhum dado
  foi enviado. As respostas vivem apenas na memória da página e são limpas ao
  concluir, reiniciar ou recarregar. O receptor está vazio e não há envio ativo.
- **Seleção ausente ou contato inválido:** mensagem textual vermelha em região
  `role="alert"`; corrigir a entrada remove o erro. A aparência não depende
  somente de cor.
- **Urgência ou dúvida sobre sinais de alerta:** a segunda pergunta encerra o
  fluxo de orientação antes do contato, mostra título e ação vermelhos e um
  link telefônico para SAMU 192. Uma ação explícita permite revisar uma escolha
  feita por engano. A interface não determina gravidade ou diagnóstico.
- **Contato:** nome do próprio solicitante, WhatsApp com DDD, cidade e
  consentimento explícito. Rótulos permanecem visíveis; placeholder é apenas
  exemplo. O telefone pode ser formatado ao sair do campo. Revisar respostas
  retorna à quinta pergunta sem apagar o contato.
- **Conclusão:** mensagem honesta sobre o estado da solicitação e opção de
  reiniciar. A demonstração não simula recebimento real, consulta marcada ou
  indicação de procedimento.
- **Estados futuros já codificados:** envio desabilita os botões e mostra
  “Enviando solicitação…”. Falha ou recebimento não confirmado conserva as
  respostas e apresenta contato institucional. Esses estados dependem de
  ativação separada e receptor verificado; não estão ativos nesta prévia.
- **Sem JavaScript:** conteúdo educativo, FAQ e fontes continuam em HTML; o
  painel apresenta orientação para contato institucional e urgência.

### Contact fields

Campos com 50px de altura, borda definida, preenchimento de 12px e foco visível.
Rótulo, entrada e ajuda formam um grupo vertical. O checkbox de consentimento
usa o controle nativo de 20px ao lado do texto; nunca deve vir pré-marcado.

### FAQ and information disclosures

Use `details`/`summary` nativos, divisórias discretas e perguntas com boa área
de clique. O chevron aponta para baixo fechado e para cima aberto, por rotação
de 45° para 225°. Privacidade e fontes usam a mesma geometria em escala textual
mais discreta. O link de privacidade abre a seção correspondente antes da
navegação por âncora.

## Do's and Don'ts

### Do

- Preserve a identidade UMC e a assinatura discreta da Revian no rodapé.
- Use fotografias institucionais reais, legendas claras e credenciais documentadas.
- Mantenha rótulos visíveis, foco por teclado e texto legível em desktop e celular.
- Preserve a saída de urgência, os avisos de prévia e a conclusão sem envio.
- Mantenha os nomes dos procedimentos como títulos diretos e os chevrons geométricos.
- Respeite movimento reduzido e o reposicionamento instantâneo de foco no quiz móvel.

### Don't

- Não aplique este sistema à identidade Revian da raiz ou de outras rotas.
- Não transforme a narrativa editorial em uma sequência de cartões idênticos.
- Não substitua fotos institucionais por pacientes ou profissionais fictícios.
- Não apresente o questionário como diagnóstico, indicação de tratamento ou consulta confirmada.
- Não publique destinatários privados, dados clínicos em URLs ou dados reais nos exemplos.
- Não exiba o CTA móvel sobre a abertura ou a seção de orientação visível.
