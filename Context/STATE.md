# Project State

Last updated: 2026-12-19
Latest checkpoint: `checkpoints/CP-20261219-2045-real-batches-and-handoff.md`
Estado do n8n conferido em: 19/12/2026 ~17:30 BRT (20:30 UTC)

> **Passagem (19/12):** o usuário vai continuar em **outra conta do Claude, no mesmo computador**. Ler primeiro o checkpoint acima, seção "Passagem para outra conta": conectores necessários, o que não vem pelo git e o estado atual.

## Current objective
Fila própria em produção e validada com fotos reais (19/12: lotes 5/10/22/40, todo ✅ virou linha, webhook já sem base64, pico de memória 749,5 MiB / 1 GiB). Próximo: etapa 5 (rodadas mais rápidas, cota devolve à fila, gravação em lote) e acompanhar a primeira semana real.

## Working
- Fluxo foto → Roteador grava na fila + ⏳ → IV - Fila de Fotos (a cada 10 s, até 3 por vez) → Inventário baixa a foto → Gemini → validação → planilha → reação final → foto no Drive.
- Produção (19/12): Roteador **`d1b7b216`**, IV - Fila de Fotos **`4f4c520a`** (`6RywuICUu6fpKEFa`), IV - Inventário **`fcc56b32`** (Sheets/Drive por HTTP desde `1f8b204d`); Config Grupos `0f9583bd`, Cofigs `2479a993`, Config Escolas `b6fcd732`. Todos com rascunho = publicada.
- Volta atrás da fila: republicar Roteador `524ff89c` e despublicar o IV - Fila de Fotos.
- 9 grupos: 6 com modelo fixo + IV - Tablet's / IV - Notebook's (modelo pelo serial; Notebook's também pela etiqueta) + IV - Educatron's (TV/CPU na aba TVs e Educatrons) → `CTX-FCT-20261216-serial-identification-groups`. Testado com fotos reais: TV, CPU, tablet T2040, Motion.
- Linha nova no **topo** via `batchUpdate`, nova tentativa que reconfere o serial, ⏳, nova tentativa em cota, foto com ou sem base64 (desde `f11752a1`).
- Gravação comprovada em cópias: 22 simultâneas → 22 linhas, nada sobrescrito (`CTX-EXP-20261215-concurrent-write-methods`).
- **Confirmada com foto real** (15/12 ~21:18): ✅ com linha no topo (exec. 1498, criou a planilha da escola) e 🔄 no reenvio (exec. 1500).
- Escola ativa (19/12 20:29 UTC): **27145** (EE "Dr. Euphly Jalles"), **inventário 2**; o CIE vale até 23h59 do dia. Muda com frequência: conferir em `ure - config`. O inventário 1 é livre para testes reais (autorização do usuário, 19/12).

## Not proven
- Fila: duas rodadas pegando a mesma foto; desvio de erro das consultas do Roteador; foto que espera muito; lote > 40.
- ❓ com foto real (link no serial abrindo a foto); Educatron ❓; lote nos grupos novos; consumo de tokens do `modelo_etiqueta`.
- Lote real conferido na planilha só no grupo Samsung 4 (lotes de até 40). Tamanho máximo antes de estourar: não medido; com a fila, deixou de depender do tamanho do lote.
- Nova tentativa da leitura do Sheets em produção.

## Broken / limited
- Container do n8n limitado a 1 GiB: ~675–705 MiB parado e pico de 749,5 MiB durante um lote de 40 fotos (19/12; era 652 MiB parado em 15/12). Não precisa subir o limite por causa de lotes. Heap no padrão (sem `NODE_OPTIONS`). Pico do processo ~790 MB desde ~14/12. Folga: ~300 MiB parado, ~275 MiB no pico de lote. Com a fila só 3 fotos ficam na memória por vez, e o webhook não traz mais a foto.
- Vazão ~9 fotos/min (rodada de 3 a cada ~20 s): 22 fotos em ~2,5 min, 40 em ~5 min.
- Samsung Go não é mais grupo só de teste: dois técnicos estão nele (e no Samsung 4).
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
- Repetir `sudo docker stats --no-stream` no servidor daqui a alguns dias para ver se o repouso cresce (o agente não tem a senha do sudo). Reabrir `CTX-PLN-20261215-n8n-memory-headroom` só se o repouso passar de ~800 MiB.
- Mandar para a lixeira, se quiser, a planilha de teste "27285 - JUVENAL GIRALDELLI - INVENTÁRIO" do inventário 1 (a nova, de 19/12 20:24) e as fotos de teste da pasta IMAGENS.
- Mandar para a lixeira a pasta "TESTE CLAUDE API (pode ir para a lixeira)" no Drive (teste do HTTP, 19/12).
- Opcional: pedir mais cota do Sheets ao Google → `CTX-PLN-20261214-throughput-roadmap`
- Depois dos 3 grupos novos: autenticação do Google sem reconexão manual → `CTX-PLN-20261216-stable-google-auth`
- Ideia para depois: legenda com padrão de emoji para STATUS/AVALIAÇÃO/etc. e resposta à foto para alterar a linha → `CTX-PLN-20261216-caption-and-reply-edits` (usuário define a tabela de emojis e os campos)

## Next likely steps
00. Feito em 19/12: fotos reais pela fila e webhook sem base64. Próximo: etapa 5 (cota devolve à fila, Roteador acorda o processador, gravação em lote); nós do Google no Cofigs/Config (perguntar). Próximo id de teste: `TESTE-CLAUDE-0532`.
0. Conferir a primeira ❓ real (link) e a primeira semana dos grupos novos; depois, autenticação estável do Google.
0a. Plano de proteção contra sobrecarga (em andamento) → `CTX-PLN-20261218-overload-protection`.
0b. Pendência registrada (16/12): legenda da foto e resposta à foto com padrão de emoji para preencher/alterar a linha (não é edição da foto) → `CTX-PLN-20261216-caption-and-reply-edits`; antes, o usuário define emojis e campos.
1. Lotes 5/10/22/40 conferidos em 19/12 (`CTX-EXP-20261219-real-batches-via-queue`).
2. Mais heap só se o uso parado passar de ~800 MiB (`CTX-PLN-20261215-n8n-memory-headroom`).
