# Project State

Last updated: 2026-12-21
Latest checkpoint: `checkpoints/CP-20261221-1700-google-auth-in-production.md`
Estado do n8n conferido em: 21/12/2026 ~16:50 BRT (19:50 UTC)

> **21/12:** correção de rede/DNS e serial IPC em produção (Inventário `5b017729`) e já aprovada com uma foto real. App do Google em produção e credenciais reconectadas.
> Continuando em outra conta do Claude: ver "Passagem para outra conta" em `checkpoints/CP-20261221-0300-5a-tests-and-handoff.md`.

## Current objective
- **Etapa 5a publicada e testada (20–21/12):** cota persistente devolve a foto à fila.
- **Correção de rede/DNS + IPC:** publicada e testada.
- **Autenticação do Google:** feita em 21/12; falta confirmar depois de 28/12.
- **Agora:** etapas 5b e 5c, ou a próxima prioridade que o usuário escolher.
- **Regra do usuário:** só avançar quando a etapa atual estiver "em excelência". Testar tudo e não deixar pontas soltas.

## Working
- Fluxo foto → Roteador grava na fila + ⏳ → IV - Fila de Fotos (a cada 10 s, até 3 por vez) → Inventário baixa a foto → Gemini → validação → planilha → reação final → foto no Drive.
- **Produção (21/12):**
  - Roteador **`d1b7b216`**;
  - IV - Fila de Fotos **`fb592958`** (`6RywuICUu6fpKEFa`);
  - IV - Inventário **`5b017729`** (`ZPSEPiNXGXbLJ2FJ`), publicado em 21/12 ~03:20 UTC;
  - Config Grupos `0f9583bd`, Cofigs `2479a993`, Config Escolas `b6fcd732`.
  - Rascunho = publicada.
