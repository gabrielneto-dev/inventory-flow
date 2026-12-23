---
id: CTX-EXP-20261221-new-google-credentials
type: experiment
title: Fluxo completo com as credenciais do Google reconectadas (cópia, WhatsApp e foto real)
branch: testing
tags: [testing, google-sheets, google-drive, gemini, whatsapp]
status: completed
confidence: high
created_at: 2026-12-21
updated_at: 2026-12-21
source_ids: []
related: [CTX-DEC-20261221-google-oauth-in-production, CTX-PLN-20261221-network-errors-and-ipc, CTX-FCT-20261220-test-agent-and-simulated-errors, CTX-FCT-20261214-safe-test-procedure]
---

# Teste das credenciais novas (21/12)

As três credenciais foram reconectadas pelo usuário em 21/12 ~19:36 UTC. Produção não foi alterada.

## 1. Credenciais e nós nativos
- Exec. 19952: as três responderam 200; a do Drive tem permissão de gravar.
- Exec. 19979: `Buscar escolas`, `Buscar Grupos` e `Buscar Pasta` ok; a credencial do gatilho lê a planilha de configuração.

## 2. Fluxo inteiro numa cópia do Inventário (CIE 27054, inventário 1)
Foto, Gemini, Sheets e Drive reais, sem WhatsApp. Técnica em `CTX-FCT-20261220-test-agent-and-simulated-errors`.

| Id | Exec. | Caso | Resultado |
|---|---|---|---|
| 0572 | 19981 | Escola sem planilha | ✅ criou planilha, linha e foto |
| 0573 | 19984 | Mesma foto | 🔄 sem linha nem foto nova |
| 0574 | 19986 | Serial curto `4AB12P50C` | ❌ foto salva como ERRO-SERIAL |
| 0575 | 19988 | Notebook's, IPC → `1PC236N10100448` | ✅ M11W PRO CL (64 GB) |
| 0576 | 19990 | CIE de outro dia | 🏫 |

Planilha com exatamente as 2 linhas certas.

## 3. WhatsApp e produção (~16:45–16:49 BRT)
- `/menu` respondeu. `#2 2` respondeu e gravou na aba Config pela conta nova.
- **Foto real no Samsung 4, pela `5b017729`:** exec. 20033, serial `0ANS9QCY512326A`, escola 27285, inventário 1.
  - ⏳ em menos de 5 s; ✅ em 18 s.
  - Linha no topo com "Mau uso" e "Teclado com teclas faltando", lidos da foto. Planilha: 49 linhas, 49 seriais.
  - Foto salva em `INVENTÁRIO 1 / IMAGENS / DISPOSITIVOS`.
- **Primeira foto real na versão `5b017729`.**
- Feito de dia porque o usuário escolheu "Testar agora", ciente do risco. A troca durou ~2 min, nenhuma foto de técnico chegou, e a configuração voltou para 27145 / inventário 2.
- Nenhuma execução error, crashed ou canceled desde 03:20 UTC.

## Não testado
- Disparo automático dos gatilhos de planilha depois de uma edição (consulta de hora em hora).
- Credenciais depois de 28/12.
- Credencial "Google Docs": não é usada no IV e não foi reconectada.

## Sobras no Drive (`INVENTÁRIO 1`, podem ir para a lixeira)
- Planilha "27054 - ADELINO BERTANI - INVENTÁRIO" e 3 fotos (`…DE0572`, `ERRO-SERIAL …DE0574`, `…DE0575`).
- A linha e a foto de `0ANS9QCY512326A` na 27285.

- **23/12:** as fotos de teste de `INVENTÁRIO 1 / IMAGENS / DISPOSITIVOS` foram para a lixeira (pedido do usuário). As planilhas 27054 e 27285 de `INVENTÁRIO 1` ficaram.
