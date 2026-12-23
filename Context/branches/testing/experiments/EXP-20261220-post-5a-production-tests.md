---
id: CTX-EXP-20261220-post-5a-production-tests
type: experiment
title: Testes depois da etapa 5a — fotos reais (rodadas 1–3) e erros simulados do Gemini e da gravação (20–21/12)
branch: testing
tags: [testing, queue, gemini, google-sheets, serial-number, dns]
status: completed
confidence: high
created_at: 2026-12-21
updated_at: 2026-12-21
source_ids: []
related: [CTX-FCT-20261220-quota-returns-to-queue, CTX-FCT-20261220-test-agent-and-simulated-errors, CTX-FCT-20261220-docker-dns-after-reboot, CTX-PLN-20261221-network-errors-and-ipc, CTX-EXP-20261219-real-batches-via-queue, CTX-FCT-20261214-safe-test-procedure]
---

# Testes depois da publicação da etapa 5a

As versões são as de `CTX-FCT-20261220-quota-returns-to-queue`. Os testes foram feitos pelo agente `iv-testador` (rodadas 1–3) e pelo agente principal (bloco C).
- Tudo no **inventário 1**, escola **27285**, grupos **IV - Chromebook Samsung 4** e **IV - Notebook's**.
- Os resultados de cada rodada foram conferidos pelo agente principal na fonte (Data Tables, execuções, versões).

## Rodada 1 (20/12, 23:52–00:26 UTC)
- **Bloco B ok.** Linha sintética `TESTE-CLAUDE-0553` (id 118):
  - B1: rascunho com caso COTA na leitura, exec. 12743. A linha foi para `espera`, tentativas 1, `pego_em` +219,9 s.
  - B2: a **Fila publicada** liberou e pegou a linha (12768). O Inventário publicado (12769) parou no `Filter`, como esperado para o grupo falso.
  - B3: limpeza com o caso NOVO (12787), linha `feito`/✅.
- **Bloco A interrompido no A2**: incidente de DNS (`CTX-FCT-20261220-docker-dns-after-reboot`).
- **A1 feito:** a planilha 27285 antiga e 40 fotos foram para a lixeira.

## Rodada 2 (21/12, 00:42–00:59 UTC), depois de reiniciar os containers
| Caso | Resultado |
|---|---|
| A3: 1 foto, com planilha nova criada do modelo | ✅ em 29 s |
| A4: lote de 10 | 10 ✅, 11 linhas no total, 79 s |
| A5: serial curto `4AB12P50C` e reenvio | ❌ e 🔄, nenhuma linha nova |
| A6: lote de 30 | 30 ✅, 41 linhas, ~3,5 min (~8,6 fotos/min) |
| A7: planilha mandada para a lixeira e 5 fotos de uma vez | 3 cópias da planilha criadas, 2 foram para a lixeira sozinhas; 5 linhas na que sobrou (`1jnYB46t8LKCvqj5B0zRai8I98ExS3AIbUYp3xnZ3k9E`) |
| A8: restauração | 27145 / inventário 2 |

- 41 ✅ = 41 linhas distintas.
- Nenhuma ⚠️, nenhuma nova tentativa.
- 47 fotos no Drive (`DISPOSITIVOS` `1D0Ucpn9…`).
- Na planilha que está na lixeira, as fotos repetidas dão ✅ e não 🔄. Isso está certo: a planilha da lixeira não conta.

## Rodada 3 (21/12, 02:22–02:36 UTC = 20/12, 23:22–23:36 BRT)
| Caso | Resultado |
|---|---|
| R2a: Notebook's, `1PC236N10100549` | ✅ MULTILASER / M11W PRO CL (64 GB) |
| R2b: Notebook's, `IPC236N10100448` | **❓** `serial_sem_regra`. O Gemini leu "IPC"; a linha foi gravada sem categoria e a foto salva como "IDENTIFICAR - …" |
| R2c: Notebook's, `4AB12P50C` | ✅ POSITIVO / N1110 (64 GB). **Correto:** no modo `serial-notebook`, 9 caracteres casam com `^4A[B9]`+6, que é o tamanho real do N1110 na base (511 casos). No Samsung 4 dá ❌, porque o grupo exige 14–16 |
| R3: lote de **40** no Samsung 4 (ids da fila 170–209) | 40 ✅, tentativas 0, 4 min 46 s (~8,4 fotos/min), última foto em 269 s |
| R4: restauração | 27145 / inventário 2, às 23:33 BRT |
| R5: limpeza | As 2 pastas `DISPOSITIVOS` vazias (`12eIyFhh…`, `1LQkRrUG…`) foram para a lixeira. Ficou só `1D0Ucpn9…` |

