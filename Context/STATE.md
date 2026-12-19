# Project State

Last updated: 2026-12-16
Latest checkpoint: `checkpoints/CP-20261216-0010-three-new-groups-live.md`
Estado do n8n conferido em: 16/12/2026 ~00:05 BRT (03:05 UTC)

## Current objective
Grupos novos (Tablet's, Notebook's, Educatron's) em produção desde 16/12; acompanhar os primeiros dias. Em aberto: lotes grandes (~22) sem perder linha nem derrubar o servidor.

## Working
- Fluxo foto → ⏳ → Gemini → validação → planilha → reação final → foto no Drive, em paralelo, sem fila.
- Produção: IV - Inventário **`9e92091f-d0f4-4f5a-a7c7-641fb328cb8c`** (16/12 ~02:50 UTC) e Config Grupos `0f9583bd`; Roteador `856e6922`, Cofigs `2479a993`, Config Escolas `b6fcd732`. Todos com rascunho = publicada.
- 9 grupos: 6 com modelo fixo + IV - Tablet's / IV - Notebook's (modelo pelo serial; Notebook's também pela etiqueta) + IV - Educatron's (TV/CPU na aba TVs e Educatrons) → `CTX-FCT-20261216-serial-identification-groups`. Testado com fotos reais: TV, CPU, tablet T2040, Motion.
- Linha nova no **topo** via `batchUpdate`, nova tentativa que reconfere o serial, ⏳, nova tentativa em cota, foto com ou sem base64 (desde `f11752a1`).
- Gravação comprovada em cópias: 22 simultâneas → 22 linhas, nada sobrescrito (`CTX-EXP-20261215-concurrent-write-methods`).
- **Confirmada com foto real** (15/12 ~21:18): ✅ com linha no topo (exec. 1498, criou a planilha da escola) e 🔄 no reenvio (exec. 1500).
- Escola ativa (16/12): 49700, **inventário 1** (planilha `1PmvXfpZ…`, recriada em 16/12 depois que a anterior foi para a lixeira). Muda com frequência: conferir no n8n.

## Not proven
- ❓ com foto real (link no serial abrindo a foto); Educatron ❓; lote nos grupos novos; consumo de tokens do `modelo_etiqueta`.
- Lote real (várias fotos ao mesmo tempo) conferido **na planilha** na `f11752a1`. Tamanho máximo antes de o heap estourar: não medido.
- Nova tentativa da leitura do Sheets em produção.
- Download de foto real sem base64 (o Evolution ainda manda base64).

## Broken / limited
- Heap do n8n no padrão (~550 MB): lote grande ainda pode derrubar o servidor como em 14/12 (`CTX-FCT-20261214-n8n-crash-20261214`).
- A data da linha nova copia a formatação da linha de baixo; se alguém formatar a linha 2 como texto, a data sai como texto.
- `sheetId` das abas fixo no workflow (993382640 e 1616365623); se a aba for recriada, ⚠️.
- Credencial "Google Sheets account" cai e precisa reconexão manual (caiu em 16/12) → `CTX-PLN-20261216-stable-google-auth`.
- Equipamentos legados de marcas variadas (ex.: ASUS X543U) dão ❓ no Notebook's: o técnico completa pela foto.
- "Digitando" não aparece para o usuário.

## Blockers
Nenhum.

## Active decisions
- Linhas novas no topo (`CTX-DEC-20261215-insert-at-top`).
- Lotes crescentes 5 → 10 → 20–22, conferindo a planilha a cada um; parar se aparecer ⏳ parado ou ⚠️ em sequência (`CTX-DEC-20261214-interim-batch-limit`).
- Fila manual removida, não reativar (`CTX-DEC-20261214-no-manual-queue`).
- Estado de escola/inventário global (`CTX-DEC-20261214-global-config-state`).
- Rotação da apikey adiada (`CTX-DEC-20261214-defer-apikey-rotation`).
- Repositório no GitHub público (`CTX-DEC-20261215-public-repository`).
- Regras de identificação: acerto ≥ 75%, mais de 10 casos, Gemini só lê (`CTX-DEC-20261216-serial-rule-criteria`).

## Open critical questions
- Efeitos de `waitForSubWorkflow:true` + limite 1 → `CTX-QUE-20261214-wait-for-subworkflow-impact`

## Pending user actions
- Mandar para a lixeira as 3 planilhas "TESTE CLAUDE" (interface web do Drive); a "escola nova do modelo" tem 4 linhas TESTECLAUDE….
- Conferir na planilha da 49700 a DESCRIÇÃO "Sobre o aplicativo" do tablet 4AC868K6A (se a linha ainda existir).
- Desligar "Webhook Base64" no Evolution e mandar 1 foto real → `CTX-PLN-20261214-webhook-without-base64` (adiado pelo usuário em 16/12; carga no Evolution analisada no plano, não medida)
- Decidir folga de memória do n8n (exige reiniciar) → `CTX-PLN-20261215-n8n-memory-headroom`
- Opcional: pedir mais cota do Sheets ao Google → `CTX-PLN-20261214-throughput-roadmap`
- Depois dos 3 grupos novos: autenticação do Google sem reconexão manual → `CTX-PLN-20261216-stable-google-auth`
- Ideia para depois: legenda com padrão de emoji para STATUS/AVALIAÇÃO/etc. e resposta à foto para alterar a linha → `CTX-PLN-20261216-caption-and-reply-edits` (usuário define a tabela de emojis e os campos)

## Next likely steps
0. Conferir a primeira ❓ real (link) e a primeira semana dos grupos novos; depois, autenticação estável do Google.
0a. Plano de proteção contra sobrecarga e Sheets por API (18/12, candidato) → `CTX-PLN-20261218-overload-protection`; começar pela fase 0 (medir).
0b. Pendência registrada (16/12): legenda da foto e resposta à foto com padrão de emoji para preencher/alterar a linha (não é edição da foto) → `CTX-PLN-20261216-caption-and-reply-edits`; antes, o usuário define emojis e campos.
1. **Adiado pelo usuário em 15/12 (~21:40): sem lotes por enquanto.** Quando ele mandar, conferir os lotes crescentes (5 → 10 → 20–22) nas execuções e na planilha.
2. Webhook sem base64 e/ou mais heap para aguentar lote de 22.
