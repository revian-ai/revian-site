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
  input-border: "#708f93"
  warning-background: "#fff4dc"
  warning-border: "#a66611"
  warning-text: "#61400f"
typography:
  display:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "clamp(2.5rem, 4.3vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.04em"
  display-mobile:
    fontFamily: "Space Grotesk, Inter, sans-serif"
    fontSize: "2.125rem"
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
  portrait: "2px 2px 32px 2px"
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
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.teal}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "15px 25px"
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
  uncertainty-warning:
    backgroundColor: "{colors.warning-background}"
    textColor: "{colors.warning-text}"
    padding: "18px"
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

A primeira escolha aparece na abertura fotográfica e leva ao painel de
orientação logo abaixo. Conteúdo editorial e linhas de comparação aprofundam
a informação depois do questionário. A hierarquia depende de tipografia,
contraste e ritmo; a interação progressiva recebe o principal tratamento de
profundidade. Revian aparece como assinatura discreta no rodapé.

**Key Characteristics:**

- Identidade UMC e fotografias institucionais reais.
- Títulos geométricos com texto amplo e legível.
- Conteúdo editorial separado por espaço e linhas discretas.
- Primeira escolha na abertura e seis perguntas com foco e estados explícitos.
- Movimento breve, funcional e dispensável para compreender a página.

Escopo: somente `/tavi-umc/`. Este documento registra o código construído em
`index.html`, `styles.css`, `script.js`, `quiz-model.js`, `analytics.js` e
`config.js`, após as correções finais da revisão 2 em 2026-11-30. O contexto durável está em `../PRODUCT.md`; a estratégia desta
superfície está em `../docs/tavi-umc/design.md`; o contrato funcional está em
`../docs/tavi-umc/intake.md`. Não redefine a identidade Revian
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
- **Warning background / border / text — aviso de dúvida:** superfície âmbar,
  borda lateral fina e texto escuro para orientação imediata sobre sinais de alerta.

### Neutral

- **Ink:** títulos e texto de maior ênfase.
- **Muted:** explicações, legendas, ajuda de campo e informações auxiliares.
- **White:** página, painel, campos e texto sobre fundos escuros.
- **Wash:** fundo da abertura.
- **Soft:** fundo da comparação de procedimentos.
- **Line:** divisórias editoriais, FAQ e separações institucionais.
- **Input border:** contorno dos campos de contato, com contraste mínimo de 3:1
  contra branco.

**The State Color Rule.** Reserve o vermelho para urgência e erros, e o âmbar
para foco, avisos de demonstração e orientação diante de dúvida sobre urgência.

O CSS também declara turquesa vivo e dourado, mas não os aplica aos componentes
atuais. Eles não constituem uma segunda hierarquia de ações neste sistema.

## Typography

**Display Font:** Space Grotesk, com fallback Inter/sans-serif.
**Body Font:** Inter, com fallback Arial/sans-serif.

As duas famílias são servidas localmente em WOFF2 com `font-display: swap`.
Títulos usam formas geométricas e espaçamento levemente fechado; o corpo usa
ritmo aberto. Não há fonte de ícones ou texto de interface transformado em
caixa-alta. Apenas o registro técnico de eventos da prévia usa monospace
(0.8125rem/1.8), dentro de um detalhe de revisão.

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
longas podem chegar a 65ch. Em telas de até 480px, a abertura usa o token
display-mobile, os títulos de seção 2.1rem e as perguntas 1.4rem. A introdução
do quiz usa 1.75rem até 800px. A pergunta do hero e a identificação profissional
usam Inter, com tom direto: 600 em 1.125rem/1.4 e 400 em 1.2rem/1.5,
respectivamente; no celular menor, passam a 1rem e 1.125rem.

## Layout

O conteúdo fica centralizado em um contêiner máximo de 1220px. A largura padrão
reserva 44px de cada lado. Seções principais usam o espaçamento vertical
registrado nos tokens, com intervalos menores dentro de cada grupo.

A ordem atual é abertura com primeira escolha, questionário, sintomas,
explicação de TAVI, comparação, hospital, FAQ e encerramento. No desktop,
a abertura combina texto e fotografia em duas colunas próximas de
igual largura, com intervalo de 54px. Explicação, hospital, orientação e FAQ
usam duas colunas com proporções próprias e intervalos de 85px a 96px. A
comparação é uma sequência de linhas de três colunas: nome, explicação e ação.
Não é uma grade de cartões. Os nomes aparecem diretamente, sem pequenas
etiquetas acima deles.

| Limite observado | Comportamento |
| --- | --- |
| A partir de 1500px | Mais respiro na abertura e fotografia com altura mínima de 530px. |
| Até 1100px | Margens de 28px; intervalos menores; ocultação do descritor ao lado do logo. |
| Até 800px | Margens de 20px; seções em uma coluna; painel do quiz antes da introdução; passos explicativos do quiz ocultos; navegação textual oculta; CTA do cabeçalho permanece. |
| Até 480px | Margens de 18px; comparação, sintomas, fatos institucionais, perfil médico e faixa de confiança em uma coluna; as duas escolhas do hero permanecem lado a lado. |

