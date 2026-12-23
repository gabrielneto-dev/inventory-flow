---
id: CTX-DEC-20261215-public-repository
type: decision
title: O repositório do projeto no GitHub fica público
branch: global
tags: [security]
status: active
created_at: 2026-12-15
updated_at: 2026-12-22
related: [CTX-DEC-20261214-defer-apikey-rotation]
---

# Repositório público

## Decisão
Em 15/12/2026 o usuário decidiu manter `gabrielneto-dev/inventory-flow` público, depois de avisado do que ficaria visível. Não perguntar de novo a cada envio.

## Consequências
- Tudo o que entra em `Context/`, `backups/` e `scripts/` é público, inclusive no histórico do Git.
- Não incluir senha, token, apikey, telefone, e-mail pessoal ou foto em arquivos novos.
- Não descrever falhas de segurança novas nos arquivos: avisar o usuário na conversa.
- Procurar segredos antes de cada envio.

## Arquivos antigos com contatos (22/12)
O número e o LID do bot (3 arquivos antigos) e os ids dos grupos "IV - ..." (cerca de 10 arquivos) continuam no repositório. Em 22/12 o usuário decidiu **deixar como está**: não trocar por marcadores nem limpar o histórico. Não perguntar de novo. Arquivos novos continuam usando marcadores (ex.: `<NUMERO_DO_BOT>`).

## Rever se
O projeto passar a guardar dados de pessoas ou credenciais.
