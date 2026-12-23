# Project State

Last updated: 2026-12-23
Latest checkpoint: `checkpoints/CP-20261222-1830-cofigs-command-dedup.md`
Estado do n8n conferido em: 22/12/2026 ~23:45 BRT (02:45 UTC de 23/12)

> **23/12, ~00h30:** lembrete das ❓ (dias úteis 17h, resposta citando a foto) testado com a ❓ real de 16/12 e **aprovado na citação** (exec. 32285). Workflow `xMXqWn7MyGF0sKWs` **publicado** (`a16e165d`), primeira rodada automática 23/12 às 17h. Coluna `participante` criada em `ure - log fotos`. Roteador `e58323d8` publicado com OK do usuário: a fila grava o participante (desfazer: republicar `08bc9c31`) → `CTX-PLN-20261223-unfilled-question-reminder`.
> **23/12:** primeira ❓ real conferida (28290, 16/12): link certo para a foto; a linha continua sem categoria/fabricante/modelo → `CTX-FCT-20261216-serial-identification-groups`.
> **23/12:** pendência do tablet 4AC868K6A ("Sobre o aplicativo") encerrada: a linha não existe mais. As planilhas e a foto da 49700 de 16/12 estão na lixeira; a planilha viva da 49700 é de 15/12 e não tem esse serial.
> **22/12, ~23h59:** campo `mensagem` da linha `sombra` id 5 (`ure - log fotos`) esvaziado a pedido do usuário (2113 → 0 caracteres; a linha continua). Workflow temporário `noBQGZZ9eKBtssXk`, exec. 32084, já arquivado. A exec. 32084 guarda a leitura de antes; o usuário decidiu mantê-la.
> **22/12, 23h43:** `#2 2` no Configs: o Evolution entregou o comando **duas vezes** (9 s de diferença, mesmo id); o Cofigs respondeu só uma (exec. 31989 respondeu, 31992 parou no `Comando Novo?`). WhatsApp confirmado depois da recriação do Evolution. Inventário continua 2.
> **22/12, ~18h15:** o Cofigs passou a ignorar comando repetido pelo Evolution (Cofigs `eccc2368`, tabela `ure - comandos`); testado com grupo falso → `CTX-FCT-20261222-cofigs-command-dedup`.
> **22/12, ~18h:** DNS dos containers fixado no compose do servidor de casa (n8n, runners, Evolution, cloudflared), e IP virou `BIND_IP` no `.env`; aplicado e conferido → `CTX-FCT-20261220-docker-dns-after-reboot`. Checklist para migrar a stack: `CTX-FCT-20261214-n8n-hosting`.
> **22/12, fim da tarde:** a 5b (acordar a Fila + trava) foi testada com 106 fotos reais (lote de 40 em 2 min 59 s) e **desfeita a pedido do usuário**. Ficou a correção da ⚠️ `planilha_duplicada` em planilha recém-criada (Inventário `2e0b5299`) → `CTX-EXP-20261222-queue-wake-5b`.
> **22/12, tarde:** a fila passou de 3 para 5 vagas (Fila `bca7461e`). Testada com 66 fotos reais: sem perda, ~12 fotos/min, sem cota do Sheets, então a 5c foi adiada → `CTX-EXP-20261222-queue-five-slots`.
> **22/12:** legenda da foto e resposta à foto com duas bolinhas (status + avaliação) em produção e testadas com foto real; alerta de credencial caída no Configs desde 21/12 → `CTX-FCT-20261222-caption-and-reply-format`, `CTX-FCT-20261221-credential-alert`.
> **21/12:** correção de rede/DNS e serial IPC em produção (Inventário `5b017729`) e já aprovada com uma foto real. App do Google em produção e credenciais reconectadas.
> Continuando em outra conta do Claude: ver "Passagem para outra conta" em `checkpoints/CP-20261221-0300-5a-tests-and-handoff.md`.

## Current objective
- **Etapa 5a publicada e testada (20–21/12):** cota persistente devolve a foto à fila.
- **Correção de rede/DNS + IPC:** publicada e testada.
- **Autenticação do Google:** feita em 21/12; falta confirmar depois de 28/12.
- **Legenda, resposta e alerta de credenciais:** publicados e testados (21–22/12).
- **Fila com 5 vagas:** publicada e testada em 22/12. A 5c foi adiada porque o Sheets está longe da cota.
- **5b (acordar a Fila):** testada em 22/12 e desfeita pelo usuário; a correção da planilha duplicada ficou.
- **Cofigs sem resposta dupla:** publicado em 22/12; testado com grupo falso e aprovado com uma entrega duplicada real às 23h43.
- **Agora:** a próxima prioridade que o usuário escolher.
- **Regra do usuário:** só avançar quando a etapa atual estiver "em excelência". Testar tudo e não deixar pontas soltas.

