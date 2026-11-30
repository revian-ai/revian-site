# Validação da prévia UMC

Data: 30/11/2026. Branch local: `codex/tavi-umc`. Base existente: `5ee390d`.
Capturas da nova rota representam o código do commit `cde3b1c`, ainda não
publicado. As capturas anteriores correspondem à homepage de `5ee390d`. Dados de contato usados na verificação são inteiramente sintéticos.

## Verificações concluídas

- `npm test`: 7 testes aprovados. Cobrem urgência e incerteza, busca informativa,
  familiares, regiões, respostas inválidas, telefone, consentimento, modo de
  demonstração e estrutura SEO/fallback sem JavaScript no HTML.
- `node --check tavi-umc/script.js` e `git diff --check`: sem erros.
- Navegador: perguntas obrigatórias, fluxo com indicação prévia, busca informativa,
  revisão mantendo a opção selecionada, telefone inválido, consentimento ausente,
  conclusão demonstrativa e saída de urgência com link `tel:192` sem coleta.
- Rótulos do formulário acessíveis por nome. Mensagens de erro usam `role=alert`.
- Sem rolagem horizontal em 320, 390, 555, 768, 1024 e 1440 pixels de largura.
- Todas as imagens carregadas, links locais resolvidos e sem erros ou avisos no
  console durante os fluxos verificados.
- Homepage, `/lp/`, identidade existente e CNAME idênticos à base Git.
- Sem endereço interno de e-mail nos arquivos públicos da campanha. Sem analytics,
  cookies de coleta ou persistência das respostas em localStorage/sessionStorage.

## Evidências visuais

Arquivos em `.impeccable/review/`:

- `before-desktop.jpg` e `before-mobile.jpg`: homepage existente, o ponto de entrada
  anterior; não havia jornada UMC no site.
- `desktop.jpg`: nova página, viewport 1440 × 1000.
- `mobile.jpg`: nova página, viewport 390 × 844.
- `user.jpg`: nova página, viewport do painel 555 × 852.
- `desktop-hero.jpg`: primeira tela desktop; a abertura móvel consta em `mobile.jpg`.
- `mobile-contact.jpg`, `mobile-emergency.jpg` e `mobile-success.jpg`: estados do
  formulário, exclusivamente com exemplos sintéticos.

O detector Impeccable executou uma vez em modo reduzido (dependências de parsing
indisponíveis). Seus avisos sobre Inter/Space Grotesk foram mantidos por serem as
fontes institucionais observadas no site UMC; a animação de largura foi removida.
Isso não equivale a auditoria automatizada completa de acessibilidade.

Na revisão independente, a confirmação móvel foi recapturada após ajustar a
rolagem para posicionamento imediato; o título ficou inteiramente visível abaixo
do cabeçalho. O CTA fixo fica oculto durante a abertura e o questionário. A revisão
também pediu a remoção de três rótulos redundantes acima dos procedimentos e a
troca dos sinais tipográficos de expansão por chevrons geométricos. Ambos os
ajustes foram classificados como resolvidos no veredito final (`ship`), limitado
a esses dois itens. Os três viewports principais foram recapturados.

## Limites

Nenhum e-mail foi enviado, receptor provisionado ou dado real coletado. A resposta
de rede do futuro receptor ainda não foi validada. Não houve push, PR, deploy,
indexação real ou validação de posição no Google. A aprovação clínica/institucional
e a ativação do receptor permanecem etapas para publicação, fora desta prévia.

## Revisão 2 — conversão, orientação e medição

Registro de 30/11/2026. Antes: `2dfaf52`. Depois: commit da revisão 2 que contém
este registro (identificado pelo histórico Git). As imagens anteriores desta
revisão representam a primeira página UMC, não a homepage Revian.

- `npm test`: 16 testes aprovados, incluindo sintomas combináveis/exclusivos,
  urgência, continuação de dúvida em prévia, bloqueio do modo live sem aprovação
  clínica, orientação por histórico, ausência de exclusão por idade/convênio,
  consentimento booleano, contrato de eventos sem respostas/contatos e filtragem
  de códigos UTM. FAQPage corresponde exatamente às sete perguntas visíveis.
- Navegador CUA: primeiro toque no hero abre a segunda pergunta; teclado Enter
  funciona nas ações; “não sei” mostra o aviso, permite continuar e chega à
  conclusão demonstrativa com dados fictícios; “sim” sobre urgência termina no
  SAMU. Sintomas múltiplos não coexistem com “nenhum”.
- Caminhos verificados: familiar, 65–74 anos, convênio e estenose; solicitante,
  menos de 65 anos, particular e recomendação de cateterismo/angioplastia.
  Ambos chegam à orientação correspondente. Erro de nome vazio e consentimento
  são validados antes de concluir.
- Na prévia, o registro de eventos mostrou início, visualização/conclusão de
  cada etapa, formulário exibido e `demo_completed`; sem respostas ou contato.
  Não houve evento `submitted`, requisição de coleta ou envio real.
- Sem rolagem horizontal em 320, 375, 390, 555, 768, 800, 1024 e 1440 px.
  Na verificação 390×844, os botões da primeira pergunta terminavam em ~502 px.
  Em 800×600 com `#inicio`, H1 em y=139 px, cabeçalho terminando em y=101 px.
- Nenhum erro de console observado. Identificação nominal, especialidade/RQE e
  revisão clínica não foram inventadas. Limitações de publicação no pacote UMC.
- Imagem de compartilhamento 1200×630; variantes WebP 480/800/1440 px. O desktop
  usa uma variante maior para preservar nitidez no recorte vertical. A variante
  de 480 px tem ~18 KB, contra ~310 KB do JPEG anterior. Não foi executada uma
  medição de Core Web Vitals em produção ou teste de compartilhamento no WhatsApp.
- Detector executado uma vez: sem achados no fallback regex, com parser ausente.
  Isso não é certificação de contraste ou acessibilidade. Fontes institucionais
  preservadas. Proveniência registrada em todos os nove assets raster da rota.

Evidências em `.impeccable/review/revision-2/`:

- `before-desktop.jpg` e `after-desktop.jpg`: 1440×1000, página completa inicial.
- `before-mobile.jpg` e `after-mobile.jpg`: 390×844, página completa inicial.
- `after-desktop-hero.jpg`, `after-mobile-hero.jpg`: primeira tela nas mesmas larguras.
- `after-user-555.jpg`: largura real do painel, 555×852.
- `anchor-800.jpg`: regressão de âncora em 800×600.
- `mobile-uncertainty.jpg`, `mobile-emergency.jpg`, `mobile-contact.jpg` e
  `mobile-success.jpg`: estados da jornada, sem dados de pessoas reais.

A página continua sendo prévia local. Instrumentação implementada e validada não
significa coleta ativa; receptor de solicitações e coletor próprio continuam vazios.
Não houve publicação, indexação, ativação de anúncios ou e-mail nesta revisão.
