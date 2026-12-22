---
id: CTX-FCT-20261219-own-queue-live
type: fact
title: Fila própria em produção — Roteador d1b7b216, IV - Fila de Fotos 4f4c520a, Inventário fcc56b32
branch: throughput
tags: [queue, concurrency, data-table, evolution-api, n8n]
status: active
confidence: high
created_at: 2026-12-19
updated_at: 2026-12-22
source_ids: []
related: [CTX-DEC-20261219-own-photo-queue, CTX-FCT-20261219-datatable-node-error-passthrough, CTX-PLN-20261214-webhook-without-base64, CTX-FCT-20261214-router-architecture, CTX-FCT-20261214-inventory-workflow, CTX-FCT-20261214-data-tables]
valid_from: 2026-12-19
---

# Fila própria (em produção desde 19/12 ~19:09 UTC)

## Versões
- IV - Roteador `lliKT21ZjkfrQZiS`: **`d1b7b216-bdac-4bce-89e2-67726ea53766`**.
  - Antes: `524ff89c` (modo sombra, 19/12) ← `856e6922` (sem fila).
- IV - Fila de Fotos **`6RywuICUu6fpKEFa`** (pasta Inventory Flow): **`4f4c520a-2431-41c8-9bc9-ed6c67b38f8a`**, publicado.
  - Configurado para não salvar execuções com sucesso, timeout de 120 s e fuso America/Sao_Paulo.
- IV - Inventário: **`fcc56b32-679f-4760-a85b-45169e2fd824`** ← `1f8b204d` ← `9e92091f`.
- Cópias de todas em `backups/n8n/*_2026-12-19.json`.

## Status de uma foto na tabela `ure - log fotos`
- `na_fila`: gravada pelo Roteador.
- `processando`: pega pelo processador, com `pego_por` = id da execução e `pego_em`.
- `feito`: gravado pelo `Log Final` do Inventário, que também zera `mensagem`.
- `falhou`: 3 tentativas sem terminar, ⚠️.
- `sombra`: só nos dados antigos do modo sombra; o processador ignora.

## Roteador (foto)
`Fila: Grupo` → `Fila: É grupo?` → `Fila: Já Existe?` → `Fila: Nova?` → `Fila: Estado` → `Fila: Estado OK?` → `Fila: Montar` → `Fila: Gravar` → `Fila: Gravou?` → `Reagir ⏳`.
- Sem nó de código. Cerca de 0,3 s, mais ~1 s da reação.
- **Desvio:** qualquer resposta inesperada (ver `CTX-FCT-20261219-datatable-node-error-passthrough`) → `Entrada Original` (o item do webhook) → `Chamar IV - Inventário`, como antes da fila.
- Mensagem repetida (mesmo `msg_id`) é ignorada.
- Grupo não cadastrado em `ure - config inventory` não faz nada.
- `mensagem` guarda `{instance, messageType, key:{remoteJid, fromMe, id, participant}, message}`, sem `base64` e sem `jpegThumbnail`. Não guarda apikey nem `participantAlt` (telefone).
- `estado` guarda `cie_atual`/`escola_atual`/`inventario_atual` (`value` + `updatedAt`) no momento da chegada.

## IV - Fila de Fotos (a cada 10 s)
- **Vigia:** `Presas` (`processando` com `pego_em` < agora − 15 min) → `Esgotou?` (tentativas + 1 ≥ 3).
  - Sim: `Reagir ⚠️` → `Marcar Falhou`.
  - Não: `Devolver à Fila` (tentativas + 1).
  - As duas atualizações filtram `status = processando`.
- **Pegar:** `Em Andamento` → `Vagas` (5 − em andamento; era 3 até `fb592958`) → `Próximas` (`na_fila`, ordem por `id`, limite = vagas) → `Pegar` (update filtrando `status = na_fila`) → `Conferir` (relê) → `É Minha?` (`pego_por` = esta execução) → `Montar Entrada` → `Chamar IV - Inventário` (`mode: each`, sem esperar).
- **Montar Entrada** monta `{body:{event, instance, server_url, data:{key, message, messageType}}, fila:{msg_id, recebido_em, tentativas, estado}}`. Não há base64, então o Inventário baixa a foto em `Baixar Foto`.
- Rodada com fila vazia: ~0,1 s.

## Inventário com `fila` (desde `fcc56b32`)
- `Resolver Estado` usa `fila.estado` e compara o dia do CIE com o dia de `fila.recebido_em`.
- `Log Recebido` mantém `recebido_em` da fila, então `duracao_s` inclui a espera.
- `Message reaction`: com `fila.tentativas > 0`, achar o serial conta como a linha da tentativa anterior (sem 🔄 falso).
- `Log Final` grava `status = feito` e `mensagem = ''` em toda foto, com ou sem fila.

## Testado (19/12, ids TESTE-CLAUDE-0513 a 0531 no Samsung Go)
- Modo sombra.
- Download pela fila com foto real: 84.126 bytes, igual ao `fileLength`.
- Retrato do estado usado (📂 no lugar de 🏫).
- Presa devolvida e reprocessada com tentativas = 1; 3ª tentativa → `falhou` + ⚠️.
- Limite de vagas (2 em andamento → pegou 1; 3 vagas → 3, mais antigas primeiro).
- Mensagem repetida ignorada; grupo não cadastrado ignorado.
- Gravação falhando → desvio direto, sem ⏳ falso.
- Caminho direto continua igual.
- Primeira rodada em produção: 2 fotos em ~6 s.

## Testado com fotos reais (19/12)
- 39 fotos no Samsung 4, inventário 1, com e sem base64, lotes de 5/10/22: 36 ✅ = 36 linhas, sem perda nem duplicata (`CTX-EXP-20261219-real-batches-via-queue`).

## Não testado
- Duas rodadas do processador pegando a mesma foto no mesmo instante. As que rodaram tinham 1,1 s de diferença. A proteção depende do UPDATE com filtro de status ser atômico (hipótese).
- Desvio de erro das consultas de grupo, estado e "já existe" (forçado só na gravação).
- Foto que espera muito na fila (o link do WhatsApp pode expirar).
- Lote acima de 22; fotos de grupos/escolas diferentes ao mesmo tempo; carga do servidor (`docker stats`).

## Pendências da fila (etapas 4–5 do plano)
- Webhook Base64 desligado em 19/12. Memória do n8n em repouso ~590 MB, pico ~790 MB (`CTX-EXP-20261219-real-batches-via-queue`); medir durante um lote fica para depois.
- Depois: erro de cota devolve a foto à fila com espera, em vez do Wait; Roteador "acorda" o processador para zerar o atraso; gravação em lote por planilha.

## Atualização 20/12 (etapa 5a)
- **Status novo `espera`:** foto devolvida por cota persistente, liberada pela Fila quando `pego_em` passa. Ver `CTX-FCT-20261220-quota-returns-to-queue`.
- **Versões (22/12):** Fila `bca7461e`, 5 vagas (`CTX-EXP-20261222-queue-five-slots`). A 5b (Fila `4b4fac9b` com trava e gatilho `Acordada`) foi testada e desfeita; produção agora é a Fila `2bf421a7` = `bca7461e` (`CTX-EXP-20261222-queue-wake-5b`). Antes: Fila `fb592958` (nós `Esperas Vencidas` → `Liberar`) e Inventário `240cb35b`.
- **Lotes reais depois da publicação:** 1, 10, 30, 5 e 40 fotos, todos sem perda. Ver `CTX-EXP-20261220-post-5a-production-tests`.