O cabeçalho é fixo durante a rolagem: 88px no desktop, 76px até 800px e 72px
até 480px. A fotografia principal troca a composição vertical do desktop por
recortes horizontais de 290px e 225px nos limites menores. O painel usa 34px
de preenchimento no desktop, 30px até 800px e 25px/20px até 480px.

Até 800px, o CTA inferior fica a 20px das laterais e respeita a área segura do
dispositivo. Ele começa oculto e só aparece fora da abertura e da seção de
orientação, conforme a observação de interseção; qualquer uma dessas seções
visível o oculta. Sem `IntersectionObserver`, permanece oculto. O rodapé tem
espaço inferior adicional para essa ação.

Âncoras comuns usam rolagem suave com compensação por margem no destino. O
deslocamento padrão é 112px, ou 96px até 800px; quando disponível, um observador
atualiza esse valor para a altura real do cabeçalho mais 20px. Mudanças de etapa
focam o título sem rolagem automática do navegador e alinham o painel
instantaneamente em desktop e celular. Não animar esse reposicionamento de foco.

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
`2px 2px 38px 2px` até 800px; a recepção usa `2px 2px 56px 2px`. O único
retrato profissional é retangular, com o raio portrait: 210 × 264px no desktop,
140 × 176px até 800px e 180 × 225px até 480px.

As divisórias têm espessura de 1px. Indicadores de FAQ são chevrons geométricos
feitos com duas bordas de 2px em um quadrado de 9px, girado conforme o estado.
Não são caracteres tipográficos. O aviso de urgência usa um SVG linear; o
aviso de dúvida usa uma borda lateral de 1px, sem faixa decorativa espessa.

## Components

### Buttons and links

As ações principais têm altura mínima de 56px, texto centralizado e uma
superfície sólida. O cabeçalho usa a variante compacta de 46px. A variante
clara aparece no encerramento sobre fundo institucional; a vermelha pertence
à saída de urgência. No hero, “Para mim” usa o botão principal e “Para um
familiar” a variante transparente com borda de 1px na cor do texto. Esses dois
botões registram a primeira resposta e avançam diretamente à pergunta de alerta. Links textuais e ações de retorno têm área vertical mínima
de 44px e sublinhado ou resposta de sublinhado.

Hover escurece a ação principal e acrescenta sombra, com transição de 0.18s.
A variante clara passa para verde muito claro; a variante de contorno recebe
fundo profundo e texto branco, mantendo-se sem sombra. O foco usa contorno âmbar de
3px e afastamento de 5px. O botão desabilitado tem fundo e texto apagados,
cursor de espera e nenhuma sombra; o retorno desabilitado fica invisível,
preservando o espaço.

### Header and institutional imagery

Logo oficial UMC à esquerda, âncoras no desktop e uma ação de orientação à
direita. O logo não é redesenhado nem recolorido. Fotografias reais do hospital
e da recepção sustentam a apresentação. A faixa de confiança apresenta os fatos
institucionais de 130 suítes, 12 salas cirúrgicas e pronto atendimento 24h, com
link para a fonte. Um único retrato de Roberto Vieira Botelho acompanha a
identificação neutra “Médico · CRM-MG 22120”; o perfil não implica revisão deste
conteúdo nem atendimento garantido por ele. Legendas e atribuições são texto
acessível.

A abertura usa WebP responsivo com versões de 480, 800 e 1440px, e o retrato
também usa WebP. O compartilhamento usa uma imagem dedicada de 1200 × 630px.
O HTML contém título, descrição, canonical e um grafo de dados estruturados
para MedicalWebPage, Hospital, Physician e FAQPage. Esses metadados descrevem
o conteúdo construído; não são evidência de publicação ou indexação.

### Orientation panel

Um painel branco mostra uma pergunta por vez, uma indicação textual de etapa
e uma barra nativa de progresso de 4px. A contagem vai de 17% a 100% durante
as seis perguntas: pessoa, sinais de alerta, sintomas aos esforços, histórico
médico relatado, faixa etária e forma de atendimento. Idade e cobertura
contextualizam a conversa; não excluem pessoas nem indicam tratamento.

Cada pergunta usa `fieldset`/`legend`. Sintomas aceita múltiplos checkboxes;
“Nenhum desses sinais” e “Não sei informar” são opções exclusivas. As demais
perguntas usam rádios. A seleção fica visível pelo controle, fundo claro e
borda. No painel, o visitante confirma em Continuar; somente os dois botões
iniciais do hero avançam diretamente. Voltar conserva as respostas.

As opções têm altura mínima de 58px, borda de 1px, preenchimento amplo e foco
de 3px no contêiner. Hover e seleção usam fundos claros distintos; o estado
selecionado mantém a borda institucional. A transição de conteúdo dura 0.25s,
com deslocamento horizontal de 8px e opacidade inicial de 0.65. A preferência
por movimento reduzido desliga animações, transições e rolagem suave.

### Functional states

