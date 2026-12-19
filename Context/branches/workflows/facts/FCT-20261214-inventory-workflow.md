---
id: CTX-FCT-20261214-inventory-workflow
type: fact
title: IV - Inventário (processamento da foto)
branch: workflows
tags: [n8n, workflow, serial-number, gemini, google-sheets, google-drive, reactions]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-19
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261215-production-results-daee5a4d, CTX-RSK-20261215-no-workflow-rollback, CTX-FCT-20261214-reaction-emojis, CTX-FCT-20261214-drive-sheets-structure, CTX-EXP-20261214-manual-photo-queue, CTX-EXP-20261215-concurrent-write-methods, CTX-DEC-20261215-insert-at-top]
valid_from: 2026-12-14
revisit_at: null
---

# IV - Inventário

- Id `ZPSEPiNXGXbLJ2FJ`, 65 nós.
- Versão publicada (produção) desde 19/12: **`fcc56b32-679f-4760-a85b-45169e2fd824`** (aceita a entrada `fila` do IV - Fila de Fotos: `CTX-FCT-20261219-own-queue-live`) ← `1f8b204d` (Sheets/Drive por HTTP: `CTX-FCT-20261219-google-nodes-as-http`; `Buscar Existencia` virou Code após `Ler Seriais`). Cópias em `backups/n8n/*_2026-12-19.json`.
- Antes (16/12): **`9e92091f-d0f4-4f5a-a7c7-641fb328cb8c`** (16/12/2026 ~02:50 UTC): grupos novos com identificação por serial/etiqueta/TV-CPU, ❓ sem modelo e com link da foto → `CTX-FCT-20261216-serial-identification-groups`. Rascunho = publicada. Cadeia: `f11752a1` → `b8451772` → `d1b00bd3` → `9e92091f` (cópias em `backups/n8n/`).
- Antes dos grupos novos: `f11752a1-8f5b-45c2-9715-235bfe9abe54` (15/12 ~20:55 BRT, gravação no topo via `batchUpdate`). Anterior a ela: `daee5a4d-476f-4d46-9343-9b9f08c783ea` (14/12 ~08:03 BRT, 63 nós). Cópias: `backups/n8n/IV-Inventario_f11752a1_2026-12-15.json` e `backups/n8n/IV-Inventario_daee5a4d_2026-12-14.json` (o n8n apaga versões antigas: `CTX-RSK-20261215-no-workflow-rollback`).

## Etapas
1. Filter da mensagem de imagem.
2. "Digitando": `sendPresence` de 12 s, disparado a partir do Filter (o usuário relatou que não aparece no WhatsApp — `CTX-QUE-20261214-typing-presence-not-visible`).
3. Lê escola/inventário atuais; se não houver escola ativa hoje → aviso e 🏫.
4. Gemini extrai o serial (e, nos grupos novos, modelo da etiqueta ou TV/CPU; prompt escolhido pelo modo do grupo).
5. Valida tamanho do serial (❌ se errado), JSON/legibilidade (📷).
6. Busca existência na planilha da escola (🔄 se duplicado).
7. Insere na planilha (✅, ou 👀 se precisa revisão).
8. Salva a foto em `INVENTÁRIO N / IMAGENS / DISPOSITIVOS` no Drive.
9. Erros de sistema/Drive/Sheets/base64 → ⚠️; pasta/planilha não encontrada → 📂.

## Reação ⏳ (desde `daee5a4d`)
- `Filter` → `Reagir Recebido` (HTTP sendReaction "⏳", timeout 5 s, erro não interrompe). Posicionado acima de `Digitando` para executar primeiro (ordem v1); a reação final substitui o ⏳. Se o servidor cair, as fotos perdidas ficam com ⏳.

