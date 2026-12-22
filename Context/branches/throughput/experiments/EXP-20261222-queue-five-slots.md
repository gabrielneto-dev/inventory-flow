---
id: CTX-EXP-20261222-queue-five-slots
type: experiment
title: Fila com 5 vagas, 66 fotos reais (22/12): sem perda, ~12 fotos/min, sem cota do Sheets
branch: throughput
tags: [throughput, queue, testing, google-sheets, gemini, memory]
status: completed
confidence: high
created_at: 2026-12-22
updated_at: 2026-12-22
source_ids: []
related: [CTX-PLN-20261218-overload-protection, CTX-DEC-20261219-own-photo-queue, CTX-FCT-20261219-own-queue-live, CTX-EXP-20261220-post-5a-production-tests, CTX-PLN-20261215-n8n-memory-headroom]
depends_on: []
supersedes: null
superseded_by: null
valid_from: 2026-12-22
valid_until: null
revisit_at: null
---

# Fila com 5 vagas: teste com 66 fotos reais (22/12)

## Por quê
- A ideia era fazer a 5c (gravar em lote por planilha). Antes, era preciso saber se o Sheets estava perto da cota.
- Com 3 vagas: ~9 fotos/min, ou seja, ~9 leituras e ~9 gravações por minuto, contra 60/min de cada.
- O usuário escolheu medir antes: subir a fila para 5 vagas e ver o que aparece primeiro (Sheets, Gemini, memória ou perda).

## Mudança
- **IV - Fila de Fotos `bca7461e`** (publicada em 22/12 ~15:14 BRT). Único nó alterado: `Vagas` passou de `3 - ...` para `5 - ...`.
- Backup: `backups/n8n/IV-Fila-de-Fotos_bca7461e_2026-12-22.json`.
- Para voltar a 3: republicar a Fila `fb592958`.
- Decisão do usuário depois do teste: **manter 5 vagas**.

## Como foi feito
- **Quando:** de dia (~15:15–15:27 BRT), **com autorização explícita do usuário**, fora da regra de testar à noite. Antes, conferido em `ure - log fotos` que nenhum técnico tinha mandado foto no dia.
- **Configuração:** 27285 / inv. 1 durante o teste; depois restaurada para 27145 / inv. 2 e conferida em `ure - config`.
- **Planilha:** a 27285 antiga do INVENTÁRIO 1 foi mandada para a lixeira pela interface web do Drive, para liberar os seriais. O fluxo criou uma nova.
- **Envio:** grupo IV - Chromebook Samsung 4, fotos da pasta local de teste.
  - Lote A: 40 fotos de uma vez.
  - Lote B: as 26 restantes, incluindo 2 que devem dar ❌.
- **Memória:** amostrada a cada 2 s por `ssh`, sem sudo. O uso equivalente ao `docker stats` é `memory.current − inactive_file` do cgroup do container.

## Resultado

| | Lote A (40) | Lote B (26) |
|---|---|---|
| Reações | 40 ✅ | 24 ✅ + 2 ❌ `serial_tamanho:9` (esperadas) |
| Tempo total | 4 min 12 s | 2 min 17 s |
| Ritmo | ~9,5 fotos/min | ~11,4 fotos/min |
| Pico de memória do n8n | 657 MiB (na chegada da rajada de webhooks) | 614 MiB |

- **Comparação com 3 vagas (21/12):** 40 fotos em 4 min 46 s, pico de 749,5 MiB.
- **Ritmo:** fora da primeira rodada, ~12–14 fotos/min.
  - Na primeira rodada cada foto levou 29–37 s, porque a planilha nova estava sendo criada.
  - Depois, 12–20 s por foto.
- **Planilha (conferida pelo CSV):**
  - uma só planilha 27285, sem cópia duplicada;
  - 64 linhas e 64 seriais distintos, sem repetição;
  - inclui um serial IPC lido como 1PC, o que confirma a correção de 21/12.
- **Drive:** 66 fotos na pasta do inventário, 2 delas como ERRO-SERIAL.
- **Fila:** nenhuma linha com `tentativas > 0`, nenhuma `espera` e nenhuma foto devolvida.
- **Execuções:** nenhuma `error`, `crashed`, `canceled` ou presa.
- **Gemini:** 2 execuções receberam 503 "Service unavailable". O `Esperar Gemini` esperou 56 s e 39 s, e as duas deram ✅. O 503 já aparecia com 3 vagas (18/12), então não dá para atribuí-lo às 5 vagas.
- **Sheets:** nenhuma espera de cota observada.
  - Os nós de cota só foram abertos nas 2 execuções lentas.
  - Para as outras é inferência: todas terminaram em 12–37 s, e uma espera de cota acrescentaria pelo menos ~20 s.
- **Memória:**
  - no lote A, a parte anônima do container chegou a 632 MiB;
  - o container dos runners chegou a 113 MiB;
  - o RSS do processo n8n chegou a 707 MB;
  - em repouso o container fica em ~545–557 MiB.

## Conclusões
- **5 vagas é seguro com lotes de até 40 fotos.** Todos os critérios do plano foram cumpridos:
  - nenhuma perda;
  - nenhum ⚠️;
  - pico abaixo de ~850 MiB;
  - as falhas do Gemini se resolveram sozinhas.
- **A 5c não se justifica agora.** A ~12 fotos/min, o Sheets recebe ~12 leituras e ~12 gravações por minuto, longe do limite de 60.
- **Gargalo (inferência):** a fila só pega fotos novas a cada 10 s, e cada foto leva ~15–20 s. Assim as vagas ficam paradas esperando a próxima batida. É isso que a 5b (o Roteador acorda o processador) reduziria.

## Não testado
- O limite exato do Gemini.
- Fotos de várias escolas ou grupos ao mesmo tempo.
- Lotes maiores que 40.
- O `docker stats` oficial, que precisa de sudo (usado o cgroup como equivalente).
- Inspeção nó a nó das 66 execuções.

## Sobras
- Na planilha 27285 do INVENTÁRIO 1: 64 linhas de teste.
- Na pasta do inventário: as 66 fotos.
- As mensagens no grupo Samsung 4, que os técnicos veem.
- Não atrapalham: os próximos testes com fotos repetidas dão 🔄; exportar o CSV para achar seriais livres.
