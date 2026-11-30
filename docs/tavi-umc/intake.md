# Contrato do formulário UMC — revisão 3

Desde 30/11/2026 a página está em `mode: "live"`. Para pausar o envio, volte a
`mode: "preview"` em `tavi-umc/config.js`: a prévia não transmite solicitações nem
eventos e mostra a demonstração.

## Recepção e encaminhamento

O receptor é um Google Apps Script publicado como app da Web pela conta Revian
(código em `receiver/umc-intake/`, instruções no README desse diretório). Cada
solicitação vai para uma planilha privada dessa conta; o e-mail de aviso não leva
nome, telefone nem respostas. O destinatário e o ID da planilha ficam somente nas
Propriedades do script, nunca em assets, URLs ou documentação pública. A URL `/exec`
é pública por natureza. Não há coletor de métricas: `analyticsEndpoint` exige a
mesma origem, que o GitHub Pages não oferece.

O lançamento foi decidido pela Revian (operação) em 30/11/2026 com a revisão clínica
do UMC pendente (`operatorApproval` em `config.js`). Quando o UMC aprovar, registre
`clinicalApproval` com revisor, CRM e data reais. A Revian encaminha a solicitação; isso não confirma recebimento pelo UMC.

Mensagem pública: **Suas respostas serão encaminhadas para avaliação pela equipe
do UMC em até 1 dia útil.** Prazo de encaminhamento autorizado pelo usuário em
30/11/2026, pois ele fará o repasse. Não é prazo de contato da equipe ou do médico.
O ICT/UMC `(34) 3256-5900` é um telefone para ligação; não foi confirmado como
WhatsApp nem como número de origem dos retornos.

## Contrato da solicitação

`POST` para o endpoint HTTPS configurado, sem cookies ou referrer:

```json
{
  "requestId": "UUID estável para nova tentativa da mesma solicitação",
  "quizVersion": "umc-quiz-v3",
  "answers": {
    "person": "self | family",
    "urgency": "no | unsure",
    "symptoms": "breath | chest_pain | dizziness | several | none",
    "history": "stenosis | murmur | coronary | no",
    "age": "under65 | 65to74 | 75plus | unsure",
    "coverage": "insurance | private | unsure (opcional; ausente se não escolhido)"
  },
  "contact": { "name": "Pessoa de Teste", "phone": "34999990000", "city": "Cidade de Teste" },
  "consent": true,
  "consentVersion": "umc-contact-v3",
  "attribution": { "utm_source": "google", "utm_medium": "cpc", "utm_campaign": "umc_nov26" },
  "website": ""
}
```

Na v3 todas as perguntas são de escolha única (um toque avança). `symptoms` é uma
string; `several` indica mais de um sinal e `none` agrupa “nenhum ou não sei”.
`coverage` saiu do quiz e é opcional na etapa de contato. Enumerações e rótulos completos estão
em `quiz-model.js`. São relatos do visitante, sem comprovação clínica. Idade e
forma de atendimento não excluem uma pessoa nem indicam um procedimento.

`urgency=yes` encerra a captação comum, com ligação ao SAMU. `unsure` mostra aviso
imediato e permite continuar explicitamente; o alerta reaparece no formulário e
na conclusão. **Esse novo comportamento requer aprovação clínica do UMC.** Todo
envio em modo `live` exige `clinicalApproval` com versão `umc-quiz-v3`, responsável
e data reais. O receptor também deve verificar a versão aprovada e rejeitar
`urgency=yes`; a proteção no cliente não substitui validação no servidor.

O receptor valida todo o payload, consentimento, enums, tamanho, frequência,
origens e honeypot; não registra respostas nem dados pessoais em logs. Usar
receptor fixo, conteúdo escapado e nunca dados do visitante em cabeçalhos de e-mail.
A entrega deve ser idempotente por `requestId` e ter registro durável para recuperar
o resultado após timeout sem duplicar o encaminhamento. Sem retry automático.

Somente responder `2xx` com `{"status":"accepted"}` depois de registrar de forma
durável a solicitação. Erros e timeout preservam os dados no formulário e mostram
o telefone institucional. A prévia termina com `demo_completed`, nunca `submitted`.

## Atribuição de campanha e medição

`attribution` aceita somente `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`
e `utm_term`. Cada valor precisa ser um código de até 64 caracteres alfanuméricos,
hífen ou sublinhado; URLs, e-mails, texto livre e sequências semelhantes a telefones
são descartados. Isso não é um detector de dados pessoais: a operação deve usar
códigos de campanha, sem nomes, contatos ou condições de pessoas. O servidor
precisa validar novamente. Nenhuma URL completa, referrer, gclid ou fbclid é retida.

`analytics.js` aceita apenas os eventos:

- `quiz_started`, `question_viewed`, `question_completed`;
- `emergency_exit`, `contact_form_shown`;
- `submission_attempted`, `submitted`, `submission_failed`;
- `demo_completed` (somente na prévia).

Payload: `{"event":"question_completed","version":1,"step":3}`. Somente eventos
de pergunta têm `step`, ordinal de 1 a 6. Não há respostas, categoria do resultado,
contato, idade, convênio, UTMs, identificador de sessão ou visitante. As contagens
são agregadas; não deduplicam pessoas e revisitas contam novas visualizações.

A prévia mostra um registro de eventos dentro de um detalhe de revisão no rodapé.
A coleta real exige endpoint HTTPS na mesma origem, configurado explicitamente
em `analyticsEndpoint`; a integração ignora falhas, sem interromper o formulário.
O futuro coletor deve agregar contagens, descartar IP/headers/identificadores e
não compartilhar esses eventos com plataformas de anúncios. Não instalar pixels,
SDKs publicitários, gravação de sessão ou captura automática de formulário/URL.
Até eventos de navegação em uma campanha de saúde podem revelar interesse sensível.

## Ativação futura

1. Receber a validação clínica e os dados profissionais de `umc-validation.md`.
2. Provisionar receptor, transporte de e-mail e coletor próprio, separados dos
   serviços clínicos e dos alertas do Lakehouse.
3. Confirmar retenção, acesso, canal para direitos dos titulares e operação do
   encaminhamento em até 1 dia útil.
4. Testar entrega/recebimento, idempotência, falhas e eventos com dados sintéticos.
5. Configurar endpoints e aprovação verdadeira. Só então trocar o modo e publicar
   após revisão da prévia. Não atribuir revisão médica sem autorização do revisor.
