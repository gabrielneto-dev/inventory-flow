---
id: CTX-PLN-20261218-overload-protection
type: plan
title: Proteção contra sobrecarga (fotos em sequência) e Sheets por API
branch: throughput
tags: [throughput, queue, rate-limit, google-sheets, gemini, crash, security]
status: completed
confidence: medium
created_at: 2026-12-18
updated_at: 2026-12-23
source_ids: []
related: [CTX-EXP-20261222-queue-five-slots, CTX-PLN-20261214-throughput-roadmap, CTX-PLN-20261214-webhook-without-base64, CTX-PLN-20261215-n8n-memory-headroom, CTX-EXP-20261214-manual-photo-queue, CTX-DEC-20261214-no-manual-queue, CTX-RES-20261214-n8n-concurrency-limit, CTX-PLN-20261216-stable-google-auth, CTX-PLN-20261216-caption-and-reply-edits]
depends_on: []
supersedes: null
superseded_by: null
valid_from: null
valid_until: null
revisit_at: null
---

# Proteção contra sobrecarga e Sheets por API (pedido do usuário em 18/12)

## Pedido
1. Trocar os nós do Google Sheets por chamadas de API (HTTP), pensando em hospedar o sistema num servidor menos exposto.
2. Proteger o sistema quando chegam muitas fotos em poucos segundos (Gemini e Sheets falham, servidor cai).

## O que os dados mostram (18/12)
- **Fato**: 16/12 04:00 UTC → 18/12 19:00 UTC: 169 execuções do Inventário, todas `success`, **nenhuma `crashed`** (uma queda do n8n deixa execuções `crashed`). Picos de ~20 fotos em 2 min (16/12 17:30 UTC) sem queda.
- **Fato**: as execuções longas (60–80 s) conferidas (1761, 1865, 1997) foram o Gemini respondendo "Service unavailable" (503) uma vez; a nova tentativa resolveu e deu ✅.
- **Não medido**: quantas fotos terminaram com ⚠️ nesse período (status `success` inclui ⚠️) e quando foi a última queda relatada pelo usuário.
- **Fato (14/12)**: a única queda comprovada foi heap do Node (~550 MB) com execuções vivas segurando a foto em base64 (`CTX-FCT-20261214-n8n-crash-20261214`).

## Avaliação do item 1 (Sheets por API)
- Nó do Sheets e HTTP rodam **dentro do n8n** e só fazem chamadas de saída ao Google. Trocar um pelo outro **não muda onde o sistema pode ser hospedado nem o que fica exposto**.
- Vale a pena por outros motivos: controle fino de leitura/escrita (ler só a coluna do serial em vez da aba inteira; gravar várias linhas num pedido), mesma credencial em tudo (a credencial do Drive já serve para a API do Sheets), e prepara a credencial estável (`CTX-PLN-20261216-stable-google-auth`).
- Inferência a conferir: o nó `Buscar Existencia` (Sheets, filtro) baixa a aba inteira e filtra no n8n; com planilhas grandes isso pesa na memória e na cota de leitura.
- Nós do Sheets hoje: Inventário `Buscar Existencia`; Cofigs `Atualizar Escola Atual`, `Atualizar Cie Atual`, `Atualizar Sheets Inventário`; Config Grupos `Buscar Grupos` + gatilho; Config Escolas `Buscar escolas` + gatilho. `Inserir na Planilha` já é HTTP. Gatilhos do Sheets (polling) não viram HTTP diretamente: trocar por agendamento + leitura, se quiser.
- O que reduz a exposição de verdade (tema separado, decisão do usuário): o Evolution chamar o n8n pela rede interna do Docker em vez do endereço público; deixar público só o painel, com login na frente (ex.: Cloudflare Access); n8n em outro servidor só com rede privada entre ele e o Evolution. Detalhes ficam fora do repositório público.

## Plano por fases
Cada fase: rascunho → teste com payload "AAAA"/planilha TESTE → OK do usuário → publicar → cópia em `backups/n8n/`.

### Fase 0 — Medir antes de mudar (sem risco)
- Relatório de reações por janela de tempo (✅/👀/🔄/⚠️/📷) lendo só os nós de emoji das execuções.
- Usuário: `docker stats` parado e durante um envio rápido de 5–6 fotos; dizer quando o servidor caiu da última vez.

### Fase 1 — Menos peso por foto (sem mudar a arquitetura)
1. Webhook sem base64 (`CTX-PLN-20261214-webhook-without-base64`, já preparado no fluxo).
2. `Buscar Existencia` → HTTP `values.get` só da coluna do serial (H no Hardware, F na TV) e conferência no Code. Menos memória e uma leitura leve por foto.
3. Nós do Sheets do Cofigs e dos Config → HTTP com a mesma credencial (baixa prioridade: pouco volume).
4. Folga de heap (`CTX-PLN-20261215-n8n-memory-headroom`): exige reiniciar, só com autorização.

