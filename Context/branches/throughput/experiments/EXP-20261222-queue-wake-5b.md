---
id: CTX-EXP-20261222-queue-wake-5b
type: experiment
title: Etapa 5b (acordar a Fila + trava) testada com 106 fotos reais e desfeita a pedido do usuário; correção da planilha duplicada mantida
branch: throughput
tags: [throughput, queue, testing, gemini, memory, google-drive, concurrency]
status: completed
confidence: high
created_at: 2026-12-22
updated_at: 2026-12-22
source_ids: []
related: [CTX-EXP-20261222-queue-five-slots, CTX-PLN-20261218-overload-protection, CTX-DEC-20261219-own-photo-queue, CTX-FCT-20261219-own-queue-live, CTX-FCT-20261220-docker-dns-after-reboot]
depends_on: []
supersedes: null
superseded_by: null
valid_from: 2026-12-22
valid_until: null
revisit_at: null
---

# Etapa 5b: acordar a Fila (22/12) — testada e desfeita

## Por quê
Com 5 vagas, a Fila só pega foto nova na batida de 10 s, e cada foto leva ~15–20 s. As vagas ficam paradas esperando a batida (`CTX-EXP-20261222-queue-five-slots`). A 5b acorda a Fila na hora.

## Desenho testado
- **Roteador** (`613e4a77`): depois de `Fila: Gravou?`, os nós `Sinal para a Fila` (Set, `acordar: true`, executeOnce) e `Acordar Fila` (Execute Workflow, sem esperar, erro segue em frente) chamam a Fila.
- **Inventário** (`b58e1177`): os mesmos dois nós depois do `Log Final`.
- **Fila** (`4b4fac9b`):
  - gatilho novo `Acordada`, além da batida de 10 s;
  - **trava** na Data Table `ure - fila trava` (`xCkDJP5FqzZJFPZ1`, colunas `nome`, `dono`, `ate`; linha `fila` = produção, linha `teste` = testes);
  - `Travar`: update onde `nome=fila` e `ate < agora` → `dono` = id da execução, `ate` = agora + 30 s;
  - relê a linha; se o dono não for esta execução, espera 3 s e tenta uma vez mais; se perder de novo, encerra;
  - quem tem a trava conta vagas, pega as fotos e solta a trava (`ate` = 2000-01-01) logo depois do `Pegar`, ou quando não há vaga ou foto;
  - os vigias (presas, esperas vencidas) só rodam na batida agendada.
- **Por que a trava funciona (fato, código do n8n, `data-table-rows.repository.ts`, ramo main):** `updateRows` faz um único `UPDATE … WHERE` dentro de uma transação, então o update condicional é atômico. Fora do Postgres, as linhas devolvidas são lidas **antes** do update; por isso sempre reler. Versão do n8n do servidor não conferida.

## Testes da trava (sem foto)
- 6 rodadas seguidas: a 1ª pegou, as outras 5 perderam.
- 10 execuções simultâneas (~100 ms de diferença): exatamente 1 pegou.
- Fila em rascunho com 5 acordadas ao mesmo tempo e fila vazia: todas terminaram certas, uma delas pegou na segunda tentativa.

## Teste com fotos reais
De dia, com autorização do usuário. Configuração 27285 / inv. 1; depois restaurada para 27145 / inv. 2 e conferida em `ure - config`. Grupo IV - Chromebook Samsung 4; memória medida pelo cgroup, sem sudo.

| | Lote A (40) | Lote B (26) | Reteste A (40), com a correção |
|---|---|---|---|
| Resultado | 38 ✅ + **2 ⚠️ `planilha_duplicada`** | 24 ✅ + 2 ❌ esperadas | **40 ✅** |
| Novas tentativas | 2 (DNS) | 0 | 0 |
| Tempo total | 4 min 41 s (90% em 2 min 48 s) | 3 min 33 s (90% em 1 min 48 s) | **2 min 59 s** |
| Pico de memória do n8n | 776 MiB | — | 712 MiB |

- Comparação, lote de 40: 3 vagas 4 min 46 s (749 MiB); 5 vagas sem 5b 4 min 12 s (657 MiB).
- A 1ª foto foi pega 0,4–0,7 s depois de chegar: o acordar funciona.
- Planilhas conferidas pelo CSV: 62 ✅ = 62 seriais distintos; no reteste 40 = 40.
- Nenhuma execução `error`, `crashed` ou `canceled`.

