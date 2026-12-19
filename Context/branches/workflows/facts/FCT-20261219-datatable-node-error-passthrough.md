---
id: CTX-FCT-20261219-datatable-node-error-passthrough
type: fact
title: Nó Data Table com erro segue pela saída normal repetindo a entrada; expressão que lança erro vira vazio
branch: workflows
tags: [n8n, data-table, error-handling]
status: active
confidence: high
created_at: 2026-12-19
updated_at: 2026-12-19
source_ids: []
related: [CTX-FCT-20261219-own-queue-live, CTX-FCT-20261214-data-tables]
valid_from: 2026-12-19
---

# Erros no nó Data Table (n8n desta instância, 19/12)

## Fatos (testados no rascunho do Roteador)
- **Erro do banco:** `Fila: Gravar` (upsert, `onError: continueErrorOutput`) escrevendo numa coluna que não existe **não** foi para a saída de erro.
  - Saiu pela saída **normal** com o item de entrada (sem `id`, sem `createdAt`) e não gravou nada.
  - Sem conferência, a foto receberia ⏳ e se perderia.
- **Expressão que lança erro:** `{{ (() => { throw … })() }}` num campo do Set ou no filtro do upsert não parou o nó. O valor virou vazio/`null` e o nó seguiu.
  - O upsert com filtro vazio inseriu uma linha nova; não alterou as outras.
- **`alwaysOutputData`** em nó com mais de uma saída põe o item vazio na 1ª saída mesmo quando a outra tem dados. O n8n 3.0 muda isso (aviso de migração).

## Como aplicar
- Depois de um nó Data Table que importa, **conferir a resposta** em vez de confiar na saída de erro. Exemplos:
  - gravou: `id` presente, `msg_id` e `status` esperados;
  - consulta: linha com a chave esperada, ou `{}` (vazio) com `alwaysOutputData`;
  - leitura do estado: existe a linha `cie_atual`.
- Para testar o desvio de erro, forçar um erro real (ex.: coluna inexistente no mapeamento), não uma expressão que lança.
