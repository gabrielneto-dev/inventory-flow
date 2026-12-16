---
id: CTX-CP-20261216-0010-three-new-groups-live
type: checkpoint
title: Três grupos novos em produção (Tablet's, Notebook's, Educatron's) — Inventário 9e92091f
branch: global
tags: [inventory, serial-number, gemini, groups, google-sheets]
status: active
created_at: 2026-12-16
updated_at: 2026-12-16
---

# Session Checkpoint

## Objective
Pôr em produção 3 grupos novos sem mudar os 6 antigos: IV - Tablet's e IV - Notebook's (modelo pelo serial) e IV - Educatron's (TV + CPU na aba TVs e Educatrons).

## What changed
- n8n: Config Grupos `c3c61dca` → `0f9583bd` (coluna IDENTIFICAÇÃO); Inventário `f11752a1` → `b8451772` → `d1b00bd3` → **`9e92091f`**. Roteador, Cofigs e Config Escolas sem mudança. Os 5 com rascunho = publicada.
- Data Table `ure - config inventory`: coluna `identificacao`; linhas 7–9 para os grupos novos.
- Planilha Config Inventário, aba Grupos: coluna G IDENTIFICAÇÃO e os 3 grupos (preenchidos pelo usuário).
- Repositório: cópias das versões em `backups/n8n/`; `scripts/serial-rules/` (medição das regras).

## Decisions
- `CTX-DEC-20261216-serial-rule-criteria`: acerto ≥ 75% e mais de 10 casos; Gemini só lê; TV/CPU pelo Gemini; Motion → Legado/POSITIVO/OUTRO; sem regra genérica de marca (ASUS).
- ❓ grava a linha sem modelo e com link da foto no número de série.
- Autenticação estável do Google fica para depois: `CTX-PLN-20261216-stable-google-auth`.

## Discoveries
- Base do inventário anterior: 13 padrões de serial com > 10 casos cobrem ~99% dos tablets e ~97% dos notebooks com serial válido.
- LISTAS: 625 combinações; Legado|POSITIVO só tem OUTRO; X543U (ASUS) não está na lista.
- Ids das abas iguais em todas as planilhas (ver `CTX-FCT-20261214-drive-sheets-structure`).
- Credencial "Google Sheets account" caiu ("needs to be reconnected"); o usuário reconectou. A credencial Drive serve para a API do Sheets via HTTP.

## Problems solved
- Serial da TV 75" (23 caracteres) recusado → limite 30 no Educatron.
- Cabeçalho "Sobre o aplicativo" lido como tarja → barrado no prompt e no Validador.
- Motion Plus dava ❓ → regra pela etiqueta (exec. 1546 ✅).

## Failed approaches worth remembering
- Regra fixa de TV/CPU pelo texto da etiqueta: proposta e recusada pelo usuário (prefere o Gemini).
- Digitar valores só na Data Table: a sincronização da aba Grupos sobrescreve; editar sempre a planilha.

## Current state
Em produção e testado com fotos reais (TV, CPU, tablet T2040, Motion). ❓ com link testado só na planilha TESTE.

## Open questions
- Consumo real de tokens por foto antes/depois do `modelo_etiqueta` (não medido).

## Next steps
1. Conferir a primeira ❓ real (link no serial abre a foto).
2. Plano de autenticação estável do Google.
3. Pendências do usuário em `STATE.md`.

## Files or artifacts affected
`backups/n8n/IV-Inventario_{b8451772,d1b00bd3,9e92091f}_2026-12-16.json`, `backups/n8n/IV-Config-Grupos_0f9583bd_2026-12-16.json`, `scripts/serial-rules/`.

## Context records created or updated
Criados: `CTX-FCT-20261216-serial-identification-groups`, `CTX-DEC-20261216-serial-rule-criteria`, `CTX-PLN-20261216-stable-google-auth`. Atualizados: inventory-workflow, data-tables, whatsapp-groups, drive-sheets-structure, gemini-extraction, safe-test-procedure, no-workflow-rollback, índices, MAP, STATE.
