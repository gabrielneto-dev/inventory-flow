---
id: CTX-FCT-20261220-docker-dns-after-reboot
type: fact
title: Reinício do servidor deixou o container do n8n sem DNS externo (20/12) — corrigido reiniciando os containers
branch: infrastructure
tags: [server, docker, dns, crash]
status: active
confidence: high
created_at: 2026-12-20
updated_at: 2026-12-21
source_ids: []
related: [CTX-FCT-20261214-n8n-hosting, CTX-RSK-20261214-restart-kills-executions, CTX-PLN-20261221-network-errors-and-ipc]
depends_on: []
supersedes: null
superseded_by: null
valid_from: 2026-12-20
valid_until: null
revisit_at: null
---

# Container do n8n sem DNS externo depois do reinício do servidor (20/12)

## Fatos
- **O servidor reiniciou sozinho em 20/12 às 20:54 BRT.** O boot anterior aparece como "crash" no journal. A causa do reinício não foi investigada.
- **O dockerd e o n8n subiram às 20:54.** O `dhcpcd` só reescreveu o `/etc/resolv.conf` do host às 20:57.
- **O DNS embutido do Docker no container do n8n ficou apontando para o host local**, `ExtServers: [host(127.0.0.1) host(::1)]`.
  - Nada escuta na porta 53 do host, então toda consulta a nome externo falhava com `EAI_AGAIN`.
  - Nomes internos (`evolution-api`, `n8n`) continuaram resolvendo.
- **O Evolution reiniciou às 21:04 e ficou bom**, porque pegou o `resolv.conf` já corrigido.
- **Sintomas:**
  - o Cofigs `Buscar Pasta` (Drive) respondeu "The DNS server returned an error, perhaps the server is offline" (exec. 12671, 12674, 12720, 12795);
  - `#2 1` deu ⚠️ "NÃO CONSEGUI CONCLUIR";
  - uma sonda com GET simples para googleapis deu `EAI_AGAIN` (exec. 12847).
  - Inferência: toda foto real nesse intervalo daria ⚠️ no Drive, no Gemini e no Sheets. Nenhuma foto real foi enviada nesse intervalo.
- **Correção (21/12 ~00:41 UTC):** o usuário rodou no servidor `sudo docker restart n8n-n8n-1 n8n-runners-1`.
  - Sonda 12907: googleapis 200 e oauth2 400 `invalid_token` (o esperado, porque chamou sem token).
  - A sonda era o workflow temporário `xIkxd3tKxyDJYHi8`, já arquivado.
- **Containers no servidor:**
  - redis-redis-shared-1;
  - evolution-evolution-api-1, evolution-postgres-1, evolution-redis-1;
  - n8n-n8n-1, n8n-runners-1;
  - cloudflared-cloudflared-1.

## Pendente (usuário, com sudo)
- **Correção permanente sugerida, não feita:** fixar o DNS dos containers em `/etc/docker/daemon.json` com `"dns": ["<DNS da rede local, o mesmo do /etc/resolv.conf do host>", "8.8.8.8"]`.
  - Exige reiniciar o Docker inteiro (n8n e Evolution caem por alguns segundos e execuções em andamento morrem): fazer num horário sem fotos.
  - Sem isso, o próximo reinício do servidor pode repetir o problema.
- **Contorno rápido** se acontecer de novo: `sudo docker restart n8n-n8n-1 n8n-runners-1`, depois de o host já ter rede.
- **Como diagnosticar** sem acesso ao Docker: rodar no n8n um workflow temporário com Manual Trigger e um GET `https://www.googleapis.com/discovery/v1/apis?name=drive&fields=kind`. `EAI_AGAIN` significa DNS do container quebrado.

## Efeito no fluxo
- **Desde a `5b017729` (21/12):** erro de DNS devolve a foto à fila, até 2 vezes, com 3–4 min de espera. Só depois disso dá ⚠️. Ver `CTX-PLN-20261221-network-errors-and-ipc`.
- Uma queda maior que ~10 min ainda termina em ⚠️. O `daemon.json` continua necessário.
