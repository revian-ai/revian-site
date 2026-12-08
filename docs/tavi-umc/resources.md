# TAVI: materiais educativos e localização

Revisão em 08/12/2026. Escopo: `/tavi-umc/`. Prévia em revisão, sem publicação.

## Vídeo incorporado na prévia

[Mini Doc. Válvula TAVI](https://vimeo.com/1133958678), produção de Maria Tavares
para a campanha da Sociedade Brasileira de Hemodinâmica e Cardiologia
Intervencionista (SBHCI). Relato em português brasileiro de Rogério e sua esposa.
O material é apresentado como experiência individual, sem promessa de resultado
ou associação do paciente ao UMC. A atribuição da campanha permanece visível.

A página pública do autor identifica a SBHCI como destinatária do trabalho.
O usuário aprovou esse vídeo e solicitou manter os controles nativos habilitados.
A reprodução externa e o início da transcrição em português foram conferidos
anteriormente. A revisão integral do vídeo e dos créditos não foi realizada.

O iframe usa `controls=1`, `autoplay=0`, `dnt=1` e carregamento tardio. Reprodução,
pausa, volume, avanço e tela cheia ficam sob responsabilidade do player do Vimeo.
Não existe botão sobreposto ao iframe, bloqueio de foco de teclado ou SDK próprio.
O vídeo pode ser usado mesmo se os scripts da landing page estiverem desativados.
O iframe envia somente a origem como referrer; não recebe respostas, contatos ou
códigos de campanha. O vídeo mantém sua hospedagem e seus créditos originais,
sem download/reupload. Acesso público não equivale a licença de domínio público.

Por solicitação do usuário, foram removidos os textos de contexto sobre relato
pessoal/recuperação, as instruções de clique/teclado e o rótulo de idioma. Foram
preservados o título, a descrição, a identificação da campanha e os créditos.

Referência técnica: [parâmetros do player Vimeo](https://help.vimeo.com/hc/en-us/articles/12426260232977-About-Player-Parameters).

## Localização

- Endereço: Rua Rafael Marino Neto, 600, Jardim Karaíba, Uberlândia, MG, CEP 38411-186.
- O botão Google Maps usa o destino publicado no [contato oficial do UMC](https://www.umcenter.com.br/contato/).
- As coordenadas `-18.946857, -48.269705` do mesmo link alimentam o botão Waze,
  seguindo a [documentação de deep links](https://developers.google.com/waze/deeplinks).
- O mapa incorporado consulta o nome e endereço completo do UMC, tem título
  acessível, carregamento tardio e `referrerpolicy="no-referrer"`.
- O endereço e os botões continuam disponíveis se o mapa não carregar.
- O iframe faz uma conexão com o Google; não inclui respostas, contatos ou
  parâmetros de campanha. Não foram adicionadas chaves de API.

## Bio

Removida somente a frase sobre dirigir atualmente as áreas de cardiologia
intervencionista e pesquisa clínica. O parágrafo termina em “Depois, fundou o UMC.”

## Validação

- `npm test`: 19 testes existentes passaram. Os testes do controle personalizado
  foram removidos junto com o módulo substituído pelo player nativo.
- Conferência estática: controles habilitados, autoplay desabilitado, iframe com
  título e tela cheia, sem sobreposição ou bloqueio de teclado; textos removidos.
- A configuração local está em `mode: "preview"`, sem endpoint. Essa diferença
  local não integra o PR; a configuração de produção não foi alterada.
- Pendente: conferir o player da página em desktop (1440×1000), celular
  (390×844 e 320×740), especialmente o primeiro toque no Safari/iOS; conferir mapa
  e registrar prints antes/depois. O ambiente bloqueia o servidor local e o
  Chromium de testes. Não se afirma validação visual da landing page.
- Base de antes: `29b09acb88ed58815b2aa30d42a82e8ba965c004`.
- Nenhum formulário real foi enviado. Nenhum merge ou deploy foi executado.
