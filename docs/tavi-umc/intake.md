# Contrato do formulário UMC

A prévia está em `mode: "preview"` no arquivo `tavi-umc/config.js`. Ela não faz
requisições de envio, não usa cookies, analytics ou armazenamento persistente.
O resultado é identificado como demonstração, sem confirmação fictícia de entrega.

## Receptor ainda não ativado

O site é estático e não possui backend de envio de e-mail. O código do formulário
está preparado para um receptor HTTPS, mas nenhum receptor foi provisionado ou
conectado nesta etapa de prévia. Não trocar o modo antes de validar esse serviço.
O destinatário definido pelo usuário deve existir apenas na configuração privada
do receptor, nunca no HTML, no JavaScript, em URLs ou neste repositório público.

Mensagem pública aprovada: **Suas respostas serão encaminhadas para avaliação
pela equipe do UMC.** Não informar o endereço interno de recebimento ao visitante.

## Requisição

`POST` para o endpoint configurado, `Content-Type: application/json`, sem cookies.

```json
{
  "requestId": "UUID reutilizado em nova tentativa da mesma solicitação",
  "answers": {
    "person": "self | family",
    "urgency": "no",
    "history": "recommended | investigating | information",
    "interest": "tavi | cateterismo | angioplastia | unsure",
    "location": "uberlandia | region | other"
  },
  "contact": {
    "name": "Pessoa de Teste",
    "phone": "34999990000",
    "city": "Cidade de Teste"
  },
  "consent": true,
  "consentVersion": "umc-contact-v1",
  "website": ""
}
```

O receptor precisa validar novamente o payload, impor limites de tamanho e de
frequência, aceitar somente as origens configuradas, rejeitar o honeypot preenchido
e não registrar dados pessoais em logs. A validação do navegador não é uma barreira
de segurança. Para sinais de urgência, não aceitar a solicitação pelo fluxo comum.

Usar destinatário fixo e conteúdo de e-mail escapado, sem valores do usuário em
cabeçalhos. A entrega precisa ser idempotente por `requestId`, inclusive em caso
de timeout, com registro durável que permita recuperar o resultado sem reenvio.

## Resposta

Somente retornar `2xx` com `{"status":"accepted"}` depois de registrar de forma
durável a solicitação para encaminhamento. Isso confirma recebimento da solicitação,
não leitura do e-mail, recebimento pelo UMC ou atendimento realizado.

Erros, respostas inválidas e timeout mantêm as respostas no navegador e mostram
uma opção de nova tentativa e o telefone institucional. Não há retry automático.

## Ativação futura

1. Provisionar receptor separado dos serviços clínicos e alertas do Lakehouse.
2. Configurar destinatário, transporte de e-mail, proteção de dados e operação de
   encaminhamento ao UMC. Confirmar prazo de retenção e canal de direitos do titular.
3. Validar envio e recebimento com dados sintéticos, além de repetição e falhas.
4. Preencher `endpoint` com HTTPS e mudar `mode` para `live`.
5. Rever a página com o UMC e publicar após aprovação da prévia.