- Planilha 27285 (`1jnYB46t…`): 48 linhas = 48 seriais distintos (5 + 3 + 40).
- Nenhuma execução error, crashed ou canceled.
- O Notebook's tem 4 membros.

## Bloco C: erros simulados (21/12, 02:35–02:40 UTC)
Cópia temporária do Inventário: `Analisar imagem` e `Inserir na Planilha` foram trocados por nós Code que lançam o erro escolhido. Técnica em `CTX-FCT-20261220-test-agent-and-simulated-errors`.

| Caso | id | Exec. | Resultado |
|---|---|---|---|
| C1: cota no Gemini, tentativas 0 | 0554 | 13798 | 5 runs pela saída de erro e 4 esperas → `Gemini: Devolver?` V → `espera`, tentativas 1, `pego_em` +202 s, motivo "cota gemini…" |
| C2: cota na gravação (503), tentativas 0 | 0555 | 13805 | 4 esperas → `Gravação: Devolver?` V → `espera`, tentativas 1; sem `Log Final` nem reação |
| C3: cota no Gemini, tentativas 2 | 0556 | 13812 | ⚠️ `feito` (esgotou) |
| C4: **DNS** no Gemini ("The DNS server returned an error… EAI_AGAIN") | 0557 | 13815 | **⚠️ na hora**, sem nenhuma espera: confirma o defeito |
| Limpeza C1 e C2 (caso `ok`, tentativas 1) | 0554, 0555 | 13802, 13809 | `feito`/✅, `mensagem ''` |

- O Inventário de produção não rodou durante o bloco C.
- **Ressalva:** a mensagem real de erro do nó Gemini não foi observada. A classificação usa o texto do erro.
- O C2 mostrou que o item de erro da gravação carrega o `corpo`, com os seriais, e a regex o lê inteiro. Isso foi corrigido no plano.

## Não testado
- Foto real liberada de uma `espera`: a linha `feito` perde a `mensagem`, então não dá para montar o caso.
- Duas execuções da mesma foto ao mesmo tempo.
- Cota real.
- Educatron e Tablet's depois da 5a.

## Achados
- **MÉDIO, corrigido em 21/12 (`5b017729`):** erro de rede ou DNS dava ⚠️ na hora, e a busca no Drive é o primeiro ponto a falhar. Ver `CTX-PLN-20261221-network-errors-and-ipc`.
- **MÉDIO, corrigido em 21/12 (`5b017729`):** o serial IPC entrava como ❓, com o serial errado. Mesmo plano.
- **BAIXO:** o Cofigs não descarta comando repetido. Na rodada 1, o primeiro `#2 1` chegou 2 vezes, com ~4,5 min de atraso e o mesmo id de mensagem, durante a queda de rede, e o bot respondeu 2 vezes.
- **BAIXO:** recriação concorrente da planilha gera cópias extras, que vão para a lixeira sozinhas, sem perda.
- **BAIXO:** enquanto a linha está `na_fila` ou `processando`, a coluna `mensagem` guarda o payload com a chave de mídia. Ela é limpa no `feito`.
- **BAIXO:** uma linha `sombra` antiga de 19/12 (id 5, mensagem real do Samsung 4) ainda guarda o payload completo. As `sombra` TESTE 0513/0515/0516 são inertes. **Limpo em 22/12** a pedido do usuário, por um workflow temporário (`noBQGZZ9eKBtssXk`, exec. 32084, arquivado): 2113 → 0 caracteres; a linha continua.