## Problemas encontrados
1. **⚠️ `planilha_duplicada` em planilha nova (bug real, corrigido).**
   - Várias fotos de uma escola sem planilha chegam juntas; cada uma cria uma cópia do modelo. O `Resolver Cópia` já escolhia a mais antiga e mandava as outras para a lixeira.
   - Mas, enquanto as extras ainda não tinham ido para a lixeira, outra foto passava pelo `Resolver Planilha`, via 2–3 planilhas do CIE e desistia com ⚠️ (exec. 29332 e 29333 viram 3 planilhas criadas com 70 ms de diferença).
   - Não depende da 5b: com 5 vagas e a batida de 10 s também pode acontecer, só que mais raro.
   - **Correção (`Resolver Planilha`):** se todas as planilhas extras do CIE foram criadas há menos de 2 min, usa a mais antiga (mesma regra do `Resolver Cópia`); duplicada antiga continua ⚠️. 8 casos testados localmente; reteste com 40 fotos sem ⚠️.
2. **DNS `getaddrinfo EAI_AGAIN www.googleapis.com`** no `Buscar Pasta Inventário` (exec. 29262) durante a rajada: 2 fotos devolvidas à fila e concluídas na nova tentativa. **Hipótese não comprovada:** a rajada da 5b aumenta as consultas de DNS simultâneas e expõe a fragilidade conhecida do DNS do Docker (`CTX-FCT-20261220-docker-dns-after-reboot`). No reteste não houve nenhuma.
3. **Primeiro 429 do Gemini** em qualquer teste ("The service is receiving too many requests from you"), exec. 29549. A espera automática (54 s, depois 503 e 32 s) resolveu. Não voltou no reteste.
4. 1 reação não enviada (Evolution 400 "Connection Closed", exec. 29413); a linha foi gravada e o log marcou `reação não enviada`.

## Decisão
O usuário **desfez a 5b** (motivo não declarado). Mantida só a correção da planilha.
- Roteador `8505604a` = `08bc9c31`.
- Fila `2bf421a7` = `bca7461e` (5 vagas, batida de 10 s, sem trava).
- Inventário `2e0b5299` = `00187900` + correção do `Resolver Planilha`.
- Diferenças conferidas no n8n com `get_workflow_versions_diff`.
- Para reaplicar a 5b: republicar Fila `4b4fac9b`, Roteador `613e4a77` e Inventário `7894baf9` (5b + correção). Cópias em `backups/n8n/`.

## Descobertas operacionais
- **Configurações do workflow valem na produção na hora**, mesmo editadas "no rascunho". Ligar `saveDataSuccessExecution: all` para inspecionar um teste fez a produção salvar execuções até voltar a `none`.
- **Nó Wait sem `unit` usa horas.** Sempre passar `resume`, `amount` e `unit`.
- **Contar linhas de `ure - log fotos` sem ler `mensagem`:** filtro + `limit: 1` + `skip: 1000` devolve só `count`. Linhas fora de `feito` ainda têm `mensagem`; não buscá-las direto.
- **WhatsApp Web aberto em outra aba** pede "Usar nesta janela".

## Não testado
- A 5b com fotos de várias escolas ao mesmo tempo, ou lote > 40.
- Se a correção da planilha cobre rajadas com cópias criadas mais de 2 min depois da primeira (improvável: a cópia sai em segundos).
- A correção em produção sem a 5b (só testada junto com ela).

## Sobras
- Tabela `ure - fila trava` (sem uso) e workflows `TESTE CLAUDE - trava da fila` (`u3C3ckF8ywSZiRA7`) e `TESTE CLAUDE - dispara trava` (`m94CXQtn45VsJxkD`): podem ser apagados a pedido do usuário.
- Planilha 27285 do INVENTÁRIO 1 com 40 linhas de teste e as fotos no Drive. As planilhas 27285 anteriores foram para a lixeira.

## 23/12
A Data Table `ure - fila trava` (`xCkDJP5FqzZJFPZ1`) foi apagada a pedido do usuário. Para reaplicar a 5b, recriar a tabela (colunas `nome`, `dono`, `ate`; linhas `fila` e `teste`) e trocar o id na Fila `4b4fac9b` e nos outros workflows da 5b.
