---
id: CTX-CP-20261221-0300-5a-tests-and-handoff
type: checkpoint
title: Etapa 5a publicada e testada, incidente de DNS, correção de rede/IPC pendente — passagem para outra conta
branch: global
tags: [queue, testing, dns, handoff, agents]
status: active
created_at: 2026-12-21
updated_at: 2026-12-21
related: [CTX-CP-20261219-2045-real-batches-and-handoff, CTX-FCT-20261220-quota-returns-to-queue, CTX-EXP-20261220-post-5a-production-tests, CTX-FCT-20261220-docker-dns-after-reboot, CTX-PLN-20261221-network-errors-and-ipc, CTX-FCT-20261220-test-agent-and-simulated-errors]
---

# Session Checkpoint

## Objective
- **Etapa 5a do plano de sobrecarga:** a cota esgotada devolve a foto à fila. Foi feita com o pipeline de agentes planejador → executor → validador + QA.
- **Regra do usuário:** só seguir para a próxima etapa quando a atual estiver "em excelência". Testar tudo antes de salvar e não deixar pontas soltas.
- **Passagem:** o usuário vai continuar em **outra conta do Claude, no mesmo computador**.

## What changed
- **Publicado em 20/12 ~23:45–23:55 UTC:**
  - Fila `fb592958`;
  - Inventário `240cb35b`, com a correção do QA: a devolução filtra por `execucao`.
  - Ver `CTX-FCT-20261220-quota-returns-to-queue`.
- **Cópias novas em `backups/n8n/`:** Inventário `78fb0671`, `a8e4f41b-rascunho` e `240cb35b`; Fila `4f4c520a` (20/12) e `fb592958`.
- **Agente de testes `.claude/agents/iv-testador.md`** criado a pedido do usuário. Ver `CTX-FCT-20261220-test-agent-and-simulated-errors`.
- **Incidente de DNS** depois do reinício do servidor: corrigido pelo usuário com `docker restart` dos containers n8n e runners. Ver `CTX-FCT-20261220-docker-dns-after-reboot`.
- **Correção de rede/DNS + IPC:** preparada e **não aplicada**, em `scripts/fix-rede-ipc/` e `CTX-PLN-20261221-network-errors-and-ipc`.
- **Drive (`INVENTÁRIO 1`):** limpo e recriado pelos testes. Ver "Current state".

## Decisions
- O usuário autorizou o agente de testes a apagar (lixeira) e recriar dentro do `INVENTÁRIO 1`.
- O usuário pediu **"Corrigir os dois"** (rede/DNS e IPC) antes de salvar o contexto. Depois interrompeu para a passagem.
  - O pedido continua valendo: aplicar, testar e publicar seguindo o plano.

## Discoveries
- Todas as fotos reais de teste com ✅ viraram linha: 41 = 41 na rodada 2 e 48 = 48 na rodada 3. Vazão ~8,5 fotos/min.
- **Erro de DNS dá ⚠️ na hora**, confirmado com erro simulado. Numa queda real, o primeiro passo a falhar é a busca no Drive.
- O Gemini leu "IPC" no lugar de "1PC" e a foto deu ❓.
- `4AB12P50C` no Notebook's dá ✅ N1110. Está certo.
- O item de erro da gravação traz os seriais no JSON: a regex de cota podia casar com "503" dentro de um serial. A correção do plano resolve.
- Restaurar a configuração depois da meia-noite deixa o CIE válido o dia seguinte inteiro. Testes reais: restaurar antes das ~23:45 BRT.

## Problems solved
- **Bloco C**, devolução pelo Gemini e pela gravação: comprovado com erro simulado numa cópia do Inventário. Duplicação pela interface do n8n e nós Code no lugar do Gemini e da gravação.

## Failed approaches worth remembering
- Recriar o Inventário de 75 nós pelo SDK (`create_workflow_from_code`) para testar erro: inviável, porque o SDK não importa JSON. Use "Duplicate" na interface.
- Testar o erro do Gemini ou da gravação com `test_workflow` no rascunho: nó fixado só sai pela saída normal.
- Montar o caso "foto real liberada de uma espera" com uma linha `feito`: a `mensagem` já foi apagada, então não dá para baixar a foto.

