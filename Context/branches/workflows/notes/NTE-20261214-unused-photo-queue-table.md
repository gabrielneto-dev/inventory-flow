---
id: CTX-NTE-20261214-unused-photo-queue-table
type: note
title: Data Table "ure - fila fotos" ficou sem uso
branch: workflows
tags: [data-table, queue]
status: active
created_at: 2026-12-14
updated_at: 2026-12-14
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-EXP-20261214-manual-photo-queue]
---

# "ure - fila fotos" sem uso

- Tabela `rDrNm1asbEYRjvYs` foi criada para a fila manual, que foi removida.
- Linhas fantasma 12 a 22 podem ser ignoradas.
- A fila nova (19/12) usa outra tabela, `ure - log fotos` (`CTX-FCT-20261219-own-queue-live`).
- Não apagar a tabela nem as linhas sem pedido do usuário.
