# TAVI UMC — descoberta e decisões

Pesquisa e entrevista iniciadas em 30/11/2026. Este documento registra fontes e
decisões de produto; não representa revisão médica nem aprovação para publicação.

## Decisões confirmadas

- Rota solicitada: `https://revian.com.br/tavi-umc/`, no repositório `revian-site`.
- TAVI é o foco principal. Angioplastia coronária e cateterismo são conteúdos
  relacionados, com explicações próprias.
- O quiz orienta para avaliação, sem determinar diagnóstico, necessidade de um
  procedimento ou elegibilidade para tratamento.
- A jornada diferencia indicação médica prévia, investigação e busca de informação.
  Sinais de urgência interrompem a captação e direcionam para atendimento imediato.
- O primeiro contato será feito pela equipe UMC, que encaminha ao profissional
  adequado. Não prometer retorno pessoal de um médico específico.
- Na primeira versão, as solicitações serão recebidas no e-mail interno definido pelo responsável;
  integrações com outros sistemas ficam para uma etapa posterior.
- O fluxo atende pacientes e familiares, com até cinco perguntas rápidas sobre
  motivo da busca, indicação médica prévia e localização. Nome e WhatsApp ficam
  no final, com autorização clara para encaminhar as respostas ao UMC. Não coletar
  convênio nesta versão.
- A identidade visual do UMC será protagonista, com fotos reais do hospital e dos
  profissionais e assinatura discreta da Revian no rodapé.

## Fontes institucionais

