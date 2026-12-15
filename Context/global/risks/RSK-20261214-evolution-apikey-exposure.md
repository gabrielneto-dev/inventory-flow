---
id: CTX-RSK-20261214-evolution-apikey-exposure
type: risk
title: apikey do Evolution exposta em todo payload de webhook
branch: global
tags: [security, evolution-api]
status: open
created_at: 2026-12-14
updated_at: 2026-12-14
related: [CTX-DEC-20261214-defer-apikey-rotation, CTX-FCT-20261214-evolution-api]
---

# Exposição da apikey

- **Causa**: o Evolution inclui a apikey no corpo de cada webhook; o n8n guarda nos dados das execuções.
- **Impacto**: quem lê execuções ou payloads copiados obtém controle da instância do WhatsApp.
- **Mitigação**: não copiar payload bruto para chat/arquivos; limitar retenção de dados de execução (não avaliado); rotacionar antes de produção plena.
- **Agravante**: o Evolution e o Manager estão acessíveis pela internet (`evolution.gnslab.com.br`); com a apikey, qualquer pessoa controla a instância de fora.
- **Status**: aceito temporariamente pelo usuário.
