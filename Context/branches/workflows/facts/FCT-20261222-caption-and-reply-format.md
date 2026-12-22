---
id: CTX-FCT-20261222-caption-and-reply-format
type: fact
title: Legenda da foto e resposta à foto com duas bolinhas (status + avaliação)
branch: workflows
tags: [whatsapp, workflow, google-sheets, reactions]
status: active
confidence: high
created_at: 2026-12-22
updated_at: 2026-12-22
source_ids: []
related: [CTX-FCT-20261214-inventory-workflow, CTX-FCT-20261214-router-architecture, CTX-FCT-20261214-reaction-emojis, CTX-FCT-20261214-data-tables, CTX-EXP-20261222-caption-reply-real-test]
depends_on: []
supersedes: CTX-PLN-20261216-caption-and-reply-edits
superseded_by: null
valid_from: 2026-12-22
valid_until: null
revisit_at: null
---

# Legenda e resposta com duas bolinhas (em produção desde 22/12)

## Formato (definido pelo usuário em 22/12)
Até duas bolinhas no começo do texto: **1ª = STATUS**, **2ª = AVALIAÇÃO**. O texto que sobra vai para DESCRIÇÃO.

| Bolinha | 1ª = STATUS | 2ª = AVALIAÇÃO |
|---|---|---|
| 🟢 | Disponível | Bom |
| 🟡 | (não vale) | Desgaste natural |
| 🔴 | Inservível | Mau uso |

Exemplo: `🟢🟢 Teste de legenda.` → Disponível / Bom / descrição "Teste de legenda.".

## Regras
- **Legenda só com texto** (pedido do usuário): Disponível / Mau uso, e o texto vai para DESCRIÇÃO. Emoji sem letra ou número não conta como texto.
- **Uma bolinha:** muda só o status; a avaliação vem da tarja.
- **Erro → 👀:** 🟡 em 1º, três ou mais bolinhas, ou cor fora da tabela (⚫, 🩷, ❤️, 🔵...).
  - Na legenda, ficam o status e a avaliação da tarja, e o texto vai para a descrição.
  - Na resposta, nada é gravado.
- A legenda vence a tarja em cada campo que preenche. Com status e avaliação vindos da legenda, avisos da tarja não mandam mais para 👀.
- **Resposta só com texto é ignorada:** sem reação e sem mudança. Evita que conversa comum mexa na planilha. O Roteador só encaminha resposta com 🟢🟡🔴⚫🩷; ⚫ e 🩷 entram só para dar 👀 a quem usar o formato antigo.
- **Aba "TVs e Educatrons":** DESCRIÇÃO continua dizendo TV ou CPU; o texto vai para OBSERVAÇÕES.
- A legenda e a resposta não preenchem mais OBSERVAÇÕES na aba de hardware.
- Foto 🔄 (serial já na planilha) não grava nada, mesmo com legenda.

## Como a resposta acha a linha
- O Roteador (saída 3 do `Rotear`) chama o **IV - Edição por Resposta** (`781Y5g5bWcdQYdA2`).
- A foto citada precisa estar em `ure - log fotos` com `status = feito` e reação ✅ 👀 ❓ 🔄.
- A linha é achada **pelo serial** na planilha e aba gravadas no registro da foto, nunca por número guardado. Serial repetido → 👀, nada muda.
- Confere o cabeçalho antes de gravar (mudou → ⚠️). Grava com `RAW`, só as células pedidas.
- Corrida com foto nova empurrando linhas: depois de gravar, relê o serial da linha. Se for outro, desfaz e reage ⚠️.
- Cada resposta vira uma linha em `ure - log edicoes` (`vUtAfU9R0tn7AYZB`).

## Versões
| Workflow | 22/12 (atual) | 21/12 (formato antigo de um emoji + ✏️/📝) | Antes da legenda |
|---|---|---|---|
| IV - Inventário `ZPSEPiNXGXbLJ2FJ` | `00187900` | `6360610b` | `5b017729` |
| IV - Roteador `lliKT21ZjkfrQZiS` | `08bc9c31` | `21bc9ddf` | `d1b7b216` |
| IV - Edição por Resposta `781Y5g5bWcdQYdA2` | `8f277dc3` | `ada74e6b` | (não existia) |

- Mudanças de 22/12: Inventário só nos nós `Validador` e `Formato Planilha`; Roteador só na regex da regra 3 do `Rotear`; Edição só em `Ler Resposta` e `Montar Edição`. Conferido por diff antes de publicar.
- Backups em `backups/n8n/`. Código-fonte, testes locais (84) e rollback em `scripts/legenda-resposta/README.md`.

## Formato antigo (21/12, substituído no dia seguinte)
Um emoji para status+avaliação (🟢🟡⚫🔴🩷), ✏️ para descrição e 📝 para observações. O usuário trocou por cores separadas para status e avaliação.
