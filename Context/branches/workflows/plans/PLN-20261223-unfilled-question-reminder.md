---
id: CTX-PLN-20261223-unfilled-question-reminder
type: plan
title: Lembrete das ❓ que ficam sem categoria/fabricante/modelo
branch: workflows
tags: [n8n, workflow, whatsapp, google-sheets, groups]
status: completed
confidence: medium
created_at: 2026-12-23
updated_at: 2026-12-23
related: [CTX-FCT-20261216-serial-identification-groups, CTX-FCT-20261221-credential-alert]
---

# Lembrete de ❓ (pedido do usuário em 23/12)

## Decisões do usuário
- O bot **responde à própria foto ❓** no grupo em que ela chegou.
- **Dias úteis às 17h** (São Paulo), repetindo enquanto a linha estiver vazia.

## Workflow `IV - Lembrete de ❓` (`xMXqWn7MyGF0sKWs`, pasta Inventory Flow, **publicado `a16e165d` em 23/12** com OK do usuário)
1. `Dias úteis 17h` (cron `0 17 * * 1-5`, fuso `America/Sao_Paulo`) ou `Teste Manual`.
2. `Buscar Fotos ❓`: `ure - log fotos` com emoji ❓ e status `feito`, mais recente primeiro.
3. `Buscar Grupos` + `Montar Candidatos`: nome do grupo → JID (`ure - config inventory`); um item por planilha+serial (fica o envio mais recente).
4. `Drive: Na Lixeira?`: planilha na lixeira, sem acesso ou erro → não cobra.
5. `Ler Planilha` (`A:I` da aba) + `Ainda Vazia?`: acha a linha pelo serial (H no Hardware, F na TVs). Cobra se faltar D/E/F (Hardware) ou D/E (TVs). Linha apagada ou completa → não cobra.
6. `Responder à Foto`: `sendText` com `quoted` = `{ key: { id, remoteJid, fromMe: false, participant }, message: { imageMessage: { caption: '' } } }`, 1 envio a cada 3 s, erro não para o fluxo. Rascunho = publicada. Cópia em `backups/n8n/IV-Lembrete-de-Interrogacao_a16e165d_2026-12-23.json`. Desfazer: despublicar.
- Participante vem da coluna nova `participante` de `ure - log fotos` (23/12). Sem participante, a citação sai sem autor (não testado).
- Texto: "🔔 *Lembrete:* este equipamento (serial X) ainda está sem categoria, fabricante e modelo na planilha da escola CIE. Complete a linha N: <link da planilha na linha>".

## Testes
- 23/12, exec. 32248 (teste seco, sem envio): 1 candidato (a ❓ de teste de 21/12, IPC…, escola 27285). A planilha está na lixeira → não cobrou, como esperado. A linha da ❓ estava vazia na leitura (acharia a linha certa).
- 23/12 ~00h28, exec. 32266: ❓ real de 16/12 (28290, linha 10) cobrada no IV - Notebook's, mas **sem citar a foto**. O Evolution não acha mensagem antiga pelo id (não guarda as mensagens), então é preciso mandar o conteúdo e o participante.
- 23/12 ~00h31, exec. 32285: com participante e `imageMessage`, a resposta saiu **citando a foto** (miniatura e "Foto"). Conferido no WhatsApp Web. A foto de 16/12 foi enviada pelo próprio usuário.
- Ficaram 2 lembretes no grupo (o primeiro sem citação).
- A ❓ de 16/12 foi incluída à mão em `ure - log fotos` (linha id 426, `pego_por` = `backfill-lembrete`, participante preenchido por workflow temporário arquivado `0uUhvvL8POkIZsbY`). O lembrete das 17h vai cobrá-la até alguém completar a linha.

## Roteador (publicado em 23/12, `e58323d8`)
- Rascunho do Roteador (`lliKT21ZjkfrQZiS`): `Fila: Gravar` grava `participante` = `body.data.key.participant` (o mesmo campo que a reação ⏳ já usa). Publicado com OK do usuário (`e58323d8`; diff conferido: só esse nó mudou). Cópia em `backups/n8n/IV-Roteador_e58323d8_2026-12-23.json` (gerada da `08bc9c31` com a mesma mudança). **Falta conferir** o participante na primeira foto real.
- Desfazer: republicar o Roteador `08bc9c31`.

## Limites
- Só cobra ❓ registradas em `ure - log fotos` (desde a fila, 19/12, mais a de 16/12 incluída à mão).
- Só olha linhas ❓ (sem regra de serial). Outras linhas vazias não são cobradas.

## Conferido
- 23/12 17h00, exec. 38289 (automática): uma só cobrança, 28290 linha 10 (serial 07ZL9QAJ600792), citando a foto no grupo certo. Sucesso.

## Não testado
- `participante` numa foto real nova: nenhuma foto real chegou entre a publicação do Roteador `e58323d8` e 23/12 17h. Fica como gatilho em `STATE.md`, não como tarefa.
