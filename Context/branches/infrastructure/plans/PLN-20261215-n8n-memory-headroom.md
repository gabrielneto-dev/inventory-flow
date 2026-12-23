---
id: CTX-PLN-20261215-n8n-memory-headroom
type: plan
title: Opções para dar mais folga de memória ao n8n (nada feito)
branch: infrastructure
tags: [server, docker, crash, concurrency]
status: completed
confidence: medium
created_at: 2026-12-15
updated_at: 2026-12-23
related: [CTX-FCT-20261214-n8n-crash-20261214, CTX-FCT-20261214-n8n-hosting, CTX-PLN-20261214-webhook-without-base64, CTX-RES-20261214-n8n-concurrency-limit, CTX-RSK-20261214-restart-kills-executions]
---

# Folga de memória do n8n

A queda de 14/12 foi heap do Node esgotado (~550 MB). Nada abaixo foi feito; todas exigem decisão do usuário.

| Opção | Efeito | Custo |
|---|---|---|
| `NODE_OPTIONS=--max-old-space-size=...` maior e limite do container acima de 1 GiB | Mais heap antes de cair. O host tem ~2,4 GB livres, mas é compartilhado com o Evolution | Editar o compose e recriar o container: **reinicia o n8n** e mata execuções em andamento (`CTX-RSK-20261214-restart-kills-executions`) |
| Webhook sem base64 (`CTX-PLN-20261214-webhook-without-base64`) | Cada execução deixa de carregar a foto inteira no JSON | Ação do usuário no Evolution + 1 foto real de teste |
| Limite de concorrência nativo (`N8N_CONCURRENCY_PRODUCTION_LIMIT`) | Limita execuções simultâneas | Também reinicia; o limite não vale para sub-workflows (`CTX-RES-20261214-n8n-concurrency-limit`) |

Regra: não reiniciar nem mudar variáveis sem autorização explícita, e avisar antes.

## 19/12: situação depois da fila e do webhook sem base64
- Feito: webhook sem base64 e fila própria (no máximo 3 fotos em andamento: `CTX-DEC-20261219-own-photo-queue`).
- O n8n parado usa 676 MiB de 1 GiB (`CTX-FCT-20261214-n8n-hosting`). Lote de 22 pela fila sem erro (`CTX-EXP-20261219-real-batches-via-queue`).
- Recomendação do agente: **não mexer agora**.
  - Repetir `docker stats` daqui a alguns dias para ver se o repouso cresce.
  - Medir **durante** um lote.
  - Subir o limite (1,5–2 GiB) só se o repouso subir ou um lote chegar perto de 1 GiB.
  - Continua exigindo reinício e autorização.

## 19/12 (noite): medido durante um lote de 40
- Pico de 749,5 MiB de 1 GiB; a fila mantém o lote em ~+70 MiB acima do repouso.
- **Não há motivo para subir o limite agora.** Reabrir este plano só se o repouso passar de ~800 MiB ou se aparecer queda.

## 23/12: medido de novo e encerrado
- Sem sudo, pelo cgroup do container (substitui o `docker stats`), 16 h depois do reinício de 22/12 22h05: **anon 516 MiB** + kernel 67 MiB; mais 299 MiB de cache de arquivos, que o kernel libera sozinho. Processo `n8n` com ~600 MB de RSS. Nenhum OOM (`oom 0`, `oom_kill 0`).
- O repouso não cresceu (era ~545–557 MiB em 22/12). Longe dos ~800 MiB.
- **Encerrado sem mudança.** Reabrir só se aparecer queda por memória ou o repouso (anon) passar de ~800 MiB.
