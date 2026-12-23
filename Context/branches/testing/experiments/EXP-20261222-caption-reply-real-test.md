---
id: CTX-EXP-20261222-caption-reply-real-test
type: experiment
title: Testes da legenda e da resposta (21–22/12), com dados sintéticos e fotos reais
branch: testing
tags: [testing, whatsapp, workflow, google-sheets]
status: completed
confidence: high
created_at: 2026-12-22
updated_at: 2026-12-23
source_ids: []
related: [CTX-FCT-20261222-caption-and-reply-format, CTX-FCT-20261214-safe-test-procedure, CTX-FCT-20261220-test-agent-and-simulated-errors]
depends_on: []
supersedes: null
superseded_by: null
valid_from: null
valid_until: null
revisit_at: null
---

# Testes da legenda e da resposta

## Formato antigo (21/12, à noite, fotos reais)
- Legenda `🔴 ✏️ ... 📝 ...` → ✅, linha nova com Inservível / Mau uso, descrição e observações.
- Resposta `🟢 📝 resposta claude` → ✅, só a linha certa mudou (exec. 21818). Resposta `ok teste` ignorada.

## Formato de duas bolinhas, rascunho (22/12 manhã)
- Inventário com `test_workflow` e pins (`TESTE-CLAUDE-0599` a `0601`, exec. 26657/26661/26664): `🟢🟢` → Disponível / Bom mesmo com tarja vermelha; só texto → Disponível / Mau uso; `🟡🟢` → 👀 com a tarja.
- Resposta pelo Roteador manual na planilha de teste (`0602` a `0604`, exec. 26668/26675/26677): `🟢🟡` mudou só a linha 3; `🟡🟢` → 👀 sem gravar; texto puro não foi roteado.

## Formato de duas bolinhas, fotos reais (22/12 ~12:12–12:18 BRT, grupo IV - Chromebook Samsung 4)
- Feito ao meio-dia **a pedido do usuário**, fora da regra de testar à noite. Antes de trocar a config, conferido que nenhum técnico tinha mandado foto no dia. Config de teste 27285 / inv. 1 ativa por ~6 min; restaurada para 27145 / inv. 2 e conferida na tabela.
- **Primeira tentativa: 🔄 nas 3 fotos.** Os seriais (511780K, 511801Y, 511805H) já estavam na planilha 27285 do INVENTÁRIO 1 de testes antigos. O `read_file_content` do Drive mostra só uma amostra de 7 linhas: **para achar seriais livres, exportar o CSV** (a planilha tinha 50 linhas).
- Com seriais livres:

| Caso | Mensagem | Resultado |
|---|---|---|
| Legenda | `🔴🟡 teste bolinhas claude` (512382Z) | ✅ (exec. 27183) |
| Só texto | `tela riscada teste claude` (512389J, tarja "Carcaça quebrada") | ✅, Disponível / Mau uso, descrição = texto da legenda |
| Inválida | `🟡🟢 teste erro claude` (512390P) | 👀 `legenda_cores:🟡🟢`, Disponível / Bom da tarja, texto na descrição |
| Resposta | `🟢🟢 resposta bolinhas claude` na foto 512382Z | ✅, linha 4 virou Disponível / Bom / "resposta bolinhas claude" (exec. 27197) |
| Resposta só texto | `ok teste claude` | Sem reação, nada mudou |

- Planilha conferida pelo CSV: 53 linhas, 53 seriais distintos. Nenhuma execução com erro.
- **Não testado:** estado da linha 512382Z antes da resposta (só o ✅); legenda com uma bolinha só em foto real. (Resposta na aba TVs: testada com dados sintéticos em 23/12, abaixo.)

## Resposta na aba TVs e Educatrons, sintética (23/12 ~11h10 BRT)
- Roteador publicado (`e58323d8`) em execução manual com payload de resposta (`TESTE-CLAUDE-0606` a `0608`), citando a foto sintética `TESTE-CLAUDE-0586` (serial `TESTECLAUDETV1`, linha 4 da planilha de teste `1JSDkNu…`). Grupo fictício: nenhuma reação chegou a grupo real ("reação não enviada").

| Resposta | Resultado | Células gravadas |
|---|---|---|
| `🔴🟡 tela trincada teste TV` | ✅ (exec. 36159) | G4 Inservível, H4 Desgaste natural, O4 texto |
| `🟢 voltou a ligar teste TV` | ✅ (exec. 36171) | G4 Disponível, O4 texto; H4 ficou |
| `🟡🟢 erro teste TV` | 👀, nada gravado (exec. 36174) | — |

- DESCRIÇÃO não foi tocada nos dois casos ✅. O cabeçalho conferido pelo fluxo bateu. `Reler Linha` confirmou o serial na linha 4.
- **Não testado:** resposta na aba TVs com foto e grupo reais.

## Como mandar foto com legenda pelo WhatsApp Web (Claude in Chrome)
- O `input[type=file]` visível de cara (`accept=image/*`, sem `multiple`) é o de **figurinha**: abre um editor sem campo de legenda. Fechar e descartar.
- Usar o de "Fotos e vídeos": antes de clicar no menu, trocar `HTMLInputElement.prototype.click` por uma versão que, para `type=file`, marca o input (`aria-label=claude-file-input`) e o anexa ao `body` sem abrir o seletor. Depois Anexar → Fotos e vídeos → `find "claude-file-input"` → `file_upload`.
- Campo de legenda em (1000, 644) numa janela de 1568×755. Enter envia.
- Responder: passar o mouse na foto, clicar na seta do canto superior direito, "Responder".
- Sobras: 3 linhas novas na planilha 27285 do INVENTÁRIO 1, as fotos no Drive desse inventário e as mensagens no grupo Samsung 4 (os técnicos veem).

- **23/12:** as fotos de teste de `INVENTÁRIO 1 / IMAGENS / DISPOSITIVOS` foram para a lixeira (pedido do usuário). As planilhas 27054 e 27285 de `INVENTÁRIO 1` ficaram.
