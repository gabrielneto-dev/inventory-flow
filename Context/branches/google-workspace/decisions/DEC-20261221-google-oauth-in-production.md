---
id: CTX-DEC-20261221-google-oauth-in-production
type: decision
title: Autenticação do Google por OAuth com o app em produção (sem Service Account)
branch: google-workspace
tags: [google-sheets, google-drive, security, decision-log]
status: active
confidence: high
created_at: 2026-12-21
updated_at: 2026-12-21
decided_by: usuário
source_ids: []
related: [CTX-PLN-20261216-stable-google-auth, CTX-FCT-20261219-google-nodes-as-http, CTX-EXP-20261221-new-google-credentials]
supersedes: null
superseded_by: null
---

# OAuth com o app em produção

## Context
- A credencial do Sheets caía e exigia reconexão manual. O app OAuth estava em modo "Testing", em que o Google expira o token de renovação em 7 dias.
- O n8n vai mudar para **outro servidor, que não terá acesso vindo da internet**. O servidor atual tem túnel.

## Options considered
| Opção | Por que sim ou não |
|---|---|
| **OAuth com o app em produção** (escolhida) | Nada muda nos workflows. O n8n só faz chamadas de saída; o endereço de retorno é usado só na hora de conectar |
| Service Account | Num Gmail comum não cria planilha nem salva foto no Drive |
| API key | Só lê dado público |

## Decision
- Seguir com OAuth e publicar o app em produção.
- Páginas de privacidade e termos num Google Sites da conta do usuário (não precisa de servidor nem de URL própria).
- **Manter os 14 nós HTTP do Inventário.** Eles já usam a conta por OAuth (`predefinedCredentialType`), as mesmas credenciais dos nós nativos. Voltar aos nós nativos não traria ganho.

## Consequences
- **Servidor novo, sem URL pública:** conectar uma vez por túnel SSH.
  1. ~~No Google Cloud, cadastrar o redirect `http://localhost:5678/rest/oauth2-credential/callback`.~~ **Feito em 21/12**, ao lado do endereço atual, que continua valendo. Não remover o atual enquanto o n8n estiver neste servidor.
  2. No computador: `ssh -L 5678:localhost:5678 usuario@servidor-novo`.
  3. Abrir `http://localhost:5678` e conectar as credenciais.
  - Login pelo endereço novo: **não testado**. Pressupõe que o usuário tenha SSH no servidor novo e que o n8n use `localhost:5678` como endereço de retorno.
- **Quando:** sem data. Em 21/12 o usuário disse que ainda não tem acesso ao servidor novo e que continua no atual por enquanto.
- **Sem o túnel público, o conector MCP do n8n para de funcionar.** Combinar outro caminho de acesso antes da mudança.
- O webhook do Evolution também precisa alcançar o n8n pela rede interna.

## Risks
- O token ainda pode cair se o usuário revogar o acesso, trocar a senha ou ficar muito tempo sem usar.
- O fim da queda de 7 dias só fica provado depois de **28/12**.
