# Context Map

Roteador: pergunta → branch → `_index.md` → registro. Não é documentação completa.

## Projeto
- O que é: `core/overview.md`
- Objetivos: `core/goals.md`
- Restrições: `core/constraints.md`
- Termos: `core/glossary.md`
- Estado atual: `STATE.md`
- Manual da memória / salvar contexto: `README.md`

## Branches

### throughput — problema principal em aberto
Path: `branches/throughput/` · Status: active · Tags: rate-limit, queue, concurrency
- Por que lotes grandes dão ⚠️ → `CTX-FCT-20261214-batch-429-analysis`
- Fila manual (falhou, não repetir) → `CTX-EXP-20261214-manual-photo-queue`
- Fila nativa do n8n / limite de concorrência → `CTX-RES-20261214-n8n-concurrency-limit`
- ✅ sem linha na planilha → `CTX-FCT-20261215-sheets-append-race` (correção pendente: `CTX-PLN-20261215-fix-concurrent-append`)
- Resultado real da versão atual → `CTX-FCT-20261215-production-results-daee5a4d`
- Webhook sem base64 (em andamento) → `CTX-PLN-20261214-webhook-without-base64`
- O que fazer a seguir → `CTX-PLN-20261214-throughput-roadmap`

### infrastructure
Path: `branches/infrastructure/` · Status: active · Tags: server, docker, crash
- Queda do n8n 14/12 → `CTX-FCT-20261214-n8n-crash-20261214`
- Comandos de diagnóstico (usuário roda via SSH) → `CTX-PLN-20261214-diagnose-crash`

### workflows
Path: `branches/workflows/` · Status: active · Tags: n8n, workflow, data-table
- Ids dos workflows e Data Tables → `_index.md`
- Etapas do processamento da foto → `CTX-FCT-20261214-inventory-workflow`
- Emojis → `CTX-FCT-20261214-reaction-emojis`
- Reverter versão do workflow (não dá) → `CTX-RSK-20261215-no-workflow-rollback`
- Comandos `#1`/`#2` → `CTX-FCT-20261214-config-workflows`

### google-workspace
Path: `branches/google-workspace/` · Status: active · Tags: google-drive, google-sheets, gemini
- Ids de pastas/planilhas, padrão de nomes → `CTX-FCT-20261214-drive-sheets-structure`
- Cota do Sheets → `CTX-FCT-20261214-sheets-read-quota`

### whatsapp
Path: `branches/whatsapp/` · Status: active · Tags: evolution-api, groups, presence
- JIDs dos grupos → `CTX-FCT-20261214-whatsapp-groups`
- "Digitando" invisível → `CTX-QUE-20261214-typing-presence-not-visible`

### testing
Path: `branches/testing/` · Status: active · Tags: testing
- Como testar sem poluir (payload "AAAA", grupo Samsung Go) → `CTX-FCT-20261214-safe-test-procedure`
- O que foi / não foi testado → `CTX-FCT-20261214-test-coverage`

## Global (`global/`)
- Decisões: estado global de escola/inventário (`CTX-DEC-20261214-global-config-state`); rotação da apikey adiada (`CTX-DEC-20261214-defer-apikey-rotation`)
- Riscos: apikey exposta em payloads (`CTX-RSK-20261214-evolution-apikey-exposure`)
- Perguntas: troca de escola às 23:41 (`CTX-QUE-20261214-config-changed-2341`)

## Outros
- Checkpoints: `checkpoints/` (mais recente em `STATE.md`)
- Evidências: `sources/`
- Catálogo (busca por id/tag/status): `_meta/catalog.jsonl`
