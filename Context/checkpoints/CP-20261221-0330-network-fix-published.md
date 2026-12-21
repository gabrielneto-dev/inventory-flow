---
id: CTX-CP-20261221-0330-network-fix-published
type: checkpoint
title: Correção de erro de rede/DNS e serial IPC aplicada, testada e publicada (Inventário 5b017729)
branch: global
tags: [queue, testing, dns, serial-number, n8n]
status: active
created_at: 2026-12-21
updated_at: 2026-12-21
related: [CTX-CP-20261221-0300-5a-tests-and-handoff, CTX-PLN-20261221-network-errors-and-ipc, CTX-FCT-20261220-quota-returns-to-queue, CTX-FCT-20261220-docker-dns-after-reboot, CTX-FCT-20261220-test-agent-and-simulated-errors]
---

# Session Checkpoint

## Objective
- **Pedido do usuário:** "Corrigir os dois". A correção foi preparada em 21/12, logo antes da passagem de conta (`CTX-CP-20261221-0300-5a-tests-and-handoff`).
- **Os dois problemas:**
  - erro de rede ou DNS dava ⚠️ na hora;
  - o serial "IPC…" lido pelo Gemini dava ❓.
- Depois: "Pode publicar" e "salvar o contexto".

## What changed
- **Inventário publicado `5b017729`** em 21/12 ~03:20 UTC; antes era `240cb35b`.
  - Cópia em `backups/n8n/IV-Inventario_5b017729_2026-12-21.json`.
  - Rascunho = publicada.
- **O que entrou:**
  - regex de rede nos 6 IFs de cota, olhando só `$json.error`;
  - IFs novos `Drive: Devolver?`, `Cópia: Devolver?` e `Download: Devolver?`;
  - `motivo` "erro temporário (<etapa>)…";
  - `Validador` com a troca IPC → 1PC e `serial_corrigido`.
- **Gerador de testes** para o rascunho: `scripts/fix-rede-ipc/pins_rascunho.py`.

## Decisions
- O usuário aprovou a publicação ("Pode publicar") depois de ver os casos testados (14 ids, 0558–0571; a mensagem ao usuário dizia 13).

## Discoveries
- **Ordem de execução:** o ramo `Reagir Recebido → Log Recebido` fica no alto do canvas, então roda antes do Drive e do download. Por isso a `execucao` já está gravada quando a devolução filtra por ela. Comprovado nos casos de Drive.
- **Meia-noite BRT:** testes sintéticos perto da meia-noite falham pelo "CIE de outro dia". Esperei até 00:01 BRT para gerar as linhas.
- **Cópia de versão grande:** `get_workflow_version` de ~96 mil caracteres vai para um arquivo em `tool-results/`. A cópia em `backups/n8n` sai desse arquivo, por script.

## Current state (21/12 ~03:25 UTC)
- **Produção:**
  - Roteador `d1b7b216`;
  - Fila `fb592958`;
  - Inventário **`5b017729`**;
  - Cofigs, Config Grupos e Config Escolas sem mudança.
- **Fila:** nenhuma linha TESTE pendente. As 14 linhas (0558–0571) terminaram `feito`.
- **Execuções:** nenhuma error ou crashed desde 03:00 UTC.
- **Workflows temporários:** cópia de teste `dYhNfyChmbdRXNIT` arquivada.
- **Configuração:** 27145 / inventário 2, de 20/12, já vencida, sem mudança.
- **Próximo id de teste:** `TESTE-CLAUDE-0572`.
- **Passagem de conta:** o que vale continua no checkpoint `CTX-CP-20261221-0300-5a-tests-and-handoff`.

## Open questions
- Limpar a `mensagem` da linha `sombra` id 5 (chave de mídia de 19/12)?
- Corrigir o Cofigs para ignorar comando repetido?

## Next steps
1. Conferir as primeiras fotos reais na `5b017729`: execuções sem erro e ✅ normais.
2. Usuário, com sudo: DNS fixo no `/etc/docker/daemon.json` (`CTX-FCT-20261220-docker-dns-after-reboot`).
3. Etapas 5b e 5c (`CTX-PLN-20261218-overload-protection`).
4. Autenticação estável do Google.

## Context records created or updated
- **Concluído:** `CTX-PLN-20261221-network-errors-and-ipc`, com os resultados dos testes.
- **Atualizados:**
  - quota-returns-to-queue;
  - docker-dns-after-reboot;
  - serial-identification-groups;
  - post-5a-production-tests;
  - test-agent-and-simulated-errors;
  - safe-test-procedure;
  - test-coverage;
  - overload-protection;
  - STATE, MAP, índice de workflows, changelog e catálogo;
  - `scripts/fix-rede-ipc/README.md`.
