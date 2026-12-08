# TAVI: materiais educativos e localização

Revisão de conteúdo em 08/12/2026. Escopo: `/tavi-umc/`.

## Materiais selecionados

| Material | Fonte | Uso na página |
| --- | --- | --- |
| Animação do procedimento TAVI | [VOKA](https://voka.io/pt/our-medical-animation-video-portfolio/the-tavi-procedure/) | Link para a página original com a animação do implante por cateter. A página tem descrição em português; não se presume que a narração do vídeo seja em português. |
| Guia do paciente sobre TAVI | [Precare](https://precare.ca/pt/guias-de-saude/tavi/) | Link para quatro vídeos em português sobre doença valvar, preparação, internação e recuperação. |

Foram escolhidos produtores de conteúdo educativo, sem links para hospitais
concorrentes. As páginas de origem identificam os materiais e seus autores;
a reprodução integral dos vídeos e eventuais créditos internos ainda precisam
ser conferidos na revisão visual.

São conteúdos de acesso público, não uma declaração de licença de domínio público.
Os vídeos e suas miniaturas não foram copiados nem hospedados no site. Os links
identificam a fonte, abrem em nova aba e não enviam o referrer. Não há autoplay,
player externo ou novo script de vídeo na landing page. A orientação de indicação
individual já existente permanece abaixo dos materiais.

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

- `npm test`: 19 testes existentes passaram após as alterações.
- Conferência estática de HTML/CSS, âncoras, atributos dos links, JSON-LD,
  preservação do questionário/configuração e diff limitado ao escopo solicitado.
- Layout implementado com duas colunas para vídeos no desktop e uma até 720 px;
  localização em uma coluna até 1020 px, com botões empilhados até 720 px.
- Pendente: validar visualmente em 1440×1000, 390×844 e 320×740, reproduzir os vídeos,
  conferir o destino do mapa incorporado e anexar prints de antes/depois ao PR.
  O ambiente bloqueou a abertura de servidor local, a inicialização do Chromium
  de testes e a navegação do navegador integrado para arquivos locais. Não foram
  produzidas capturas, e não se afirma validação visual.
- Base consultada: `29b09acb88ed58815b2aa30d42a82e8ba965c004`.
- Nenhum formulário real foi enviado. Nenhum merge ou deploy foi executado.
