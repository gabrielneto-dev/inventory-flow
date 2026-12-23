---
id: CTX-PLN-20261216-stable-google-auth
type: plan
title: Autenticação do Google que não precise reconectar (depois dos 3 grupos novos)
branch: google-workspace
tags: [google-sheets, google-drive, security]
status: completed
created_at: 2026-12-16
updated_at: 2026-12-23
related: [CTX-DEC-20261221-google-oauth-in-production, CTX-EXP-20261221-new-google-credentials, CTX-FCT-20261214-drive-sheets-structure, CTX-FCT-20261214-sheets-read-quota]
---

# Autenticação estável do Google

## Situação em 21/12/2026
- **Feito:** o app estava mesmo em "Testing" (hipótese 1 confirmada). Foi publicado em produção, com páginas de privacidade e termos. As três credenciais foram reconectadas e testadas (`CTX-EXP-20261221-new-google-credentials`).
- **Escolha:** só OAuth, sem Service Account (`CTX-DEC-20261221-google-oauth-in-production`). O "desenho provável" abaixo foi descartado.
- **Falta:**
  1. depois de **28/12**, conferir se as credenciais continuam funcionando e concluir o plano;
  2. no servidor novo, conectar por túnel SSH (passos na decisão; o redirect `localhost` já foi cadastrado em 21/12);
  3. alerta de credencial caída (ideia, não aprovada).

## Problema (fato)
Em 15–16/12/2026 a credencial OAuth "Google Sheets account" (`eS7leobUGsFweJmh`) parou com "refresh token expired / access revoked" e precisou ser reconectada à mão. A credencial OAuth "Drive" (`wxDFQewWuW3oyiu8`) continuou funcionando no mesmo momento.
Enquanto a credencial está caída, toda foto que chega ao Inventário falha na consulta/gravação do Sheets (⚠️). O usuário não pode depender de reconectar a cada queda.

## Pedido do usuário
Estudar uma forma de autenticar sem reconexão manual, depois de terminar a implantação dos grupos Tablet's / Notebook's / Educatron's.

## Hipóteses de 16/12
1. **App OAuth em modo "Testing"** no Google Cloud: nesse modo o refresh token expira em 7 dias. Passar o app para "In production" (tela de consentimento) faz o token durar. É o ajuste mais barato; conferir antes de qualquer outra mudança.
2. Token revogado por troca de senha, limite de tokens por cliente/conta, ou reconexão em outra credencial com o mesmo client id.

## Opções
| Opção | Vantagem | Limitação |
|---|---|---|
| App OAuth "In production" | Nenhuma mudança nos workflows | Ainda pode cair se o usuário revogar acesso ou trocar a senha |
| Service Account (chave JSON) para o **Sheets** | Não expira, sem login | Só edita planilhas compartilhadas com o e-mail da conta de serviço; numa conta Gmail pessoal ela não tem Drive próprio, então **não cria** planilhas nem sobe fotos (só num Drive compartilhado, recurso do Workspace pago) |
| API key simples | — | Só lê dados públicos; não serve para gravar |

Desenho provável (descartado em 21/12): Service Account para ler/gravar nas planilhas (compartilhar a pasta do inventário com ela) + OAuth "In production" para criar planilhas e salvar fotos no Drive.

## Também fazer
- Alerta quando uma credencial cair (ex.: erro `credential-invalid` → mensagem no grupo Configs), para não descobrir pelos ⚠️.

## Não fazer
- Não guardar a chave JSON da Service Account em `Context/`, `backups/` ou no Git (repositório público). Só no cofre de credenciais do n8n.

## 23/12: encerrado
- Feito: app OAuth em produção, 3 credenciais reconectadas em 21/12, alerta de credencial caída a cada 15 min (`CTX-FCT-20261221-credential-alert`).
- 23/12: Alerta de Credenciais com Drive, Sheets, Sheets Trigger e Gemini ok (exec. 37420, 14h36) e nenhuma execução com erro no dia.
- A prova de "mais de 7 dias" (28/12 ~16h36) fica **automática**: se uma credencial cair, o Alerta avisa no Configs. Aí é só reconectar no n8n (Credentials → a credencial → Sign in with Google). Não há conferência manual pendente.