## Working
- Fluxo foto → Roteador grava na fila + ⏳ → IV - Fila de Fotos (a cada 10 s, até 5 por vez) → Inventário baixa a foto → Gemini → validação → planilha → reação final → foto no Drive.
- **Produção (22/12):**
  - Roteador **`e58323d8`** (`lliKT21ZjkfrQZiS`) = `08bc9c31` + grava `participante` (23/12);
  - IV - Fila de Fotos **`2bf421a7`** (`6RywuICUu6fpKEFa`) = `bca7461e`, 5 vagas;
  - IV - Inventário **`2e0b5299`** (`ZPSEPiNXGXbLJ2FJ`) = `00187900` + correção da planilha duplicada;
  - IV - Edição por Resposta **`8f277dc3`** (`781Y5g5bWcdQYdA2`);
  - IV - Alerta de Credenciais **`dda7d79b`** (`SlC9xfeyhO7m2drq`), a cada 15 min;
  - IV - Lembrete de ❓ **`a16e165d`** (`xMXqWn7MyGF0sKWs`), dias úteis às 17h;
  - Config Grupos `0f9583bd`, Cofigs **`eccc2368`** (`QJo08P73HogrZaTY`), Config Escolas `b6fcd732`.
  - Rascunho = publicada.
- **Cota que persiste devolve a foto à fila** (status `espera`, até 2 vezes) → `CTX-FCT-20261220-quota-returns-to-queue`.
- **Erro de rede ou DNS também devolve**, no Drive, na cópia da planilha, no download, no Gemini e na gravação. O serial IPC lido pelo Gemini vira 1PC → `CTX-PLN-20261221-network-errors-and-ipc`.
- **Legenda e resposta:** `🟢🟢 texto` = Disponível / Bom / descrição; só texto = Disponível / Mau uso; erro → 👀. Resposta à foto altera a linha pelo serial → `CTX-FCT-20261222-caption-and-reply-format`.
- **Desfazer a legenda de duas bolinhas:** (perde a correção da planilha duplicada) republicar o Inventário `6360610b`, o Roteador `21bc9ddf` e a Edição `ada74e6b` (formato de 21/12). Tirar de vez: Inventário `5b017729` + Roteador `d1b7b216` e despublicar Edição e Alerta.
- **Planilha duplicada recém-criada:** se as cópias extras do CIE têm menos de 2 min, o `Resolver Planilha` usa a mais antiga em vez de ⚠️. Para tirar: republicar o Inventário `00187900`.
- **Comando repetido no Configs:** o Cofigs guarda o id de cada comando em `ure - comandos` e ignora o mesmo id de novo. Para desfazer: republicar o Cofigs `2479a993` → `CTX-FCT-20261222-cofigs-command-dedup`.
- **Reaplicar a 5b:** republicar Fila `4b4fac9b`, Roteador `613e4a77` e Inventário `7894baf9` → `CTX-EXP-20261222-queue-wake-5b`.
- **Voltar a fila para 3 vagas:** republicar a Fila `fb592958`.
- **Desfazer a correção de rede:** republicar o Inventário `240cb35b` (perde a legenda).
- **Desfazer a 5a:** republicar o Inventário `78fb0671` e depois a Fila `4f4c520a` (volta a 3 vagas).
- **Desfazer a fila inteira:** republicar o Roteador `524ff89c` e despublicar a Fila.
- 9 grupos: 6 com modelo fixo + IV - Tablet's / IV - Notebook's (modelo pelo serial; Notebook's também pela etiqueta) + IV - Educatron's (TV/CPU na aba TVs e Educatrons) → `CTX-FCT-20261216-serial-identification-groups`. Testado com fotos reais: TV, CPU, tablet T2040, Motion.
- Linha nova no **topo** via `batchUpdate`, nova tentativa que reconfere o serial, ⏳, nova tentativa em cota, foto com ou sem base64 (desde `f11752a1`).
- Gravação comprovada em cópias: 22 simultâneas → 22 linhas, nada sobrescrito (`CTX-EXP-20261215-concurrent-write-methods`).
- **Confirmada com foto real** (15/12 ~21:18): ✅ com linha no topo (exec. 1498, criou a planilha da escola) e 🔄 no reenvio (exec. 1500).
- **Google:** app OAuth em produção; as três credenciais reconectadas em 21/12 e testadas → `CTX-DEC-20261221-google-oauth-in-production`.
- **Escola ativa** (restaurada em 22/12 às 17:45 BRT): **27145** (EE "Dr. Euphly Jalles"), **inventário 2**.
  - O CIE vale até 23h59 de 22/12. Depois disso os técnicos precisam do `#1`.
  - Conferir sempre em `ure - config`.
- **Inventário 1:** livre para testes reais. O agente de testes pode mandar para a lixeira e recriar arquivos ali (`CTX-FCT-20261220-test-agent-and-simulated-errors`).
- **Testes com fotos reais em 20–21/12:** lotes de 1, 10, 30, 5 e 40; todo ✅ virou linha (41 = 41 e 48 = 48) → `CTX-EXP-20261220-post-5a-production-tests`.
- **Com 5 vagas (22/12):** lotes de 40 e 26; 64 ✅ = 64 linhas = 64 seriais distintos, mais 2 ❌ esperadas → `CTX-EXP-20261222-queue-five-slots`.
- **Com a 5b (22/12, depois desfeita):** 106 fotos; o reteste com a correção deu 40 ✅ = 40 seriais → `CTX-EXP-20261222-queue-wake-5b`.

## Not proven
- Fila: duas rodadas pegando a mesma foto; desvio de erro das consultas do Roteador; foto que espera muito; lote > 40.
- Etapa 5a com cota **real**, e foto real liberada de uma `espera`. O erro do Gemini e da gravação só foi simulado.
- Texto real dos erros de rede (simulado nos testes da `5b017729`).
- Credenciais do Google durarem mais de 7 dias (conferir depois de 28/12).
- Alerta de credenciais com queda real; resposta à foto na aba TVs e Educatrons; legenda com uma bolinha só em foto real.
- Gatilhos das planilhas de configuração depois de uma edição, com a credencial nova.
- Educatron ❓; lote nos grupos novos; consumo de tokens do `modelo_etiqueta`.
- Lote real conferido na planilha só no grupo Samsung 4 (lotes de até 40). Tamanho máximo antes de estourar: não medido; com a fila, deixou de depender do tamanho do lote.
- Nova tentativa da leitura do Sheets em produção.
- Correção da planilha duplicada em produção sem a 5b (só testada junto com ela).
- Cofigs com a tabela `ure - comandos` falhando (a entrega duplicada real foi aprovada em 22/12, exec. 31989/31992).
- DNS fixo no compose depois de um reinício real do servidor.

## Broken / limited
- **Queda de rede maior que ~10 min ainda termina em ⚠️:** são 2 devoluções de 3–4 min cada.
- **DNS depois de um reinício do servidor** (problema de 20/12): desde 22/12 o DNS dos containers está fixo no compose. Falta provar num reinício real. Contorno, se voltar: `docker restart` do n8n e do runners → `CTX-FCT-20261220-docker-dns-after-reboot`.
- Cofigs: duas cópias do mesmo comando no mesmo segundo ainda passariam (a checagem não é atômica). A duplicata vista em 20/12 chegou ~4,5 min depois.
- Container do n8n limitado a 1 GiB: ~675–705 MiB parado e pico de 749,5 MiB durante um lote de 40 fotos (19/12; era 652 MiB parado em 15/12). Não precisa subir o limite por causa de lotes. Heap no padrão (sem `NODE_OPTIONS`). Pico do processo ~790 MB desde ~14/12. Folga: ~300 MiB parado, ~275 MiB no pico de lote. Com a fila só 5 fotos ficam na memória por vez, e o webhook não traz mais a foto.
  - **22/12 (cgroup, sem sudo):** ~545–557 MiB em repouso e pico de 657 MiB com 5 vagas, na chegada de 40 webhooks.
- Vazão com 5 vagas: ~12–14 fotos/min depois da primeira rodada; 40 fotos em 4 min 12 s (22/12). Com 3 vagas eram ~9 fotos/min. As vagas ficam paradas até a batida de 10 s. A 5b resolvia (40 fotos em 2 min 59 s), mas foi desfeita.
- **Gemini:** primeiro 429 (excesso de pedidos) em 22/12, com a 5b; resolvido pela espera automática.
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
- Fila própria: 5 por vez desde 22/12 (eram 3), a cada 10 s, 3 tentativas, mesma tabela (`CTX-DEC-20261219-own-photo-queue`, substitui `CTX-DEC-20261214-no-manual-queue`).
- Estado de escola/inventário global (`CTX-DEC-20261214-global-config-state`).
- Rotação da apikey adiada (`CTX-DEC-20261214-defer-apikey-rotation`).
- Repositório no GitHub público; contatos dos arquivos antigos ficam como estão (decisão de 22/12) (`CTX-DEC-20261215-public-repository`).
- Regras de identificação: acerto ≥ 75%, mais de 10 casos, Gemini só lê (`CTX-DEC-20261216-serial-rule-criteria`).

## Open critical questions
- Efeitos de `waitForSubWorkflow:true` + limite 1 → `CTX-QUE-20261214-wait-for-subworkflow-impact`

## Pending user actions
- Mandar para a lixeira as 3 planilhas "TESTE CLAUDE" (interface web do Drive); a "escola nova do modelo" tem 4 linhas TESTECLAUDE….
- Repetir `sudo docker stats --no-stream` no servidor daqui a alguns dias para ver se o repouso cresce (o agente não tem a senha do sudo). Reabrir `CTX-PLN-20261215-n8n-memory-headroom` só se o repouso passar de ~800 MiB.
- Opcional: apagar a Data Table `ure - fila trava` e os workflows de teste `u3C3ckF8ywSZiRA7` e `m94CXQtn45VsJxkD` ("TESTE CLAUDE - dispara Cofigs/trava"), e a linha `TESTE-CLAUDE-0605` de `ure - comandos` (só com pedido).
- Mandar para a lixeira a pasta "TESTE CLAUDE API (pode ir para a lixeira)" no Drive (teste do HTTP, 19/12).
- Opcional: pedir mais cota do Sheets ao Google → `CTX-PLN-20261214-throughput-roadmap`
- Servidor novo, sem acesso vindo da internet: adiado, o usuário ainda não tem acesso a ele. O redirect `localhost:5678` já está no Google Cloud. Avisar quando tiver SSH; combinar como o agente vai acessar o n8n (`CTX-DEC-20261221-google-oauth-in-production`). O usuário vai reaproveitar os mesmos compose: seguir o checklist de migração em `CTX-FCT-20261214-n8n-hosting` (volumes, chave de criptografia, túnel).
- Opcional: mandar para a lixeira as sobras do teste de 21/12 no `INVENTÁRIO 1` (`CTX-EXP-20261221-new-google-credentials`).
- Opcional: mandar para a lixeira as sobras dos testes de 22/12 no `INVENTÁRIO 1`: a planilha 27285 atual (40 linhas) e as fotos (`CTX-EXP-20261222-queue-wake-5b`). As planilhas 27285 anteriores já estão na lixeira.

## Next likely steps
000. **Depois de 28/12:** conferir se as credenciais do Google continuam funcionando e concluir `CTX-PLN-20261216-stable-google-auth`. Próximo id de teste: `TESTE-CLAUDE-0606`.
00. Etapa 5b testada e desfeita (`CTX-EXP-20261222-queue-wake-5b`); reaplicar só se o usuário pedir. A 5c (gravação em lote) fica adiada até aparecer cota do Sheets. Nós do Google no Cofigs e no Config: perguntar antes.
0. Grupos novos, uma semana (conferido em 23/12): a primeira ❓ real (16/12, 28290) tem o link certo para a foto, mas ficou sem categoria/fabricante/modelo. Desde a fila (19/12), Tablet's e Educatron's não tiveram nenhuma foto real, e o Notebook's só teve os testes do usuário. Lembrete criado e publicado em 23/12 (item 0a1).
0a. Plano de proteção contra sobrecarga (em andamento) → `CTX-PLN-20261218-overload-protection`.
0a1. **23/12 às 17h:** conferir a primeira rodada automática do Lembrete de ❓ (deve cobrar só a 28290, se ninguém completou) e se a primeira foto real gravou `participante`.
0b. Acompanhar o uso real da legenda e da resposta pelos técnicos (`ure - log edicoes`, reações 👀) → `CTX-FCT-20261222-caption-and-reply-format`. Conferido em 23/12 às 10h: desde 22/12, nenhuma foto nem resposta real de técnico, e nenhuma execução com erro.
1. Lotes 5/10/22/40 conferidos em 19/12 (`CTX-EXP-20261219-real-batches-via-queue`).
2. Mais heap só se o uso parado passar de ~800 MiB (`CTX-PLN-20261215-n8n-memory-headroom`).