## Nova tentativa em erro de cota (desde `2fca7eb0`/`daee5a4d`)
- `Analisar imagem` (erro) → `Cota no Gemini?` → `Esperar Gemini` (20–60 s aleatórios) → `DADOS` → `Convert to File` → `Analisar imagem`.
- `Buscar Existencia` (erro vem na saída normal) → `Cota na Leitura?` → `Esperar Leitura` → `Formato Planilha` → `Buscar Existencia`; sem erro de cota → `Message reaction` como antes.
- `Inserir na Planilha` (erro) → `Cota na Gravação?` → `Esperar Gravação` → **`Formato Planilha`** → `Buscar Existencia` → … (desde `f11752a1` consulta o serial de novo antes de regravar; antes reaproveitava a consulta velha e podia duplicar).
- `Message reaction`: se o serial já existe **e** `$('Inserir na Planilha').isExecuted` (a gravação desta foto já foi tentada), reage ✅/👀 e não grava de novo; o Google às vezes grava mesmo respondendo erro. Testado: `$('Nó').first()` devolve a execução mais recente do nó no loop.
- Os IFs retentam se o erro casar com a regex de erro temporário e `$runIndex < 4` (até 5 tentativas no total); senão, ⚠️. A da gravação inclui também `50[0234]|internal error|backend error|ECONNABORTED|aborted` (tempo esgotado do HTTP chega como "The connection was aborted" com causa "timeout of 60000ms exceeded").

## Gravação na planilha (desde `f11752a1`)
`Validar Existencia` → `Montar Linha` (Code) → `Inserir na Planilha` (HTTP Request 4.2, `POST https://sheets.googleapis.com/v4/spreadsheets/<doc_id>:batchUpdate`, credencial predefinida `googleSheetsOAuth2Api` `eS7leobUGsFweJmh`, timeout 60 s, saída de erro → `Cota na Gravação?`).
- Corpo: `insertDimension` na linha 2 (`inheritFromBefore:false`, copia a formatação da linha de baixo) + `pasteData` (tabulação) com as colunas A–R, S vazia e as fórmulas de T/U (`=IFERROR(VLOOKUP(D2;MAP_FAB;2;0);"")`, `=IFERROR(VLOOKUP(D2&"|"&E2;MAP_MOD;2;0);"")`).
- `sheetId` fixo por aba no `Montar Linha`: `993382640` ("Equipamentos de Hardware") e `1616365623` ("TVs e Educatrons", desde `b8451772`), iguais no modelo e nas cópias (conferido 16/12). Se mudar: erro 400 → ⚠️.
- Desde `9e92091f`, linha ❓ ganha um 3º pedido `updateCells` que põe link no número de série (H ou F).
- Valores começando com `= + - @ " '` ganham apóstrofo (texto puro); tabulação/quebra de linha viram espaço.
- Por quê: `CTX-EXP-20261215-concurrent-write-methods`, `CTX-DEC-20261215-insert-at-top`.
- Retry embutido de `Analisar imagem` e `Inserir na Planilha` desligado (tentava em 1–5 s e gastava cota). `Buscar Existencia` passou a usar `$('Validador').first()` em vez de `.item`.
- As execuções em espera seguram a foto na memória por até ~1 min por tentativa (Wait < 65 s fica no processo).

## Novidades da `0fbc39b8`
- `Filtro de Base64` passa se houver `data.message.base64` **ou** `data.message.imageMessage`.
- Entre `Planilha Final` e `DADOS`: IF `Base64 no Webhook?` → sim: `DADOS`; não: `Baixar Foto` (HTTP `POST http://evolution-api:8080/chat/getBase64FromMediaMessage/{instance}`, corpo `{message:{key, message}, convertToMp4:false}`, 3 tentativas a cada 2 s, saída de erro → `Emoji Erro` ⚠️).
- `DADOS.base64` = base64 do webhook, se houver; senão, o do `Baixar Foto`.

Nós de Sheets citados: "Buscar Existencia" (nó Google Sheets) e "Inserir na Planilha" (HTTP Request desde `f11752a1`). Nós com base64 grande: Webhook, Convert to File, DADOS.
