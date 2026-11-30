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
