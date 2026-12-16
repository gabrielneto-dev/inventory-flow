---
id: CTX-DEC-20261216-serial-rule-criteria
type: decision
title: Critérios das regras de identificação (acerto ≥ 75%, mais de 10 casos, Gemini só lê)
branch: workflows
tags: [serial-number, gemini, workflow]
status: active
confidence: high
created_at: 2026-12-16
updated_at: 2026-12-16
decided_by: usuário
source_ids: []
related: [CTX-FCT-20261216-serial-identification-groups]
supersedes: null
superseded_by: null
---

# Critérios das regras de identificação

## Context
Grupos IV - Tablet's, IV - Notebook's e IV - Educatron's recebem equipamentos de vários modelos; o modelo tem de sair da foto.

## Decision
1. Regra de serial só entra com acerto ≥ 75% contra o cadastro **e mais de 10 casos** na base. Saíram `4AK`, `0A2`, `T6` (e a regra de etiqueta `E510KA`).
2. Sem regra → ❓: linha sem informação de modelo e serial com link para a foto.
3. O Gemini só lê texto da foto; a escolha de categoria/fabricante/modelo é feita no código. Não mandar a LISTAS (625 combinações) no prompt: custo de token por foto e mais erro.
4. TV vs CPU no Educatron fica com o Gemini; sem regra fixa "por agora".
5. Motion (Positivo) → Notebook Legado / POSITIVO / OUTRO (exceção explícita ao item 1: 1 caso na base).
6. Recusado em 16/12: regra genérica de marca (ex.: ASUS → Legado/ASUS/OUTRO); "já está ótimo".

## Consequences
- Novo modelo frequente = acrescentar uma linha na tabela do Validador; o custo do Gemini não muda.
- Equipamentos legados variados (ASUS, etc.) dão ❓ e o técnico completa pela foto.

## Risks
- Acerto medido contra cadastro humano; erros do cadastro passam para a regra.
- N1110 e M11W pela etiqueta escolhem a capacidade mais comum (64 GB).
