---
id: CTX-FCT-20261214-test-coverage
type: fact
title: Cobertura de testes (até 15/12/2026)
branch: testing
tags: [testing]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-21
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-safe-test-procedure, CTX-EXP-20261214-manual-photo-queue, CTX-EXP-20261215-concurrent-write-methods]
valid_from: 2026-12-14
---

# Cobertura de testes

Resultados com fotos reais da versão atual: `CTX-FCT-20261215-production-results-daee5a4d`.

## Testado
- ✅, 🔄, 📷, ⚠️ (base64 corrompido).
- Criação de planilha para escola nova.
- Salvamento da foto 📷 em `IMAGENS / DISPOSITIVOS` (execução 591).
- Fila manual: 3 execuções simultâneas e um lote real de 11 fotos OK; um lote de 22 coincidiu com a queda (fila removida).

- Rascunho `0fbc39b8` (14/12): caminho com base64 "AAAA" → 📷 (exec. 753); caminho sem base64 com mensagem falsa → `Baixar Foto` erro 400 → ⚠️ (exec. 755). Publicada: "AAAA" em produção → 📷 (exec. 757).
- Rascunho `2fca7eb0` (nova tentativa em 429): regressão OK — "AAAA" → 📷 (exec. 759) e sem base64 falso → ⚠️ (exec. 761).
- Rascunho `daee5a4d`: ⏳ enviado primeiro (executionIndex 3) e substituído por 📷 12 s depois (exec. 763). Publicada `daee5a4d`: idem em produção (exec. 765).

- Gravação `f11752a1` (15/12, cópia exata dos nós num workflow de teste, planilhas TESTE): 22 simultâneas → 22 linhas, sem duplicadas, linhas antigas intactas; escola nova (cópia do modelo) → linha 2 com data e T/U certas; duplicado → 🔄; tempo esgotado forçado com o Google gravando mesmo assim → reconferiu e ✅ sem duplicar; texto com `=`, aspas, apóstrofo, tabulação → texto nas colunas certas (aspas no início falhavam antes da correção).

- **`f11752a1` em produção com foto real** (15/12 ~21:18 BRT, grupo Samsung Go, escola 49700, inventário 1): exec. 1498 criou a planilha da escola na pasta nova `INVENTÁRIO 1` e gravou na linha 2 (data e T/U certas, sem nova tentativa) → ✅. Exec. 1500 (mesma foto de novo) → 🔄 sem gravar.

## NÃO testado
- Lote real (várias fotos ao mesmo tempo) conferido na planilha depois de `f11752a1`.
- **Nova tentativa da leitura** (`Cota na Leitura?`) em produção. A da gravação foi testada só em cópia.
- **Download real** de uma foto pelo `getBase64FromMediaMessage` com a mensagem vinda do webhook (se `mediaKey` sobrevive ao JSON).
- ✅ / 👀 / ❌ salvando foto com imagem real (mesmo caminho de código do 📷).
- Texto do aviso "sem escola ativa" (🏫) ponta a ponta.
- "Digitando" visível no WhatsApp (usuário relatou que não aparece).
- Lote real grande sob limite de concorrência nativo.
- Trigger do IV - Config Grupos disparando na edição da aba "Grupos".

## 19/12: fila própria com fotos reais
- **Testado:** lotes de 1/5/10/22/40 fotos reais pelo caminho completo (fila → download → Gemini → Sheets e Drive por HTTP → reação), com o webhook sem base64.
- **Resultado:** todo ✅ virou linha, ❌ e 🔄 corretos, e as cópias duplicadas da planilha foram para a lixeira sozinhas (`CTX-EXP-20261219-real-batches-via-queue`).
- **Não testado:**
  - duas rodadas pegando a mesma foto;
  - desvio de erro das consultas do Roteador;
  - cota estourada pela fila;
  - lote acima de 40;
  - escolas diferentes ao mesmo tempo;
  - grupos novos (Tablet's, Notebook's, Educatron's) pela fila.

## 20–21/12: etapa 5a e testes depois da publicação
- **Testado:**
  - devolução por cota na leitura (rascunho e produção);
  - devolução no Gemini e na gravação (erro simulado);
  - esgotamento na 3ª tentativa;
  - liberação pela Fila publicada;
  - lotes reais de 1, 10, 30, 5 e 40;
  - planilha recriada em paralelo;
  - ❌, 🔄 e ❓ (IPC) com foto real;
  - regras 1PC e 4AB no Notebook's.
- **Não testado:**
  - cota real;
  - foto real liberada de uma `espera`;
  - duas execuções da mesma foto ao mesmo tempo;
  - Educatron e Tablet's depois da 5a.
- Ver `CTX-EXP-20261220-post-5a-production-tests`.

## 21/12: correção de rede/DNS e IPC (`5b017729`)
- **Testado no rascunho e numa cópia** (erro simulado), em Drive, Gemini, gravação, download e cópia da planilha:
  - erro temporário devolve à fila;
  - erro permanente dá ⚠️;
  - na 3ª tentativa dá ⚠️;
  - IPC→1PC.
- **Não testado:** erro real de rede (o texto do erro foi simulado).

## 21/12: credenciais do Google reconectadas
- **Testado:**
  - fluxo inteiro numa cópia (✅ com planilha nova, 🔄, ❌, IPC→1PC, 🏫);
  - `/menu`, `#1` e `#2` pelo WhatsApp;
  - uma foto real pela `5b017729` no Samsung 4, com avaliação e descrição lidas da foto.
- **Não testado:** gatilhos de planilha depois de uma edição; credenciais depois de 28/12.
- Ver `CTX-EXP-20261221-new-google-credentials`.
