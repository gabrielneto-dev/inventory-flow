---
id: CTX-EXP-20261219-real-batches-via-queue
type: experiment
title: Fotos reais pela fila — 1 + 1 + 5 + 10 + 22 + 40, com e sem base64; memória durante o lote
branch: throughput
tags: [queue, batch, evolution-api, google-sheets, testing]
status: completed
confidence: high
created_at: 2026-12-19
updated_at: 2026-12-19
source_ids: []
related: [CTX-FCT-20261214-n8n-hosting, CTX-PLN-20261215-n8n-memory-headroom, CTX-FCT-20261219-google-nodes-as-http, CTX-FCT-20261219-own-queue-live, CTX-DEC-20261219-own-photo-queue, CTX-PLN-20261214-webhook-without-base64, CTX-DEC-20261214-interim-batch-limit, CTX-FCT-20261214-safe-test-procedure]
---

# Lotes reais pela fila (19/12, ~19:35–19:45 UTC)

## Como foi feito
- O usuário autorizou testar em qualquer escola do **inventário 1**, que ele não usa.
- No Configs: `#2 1` e `#1 27285`. Depois, restaurado com `#2 2` e `#1 27145`.
- As fotos vieram da pasta local `samsung-chomebook-4/`, que fica fora do git (`.git/info/exclude`).
- Foram mandadas pelo WhatsApp Web do usuário no grupo **IV - Chromebook Samsung 4**.
- O Inventário criou a planilha "27285 - JUVENAL GIRALDELLI - INVENTÁRIO" (`13i_20FT08fG1cNGyc4GMnJY_1T8EW3RBqt8jhKAFWOw`) no inventário 1 pela cópia HTTP do modelo.

## Resultados
| Envio | Webhook Base64 | Resultado | Maior duração (chegada → fim) |
|---|---|---|---|
| 1 foto | ligado | ✅ | 30 s |
| 1 foto | **desligado** | ✅ | 19 s |
| 5 | desligado | 5 ✅ | 42 s |
| 10 | desligado | 10 ✅ | 76 s |
| 22 | desligado | 19 ✅, 2 ❌ (serial `4AB12P50C`, 9 caracteres), 1 🔄 (reenvio proposital) | 151 s |

- **Planilha:** 36 linhas com serial, 36 distintas. Bate com os 36 ✅: nenhuma perda, nenhuma duplicata.
- **Drive:** foto salva com o mesmo tamanho do `fileLength`.
- **Execuções:** nenhuma com `error`, `crashed` ou `canceled`.
- **Fila:** terminou vazia, todas as fotos com tentativas = 0.
- **Roteador:** 22 webhooks em 11 s, ~1,2 s cada.
- **Processador:** sempre 3 em andamento. Uma rodada nova pega fotos a cada **~20 s**: o Inventário leva ~15 s e só a 2ª batida de 10 s acha vagas. Vazão: ~9 fotos/min.

## Conclusões
- O caminho real pela fila funciona: download pelo Evolution, Gemini, Sheets por HTTP, Drive por HTTP e reação.
- Desligar o base64 no webhook não quebrou nada.
- Lote de 22 sem perda e sem erro de cota.
- **Servidor**, medido por SSH às 20:08 UTC, depois dos lotes, sem `docker stats` (exige sudo com senha):
  - n8n: RSS **~590 MB** em repouso; pico desde o início do processo (5 d 17 h, ~14/12) **~790 MB** (`VmHWM`). O pico mistura os lotes com base64 de 16–18/12 e os de hoje: não dá para separar.
  - Sem `NODE_OPTIONS` no processo: heap no padrão.
  - Evolution ~245 MB.
  - Máquina com 3,8 GB de RAM (2,3 GB disponíveis), 4 CPUs, carga 0,05, swap sem uso.
  - `docker stats` (usuário, ~17:15 BRT): n8n 676 MiB / 1 GiB, runners 105 MiB / 512 MiB, Evolution 325 MiB / 1 GiB, CPU < 1% em tudo (`CTX-FCT-20261214-n8n-hosting`).
- **Não medido:** "antes × depois" do base64 (já estava desligado quando houve acesso), memória **durante** um lote, lote acima de 22, várias escolas ao mesmo tempo.

## Melhoria possível (não feita)
- O tempo do lote é dominado pela espera da rodada. Para reduzir:
  - o Roteador "acordar" o processador;
  - ou o processador repetir a rodada enquanto houver vaga.
- Etapa 5 do plano.

## Lote de 40 com memória medida (19/12, 20:23:55–20:28:49 UTC)
- **Envio:** o usuário mandou 40 fotos no Samsung 4, com o Configs em `#2 1` / `#1 27285`. Antes, tinha mandado a planilha de teste anterior para a lixeira.
- **Resultado:**
  - 39 ✅ e 1 ❌ (`4AB12P50C`, serial curto).
  - A planilha nova tem **39 linhas distintas**.
  - Nenhuma execução com erro, nenhuma tentativa repetida.
- **Tempo:** o lote levou 4 min 54 s. A foto que mais esperou ficou 273 s, e a vazão foi a mesma, ~9 fotos/min.
- **Planilha duplicada (primeiro teste real da proteção):**
  - As 3 primeiras execuções em paralelo não acharam planilha e cada uma copiou o modelo no mesmo segundo (20:24:11).
  - A proteção contra cópia duplicada mandou 2 para a lixeira.
  - Todas as 39 linhas foram para a mesma cópia (`1Wsyuaq8…`), sem perda.
- **Memória do container n8n:**
  - O usuário rodou `docker stats` a cada ~3 s, por ~3 min, durante o lote; a medição começou depois das primeiras fotos.
  - Repouso logo antes: 673–705 MiB.
  - Durante o lote: oscilou entre 690 e 750 MiB, subindo a cada rodada de 3 e caindo entre rodadas, sem acumular.
  - **Pico: 749,5 MiB de 1 GiB**, cerca de +70 MiB sobre o repouso.
- **Conclusão:** com a fila, o lote não ameaça o limite de 1 GiB. A folga no pico ficou em ~275 MiB.
- **Config:** restaurada pelo agente depois que a fila esvaziou (`#2 2`, `#1 27145`).
