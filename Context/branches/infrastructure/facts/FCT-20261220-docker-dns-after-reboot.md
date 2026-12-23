---
id: CTX-FCT-20261220-docker-dns-after-reboot
type: fact
title: Reinício do servidor deixou o container do n8n sem DNS externo (20/12) — DNS fixado no compose em 22/12
branch: infrastructure
tags: [server, docker, dns, crash]
status: active
confidence: high
created_at: 2026-12-20
updated_at: 2026-12-23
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

## Correção permanente (22/12, ~17:58 BRT)
- **Escolha:** DNS fixo no **compose**, e não no `/etc/docker/daemon.json`. O compose vai junto quando a stack for copiada para outra máquina; o `daemon.json` é da máquina (decisão do usuário: um compose só, reaproveitado no servidor novo).
- **Serviços com `dns:`** (`${DNS_1:-1.1.1.1}`, `${DNS_2:-8.8.8.8}`): `n8n`, `runners`, `evolution-api`, `cloudflared`. Postgres e Redis não acessam a internet e ficaram sem.
- Aplicado pelo usuário com `sudo docker compose up -d` em `cloudflared`, `evolution` e `n8n`.
- **Conferido:**
  - `docker inspect` mostra `[1.1.1.1 8.8.8.8]` nos 4 containers;
  - o servidor alcança os dois DNS públicos (consulta UDP a `www.googleapis.com`);
  - túnel e `/healthz` 200, Evolution responde 200 na rede local;
  - Alerta de Credenciais (exec. 29941, ~7 min depois): Drive, Sheets, Sheets Trigger e Gemini ok.
- **Inferência:** com `dns:` explícito, o DNS embutido do Docker encaminha para esses servidores em vez de copiar o `resolv.conf` do host no boot, que era a causa de 20/12.
- **Não testado:** um reinício real do servidor (é ele que prova a correção); a conexão do WhatsApp depois da recriação do Evolution (só a API foi conferida).
- **Contorno, se ainda acontecer:** `sudo docker restart n8n-n8n-1 n8n-runners-1`, depois de o host já ter rede.
- **Desfazer:** no servidor, copiar `compose.yml.bak-20261222-dns` (e `.env.bak-20261222-dns` no n8n e no Evolution) por cima e rodar `sudo docker compose up -d` em cada stack.
- **Como diagnosticar** sem acesso ao Docker: rodar no n8n um workflow temporário com Manual Trigger e um GET `https://www.googleapis.com/discovery/v1/apis?name=drive&fields=kind`. `EAI_AGAIN` significa DNS do container quebrado. O Alerta de Credenciais (a cada 15 min) também mostra isso.

## Efeito no fluxo
- **Desde a `5b017729` (21/12):** erro de DNS devolve a foto à fila, até 2 vezes, com 3–4 min de espera. Só depois disso dá ⚠️. Ver `CTX-PLN-20261221-network-errors-and-ipc`.
- Uma queda maior que ~10 min ainda termina em ⚠️.

## 23/12: comprovado num reinício real
- O servidor reiniciou em 22/12 às 22h05 (`who -b`). O n8n subiu às 22h05 e não foi reiniciado de novo.
- Alerta de Credenciais às 22h06 (exec. 31399): as 4 checagens deram erro de DNS (o host ainda subia a rede). Às 22h21 (exec. 31490) estavam todas ok, **sem `docker restart`**. Depois disso o Configs, o Evolution e o Google funcionaram (comando `#2 2` às 23h43, lembrete às 00h28, gravação no Sheets às 11h de 23/12).
- Em 20/12 o DNS só voltava com `docker restart`. A correção está comprovada.
- **Limite:** uma foto que chegar nos primeiros ~15 min depois de um reinício pode terminar em ⚠️ (as 2 devoluções esperam 3–4 min cada).
