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
- Fila própria em produção (19/12) → `CTX-DEC-20261219-own-photo-queue`, `CTX-FCT-20261219-own-queue-live`
- Fila manual de 14/12 (falhou, segurava a foto) → `CTX-EXP-20261214-manual-photo-queue`
- Fila nativa do n8n / limite de concorrência → `CTX-RES-20261214-n8n-concurrency-limit`
- ✅ sem linha na planilha → `CTX-FCT-20261215-sheets-append-race` (corrigido em `f11752a1`; métodos testados: `CTX-EXP-20261215-concurrent-write-methods`)
- Por que a linha nova entra no topo → `CTX-DEC-20261215-insert-at-top`
- Resultado real da versão anterior (`daee5a4d`) → `CTX-FCT-20261215-production-results-daee5a4d`
- Webhook sem base64 (concluído em 19/12) → `CTX-PLN-20261214-webhook-without-base64`
- Fotos reais pela fila: lotes até 40, memória durante o lote, planilha duplicada → `CTX-EXP-20261219-real-batches-via-queue`
- O que fazer a seguir → `CTX-PLN-20261214-throughput-roadmap`
- Proteção contra sobrecarga + Sheets por API (fases 0–3, 18/12) → `CTX-PLN-20261218-overload-protection`
- Etapa 5a: cota persistente devolve à fila (20/12) → `CTX-FCT-20261220-quota-returns-to-queue`

### infrastructure
Path: `branches/infrastructure/` · Status: active · Tags: server, docker, crash
- Queda do n8n 14/12 → `CTX-FCT-20261214-n8n-crash-20261214`
- Comandos de diagnóstico (usuário roda via SSH) → `CTX-PLN-20261214-diagnose-crash`
- Hospedagem (docker compose, memória) → `CTX-FCT-20261214-n8n-hosting`
- Dar mais memória ao n8n (não precisa por enquanto; medições de 19/12) → `CTX-PLN-20261215-n8n-memory-headroom`
- Acesso: `ssh my-server` funciona no computador do usuário, sem Docker (sudo pede senha) → `CLAUDE.md`
- n8n sem DNS depois do reinício do servidor (20/12) → `CTX-FCT-20261220-docker-dns-after-reboot`

### workflows
Path: `branches/workflows/` · Status: active · Tags: n8n, workflow, data-table
- Ids dos workflows e Data Tables → `_index.md`
- Etapas do processamento da foto → `CTX-FCT-20261214-inventory-workflow`
- Emojis → `CTX-FCT-20261214-reaction-emojis`
- Reverter versão do workflow (só pelas cópias em `backups/n8n/`) → `CTX-RSK-20261215-no-workflow-rollback`
- Comandos `#1`/`#2` → `CTX-FCT-20261214-config-workflows`
- Grupos Tablet's / Notebook's / Educatron's: regras de serial e etiqueta, TV/CPU, ❓ com link → `CTX-FCT-20261216-serial-identification-groups`
- Por que só regras com > 10 casos e o Gemini só lê → `CTX-DEC-20261216-serial-rule-criteria`
- Medir regras de novo na base: `scripts/serial-rules/`
- Legenda e resposta com duas bolinhas (status + avaliação), em produção desde 22/12 → `CTX-FCT-20261222-caption-and-reply-format` (código em `scripts/legenda-resposta/`)
- Alerta de credencial caída no grupo Configs → `CTX-FCT-20261221-credential-alert`
- Erro de rede/DNS devolve à fila + serial IPC (publicado 21/12, `5b017729`) → `CTX-PLN-20261221-network-errors-and-ipc` (arquivos em `scripts/fix-rede-ipc/`)

### google-workspace
Path: `branches/google-workspace/` · Status: active · Tags: google-drive, google-sheets, gemini
- Ids de pastas/planilhas, padrão de nomes, `sheetId` da aba, fórmulas T/U → `CTX-FCT-20261214-drive-sheets-structure`
- Como gravar no Sheets sem perder linha → `CTX-EXP-20261215-concurrent-write-methods`
- Cota do Sheets → `CTX-FCT-20261214-sheets-read-quota`
- Credencial do Google que caía a cada 7 dias (app em produção desde 21/12; conferir depois de 28/12) → `CTX-PLN-20261216-stable-google-auth`
- Por que OAuth e não Service Account; como conectar no servidor novo, sem URL pública → `CTX-DEC-20261221-google-oauth-in-production`

### whatsapp
Path: `branches/whatsapp/` · Status: active · Tags: evolution-api, groups, presence
- JIDs dos grupos → `CTX-FCT-20261214-whatsapp-groups`
- "Digitando" invisível → `CTX-QUE-20261214-typing-presence-not-visible`

### testing
Path: `branches/testing/` · Status: active · Tags: testing
- Como testar sem poluir (payload "AAAA", trecho com planilhas TESTE, **foto real no inventário 1 pelo WhatsApp Web**) → `CTX-FCT-20261214-safe-test-procedure`
- O que foi / não foi testado → `CTX-FCT-20261214-test-coverage`
- Agente de testes `iv-testador`, horário dos testes reais, erro simulado → `CTX-FCT-20261220-test-agent-and-simulated-errors`
- Testar o fluxo inteiro sem WhatsApp e sem mudar a configuração → `CTX-FCT-20261220-test-agent-and-simulated-errors`
- Credenciais novas e primeira foto real na `5b017729` (21/12) → `CTX-EXP-20261221-new-google-credentials`
- Testes de 20–21/12 (etapa 5a, fotos reais, erros simulados) → `CTX-EXP-20261220-post-5a-production-tests`
- Legenda e resposta (21–22/12), e como mandar foto com legenda pelo WhatsApp Web → `CTX-EXP-20261222-caption-reply-real-test`

## Global (`global/`)
- Decisões: estado global de escola/inventário (`CTX-DEC-20261214-global-config-state`); rotação da apikey adiada (`CTX-DEC-20261214-defer-apikey-rotation`)
- Riscos: apikey exposta em payloads (`CTX-RSK-20261214-evolution-apikey-exposure`)
- Perguntas: troca de escola às 23:41 (`CTX-QUE-20261214-config-changed-2341`)

## Outros
- Checkpoints: `checkpoints/` (mais recente em `STATE.md`). **Passagem para outra conta (21/12):** `CTX-CP-20261221-0300-5a-tests-and-handoff`
- Evidências: `sources/`
- Catálogo (busca por id/tag/status): `_meta/catalog.jsonl`
