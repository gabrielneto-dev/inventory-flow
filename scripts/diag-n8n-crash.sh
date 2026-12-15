#!/usr/bin/env bash
# Diagnóstico da queda do n8n em 2026-12-14 03:06:32 UTC.
# SOMENTE LEITURA: não reinicia, não altera nada.
# Variáveis de ambiente: só nomes permitidos são impressos (sem segredos).
# Se o docker exigir sudo, rode: sudo bash diag-n8n-crash.sh

echo "== host =="; uptime; free -m; nproc

echo; echo "== containers =="
docker ps -a --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}'

C=$(docker ps -a --format '{{.Names}} {{.Image}}' | grep -i 'n8n' | grep -v -i 'runner' | head -1 | cut -d' ' -f1)
echo; echo "== container n8n escolhido: ${C:-NAO ENCONTRADO} =="
[ -z "$C" ] && exit 1

echo; echo "== estado =="
docker inspect "$C" --format 'OOMKilled={{.State.OOMKilled}} ExitCode={{.State.ExitCode}} StartedAt={{.State.StartedAt}} FinishedAt={{.State.FinishedAt}} Restarts={{.RestartCount}} MemLimitBytes={{.HostConfig.Memory}} RestartPolicy={{.HostConfig.RestartPolicy.Name}}'
docker exec "$C" n8n --version 2>/dev/null | sed 's/^/n8n version: /'

echo; echo "== uso agora =="
docker stats --no-stream --format 'table {{.Name}}\t{{.MemUsage}}\t{{.MemPerc}}\t{{.CPUPerc}}'

echo; echo "== variaveis relevantes (lista fechada, sem segredos) =="
docker inspect "$C" --format '{{range .Config.Env}}{{println .}}{{end}}' \
  | grep -E '^(EXECUTIONS_MODE|N8N_CONCURRENCY_PRODUCTION_LIMIT|N8N_DEFAULT_BINARY_DATA_MODE|NODE_OPTIONS|DB_TYPE|N8N_PAYLOAD_SIZE_MAX|EXECUTIONS_DATA_SAVE_ON_SUCCESS|EXECUTIONS_DATA_PRUNE|N8N_RUNNERS_ENABLED)='

echo; echo "== orquestrador (compose / easypanel / swarm) =="
docker inspect "$C" --format '{{range $k, $v := .Config.Labels}}{{println $k}}{{end}}' | grep -i -E 'compose|easypanel|swarm|stack' | head -10
docker service ls 2>/dev/null | grep -i n8n && \
  docker service ps "$(docker service ls --format '{{.Name}}' | grep -i n8n | head -1)" --no-trunc --format '{{.Name}} {{.CurrentState}} | {{.Error}}' | head -10

echo; echo "== logs do n8n 02:55-03:15 UTC =="
docker logs "$C" --since 2026-12-14T02:55:00Z --until 2026-12-14T03:15:00Z 2>&1 | tail -80

echo; echo "== kernel: OOM =="
(dmesg -T 2>/dev/null || journalctl -k --since '2026-12-14 02:50' --until '2026-12-14 03:20' 2>/dev/null) | grep -i -E 'out of memory|oom|killed process' | tail -20
echo "(vazio acima = sem OOM visível ou sem permissão para ler o kernel)"
