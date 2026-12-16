---
id: CTX-PLN-20261215-fix-concurrent-append
type: plan
title: Corrigir a perda de linhas quando várias fotos gravam juntas (feito em f11752a1)
branch: throughput
tags: [google-sheets, inventory, execution]
status: completed
confidence: medium
created_at: 2026-12-15
updated_at: 2026-12-15
related: [CTX-FCT-20261215-sheets-append-race, CTX-EXP-20261215-concurrent-write-methods, CTX-DEC-20261215-insert-at-top, CTX-PLN-20261214-throughput-roadmap, CTX-DEC-20261214-interim-batch-limit]
revisit_at: null
---

# Corrigir a gravação simultânea

## Resultado (15/12/2026, à noite)
**Feito e publicado** com aprovação do usuário: IV - Inventário `f11752a1-8f5b-45c2-9715-235bfe9abe54`. O passo 3 abaixo (`useAppend`) foi testado e **não funciona**; a solução foi outra (`CTX-EXP-20261215-concurrent-write-methods`, `CTX-DEC-20261215-insert-at-top`). Pendente só o passo 7: um lote real conferido na planilha.

## Plano original (histórico)
Adiado pelo usuário de manhã em 15/12 e retomado à noite.

Problema e causa: `CTX-FCT-20261215-sheets-append-race`.

## Até lá
Uma foto por vez, esperando a reação final. Em envio simultâneo, ✅ não garante a linha.

## Passos
1. Conferir no n8n se a publicada ainda é a `daee5a4d` e se `Inserir na Planilha` ainda está com `options: {}`.
2. Criar uma cópia da planilha modelo só para teste; ver se há fórmulas pré-preenchidas abaixo da última linha (o acréscimo pode cair no fim delas).
3. No **rascunho**, ligar `useAppend` em `Inserir na Planilha`.
4. Testar ~10 gravações simultâneas **na cópia**, sem tocar na planilha de escola real. Critério: todas as linhas presentes, na posição certa, sem sobrescrita e com as colunas iguais às de hoje.
5. Se ainda perder linha: avaliar gravar uma por vez (limite nativo de concorrência) ou reler a planilha depois de gravar e repetir se o serial não estiver lá.
6. Publicar só com aprovação do usuário; guardar cópia nova em `backups/n8n/`.
7. Lote real de ~10 fotos, conferindo **a planilha**, não só as reações.
