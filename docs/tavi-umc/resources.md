# TAVI: materiais educativos e localização

Revisão em 08/12/2026. Escopo: `/tavi-umc/`. Prévia em revisão, sem publicação.

## Vídeo incorporado na prévia

[Mini Doc. Válvula TAVI](https://vimeo.com/1133958678), produção de Maria Tavares
para a campanha da Sociedade Brasileira de Hemodinâmica e Cardiologia
Intervencionista (SBHCI). Relato em português brasileiro de Rogério e sua esposa.
O material é apresentado como experiência individual, sem promessa de resultado
ou associação do paciente ao UMC. A atribuição da campanha permanece visível.

A página pública do autor identifica a SBHCI como destinatária do trabalho.
O player externo carregou sem erro de privacidade e com `controls=0`, sem
controles visíveis. O início da transcrição em português foi conferido sem
reprodução de áudio. A revisão integral do vídeo e dos créditos segue pendente.
A fonte não é um hospital; não se afirma revisão integral de todas as instituições
que possam aparecer em quadros posteriores.

O iframe e o SDK oficial do Vimeo só carregam no primeiro clique. A interface usa
um botão acessível para reproduzir/pausar (mouse, toque, Enter ou espaço), com
estado de erro e nova tentativa. `autoplay=0`, `dnt=1`, título/avatar/byline ocultos.
Trocar de aba pausa a reprodução, sem retomada automática. O iframe envia somente
a origem como referrer; não recebe respostas, contatos ou códigos de campanha.
O vídeo mantém sua hospedagem e seus créditos originais, sem download/reupload.
Acesso público não equivale a licença de domínio público.

Referências técnicas: [Vimeo Player SDK](https://github.com/vimeo/player.js) e
[modo sem controles](https://help.vimeo.com/hc/en-us/articles/12426285089681-About-embedding-background-and-Chromeless-videos).

## Opções pesquisadas para explicar o procedimento

| Vídeo | Fonte | Resultado da avaliação |
| --- | --- | --- |
| [Afinal, o que é TAVI?](https://www.youtube.com/watch?v=fpHpjILDH1Q) | Afya Cardiopapers | Fonte brasileira de educação médica; candidato explicativo. A reprodução e a revisão integral ainda não foram feitas. |
| [TAVI: tudo o que você precisa saber](https://www.youtube.com/watch?v=i-iCJ89y_nc) | Afya Cardiopapers | Alternativa mais abrangente, voltada à educação médica. Pendente avaliar adequação da linguagem para pacientes e reprodução incorporada. |
| [Guia TAVI](https://precare.ca/pt/guias-de-saude/tavi/) | Precare | Capítulos em português verificados no site original. O player externo retornou erro de privacidade; não incorporado. |

O YouTube permite `controls=0`, mas não remover completamente título, canal e
outros elementos da plataforma. `modestbranding` e `showinfo` não resolvem isso,
conforme a [documentação oficial](https://developers.google.com/youtube/player_parameters?hl=pt-br).
Nenhum candidato do YouTube foi inserido sem explicitar essa incompatibilidade.
O relato da SBHCI não substitui o vídeo explicativo solicitado. Essa parte do
conteúdo permanece pendente; o PR não deve ser considerado concluído.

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

- `npm test`: 23 testes passaram, incluindo ausência de autoplay, play/pause,
  conclusão, falha com nova tentativa e cancelamento ao sair da aba durante carga.
- `node --check tavi-umc/videos.js` passou.
- A configuração local está em `mode: "preview"`, sem endpoint. Essa diferença
  local não integra o PR; a configuração de produção não foi alterada.
- Pendente: conferir o player da página em desktop (1440×1000), celular
  (390×844 e 320×740), especialmente o primeiro toque no Safari/iOS; conferir mapa
  e registrar prints antes/depois. O ambiente bloqueia o servidor local e o
  Chromium de testes. Não se afirma validação visual da landing page.
- Base de antes: `29b09acb88ed58815b2aa30d42a82e8ba965c004`.
- Nenhum formulário real foi enviado. Nenhum merge ou deploy foi executado.
