---
id: CTX-NTE-20261214-core-constraints
type: note
title: Restrições duráveis
branch: global
tags: [rate-limit, server, security]
status: active
created_at: 2026-12-14
updated_at: 2026-12-14
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-sheets-read-quota, CTX-FCT-20261214-n8n-hosting]
---

# Restrições

## Técnicas / cotas
- Google Sheets: 60 leituras/min por usuário (projeto GCP 658082523018). Ver `CTX-FCT-20261214-sheets-read-quota`.
- Gemini também devolve 429 em lotes (limite exato não registrado).
- Fotos chegam como base64 no payload do webhook: execuções simultâneas carregam payloads grandes em memória.

## Operacionais
- n8n self-hosted atrás da Cloudflare. Acesso SSH só no computador do usuário (`ssh my-server`).
- Reiniciar o n8n mata execuções em andamento.
- O WhatsApp usado no navegador é o pessoal do usuário.
- O conector do Drive não apaga arquivos criados pela credencial do n8n.

## Do usuário
- Estado de escola/inventário é global (decisão reconfirmada).
- Rotação da apikey do Evolution adiada enquanto o projeto está em desenvolvimento.
- Nada é apagado, reiniciado ou reconfigurado no servidor sem autorização explícita.
