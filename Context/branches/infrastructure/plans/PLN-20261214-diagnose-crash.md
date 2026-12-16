---
id: CTX-PLN-20261214-diagnose-crash
type: plan
title: Comandos para diagnosticar a queda do n8n (executados pelo usuário)
branch: infrastructure
tags: [crash, server, docker]
status: completed
created_at: 2026-12-14
updated_at: 2026-12-15
related: [CTX-QUE-20261214-crash-root-cause, CTX-QUE-20261214-deployment-method, CTX-PLN-20261214-throughput-roadmap]
---

# Diagnóstico da queda

> **Concluído em 15/12/2026**: o usuário rodou o script pelo `ssh my-server` (com `scp` do script e `sudo bash`; `ssh -t ... 'sudo bash -s' < script` falha por não ter terminal). Resultado em `CTX-FCT-20261214-n8n-crash-20261214`.
> **Falha do script:** `docker logs ... | tail -80` corta as linhas de antes da queda; o erro de heap só apareceu numa segunda rodada sem o `tail`. Corrigir antes de reusar.

Só leitura; nada é reiniciado.

**Script pronto:** `scripts/diag-n8n-crash.sh` (raiz do projeto). Encontra o container do n8n, imprime estado/OOM, memória, só variáveis de uma lista fechada (sem segredos), orquestrador, logs 02:55–03:15 UTC e OOM do kernel.

Alias SSH: o arquivo de passagem citava `my-server`, mas no `~/.ssh/config` do usuário só existe `Host ure` (usuário `master`). **Não confirmado** que `ure` é o servidor do n8n.

Comandos equivalentes, para rodar à mão:

```bash
docker ps
docker stats --no-stream
free -m
docker inspect <container n8n> --format '{{.State.OOMKilled}} {{.State.StartedAt}} {{.RestartCount}}'
docker logs <container n8n> --since 2026-12-14T03:00:00Z --until 2026-12-14T03:10:00Z | tail -60
docker inspect <container n8n> --format '{{json .Config.Env}}'   # MASCARAR segredos antes de colar
```

Também verificar: logs do kernel para OOM (`dmesg -T | grep -i -E 'oom|killed'`, se houver permissão) e se é docker-compose ou Easypanel.

Resultado esperado: responder `CTX-QUE-20261214-crash-root-cause` e `CTX-QUE-20261214-deployment-method`.