### Fase 2 — Entrada protegida (fila que não segura a foto)
- Roteador grava só os dados da mensagem (id, grupo, chave da mídia, horário) numa Data Table "fila" e reage ⏳. Nada de foto.
- Um processador agendado (a cada ~10 s) pega até N fotos (ex.: 3), baixa cada foto do Evolution, chama o Gemini, e grava as linhas de cada planilha **num único `batchUpdate`**; marca cada item como feito/erro; item com erro volta para a fila até X tentativas.
- Diferença para a fila que derrubou o servidor em 14/12: lá cada foto já estava numa execução viva, com a foto na memória, esperando a vez. Aqui só existe a linha da fila (KB) até a vez chegar. **Mesmo assim contraria a decisão `CTX-DEC-20261214-no-manual-queue`: precisa de OK explícito do usuário e uma nova decisão.**
- Ganhos esperados (inferência): memória limitada a N fotos por vez; Gemini com no máximo N chamadas simultâneas; escrita no Sheets agrupada; nenhuma foto perdida se o n8n reiniciar (a fila fica na tabela).
- Custos: atraso de até ~10 s + tempo de processamento por foto; o agendamento precisa evitar duas rodadas pegando o mesmo item (marcar "em andamento" antes de processar); a mídia precisa continuar disponível no Evolution até a vez.
- Alternativa mais robusta, para depois: modo fila nativo do n8n (`queue mode`, com worker e Redis — já existe um Redis no servidor). Exige mudar o compose e reiniciar; o banco do n8n precisa suportar (não verificado).

### Fase 3 — Exposição (decisão do usuário)
- Endereço interno para o webhook, painel com login na frente, segredo no webhook, rotação da apikey (`CTX-DEC-20261214-defer-apikey-rotation`). Mudar de servidor só depois das fases 1–2.

## Sinergias
- A fila da fase 2 guarda id da mensagem → planilha/serial: é o que a edição por resposta precisa (`CTX-PLN-20261216-caption-and-reply-edits`).
- HTTP em todos os acessos ao Google facilita a credencial estável.

## Decisões em aberto (usuário)
- Fazer a fase 0 antes (recomendado).
- Aceitar uma fila do tipo da fase 2 (revoga `CTX-DEC-20261214-no-manual-queue`) e o valor de N.
- Autorizar reinício para heap/queue mode.

## Andamento (19/12)
- Item 1: Sheets e Drive do Inventário por HTTP, publicado (`CTX-FCT-20261219-google-nodes-as-http`). Cofigs/Config ainda com nós do Google.
- Fase 2: aprovada pelo usuário (N = 3, a cada 10 s, 3 tentativas, mesma tabela) e **em produção** (`CTX-DEC-20261219-own-photo-queue`, `CTX-FCT-20261219-own-queue-live`).
- Fase 0 (medir) não feita. Fase 1.1 (webhook sem base64) **concluída em 19/12** (`CTX-PLN-20261214-webhook-without-base64`); a nota original dizia "próxima" (corrigido em 23/12).
- Ainda não feito da fase 2: cota devolvendo a foto à fila, Roteador acordar o processador, gravação em lote por planilha.

## Andamento (20–21/12)
- **Etapa 5a feita e publicada** (Fila `fb592958`, Inventário `240cb35b`): a cota que persiste devolve a foto à fila, com status `espera`, até 2 vezes. Ver `CTX-FCT-20261220-quota-returns-to-queue`. Testes: `CTX-EXP-20261220-post-5a-production-tests`.
- **Complemento publicado em 21/12 (`5b017729`):** erro de rede ou DNS também devolve à fila, incluindo busca no Drive, cópia da planilha e download. Ver `CTX-PLN-20261221-network-errors-and-ipc`.
- **Faltam da etapa 5:**
  - **5b:** o Roteador acorda o processador, em vez de esperar a batida de 10 s. A vazão continua ~8,5 fotos/min.
  - **5c:** gravação em lote por planilha.

## Andamento (22/12)
- **Antes da 5c, medido com a fila em 5 vagas** (Fila `bca7461e`, 66 fotos reais, `CTX-EXP-20261222-queue-five-slots`):
  - nenhuma perda e nenhum ⚠️;
  - ~12–14 fotos/min depois da primeira rodada;
  - pico de memória de 657 MiB;
  - 2 respostas 503 do Gemini, resolvidas pela espera automática;
  - nenhuma cota do Sheets.
- O usuário decidiu **manter 5 vagas**.
- **5c adiada:** sem cota do Sheets, gravar em lote não traz ganho hoje. Reabrir se aparecer 429 de leitura ou gravação (por exemplo, com várias escolas ao mesmo tempo).
- **5b é a próxima melhoria de ritmo:** as vagas ficam paradas até a próxima batida de 10 s, enquanto cada foto leva ~15–20 s (inferência).
- **5b testada e desfeita (22/12, fim da tarde):** acordar a Fila + trava em `ure - fila trava`. Lote de 40 em 2 min 59 s, sem perda depois da correção da planilha duplicada; pico de 712–776 MiB; primeiro 429 do Gemini e DNS na rajada. O usuário desfez (motivo não declarado); a correção da planilha ficou (Inventário `2e0b5299`). Ver `CTX-EXP-20261222-queue-wake-5b`.

## Situação em 23/12
- Feito: 1.1 (sem base64), 1.2 (Inventário por HTTP), fase 2 (fila, 5 vagas, cota/rede voltam à fila).
- Sobra, tudo opcional ou do usuário: 1.3 (Sheets do Cofigs e dos Config por HTTP; pouco volume e a credencial já é a mesma do app em produção, então ganho pequeno), 1.4 (heap, só se o repouso passar de ~800 MiB), 5b (desfeita pelo usuário), 5c (adiada até aparecer cota), fase 3 (exposição, junto da mudança de servidor).
- **Encerrado pelo usuário em 23/12.** A 1.3 não será feita. As sobras opcionais só voltam com pedido novo: heap pelo limite de ~800 MiB (`CTX-PLN-20261215-n8n-memory-headroom`), 5c se aparecer cota, exposição na mudança de servidor.
