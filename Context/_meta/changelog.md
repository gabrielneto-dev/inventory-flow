# Context changelog

Mudanças estruturais da memória do projeto (não é log de conversa).

## 2026-12-14
- Bootstrap do Context Engineering: criados `AGENTS.md`, `CLAUDE.md` e `Context/`.
- Branches iniciais: workflows, throughput, infrastructure, google-workspace, whatsapp, testing.
- Conhecimento inicial importado do arquivo de passagem "Contexto IV Inventario.md" (SRC `CTX-SRC-20261214-handoff-iv`).
- Script de catálogo/validação: `_meta/tools/rebuild_catalog.py`.

## 2026-12-15
- Primeiro "salvar contexto" completo: checkpoint `CTX-CP-20261215-0946-batch-retry-and-hourglass`.
- Plano do webhook sem base64 movido de `future/` para `branches/throughput/plans/`.
- Novas subpastas `risks/` e `questions/` na branch workflows.

## 2026-12-19
- Decisão `CTX-DEC-20261214-no-manual-queue` substituída por `CTX-DEC-20261219-own-photo-queue`; regra correspondente do `AGENTS.md` atualizada.
- Novo experimento `CTX-EXP-20261219-real-batches-via-queue`; plano do webhook sem base64 e decisão de lote manual concluídos.
- Checkpoint de passagem `CTX-CP-20261219-2045-real-batches-and-handoff`: o projeto continua em outra conta do Claude, no mesmo computador.

## 2026-12-21
- Nova subpasta `branches/testing/experiments/`.
- Novo agente de projeto `.claude/agents/iv-testador.md`.
- Nova pasta `scripts/fix-rede-ipc/` (correção preparada, não aplicada).
- Checkpoint de passagem `CTX-CP-20261221-0300-5a-tests-and-handoff`: o projeto continua em outra conta do Claude.
- Plano `CTX-PLN-20261221-network-errors-and-ipc` concluído (Inventário `5b017729`); checkpoint `CTX-CP-20261221-0330-network-fix-published`.
- Nova subpasta `branches/google-workspace/decisions/`; decisão `CTX-DEC-20261221-google-oauth-in-production`.
- Plano `CTX-PLN-20261216-stable-google-auth` em andamento (conferir depois de 28/12); checkpoint `CTX-CP-20261221-1700-google-auth-in-production`.
