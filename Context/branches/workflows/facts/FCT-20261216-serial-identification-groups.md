---
id: CTX-FCT-20261216-serial-identification-groups
type: fact
title: Grupos IV - Tablet's, IV - Notebook's e IV - Educatron's (modelo pelo serial, pela etiqueta e TV/CPU)
branch: workflows
tags: [n8n, workflow, serial-number, gemini, google-sheets, groups]
status: active
confidence: high
created_at: 2026-12-16
updated_at: 2026-12-23
source_ids: []
related: [CTX-DEC-20261216-serial-rule-criteria, CTX-FCT-20261214-inventory-workflow, CTX-FCT-20261214-whatsapp-groups, CTX-FCT-20261214-data-tables, CTX-RSK-20261215-no-workflow-rollback]
valid_from: 2026-12-16
revisit_at: null
---

# Grupos com identificação automática (desde `b8451772`; atual `9e92091f`)

Os 6 grupos antigos não mudaram: modelo fixo do grupo (modo `grupo`, prompt idêntico ao da `f11752a1`).

## Como o grupo escolhe o modo
- Planilha Config Inventário (`1h4V1rv2BOLNsGKVVvOVTTXp0sarLlV5v-4PuyAN0o0s`), aba Grupos, coluna **G IDENTIFICAÇÃO** → IV - Config Grupos sincroniza para a coluna `identificacao` da tabela `ure - config inventory`. A planilha manda: valor digitado só na tabela é sobrescrito.
- Valores: `grupo` (vazio também conta como grupo), `serial-tablet`, `serial-notebook`, `educatron`. Valor desconhecido → ❓.
- O nó **Prompt** escolhe o texto do Gemini pelo modo; o **Validador** aplica as regras; **Formato Planilha**/**Montar Linha** escolhem a aba.

## Divisão de trabalho (economia de token)
- O Gemini só **lê** a foto: serial, tarja e, no Notebook's, `modelo_etiqueta` (texto do campo Model/Modelo como está escrito). No Educatron, `dispositivo` TV ou CPU.
- O **código** escolhe categoria/fabricante/modelo numa tabela fixa. Nenhuma lista de opções vai no prompt (a aba LISTAS tem 9 categorias, 65 pares categoria|fabricante e 625 combinações).
- Conferido em 16/12: as 21 combinações que o código grava existem na LISTAS.

## Regras de serial em produção (13)
Tablets (`serial-tablet`): `^4AL0`+5 → POSITIVO T2070 (n 66, 100%); `^4AL[1-9]`+5 → T2072 (784, 100%); `^4A[CD]`+6 → T2040 (304, 100%); `^R[89]`+9 → SAMSUNG TAB A9 (37, 89%).

Notebooks (`serial-notebook`):

| Serial | Categoria / Fabricante / Modelo | n | Acerto |
|---|---|---|---|
| `^4A[B9]`+6 | Sala de Aula / POSITIVO / N1110 (64 GB) | 511 | 91% |
| `^4AJ`+6 | Sala de Aula / POSITIVO / N1210 (128 GB) | 173 | 87% |
| `^1PC`+12 | Sala de Aula / MULTILASER / M11W PRO CL (64 GB) | 485 | 97% |
| `^09X09`+9–11 | Sala de Aula / SAMSUNG / Chromebook Samsung 4 | 375 | 95% |
| `^0ANS9`+9–11 | Sala de Aula / SAMSUNG / Chromebook Samsung Go | 267 | 85% |
| `^5A5(3\|47)`+4–5 | Avançado / POSITIVO / N8440 | 106 | 90% |
| `^5A58`+5 | Multiplica / POSITIVO / N6440 | 14 | 100% |
| `^PE0`+5 | Avançado / LENOVO / THINKPAD L14 | 23 | 100% |
| só dígitos, 14–15 | Básico Educacional / MULTILASER / ULTRABOOK UL150 | 127 | 95% |

- Base: 30 planilhas do inventário anterior (1.255 tablets, 2.598 notebooks). Acerto = concordância com o cadastro dos técnicos, não verdade absoluta.
- Retiradas em 16/12 por terem 10 casos ou menos: `4AK` (T2070, 6), `0A2` (Samsung 4, 5), `T6` (ASUS Vivobook Go 15, 6). Descartada antes: `1UL` → UL151 (60%).
- Seriais válidos identificados na base: tablets 98,9% (99,7% iguais ao cadastro); notebooks 96,8% (92,4%).
- Como medir de novo: `scripts/serial-rules/`.

## Regra pelo modelo da etiqueta (só Notebook's, quando o serial não casa)
`N1110` → N1110 (64 GB) (544/617 na base); `N1210` → N1210 (128 GB); `M11W` → M11W PRO CL (64 GB) (637/674); `N8440`; `N6440`; `THINKPAD L14`/`L14`; `UL150`; `MOTION` → **Notebook Legado / POSITIVO / OUTRO** (única opção da LISTAS para Legado|POSITIVO; decisão do usuário).
- Testado com foto real (exec. 1546): Motion Plus serial `4A838JD9N`, Gemini leu `NTB POSITIVO MOTION PLUS Q464B` → ✅ Legado/POSITIVO/OUTRO.
- Não cobre ASUS e outras marcas legadas: ex. ASUS X543U (não está na LISTAS) → ❓. O usuário recusou em 16/12 a regra "marca ASUS → Legado/ASUS/OUTRO".

## Educatron's
- Aba **TVs e Educatrons** (`sheetId` 1616365623; Hardware 993382640). TIPO = `Educatron`, MODELO = `OUTRO`, DESCRIÇÃO = `CPU` ou `TV LG 75"`, texto da tarja em OBSERVAÇÕES. Sem fórmulas T/U nessa aba.
- TV ou CPU é decidido pelo Gemini (o usuário recusou regra fixa pelo texto da etiqueta). Serial até 30 caracteres (a TV 75" tem 23).

## ❓ (não identificado)
- Linha gravada sem categoria/fabricante/modelo; no Educatron também sem TIPO/MODELO/DESCRIÇÃO. Motivo de revisão `serial_sem_regra` ou `educatron_sem_tipo`.
- O número de série da linha ❓ recebe **link** para `https://drive.google.com/drive/search?q=<6 últimos caracteres do id da mensagem>`, o mesmo sufixo do nome da foto no Drive (ex.: `IDENTIFICAR - 49700 - <serial> - <data> - 1D045D.jpg`). O valor da célula continua só o serial (busca de duplicado não muda). Link de busca porque a foto é salva depois da linha.
- Testado na planilha TESTE (link nas duas abas, busca de duplicado acha a linha).
- **Primeira ❓ real (conferida em 23/12):** 16/12 ~16h BRT, escola 28290, IV - Notebook's, serial `07ZL9QAJ600792` (sem regra). A linha foi gravada sem categoria/fabricante/modelo, e o serial tem link `.../drive/search?q=03CFD0`, o mesmo sufixo da foto `IDENTIFICAR - 28290 - ... - 03CFD0.jpg`. **Em 23/12 a linha continuava sem categoria/fabricante/modelo:** ninguém completou a ❓.

## Proteções acrescentadas na `d1b00bd3`
- Título de tela do aparelho ("Sobre o aplicativo", "Configurações", ...) não conta como tarja: no prompt e no Validador (só nos modos novos).

## Testes reais (16/12, escola 49700)
- TV ✅ (`TV LG 75"`), CPU ✅, tablet 4AD… T2040 ✅, Motion ✅ (após `9e92091f`). Uma vez a TV saiu como CPU (exec. 1528) — aceito pelo usuário.
- Não testado: lote nos grupos novos; ❓ com foto real; R8/R9 e N6440 com foto real.

## Testes reais de 21/12 (IV - Notebook's, escola 27285, inventário 1)
- `1PC236N10100549` deu ✅ M11W PRO CL (64 GB).
- `4AB12P50C` (9 caracteres) deu ✅ N1110 (64 GB). Está correto: é o tamanho da regra `^4A[B9]`+6. No Samsung 4, o mesmo serial dá ❌ pelo `tam_serial` do grupo.
- **`IPC236N10100448`:** o Gemini leu "I" no lugar do "1" e a foto deu ❓, com linha sem categoria.
  - **Corrigido na `5b017729` (21/12):** `IPC` + 12 vira `1PC` + 12 no Validador, que grava `serial_corrigido: true` na saída. Testado no rascunho, sem foto real. Ver `CTX-PLN-20261221-network-errors-and-ipc`.
