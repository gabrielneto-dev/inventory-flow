---
id: CTX-PLN-20261223-unfilled-question-reminder
type: plan
title: Lembrete das ❓ que ficam sem categoria/fabricante/modelo
branch: workflows
tags: [n8n, workflow, whatsapp, google-sheets, groups]
status: in-progress
confidence: medium
created_at: 2026-12-23
updated_at: 2026-12-23
related: [CTX-FCT-20261216-serial-identification-groups, CTX-FCT-20261221-credential-alert]
---

# Lembrete de ❓ (pedido do usuário em 23/12)

## Decisões do usuário
- O bot **responde à própria foto ❓** no grupo em que ela chegou.
- **Dias úteis às 17h** (São Paulo), repetindo enquanto a linha estiver vazia.

## Workflow `IV - Lembrete de ❓` (`xMXqWn7MyGF0sKWs`, pasta Inventory Flow, **não publicado**)
1. `Dias úteis 17h` (cron `0 17 * * 1-5`, fuso `America/Sao_Paulo`) ou `Teste Manual`.
2. `Buscar Fotos ❓`: `ure - log fotos` com emoji ❓ e status `feito`, mais recente primeiro.
3. `Buscar Grupos` + `Montar Candidatos`: nome do grupo → JID (`ure - config inventory`); um item por planilha+serial (fica o envio mais recente).
4. `Drive: Na Lixeira?`: planilha na lixeira, sem acesso ou erro → não cobra.
5. `Ler Planilha` (`A:I` da aba) + `Ainda Vazia?`: acha a linha pelo serial (H no Hardware, F na TVs). Cobra se faltar D/E/F (Hardware) ou D/E (TVs). Linha apagada ou completa → não cobra.
6. `Responder à Foto`: `sendText` com `quoted.key.id` = id da foto, 1 envio a cada 3 s, erro não para o fluxo. **Desligado** até o teste de envio.
- Texto: "🔔 *Lembrete:* este equipamento (serial X) ainda está sem categoria, fabricante e modelo na planilha da escola CIE. Complete a linha N: <link da planilha na linha>".

## Testes
- 23/12, exec. 32248 (teste seco, sem envio): 1 candidato (a ❓ de teste de 21/12, IPC…, escola 27285). A planilha está na lixeira → não cobrou, como esperado. A linha da ❓ estava vazia na leitura (acharia a linha certa).
- **Falta:** o caminho "ainda vazia" com planilha viva e o envio com citação (o Evolution precisa achar a foto pelo id; não testado).

## Limites
- Só cobra ❓ registradas em `ure - log fotos` (desde a fila, 19/12). A ❓ real de 16/12 (28290, `07ZL9QAJ600792`) **não** entra.
- Só olha linhas ❓ (sem regra de serial). Outras linhas vazias não são cobradas.
