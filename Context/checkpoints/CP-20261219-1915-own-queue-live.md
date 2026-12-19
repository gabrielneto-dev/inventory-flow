---
id: CTX-CP-20261219-1915-own-queue-live
type: checkpoint
title: Sheets/Drive por HTTP e fila própria de fotos em produção
branch: global
tags: [queue, concurrency, google-sheets, google-drive, data-table]
status: active
created_at: 2026-12-19
updated_at: 2026-12-19
---

# Session Checkpoint

## Objective
Plano de proteção contra sobrecarga (`CTX-PLN-20261218-overload-protection`):
- trocar os nós do Google por HTTP;
- pôr uma fila que limite quantas fotos ficam na memória ao mesmo tempo.

## What changed
- **Inventário:** `9e92091f` → `1f8b204d` (Sheets/Drive por HTTP) → **`fcc56b32`** (aceita a entrada `fila`).
- **Roteador:** `856e6922` → `524ff89c` (modo sombra) → **`d1b7b216`** (foto só entra na fila).
- **Novo IV - Fila de Fotos** `6RywuICUu6fpKEFa`, publicado em **`4f4c520a`**.
- **Data Table `ure - log fotos`** `VWfeiQRe5tdrCzvx` com as colunas status, tentativas, pego_em, pego_por, mensagem, estado.
- **Cópias:** `backups/n8n/*_2026-12-19.json`.
- **AGENTS.md:** a regra "não reativar a fila manual" foi trocada pela regra da fila própria.

## Decisions
- `CTX-DEC-20261219-own-photo-queue`, aprovada pelo usuário: 3 fotos por vez, rodada a cada 10 s, 3 tentativas, a mesma tabela para fila e registro. Substitui `CTX-DEC-20261214-no-manual-queue`.

## Discoveries
- **`CTX-FCT-20261219-datatable-node-error-passthrough`:** quando o nó Data Table dá erro, a saída de erro não é usada. Ele segue pela saída normal com o item de entrada. Uma expressão que lança erro vira vazio.
- **Download pelo Evolution:** `getBase64FromMediaMessage` funciona com a mensagem guardada (sem base64 e sem `jpegThumbnail`). A `mediaKey` sobrevive ao JSON.
- **Code node:** custa ~2 s por nó (task runner). Nos caminhos rápidos, usar Set/IF/Switch/Filter.
- **`executeWorkflow` 1.4** com `mode: each` e sem esperar cria uma subexecução por item.

## Problems solved
- **Foto com ⏳ e sem linha na fila:** acontecia quando a gravação falhava (teste 0528). Agora há nós de conferência e um desvio direto para o Inventário (teste 0529).
- **Aviso de migração por `alwaysOutputData` com saída de erro:** o Filter foi trocado por Switch (nova/erro).

## Failed approaches worth remembering
- **Forçar erro com `{{ (() => { throw … })() }}`:** não gera erro; o campo vira vazio. Para testar desvio de erro, usar uma coluna inexistente.
- **Code nodes no Roteador:** deixavam o caminho 2–4 s mais lento.

## Current state
- Em produção desde ~19:09 UTC. A primeira rodada tratou 2 fotos de teste em ~6 s; a fila ficou vazia.
- **Não testado:**
  - foto real pela fila até a planilha e o Drive;
  - corrida entre duas rodadas;
  - desvio de erro das consultas;
  - foto que espera muito;
  - lote real.

## Open questions
- Se o UPDATE com filtro de status é atômico o bastante para duas rodadas simultâneas (hipótese: sim; a conferência `É Minha?` protege).

## Next steps
1. Primeira foto real com o CIE do dia: conferir a reação, a linha na planilha e a foto no Drive.
2. Usuário desliga "Webhook Base64" e mede com `docker stats` (`CTX-PLN-20261214-webhook-without-base64`).
3. Etapa 5:
   - cota devolve a foto à fila;
   - o Roteador acorda o processador;
   - gravação em lote por planilha.
4. Converter os nós do Google no Cofigs/Config (perguntar ao usuário).

## Files or artifacts affected
- `backups/n8n/`:
  - `IV-Inventario_{1f8b204d,fcc56b32}`;
  - `IV-Roteador_{524ff89c,d1b7b216}`;
  - `IV-Fila-de-Fotos_4f4c520a` (reconstruída das operações).
- `AGENTS.md`.

## Context records created or updated
- **Criados:**
  - `CTX-DEC-20261219-own-photo-queue`;
  - `CTX-FCT-20261219-own-queue-live`;
  - `CTX-FCT-20261219-datatable-node-error-passthrough`;
  - `CTX-FCT-20261219-google-nodes-as-http`.
- **Atualizados:**
  - no-manual-queue (agora `superseded`);
  - overload-protection;
  - webhook-without-base64;
  - batch-photo-loss;
  - wait-for-subworkflow-impact;
  - router-architecture;
  - inventory-workflow;
  - data-tables;
  - unused-photo-queue-table;
  - safe-test-procedure (próximo id `TESTE-CLAUDE-0532`);
  - índices, MAP, STATE.