## Current state (21/12 ~03:00 UTC)
- **Produção:**
  - Roteador `d1b7b216`;
  - Fila `fb592958`;
  - Inventário `240cb35b`;
  - Cofigs `2479a993`, Config Grupos `0f9583bd`, Config Escolas `b6fcd732` (sem mudança desde 19/12; não reconferidos hoje).
  - Rascunho = publicada no Inventário e na Fila.
- **Configuração:** 27145 / EE "Dr. Euphly Jalles" / inventário 2, restaurada às 23:33 BRT de 20/12. Vale até 23h59 de 20/12, ou seja, já está vencida.
- **Fila:** nenhuma linha `na_fila`, `processando` ou `espera`. Nenhuma execução com erro desde a rodada 3.
- **Workflows temporários:** todos arquivados: a sonda de DNS `xIkxd3tKxyDJYHi8` e a cópia do Inventário `TsILwRxNrc0uMKll`.
- **Drive, `INVENTÁRIO 1`:**
  - planilha "27285 - JUVENAL GIRALDELLI - INVENTÁRIO" `1jnYB46t8LKCvqj5B0zRai8I98ExS3AIbUYp3xnZ3k9E`, com 48 linhas;
  - `IMAGENS/DISPOSITIVOS` `1D0Ucpn9…`, com as fotos de teste de 20–21/12;
  - na lixeira (não esvaziada): a planilha anterior, 2 cópias duplicadas, 40 fotos antigas e 2 pastas `DISPOSITIVOS` vazias.
- **Próximo id de teste:** `TESTE-CLAUDE-0558`.

## Passagem para outra conta (mesmo computador)
- **Vem pelo git** (`git pull`):
  - `AGENTS.md`, `CLAUDE.md`, `Context/`;
  - `backups/n8n/`;
  - `scripts/fix-rede-ipc/`;
  - `.claude/agents/iv-testador.md`: o agente fica disponível como `subagent_type: iv-testador` na outra conta, se ela ler `.claude/agents` do projeto.
- **Não vem:**
  - `samsung-chomebook-4/`, ignorada por `.git/info/exclude`;
  - `diag.txt` e `diag2.txt`, que nunca vão para o commit;
  - a memória automática do Claude;
  - o scratchpad desta sessão, com os relatórios brutos dos agentes. O conteúdo útil está destilado no `EXP` e no plano.
- **A nova conta precisa ter conectados:** n8n MCP, Google Drive, Claude in Chrome com o WhatsApp Web e o n8n logados.
- **Antes de mexer:**
  1. Conferir as versões publicadas (o n8n vence o `Context/`).
  2. Conferir `ure - config`.
  3. Conferir que o rascunho do Inventário ainda é `240cb35b`.

## Open questions
- A linha `sombra` id 5 da `ure - log fotos` (19/12, mensagem real do Samsung 4) ainda guarda o payload com a chave de mídia. Limpar o campo? Exige um workflow temporário, porque o MCP não altera linhas.
- O Cofigs responde duas vezes a um comando entregue em duplicidade pelo Evolution. Corrigir?

## Next steps
1. **Aplicar a correção de rede/DNS + IPC** (pedido do usuário):
   - seguir `CTX-PLN-20261221-network-errors-and-ipc` e `scripts/fix-rede-ipc/README.md`;
   - testar no rascunho e com a cópia temporária;
   - publicar, guardar cópia e registrar a versão.
2. **Usuário, com sudo:** fixar o DNS do Docker em `/etc/docker/daemon.json` e reiniciar o Docker num horário sem fotos (`CTX-FCT-20261220-docker-dns-after-reboot`).
3. **Etapa 5b** (Roteador acorda o processador) e **5c** (gravação em lote): `CTX-PLN-20261218-overload-protection`.
4. Depois, a autenticação estável do Google (`CTX-PLN-20261216-stable-google-auth`).

## Context records created or updated
- **Criados:**
  - `CTX-FCT-20261220-quota-returns-to-queue`;
  - `CTX-FCT-20261220-docker-dns-after-reboot`;
  - `CTX-EXP-20261220-post-5a-production-tests`;
  - `CTX-FCT-20261220-test-agent-and-simulated-errors`;
  - `CTX-PLN-20261221-network-errors-and-ipc`;
  - este checkpoint.
- **Atualizados:**
  - safe-test-procedure;
  - google-nodes-as-http (corrigido: já foi testado com foto real);
  - overload-protection;
  - own-queue-live;
  - serial-identification-groups;
  - whatsapp-groups;
  - test-coverage;
  - STATE, MAP, índices, catálogo, changelog.
