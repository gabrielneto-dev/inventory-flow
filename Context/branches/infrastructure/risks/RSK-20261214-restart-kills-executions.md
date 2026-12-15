---
id: CTX-RSK-20261214-restart-kills-executions
type: risk
title: Reiniciar o n8n mata execuções em andamento
branch: infrastructure
tags: [server, execution]
status: open
created_at: 2026-12-14
updated_at: 2026-12-14
related: [CTX-PLN-20261214-throughput-roadmap]
---

# Reinício mata execuções

- **Impacto**: fotos em processamento ficam sem reação nem registro.
- **Quando**: aplicar variáveis de ambiente (ex.: limite de concorrência) exige reinício.
- **Mitigação**: autorização explícita do usuário, avisar antes, reiniciar fora de horário de envio, conferir execuções `crashed` depois.