| Afirmação sustentada | Fonte | Limites de uso |
| --- | --- | --- |
| O ICT integra a cardiologia de alta complexidade do complexo UMC. | [Clínicas UMC](https://www.umcenter.com.br/clinicas/) e [ICT](https://www.umcenter.com.br/locais-de-atendimento/ict-instituto-do-coracao-do-triangulo/) | Não implica resultado garantido ou indicação individual. |
| O complexo reúne hospital, hemodinâmica, exames e clínicas. | [UMC](https://www.umcenter.com.br/) | Descrever estrutura, sem prometer disponibilidade imediata. |
| O UMC documenta utilização de cirurgia robótica desde 2019. | [Notícia institucional](https://www.umcenter.com.br/novidades/novo-robo-chega-ao-umc-unidade-hospitalar-aumentando-a-capacidade-e-precisao-das-cirurgias-roboticas/) | O volume citado na notícia é histórico; não reutilizar como total atual. |
| O hospital mantém atividade de formação em cirurgia cardíaca robótica. | [Curso UMC, programação 2026](https://robotica.hospitalumc.com.br/) | TAVI e angioplastia não devem ser apresentados como cirurgia robótica. |
| Roberto Vieira Botelho é identificado pelo UMC como cardiologista clínico e intervencionista, CRM-MG 22120. | [Publicação UMC](https://www.umcenter.com.br/novidades/por-que-e-tao-importante-passar-por-um-cardiologista-antes-de-algum-procedimento-cirurgico/) | RQE não localizado nas fontes consultadas; não atribuir depoimento, revisão desta página ou promessa de atendimento. |
| Paulo Cesar Santos possui perfil de cirurgia cardiovascular no UMC, com atuação descrita em doenças estruturais e cirurgia cardíaca robótica. | [Perfil UMC](https://www.umcenter.com.br/profissionais/paulo-cesar-santos/cirurgiao-cardiovascular/uberlandia/) | A página informa CRM 34986, sem RQE. |
| Rodrigo Alves da Silva possui perfil no UMC/ICT em cardiologia, hemodinâmica e cardiologia intervencionista. | [Perfil UMC](https://www.umcenter.com.br/profissionais/rodrigo-alves-da-silva-/cardiologista-cardiologia-intervencionista-hemodinamica/uberlandia/) | A página informa CRM 51364, sem RQE. |
| Antônio Donizette de Sena Pereira possui perfil no UMC/ICT em cardiologia, hemodinâmica e cardiologia intervencionista. | [Perfil UMC](https://www.umcenter.com.br/profissionais/antonio-donizette-de-sena-pereira/cardiologista-cardiologia-intervencionista-hemodinamica/uberlandia/) | A página informa CRM 41706, sem RQE. Preservar a grafia da fonte. |

As fontes confirmam vínculos e atividades institucionais, não endossos pessoais da
campanha. Não foram confirmados volumes atuais de TAVI, taxas de sucesso, cobertura
por convênio ou prazo de retorno. Não inventar esses dados, falas ou depoimentos.

## Explicação e encaminhamento

- [UMC: angiografia](https://www.umcenter.com.br/novidades/o-que-e-angiografia-e-por-que-fazer-esse-exame/)
  explica a investigação das artérias e a decisão individualizada pelo médico.
- [Ministério da Saúde: material educativo da SBC](https://bvsms.saude.gov.br/sbc-lanca-material-educativo-para-orientar-pacientes-sobre-sinais-de-alerta-do-infarto/)
  descreve sinais de alerta e orienta acionar o serviço de emergência pelo 192.
- Ausência de indicação prévia não significa ausência de necessidade de cuidado.
  O quiz não deve emitir resultado de baixo risco ou de dispensa de avaliação.

## Benchmark e copy

A [página de TAVI da BP](https://portaldomedico.bp.org.br/tavi/) usa explicação,
autoridade, formulário progressivo, informações sobre o procedimento, perguntas
frequentes e convite ao contato. É dirigida a médicos e solicita CRM e outros dados
profissionais; esses campos não se aplicam à jornada de pacientes desta campanha.

O anexo “Coração da Copy” orienta a estrutura narrativa: público e objetivo claros,
ideia central, explicação do problema, caminho de solução, diferenciais comprovados
e próximo passo. A aplicação proposta usa informação útil, autoridade verificável,
linguagem acolhedora e compromisso progressivo. Resultados e depoimentos do exemplo
anexado não são evidência para o UMC.

## Estado técnico verificado

O site é estático, publicado por GitHub Pages a partir de `main`. Não há backend,
formulário, registro de leads, analytics ou política de privacidade no checkout.
A rota existente `/lp/` usa `noindex, nofollow`; essa configuração não atende ao
objetivo de SEO da nova rota. O contato atual da Revian não é um receptor UMC.

Um link de WhatsApp abre a conversa para o visitante enviar; ele não equivale a
solicitação entregue. Só apresentar confirmação de recebimento após entrega real.

## Fechamento da entrevista

Desenho consolidado confirmado em 30/11/2026. O usuário autorizou implementar
a prévia antes de publicação. A entrega de e-mail precisa de um receptor real; a escolha
técnica está em verificação e não deve ser confundida com integração já ativa.

Proposta de implementação: página responsiva com promessa clara e CTA na primeira
tela, educação sobre TAVI e procedimentos relacionados, autoridade institucional
documentada, quiz progressivo, solicitação de contato e dúvidas frequentes. Usar a mensagem pública “Suas respostas serão encaminhadas para avaliação pela
equipe do UMC”. O endereço interno do destinatário não aparece na página nem nos
assets públicos. Não prometer
prazo de retorno sem confirmação operacional. Preparar SEO indexável, metadados,
canonical e sitemap, além de acessibilidade e verificação em desktop e celular.
Apresentar uma prévia funcional para revisão antes da publicação.


## Revisão 2 — 30/11/2026

As decisões abaixo substituem a sequência inicial de cinco perguntas e a exclusão
de quem responde “não sei” sobre urgência. O pedido de revisão solicita sintomas,
histórico de sopro/estenose, idade e forma de atendimento. O fluxo agora tem seis
perguntas contando pessoa/familiar no hero. Cidade migra para os dados de contato;
idade e convênio não são filtros de exclusão. O resultado orienta a conversa e não
classifica elegibilidade, gravidade ou indicação de procedimento.

O usuário autoriza inserir o prazo operacional porque fará o encaminhamento ao
funcionário: até 1 dia útil para repassar, sem prometer tempo de resposta médica.
Um pacote de validação foi preparado para ele encaminhar, sem mensagem externa.

Fontes verificadas nesta revisão:

- UMC, unidade hospitalar: 130 suítes, 12 salas cirúrgicas e PA 24h. Números
  autodeclarados pela instituição; não são volumes de procedimentos nem resultados.
- CNES 7433867: Rua Rafael Marino Neto, 600, Uberlândia/MG, CEP 38411-186.
  O bairro diverge entre fontes; não foi usado. Registro CNES não substitui CRM.
- SBC/IJCS: retrato e perfil de Roberto Vieira Botelho; doutorado em Ciências USP.
  CRM-MG 22120 vem da publicação UMC já citada. Sem RQE, não anunciamos especialidade
  individual. Sem vínculo específico confirmado com TAVI, não o atribuímos.
- Hospital/Physician adicionados ao JSON-LD com dados verificáveis, sem revisor
  fictício. Revian continua identificada como publicadora/operadora real da página.
- FAQPage reflete as sete perguntas visíveis. O Google retirou resultados ricos
  de FAQ em 7/5/2026, conforme [histórico oficial](https://developers.google.com/search/updates).
  O schema atende à estrutura semântica solicitada, sem promessa de rich results.
- [Política Google](https://support.google.com/adspolicy/answer/7475709?hl=en)
  restringe dados sensíveis em enhanced conversions e uploads de vendas. Mesmo
  eventos de uma campanha de saúde podem revelar interesse: esta implementação
  não usa plataformas de anúncios. Métricas próprias têm payload limitado e UTMs
  são separadas, apenas para a solicitação, com contrato de códigos sem dados pessoais.

Revisão médica nominal, CRM do estabelecimento, diretor técnico, RQE, direitos
finais das imagens, prazo de retorno e número de origem das chamadas seguem
pendentes de confirmação UMC. Não são preenchidos a partir de suposição.

## Revisão 3 — 30/11/2026

A pedido do cliente, a página foi reescrita com foco comercial e menos texto,
seguindo a estrutura do Coração da Copy (problema → mecanismo → solução → autoridade
→ diferencial → CTA) e princípios de As Armas da Persuasão (compromisso pelo
primeiro toque, autoridade do Dr. Roberto Botelho, prova social com números
institucionais verificáveis). O quiz fica dentro do hero e tem cinco perguntas de
toque único (`umc-quiz-v3`); convênio passou a ser opcional na etapa de contato.
Credenciais do Dr. Roberto Botelho vêm de fontes listadas na página; nenhuma fonte
pública consultada liga o UMC/ICT ao TAVI com números, por isso a página não cita
casos ou volume de TAVI.
