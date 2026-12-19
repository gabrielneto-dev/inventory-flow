---
id: CTX-FCT-20261214-evolution-api
type: fact
title: Evolution API — instância e webhook
branch: whatsapp
tags: [evolution-api, security]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-19
source_ids: [CTX-SRC-20261214-handoff-iv, CTX-SRC-20261214-evolution-source-2-3-7]
related: [CTX-RSK-20261214-evolution-apikey-exposure, CTX-FCT-20261214-router-architecture]
---

# Evolution API

- Versão: **Evolution API 2.3.7** (lida em `https://evolution.gnslab.com.br/` em 14/12/2026).
- Exposto publicamente em `https://evolution.gnslab.com.br`, incluindo o Manager (`/manager`).
- Instância: "Número Teste". **`webhookBase64` desligado em 19/12** pelo Manager (Events → Webhook), com autorização do usuário: o payload não traz mais a foto; o Inventário baixa por `getBase64FromMediaMessage`. Para voltar: ligar o mesmo botão e salvar.
- Webhook da instância: URL interna `http://n8n:5678/webhook/invenctory-flow` (rede do Docker), só `MESSAGES_UPSERT`, "by events" desligado (conferido 19/12).
- Envia `messages.upsert` para o webhook `invenctory-flow` do IV - Roteador.
- `server_url` interno: `http://evolution-api:8080`.
- Credencial no n8n: "Evolution API" (`vPpkHJMrNH2F463g`).
- A apikey aparece em todo payload de webhook (risco `CTX-RSK-20261214-evolution-apikey-exposure`).
- Reações e presença ("digitando", `sendPresence`) são enviadas via Evolution.
- Outros workflows ligados à mesma instância (19/12: "AA - Entrada" está arquivado): "AA - Entrada" (`M3WsTvIFE0Kz1r7h`, webhook `/webhook/whatsapp`, filtra instância "Número Teste") e "Webhook WhatsApp" (`WtN0pz93WPkamPsX`, inativo). Não fazem parte do IV.
