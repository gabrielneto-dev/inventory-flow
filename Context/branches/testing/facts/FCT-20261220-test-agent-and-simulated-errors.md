---
id: CTX-FCT-20261220-test-agent-and-simulated-errors
type: fact
title: Agente de testes iv-testador, erro simulado em cópia do Inventário e horário dos testes reais
branch: testing
tags: [testing, agents, n8n, whatsapp]
status: active
confidence: high
created_at: 2026-12-20
updated_at: 2026-12-21
source_ids: []
related: [CTX-FCT-20261214-safe-test-procedure, CTX-EXP-20261220-post-5a-production-tests, CTX-DEC-20261214-global-config-state]
---

# Agente de testes e técnicas de 20–21/12

## Agente `iv-testador` (`.claude/agents/iv-testador.md`, versionado)
- **Criado a pedido do usuário** (20/12). Manda fotos reais da pasta local `samsung-chomebook-4/` pelo WhatsApp Web (Claude in Chrome) e confere reações, fila, planilha e Drive. Também roda testes sintéticos com linhas `TESTE-CLAUDE`.
- **O que pode:**
  - abrir só o Configs e os grupos "IV - ...";
  - apagar (lixeira) e recriar **só dentro de `INVENTÁRIO 1`** (`1MFSmEpXo41b7Kfl14XvOii7ABBdgBMbX`), conferindo o pai antes e sem esvaziar a lixeira. Essa exceção foi dada pelo usuário.
- **O que não pode:**
  - publicar ou editar produção;
  - reiniciar, usar sudo;
  - mexer em `INVENTÁRIO 2`, no modelo ou na Config Inventário;
  - copiar `mensagem`, apikey, telefone ou JID real;
  - fazer commit.
- **Como chamar:** `Agent` com `subagent_type: iv-testador` e um plano escrito, com casos, esperado e prazo. O agente principal confere o relatório na fonte antes de passar ao usuário.
- **Custo observado:** a rodada 3 (3 + 40 fotos, restauração e limpeza do Drive) levou ~13 min, com ~117 chamadas de ferramenta.

## Horário dos testes com foto real (regra prática)
- O teste muda a configuração global (`#2`/`#1`), e restaurar com `#1 <cie>` deixa o CIE **válido até 23h59 do dia**. Não dá para voltar ao estado "vencido".
- Por isso, **testar e restaurar antes das ~23:45 BRT**:
  - Se a restauração for depois da meia-noite, o CIE fica válido o dia seguinte inteiro. Um técnico que esqueça o `#1` grava na escola errada.
  - Entre 23:50 e 00:10 BRT, a regra do "CIE do dia" também atrapalha os testes sintéticos.
- **Durante o dia os técnicos trabalham:** mudar a configuração global desvia as fotos reais deles. Testes reais só à noite, com o usuário ciente.

## Erro simulado do Gemini ou da gravação (técnica de 21/12)
- **Por que não dá no rascunho:** `test_workflow` fixa todo nó com credencial ou HTTP, e um nó fixado só sai pela saída normal. Assim os caminhos de erro do Gemini e da gravação não rodam.
- **Como fazer:**
  1. Duplicar o Inventário pela interface do n8n: menu "…" → Duplicate, com o nome "TESTE CLAUDE - …". A cópia nasce desativada e ninguém a chama, porque a Fila chama pelo id.
  2. Na cópia, com `update_workflow`: `removeNode` do nó real, `addNode` de um Code com o **mesmo nome**, `setNodeSettings onError: continueErrorOutput`, e refazer as conexões (entrada, saída 0 e saída 1).
  3. O Code lê `$('Webhook').first().json.teste_modo` (pinado no gatilho) e lança o erro escolhido (`throw new Error('…429…')`) ou devolve uma resposta no formato real.
     - O item de erro sai como `{ error: "<mensagem> [line N]" }`, somado aos campos de entrada.
  4. `test_workflow` com os fixados de sempre, gerados por `scripts/fix-rede-ipc/pins_rascunho.py`. Tirar dos fixados os nós que viraram Code e pôr `teste_modo` e `teste_serial` no Webhook. Os nós Code e os Data Table rodam de verdade, filtrados pelo `msg_id` de teste.
  5. Limpar cada linha que ficar em `espera` rodando o caso `ok` com o mesmo id e `tentativas` igual à da linha. O `Log Final` deixa `feito` e `mensagem ''`.
  6. Arquivar a cópia no fim (`archive_workflow`).
- **Atalho que não existe:** o SDK do n8n não importa JSON, e recriar 75 nós por código é caro. A duplicação pela interface leva 3 cliques.

## Ids de teste
- `TESTE-CLAUDE-0532` a `0552` (etapa 5a: executor e QA).
- `0553` (rodada 1).
- `0554` a `0557` (bloco C).
- `0558` a `0571` (correção de rede/IPC, 21/12).
- **Próximo: `0572`.**

## Cópia de 21/12 (correção de rede)
- A cópia `dYhNfyChmbdRXNIT` trocou 4 nós por Code: `Analisar imagem`, `Inserir na Planilha`, `Baixar Foto` e `Criar Planilha da Base`.
- Modos de `teste_modo`: `geminiDNS`, `gemini429`, `gemini400`, `grav400`, `grav503`, `gravDNS`, `dl503`, `dlDNS`, `dl404`, `copiaDNS`, `copia403`, `ok`.
- O código de cada nó está na operação `update_workflow` descrita no plano `CTX-PLN-20261221-network-errors-and-ipc`. Basta refazer as conexões de entrada, saída 0 e saída 1.
- **Cuidado com o horário:** perto da meia-noite BRT, o `Resolver Estado` passa a tratar o CIE sintético como "de outro dia". Gerar as linhas depois das 00:01 BRT.
