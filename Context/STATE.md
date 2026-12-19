# Project State

Last updated: 2026-12-19
Latest checkpoint: `checkpoints/CP-20261219-1915-own-queue-live.md`
Estado do n8n conferido em: 19/12/2026 ~16:10 BRT (19:10 UTC)

## Current objective
Fila própria de fotos em produção desde 19/12 (`CTX-FCT-20261219-own-queue-live`): confirmar com a primeira foto real até a planilha e depois desligar o base64 do webhook. Em aberto: lote real pela fila.

## Working
- Fluxo foto → Roteador grava na fila + ⏳ → IV - Fila de Fotos (a cada 10 s, até 3 por vez) → Inventário baixa a foto → Gemini → validação → planilha → reação final → foto no Drive.
- Produção (19/12): Roteador **`d1b7b216`**, IV - Fila de Fotos **`4f4c520a`** (`6RywuICUu6fpKEFa`), IV - Inventário **`fcc56b32`** (Sheets/Drive por HTTP desde `1f8b204d`); Config Grupos `0f9583bd`, Cofigs `2479a993`, Config Escolas `b6fcd732`. Todos com rascunho = publicada.
- Volta atrás da fila: republicar Roteador `524ff89c` e despublicar o IV - Fila de Fotos.
- 9 grupos: 6 com modelo fixo + IV - Tablet's / IV - Notebook's (modelo pelo serial; Notebook's também pela etiqueta) + IV - Educatron's (TV/CPU na aba TVs e Educatrons) → `CTX-FCT-20261216-serial-identification-groups`. Testado com fotos reais: TV, CPU, tablet T2040, Motion.
- Linha nova no **topo** via `batchUpdate`, nova tentativa que reconfere o serial, ⏳, nova tentativa em cota, foto com ou sem base64 (desde `f11752a1`).
- Gravação comprovada em cópias: 22 simultâneas → 22 linhas, nada sobrescrito (`CTX-EXP-20261215-concurrent-write-methods`).
- **Confirmada com foto real** (15/12 ~21:18): ✅ com linha no topo (exec. 1498, criou a planilha da escola) e 🔄 no reenvio (exec. 1500).
- Escola ativa (16/12): 49700, **inventário 1** (planilha `1PmvXfpZ…`, recriada em 16/12 depois que a anterior foi para a lixeira). Muda com frequência: conferir no n8n.

## Not proven
- **Foto real pela fila até a planilha e o Drive** (fotos de 19/12 pararam em 🏫: CIE de outro dia); Sheets/Drive por HTTP com foto real em produção.
- Fila: duas rodadas pegando a mesma foto; desvio de erro das consultas do Roteador; foto que espera muito; lote real.
- ❓ com foto real (link no serial abrindo a foto); Educatron ❓; lote nos grupos novos; consumo de tokens do `modelo_etiqueta`.
- Lote real (várias fotos ao mesmo tempo) conferido **na planilha** na `f11752a1`. Tamanho máximo antes de o heap estourar: não medido.
- Nova tentativa da leitura do Sheets em produção.
- Webhook com o flag base64 desligado (download pela fila já testado com foto real).

## Broken / limited
- Heap do n8n no padrão (~550 MB). Com a fila, só 3 fotos ficam na memória por vez; o webhook ainda chega com base64 até o flag ser desligado.
- Resultado da foto chega até ~10 s mais tarde (intervalo do processador).
- Nó Data Table com erro não usa a saída de erro (`CTX-FCT-20261219-datatable-node-error-passthrough`): sempre conferir a resposta.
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
- Fila própria: 3 por vez, a cada 10 s, 3 tentativas, mesma tabela (`CTX-DEC-20261219-own-photo-queue`, substitui `CTX-DEC-20261214-no-manual-queue`).
- Estado de escola/inventário global (`CTX-DEC-20261214-global-config-state`).
- Rotação da apikey adiada (`CTX-DEC-20261214-defer-apikey-rotation`).
- Repositório no GitHub público (`CTX-DEC-20261215-public-repository`).
- Regras de identificação: acerto ≥ 75%, mais de 10 casos, Gemini só lê (`CTX-DEC-20261216-serial-rule-criteria`).

## Open critical questions
- Efeitos de `waitForSubWorkflow:true` + limite 1 → `CTX-QUE-20261214-wait-for-subworkflow-impact`

## Pending user actions
- Mandar para a lixeira as 3 planilhas "TESTE CLAUDE" (interface web do Drive); a "escola nova do modelo" tem 4 linhas TESTECLAUDE….
- Conferir na planilha da 49700 a DESCRIÇÃO "Sobre o aplicativo" do tablet 4AC868K6A (se a linha ainda existir).
- Desligar "Webhook Base64" no Evolution e medir `docker stats` antes/depois → `CTX-PLN-20261214-webhook-without-base64` (próximo passo da fila; nenhum workflow precisa mudar)
- Mandar para a lixeira a pasta "TESTE CLAUDE API (pode ir para a lixeira)" no Drive (teste do HTTP, 19/12).
- Decidir folga de memória do n8n (exige reiniciar) → `CTX-PLN-20261215-n8n-memory-headroom`
- Opcional: pedir mais cota do Sheets ao Google → `CTX-PLN-20261214-throughput-roadmap`
- Depois dos 3 grupos novos: autenticação do Google sem reconexão manual → `CTX-PLN-20261216-stable-google-auth`
- Ideia para depois: legenda com padrão de emoji para STATUS/AVALIAÇÃO/etc. e resposta à foto para alterar a linha → `CTX-PLN-20261216-caption-and-reply-edits` (usuário define a tabela de emojis e os campos)

## Next likely steps
00. Primeira foto real com o CIE do dia pela fila: conferir reação, linha e foto no Drive. Depois: webhook sem base64; etapa 5 (cota devolve à fila, Roteador acorda o processador, gravação em lote); nós do Google no Cofigs/Config (perguntar). Próximo id de teste: `TESTE-CLAUDE-0532`.
0. Conferir a primeira ❓ real (link) e a primeira semana dos grupos novos; depois, autenticação estável do Google.
0a. Plano de proteção contra sobrecarga (em andamento) → `CTX-PLN-20261218-overload-protection`.
0b. Pendência registrada (16/12): legenda da foto e resposta à foto com padrão de emoji para preencher/alterar a linha (não é edição da foto) → `CTX-PLN-20261216-caption-and-reply-edits`; antes, o usuário define emojis e campos.
1. **Adiado pelo usuário em 15/12 (~21:40): sem lotes por enquanto.** Quando ele mandar, conferir os lotes crescentes (5 → 10 → 20–22) nas execuções e na planilha.
2. Webhook sem base64 e/ou mais heap para aguentar lote de 22.
