---
id: CTX-FCT-20261214-drive-sheets-structure
type: fact
title: Estrutura de pastas e planilhas no Drive
branch: google-workspace
tags: [google-drive, google-sheets, school, inventory]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-14
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-inventory-workflow]
---

# Drive e Sheets

| Item | Id / padrão |
|---|---|
| Raiz dos inventários (pasta) | `1ysRQMcq8R-ow_j6JhNoLWGy28Qd3b-DF` |
| Modelo `MODELO BASE - INVENTÁRIO (não apagar)` | `1A6siwPPj3laka91eUJtBQ1Ctwxw3QTu-WBdfbaE60hM` (locale Brasil, fuso GMT-03 São Paulo) |
| Planilha "Config Inventário" | `1h4V1rv2BOLNsGKVVvOVTTXp0sarLlV5v-4PuyAN0o0s` |
| Planilha da escola | `<CIE> - <NOME> - INVENTÁRIO`, criada a partir do modelo na primeira foto da escola |
| Aba de dados | "Equipamentos de Hardware", cabeçalho na linha 1 |
| Fotos | `INVENTÁRIO N / IMAGENS / DISPOSITIVOS` |

- Criação de planilha para escola nova: testada.
- Arquivos criados pela credencial do n8n não podem ser apagados pelo conector do Drive; apagar só pela interface web do usuário (lixeira), e só com instrução.
