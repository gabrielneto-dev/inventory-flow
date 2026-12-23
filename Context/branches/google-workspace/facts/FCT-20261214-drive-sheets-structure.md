---
id: CTX-FCT-20261214-drive-sheets-structure
type: fact
title: Estrutura de pastas e planilhas no Drive
branch: google-workspace
tags: [google-drive, google-sheets, school, inventory]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-16
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-inventory-workflow, CTX-EXP-20261215-concurrent-write-methods]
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

## Pastas de inventário (15/12/2026)
- `INVENTÁRIO 2` `1gL1YZK3GpoWmWXiawrT2FXrjJ0qvEXdk` (desde 14/12): planilhas 27248, 27212, 27285, 906104, 49700.
- `INVENTÁRIO 1` `1MFSmEpXo41b7Kfl14XvOii7ABBdgBMbX` (criada 15/12 ~21:17 BRT, antes do teste da `f11752a1`): planilha 49700 `1ilg5vn0sESCIqYb-QIcn_m8R3dF8j2dEZMSGMxyXp8c`, criada pelo workflow. A 49700 tem uma planilha em cada inventário.

## Aba "Equipamentos de Hardware" (conferido em 15/12/2026)
- `sheetId` **993382640** no modelo e nas 5 planilhas de escola existentes (27248, 27212, 27285, 906104, 49700). Cópias do modelo mantêm o id. O Inventário depende dele desde `f11752a1`.
- Colunas A–R de dados; S vazia; T e U com fórmulas auxiliares em toda linha preenchida: `=IFERROR(VLOOKUP(D<n>;MAP_FAB;2;0);"")` e `=IFERROR(VLOOKUP(D<n>&"|"&E<n>;MAP_MOD;2;0);"")` (intervalos nomeados `MAP_FAB`/`MAP_MOD`; separador `;`).
- Datas são datas de verdade (número 46371 = 15/12/2026); a exportação CSV mostra "12/15/2026".
- A API não reconhece a "tabela" das planilhas de escola: `values.append` grava na linha 2 com a formatação do cabeçalho (`CTX-EXP-20261215-concurrent-write-methods`).
- Arquivos criados pela credencial do n8n não podem ser apagados pelo conector do Drive; apagar só pela interface web do usuário (lixeira), e só com instrução.

## Ids das abas (conferido 16/12/2026: modelo, 6 planilhas de escola e 3 de teste)
Equipamentos de Hardware 993382640 · TVs e Educatrons 1616365623 · Equipamentos de Rede 55721630 · Plataforma de Recarga 1511660192 · LISTAS 286736454.

## Planilhas em uso em 16/12
- 49700 / inventário 1: a planilha de 15/12 foi para a lixeira pelo usuário; o fluxo criou outra (`1PmvXfpZ_l3qhjQGbyvVaZJ1nta5zri_YW3DNHdm-2sk`, 16/12 02:19 UTC) e mandou uma duplicada para a lixeira sozinho.
- Planilha TESTE CLAUDE "escola nova do modelo" `1JSDkNuRZeqADm7nB3DQOIANBXwk4HDllsXH5S5Mnc3s`: tem 4 linhas de teste (TESTECLAUDETV1, TESTECLAUDECPU1, TESTECLAUDELINK1, TESTECLAUDELINK2). **Na lixeira desde 23/12** (as 3); para um novo teste sintético, criar outra cópia do modelo.
- Fotos ❓ (e 👀) no Drive têm prefixo `IDENTIFICAR - ` e terminam com os 6 últimos caracteres do id da mensagem.
