---
id: CTX-DEC-20261215-insert-at-top
type: decision
title: Linhas novas entram no topo da planilha (linha 2)
branch: throughput
tags: [google-sheets, inventory]
status: active
confidence: high
created_at: 2026-12-15
updated_at: 2026-12-15
decided_by: usuário, 15/12/2026 ("Pode ser no topo. melhora a eficiência")
related: [CTX-EXP-20261215-concurrent-write-methods, CTX-FCT-20261214-inventory-workflow]
---

# Gravar no topo

## Context
A gravação simultânea segura (`insertDimension` + `pasteData`) precisa de uma posição. No fim, exigiria uma leitura extra por foto para achar a última linha (cota de leitura já foi gargalo).

## Decision
Toda linha nova entra na linha 2, logo abaixo do cabeçalho. A mais recente fica em cima.

## Rationale
Sem leitura extra, mais simples e mais rápido. Escolha do usuário.

## Consequences
- A planilha fica em ordem inversa de chegada. Fotos simultâneas podem ficar fora de ordem entre si.
- As fórmulas de T/U apontam para a linha 2 e o Google ajusta a referência quando outra linha entra acima.
