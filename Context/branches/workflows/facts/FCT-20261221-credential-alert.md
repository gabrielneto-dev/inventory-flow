---
id: CTX-FCT-20261221-credential-alert
type: fact
title: IV - Alerta de Credenciais avisa no Configs quando uma credencial cai
branch: workflows
tags: [n8n, workflow, google-drive, google-sheets, gemini, whatsapp]
status: active
confidence: high
created_at: 2026-12-22
updated_at: 2026-12-22
source_ids: []
related: [CTX-DEC-20261221-google-oauth-in-production, CTX-PLN-20261216-stable-google-auth, CTX-FCT-20261214-data-tables]
depends_on: []
supersedes: null
superseded_by: null
valid_from: 2026-12-21
valid_until: null
revisit_at: null
---

# IV - Alerta de Credenciais (`SlC9xfeyhO7m2drq`, publicado 21/12, versão `dda7d79b`)

- **A cada 15 min**, testa 4 credenciais com uma chamada HTTP leve: Google Drive, Google Sheets, Google Sheets (gatilho) e Gemini.
- **Classifica o erro:** `auth` (precisa reconectar), `rede`, `temp` (limite ou instabilidade do Google) ou `outro`.
- **Quando avisa:** `auth` na 1ª falha; os outros tipos depois de 2 falhas seguidas.
- **Onde:** mensagem no grupo **Configs**. Repete a cada 6 h enquanto continuar falhando e manda "✅ credencial voltou a funcionar" quando volta.
- **Estado:** `ure - alerta credenciais` (`2k4CbUFoPGWIdk2d`), uma linha por credencial. Sem o estado salvo, não avisa nem grava, para não avisar a cada 15 min.
- Código e testes locais (26): `scripts/legenda-resposta/alerta_nos.js`, `teste_alerta.js`. Backup: `backups/n8n/IV-Alerta-de-Credenciais_dda7d79b_2026-12-21.json`.
- **Não testado:** queda real de credencial. A classificação foi testada só localmente, com erros simulados.