- **Cota que persiste devolve a foto à fila** (status `espera`, até 2 vezes) → `CTX-FCT-20261220-quota-returns-to-queue`.
- **Erro de rede ou DNS também devolve**, no Drive, na cópia da planilha, no download, no Gemini e na gravação. O serial IPC lido pelo Gemini vira 1PC → `CTX-PLN-20261221-network-errors-and-ipc`.
- **Desfazer a correção de rede:** republicar o Inventário `240cb35b`.
- **Desfazer a 5a:** republicar o Inventário `78fb0671` e depois a Fila `4f4c520a`.
- **Desfazer a fila inteira:** republicar o Roteador `524ff89c` e despublicar a Fila.
- 9 grupos: 6 com modelo fixo + IV - Tablet's / IV - Notebook's (modelo pelo serial; Notebook's também pela etiqueta) + IV - Educatron's (TV/CPU na aba TVs e Educatrons) → `CTX-FCT-20261216-serial-identification-groups`. Testado com fotos reais: TV, CPU, tablet T2040, Motion.
- Linha nova no **topo** via `batchUpdate`, nova tentativa que reconfere o serial, ⏳, nova tentativa em cota, foto com ou sem base64 (desde `f11752a1`).
- Gravação comprovada em cópias: 22 simultâneas → 22 linhas, nada sobrescrito (`CTX-EXP-20261215-concurrent-write-methods`).
- **Confirmada com foto real** (15/12 ~21:18): ✅ com linha no topo (exec. 1498, criou a planilha da escola) e 🔄 no reenvio (exec. 1500).
- **Google:** app OAuth em produção; as três credenciais reconectadas em 21/12 e testadas → `CTX-DEC-20261221-google-oauth-in-production`.
- **Escola ativa** (restaurada em 21/12 às 16:49 BRT): **27145** (EE "Dr. Euphly Jalles"), **inventário 2**.
  - O CIE vale até 23h59 de 21/12. Depois disso os técnicos precisam do `#1`.
  - Conferir sempre em `ure - config`.
- **Inventário 1:** livre para testes reais. O agente de testes pode mandar para a lixeira e recriar arquivos ali (`CTX-FCT-20261220-test-agent-and-simulated-errors`).
- **Testes com fotos reais em 20–21/12:** lotes de 1, 10, 30, 5 e 40; todo ✅ virou linha (41 = 41 e 48 = 48) → `CTX-EXP-20261220-post-5a-production-tests`.

## Not proven
- Fila: duas rodadas pegando a mesma foto; desvio de erro das consultas do Roteador; foto que espera muito; lote > 40.
- Etapa 5a com cota **real**, e foto real liberada de uma `espera`. O erro do Gemini e da gravação só foi simulado.
- Texto real dos erros de rede (simulado nos testes da `5b017729`).
- Credenciais do Google durarem mais de 7 dias (conferir depois de 28/12).
- Gatilhos das planilhas de configuração depois de uma edição, com a credencial nova.
- ❓ com foto real (link no serial abrindo a foto); Educatron ❓; lote nos grupos novos; consumo de tokens do `modelo_etiqueta`.
- Lote real conferido na planilha só no grupo Samsung 4 (lotes de até 40). Tamanho máximo antes de estourar: não medido; com a fila, deixou de depender do tamanho do lote.
- Nova tentativa da leitura do Sheets em produção.

## Broken / limited
- **Queda de rede maior que ~10 min ainda termina em ⚠️:** são 2 devoluções de 3–4 min cada.
- **Depois de um reinício do servidor, o n8n pode ficar sem DNS externo** (20/12). Contorno: `docker restart` dos containers n8n e runners. Correção permanente no `daemon.json`, pendente com o usuário: `CTX-FCT-20261220-docker-dns-after-reboot`.
- O Cofigs responde duas vezes quando o Evolution entrega o mesmo comando duas vezes.
- Container do n8n limitado a 1 GiB: ~675–705 MiB parado e pico de 749,5 MiB durante um lote de 40 fotos (19/12; era 652 MiB parado em 15/12). Não precisa subir o limite por causa de lotes. Heap no padrão (sem `NODE_OPTIONS`). Pico do processo ~790 MB desde ~14/12. Folga: ~300 MiB parado, ~275 MiB no pico de lote. Com a fila só 3 fotos ficam na memória por vez, e o webhook não traz mais a foto.
- Vazão ~8,5–9 fotos/min (rodada de 3 a cada ~20 s): 40 fotos em ~4 min 46 s (21/12).
- Samsung Go não é mais grupo só de teste: dois técnicos estão nele (e no Samsung 4).
- Resultado da foto chega até ~10 s mais tarde (intervalo do processador).
- Nó Data Table com erro não usa a saída de erro (`CTX-FCT-20261219-datatable-node-error-passthrough`): sempre conferir a resposta.
- A data da linha nova copia a formatação da linha de baixo; se alguém formatar a linha 2 como texto, a data sai como texto.
- `sheetId` das abas fixo no workflow (993382640 e 1616365623); se a aba for recriada, ⚠️.
- Equipamentos legados de marcas variadas (ex.: ASUS X543U) dão ❓ no Notebook's: o técnico completa pela foto.
- "Digitando" não aparece para o usuário.

## Blockers
Nenhum.

## Active decisions
- Google por OAuth com o app em produção; manter os nós HTTP (`CTX-DEC-20261221-google-oauth-in-production`).
- Linhas novas no topo (`CTX-DEC-20261215-insert-at-top`).
- Fila própria: 3 por vez, a cada 10 s, 3 tentativas, mesma tabela (`CTX-DEC-20261219-own-photo-queue`, substitui `CTX-DEC-20261214-no-manual-queue`).
- Estado de escola/inventário global (`CTX-DEC-20261214-global-config-state`).
- Rotação da apikey adiada (`CTX-DEC-20261214-defer-apikey-rotation`).
- Repositório no GitHub público (`CTX-DEC-20261215-public-repository`).
- Regras de identificação: acerto ≥ 75%, mais de 10 casos, Gemini só lê (`CTX-DEC-20261216-serial-rule-criteria`).

## Open critical questions
- Efeitos de `waitForSubWorkflow:true` + limite 1 → `CTX-QUE-20261214-wait-for-subworkflow-impact`

## Pending user actions
- **Com sudo, num horário sem fotos:** fixar o DNS dos containers em `/etc/docker/daemon.json` e reiniciar o Docker (`CTX-FCT-20261220-docker-dns-after-reboot`).
- **Decidir:**
  - limpar o campo `mensagem` da linha `sombra` id 5 de 19/12, que ainda tem a chave de mídia de uma foto real;
  - corrigir o Cofigs para ignorar comando repetido.
- Mandar para a lixeira as 3 planilhas "TESTE CLAUDE" (interface web do Drive); a "escola nova do modelo" tem 4 linhas TESTECLAUDE….
- Conferir na planilha da 49700 a DESCRIÇÃO "Sobre o aplicativo" do tablet 4AC868K6A (se a linha ainda existir).
- Repetir `sudo docker stats --no-stream` no servidor daqui a alguns dias para ver se o repouso cresce (o agente não tem a senha do sudo). Reabrir `CTX-PLN-20261215-n8n-memory-headroom` só se o repouso passar de ~800 MiB.
- Mandar para a lixeira a pasta "TESTE CLAUDE API (pode ir para a lixeira)" no Drive (teste do HTTP, 19/12).
- Opcional: pedir mais cota do Sheets ao Google → `CTX-PLN-20261214-throughput-roadmap`
- Servidor novo, sem acesso vindo da internet: adiado, o usuário ainda não tem acesso a ele. O redirect `localhost:5678` já está no Google Cloud. Avisar quando tiver SSH; combinar como o agente vai acessar o n8n (`CTX-DEC-20261221-google-oauth-in-production`).
- Opcional: mandar para a lixeira as sobras do teste de 21/12 no `INVENTÁRIO 1` (`CTX-EXP-20261221-new-google-credentials`).
- Ideia para depois: legenda com padrão de emoji para STATUS/AVALIAÇÃO/etc. e resposta à foto para alterar a linha → `CTX-PLN-20261216-caption-and-reply-edits` (usuário define a tabela de emojis e os campos)

## Next likely steps
000. **Depois de 28/12:** conferir se as credenciais do Google continuam funcionando e concluir `CTX-PLN-20261216-stable-google-auth`. Próximo id de teste: `TESTE-CLAUDE-0577`.
00. **Etapa 5b** (o Roteador acorda o processador) e **5c** (gravação em lote) → `CTX-PLN-20261218-overload-protection`. Nós do Google no Cofigs e no Config: perguntar antes.
0. Conferir a primeira ❓ real (link) e a primeira semana dos grupos novos.
0a. Plano de proteção contra sobrecarga (em andamento) → `CTX-PLN-20261218-overload-protection`.
0b. Pendência registrada (16/12): legenda da foto e resposta à foto com padrão de emoji para preencher/alterar a linha (não é edição da foto) → `CTX-PLN-20261216-caption-and-reply-edits`; antes, o usuário define emojis e campos.
1. Lotes 5/10/22/40 conferidos em 19/12 (`CTX-EXP-20261219-real-batches-via-queue`).
2. Mais heap só se o uso parado passar de ~800 MiB (`CTX-PLN-20261215-n8n-memory-headroom`).
