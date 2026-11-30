# Receptor do formulário UMC TAVI (Google Apps Script)

Recebe as solicitações de `revian.com.br/tavi-umc`, grava numa planilha privada da
conta Revian que publica o script e envia um e-mail de aviso **sem dados do
paciente**. Nome, WhatsApp e respostas ficam só na planilha.

Este diretório não é publicado no site (ver `.github/workflows/pages.yml`). Não
coloque e-mails, IDs de planilha ou tokens aqui: o repositório é público.

## Publicar (uma vez, ~5 min)

1. Com a conta Google da Revian, abra <https://script.new>.
2. Apague o conteúdo e cole todo o [`Code.gs`](Code.gs). Nomeie o projeto
   `UMC TAVI — receptor`.
3. Engrenagem **Configurações do projeto** → fuso horário `America/Sao_Paulo`.
4. Selecione a função `setup` e clique **Executar**. Autorize o acesso pedido
   (planilhas, e-mail). O log mostra o link da planilha criada.
5. **Implantar → Nova implantação → Tipo: App da Web**
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
6. Copie a URL que termina em `/exec` e coloque em `tavi-umc/config.js`
   (`endpoint`).

`setup()` grava `SHEET_ID` e `NOTIFY_EMAIL` (o e-mail da conta) nas Propriedades
do script. Para avisar outro endereço, altere `NOTIFY_EMAIL` em Configurações do
projeto → Propriedades do script.

## O que o receptor garante

- Valida versão do quiz, consentimento, enums, telefone, tamanhos e UTMs; rejeita
  `urgency=yes` mesmo que o cliente seja burlado.
- Campo-armadilha (`website`) descarta bots sem gravar.
- Idempotente por `requestId`: reenvios não duplicam linha nem e-mail.
- Limite global de 60 solicitações/hora contra spam.
- Neutraliza fórmulas em campos de texto (`=`, `+`, `-`, `@`).
- Não registra conteúdo da solicitação em logs.

## Atualizar o código

Edite `Code.gs` aqui, cole no editor e use **Implantar → Gerenciar implantações →
editar → Nova versão**. Assim a URL `/exec` não muda.
