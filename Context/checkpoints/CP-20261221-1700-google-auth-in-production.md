---
id: CTX-CP-20261221-1700-google-auth-in-production
type: checkpoint
title: App do Google em produção, credenciais reconectadas e foto real aprovada na 5b017729
branch: global
tags: [google-sheets, google-drive, security, testing, whatsapp]
status: active
created_at: 2026-12-21
updated_at: 2026-12-21
related: [CTX-CP-20261221-0330-network-fix-published, CTX-DEC-20261221-google-oauth-in-production, CTX-PLN-20261216-stable-google-auth, CTX-EXP-20261221-new-google-credentials]
---

# Session Checkpoint

## Objective
Acabar com a reconexão manual do Google, de um jeito que funcione também no servidor novo, sem acesso vindo da internet.

## What changed
- **Google Cloud:** o app OAuth "n8n" saiu de "Testing" para **"Em produção"**, com links de privacidade e termos. Domínios autorizados: o do usuário e `google.com` (o Google exigiu, por causa do Google Sites).
- **Site:** Google Sites "GNS Lab - Privacidade e Termos", publicado na conta do usuário. As três páginas abrem sem login.
- **n8n:** o usuário reconectou "Google Sheets account", "Drive" e "Sheets Trigger account" (~19:36 UTC).
- **Google Cloud, depois do primeiro salvamento:** redirect `http://localhost:5678/rest/oauth2-credential/callback` acrescentado ao cliente OAuth. O endereço atual continua; conferido depois de recarregar.
- **Workflows de produção: nenhuma mudança.**

## Decisions
- OAuth em produção, sem Service Account; manter os nós HTTP → `CTX-DEC-20261221-google-oauth-in-production`.
- O usuário escolheu testar a foto real de dia ("Testar agora"), ciente do risco. A regra geral continua sendo à noite.

## Discoveries
- Os 14 nós HTTP do Inventário já usam a conta por OAuth: não havia nó para trocar.
- Dá para testar o fluxo inteiro a qualquer hora, sem WhatsApp e sem mudar a configuração global → `CTX-FCT-20261220-test-agent-and-simulated-errors`.

## Failed approaches worth remembering
- **Reconectar credencial OAuth pelo agente:** a janela de login do Google abre fora do alcance dele, e a credencial ficou desconectada por alguns minutos. A reconexão é sempre com o usuário.
- **Google Sites:** digitar pelo navegador perde os acentos; colar funciona.
- **Tabela de log:** filtro `like` + `createdAt` voltou vazio; por `msg_id` exato funcionou.

## Current state (21/12 ~19:50 UTC)
- **Produção:** Roteador `d1b7b216`, Fila `fb592958`, Inventário `5b017729`, Cofigs, Config Grupos e Config Escolas sem mudança. Os seis ativos.
- **Fila vazia;** nenhuma execução com erro desde 03:20 UTC.
- **Configuração:** 27145 / inventário 2, **válida até 23h59 de 21/12**.
- **Workflows temporários arquivados:** `hI8QAbZYvukI59W8`, `FOUNQoV0a5M66a4u`, `4bohMHBegzSaNbyD`.
- **Próximo id de teste:** `TESTE-CLAUDE-0577`.
- **Só no computador do usuário, fora do Git:** `site-gnslab/` (textos do site, com o e-mail de contato), `diag.txt` e `diag2.txt`. Não commitar.

## Open questions
- ~~O usuário acessa o servidor novo por SSH?~~ Ainda não; segue no servidor atual por enquanto.
- Como o agente vai acessar o n8n quando não houver túnel?
- Limpar a `mensagem` da linha `sombra` id 5? Corrigir o Cofigs que responde em dobro?

## Next steps
1. Depois de **28/12**: conferir se as credenciais continuam funcionando; se sim, concluir o plano.
2. Usuário, com sudo: DNS fixo no `daemon.json` (`CTX-FCT-20261220-docker-dns-after-reboot`).
3. Etapas 5b e 5c (`CTX-PLN-20261218-overload-protection`).
4. Mudança de servidor, quando o usuário tiver acesso ao novo.

## Context records created or updated
- **Criados:** a decisão e o experimento acima.
- **Atualizados:** stable-google-auth, google-nodes-as-http, network-errors-and-ipc, test-agent-and-simulated-errors, safe-test-procedure, test-coverage, índices, STATE, MAP, changelog e catálogo.
- **Corrigidos:** versões no índice de workflows, local do código dos nós de teste e contagem de casos no checkpoint das 03:30.