- **Prévia ativa:** faixa no topo e aviso no painel identificam a demonstração.
  A ação final é “Concluir demonstração”; a conclusão declara que nenhum dado
  foi enviado. As respostas vivem apenas na memória da página e são limpas ao
  concluir, reiniciar ou recarregar. Receptor e coletor estão vazios: nem
  solicitações nem eventos são transmitidos.
- **Seleção ausente ou contato inválido:** mensagem textual vermelha em região
  `role="alert"`; corrigir a entrada remove o erro. A aparência não depende
  somente de cor.
- **Sinais de alerta confirmados:** “Sim” na segunda pergunta encerra a captação
  comum, mostra título e ação vermelhos e ligação para SAMU 192. Uma ação
  explícita permite revisar uma escolha feita por engano.
- **Dúvida sobre sinais de alerta:** exibe uma etapa própria com aviso âmbar,
  ligação para SAMU e o botão “Continuar para deixar meu contato”. O aviso
  reaparece no contato e na conclusão, não em todas as perguntas. A continuidade
  é para orientação não urgente; não substitui ajuda imediata. Esse comportamento
  depende de aprovação clínica do UMC antes da ativação.
- **Contato:** nome do próprio solicitante, WhatsApp com DDD, cidade e
  consentimento explícito. Rótulos permanecem visíveis; placeholder é apenas
  exemplo. O telefone pode ser formatado ao sair do campo. Revisar respostas
  retorna à sexta pergunta sem apagar o contato. A orientação anterior ao
  formulário varia conforme estenose/TAVI relatados, sopro, recomendação
  coronária, sintomas ou busca geral, sem diagnosticar ou indicar procedimento.
- **Conclusão:** mensagem honesta sobre o estado da solicitação e opção de
  reiniciar. A demonstração não simula recebimento real, consulta marcada ou
  indicação de procedimento. Uma lista sugere manter WhatsApp disponível,
  separar exames existentes e salvar o telefone institucional.
- **Telefone e prazo:** o link de ligação ICT/UMC aparece no hero, formulário e
  conclusão. Não é apresentado como WhatsApp ou número garantido de retorno.
  “Até 1 dia útil” é prazo de encaminhamento da solicitação; o prazo do retorno
  depende da equipe.
- **Estados futuros já codificados:** envio desabilita campos e botões e mostra
  “Enviando solicitação…”. Falha ou recebimento não confirmado conserva as
  respostas e apresenta contato institucional. Esses estados dependem de
  ativação separada, receptor HTTPS configurado e aprovação clínica real para
  `umc-quiz-v2`, com responsável e data. Não estão ativos nesta prévia.
- **Sem JavaScript:** conteúdo educativo, FAQ e fontes continuam em HTML; o
  painel apresenta orientação para contato institucional e urgência.

### Contact fields

Campos com 50px de altura, borda de 1px na cor input-border, preenchimento
de 12px e foco visível. O contorno mantém contraste mínimo de 3:1 contra branco.
Rótulo, entrada e ajuda formam um grupo vertical. O checkbox de consentimento
usa o controle nativo de 20px ao lado do texto; nunca deve vir pré-marcado.

### FAQ and information disclosures

Use `details`/`summary` nativos, divisórias discretas e perguntas com boa área
de clique. O chevron aponta para baixo fechado e para cima aberto, por rotação
de 45° para 225°. Privacidade e fontes usam a mesma geometria em escala textual
mais discreta. O link de privacidade abre a seção correspondente antes da
navegação por âncora.

Na prévia, um detalhe separado mostra até 50 eventos locais do funil. Cada
evento contém apenas nome, versão e, nas etapas de pergunta, ordinal de 1 a 6.
Não inclui respostas, contatos, idade, convênio, resultado ou identificadores
de visitante. O envio futuro é agregado, próprio e condicionado a endpoint
HTTPS explícito na mesma origem; falhas de medição não bloqueiam o formulário.
Não há transmissão nesta prévia. Códigos de campanha permitidos podem acompanhar
a solicitação futura, separados dos eventos; o contrato de intake define os
limites de atribuição.

## Do's and Don'ts

### Do

- Preserve a identidade UMC e a assinatura discreta da Revian no rodapé.
- Use fotografias institucionais reais, legendas claras e credenciais documentadas.
- Mantenha rótulos visíveis, foco por teclado e texto legível em desktop e celular.
- Preserve a saída de urgência, a continuidade explícita após dúvida e a prévia sem envio.
- Mantenha os nomes dos procedimentos como títulos diretos e os chevrons geométricos.
- Respeite movimento reduzido e o reposicionamento instantâneo de foco no quiz.

### Don't

- Não aplique este sistema à identidade Revian da raiz ou de outras rotas.
- Não transforme a narrativa editorial em uma sequência de cartões idênticos.
- Não substitua fotos institucionais por pacientes ou profissionais fictícios.
- Não apresente o questionário como diagnóstico, indicação de tratamento ou consulta confirmada.
- Não publique destinatários privados, dados clínicos em URLs ou dados reais nos exemplos.
- Não exiba o CTA móvel sobre a abertura ou a seção de orientação visível.
