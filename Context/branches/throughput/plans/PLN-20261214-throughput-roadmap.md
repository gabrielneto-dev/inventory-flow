---
id: CTX-PLN-20261214-throughput-roadmap
type: plan
title: Roteiro para processar lotes grandes sem 429 e sem derrubar o servidor
branch: throughput
tags: [rate-limit, queue, concurrency, crash]
status: in-progress
created_at: 2026-12-14
updated_at: 2026-12-15
source_ids: [CTX-SRC-20261214-handoff-iv]
depends_on: [CTX-QUE-20261214-crash-root-cause]
related: [CTX-PLN-20261214-diagnose-crash, CTX-RES-20261214-n8n-concurrency-limit, CTX-QUE-20261214-wait-for-subworkflow-impact, CTX-DEC-20261214-no-manual-queue]
---

# Roteiro de throughput

Status (15/12 noite): passos 4 e 4b publicados; gravação simultânea corrigida em `f11752a1` (`CTX-PLN-20261215-fix-concurrent-append`); causa da queda comprovada (heap do Node), opções de folga em `CTX-PLN-20261215-n8n-memory-headroom`; 1, 2 e 3 pendentes (dependem do servidor). Cada passo precisa de autorização do usuário quando mexer no servidor.

0. **Prioridade: corrigir a perda de linhas em gravações simultâneas** (`CTX-FCT-20261215-sheets-append-race`): adiada pelo usuário em 15/12, passos em `CTX-PLN-20261215-fix-concurrent-append`.
1. **Descobrir a causa da queda** — `CTX-PLN-20261214-diagnose-crash` (comandos para o usuário rodar).
2. **Se for RAM**: aumentar memória/limite do container e reduzir o tamanho das imagens antes de entrarem no fluxo.
3. **Serialização nativa**: `N8N_CONCURRENCY_PRODUCTION_LIMIT=1` + Roteador com `waitForSubWorkflow:true` no ramo de Inventário. Testar antes os pontos de `CTX-QUE-20261214-wait-for-subworkflow-impact`. Reiniciar o n8n mata execuções: avisar antes.
4. **[Publicado em `daee5a4d`; Gemini comprovado, Sheets ainda não disparou — `CTX-FCT-20261215-production-results-daee5a4d`]** **Retry com backoff para 429** nos nós de Sheets (Buscar Existencia, Inserir na Planilha, etc.) e no Gemini; avisar no grupo quando o ⚠️ for por cota.
4b. **[Publicado em `daee5a4d`, 14/12]** Reagir com ⏳ assim que a foto chega (reação depois substituída pela final). Se o servidor cair, as fotos perdidas ficam com ⏳ e o técnico sabe quais reenviar. Não depende do servidor.
4c. **Atenção**: os laços de nova tentativa mantêm execuções vivas esperando (até ~4 min no pior caso), condição parecida com a da queda. Na queda havia 21 execuções esperando ~3 min com consultas a cada 3 s; aqui só as que tomam 429 esperam, sem consultas. Mais leve, mas o risco não é zero enquanto a causa da queda não for conhecida.
5. Com o limite nativo funcionando, **não** reativar a fila manual (`CTX-DEC-20261214-no-manual-queue`).

Paralelo, pelo usuário: pedir aumento da cota "Read requests per minute per user" do Sheets (60 → 300) no Google Cloud, projeto 658082523018. Não se sabe se a aprovação é automática.

Não avaliado: se a nova tentativa sozinha resolve lotes de ~22.
