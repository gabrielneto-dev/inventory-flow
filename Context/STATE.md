# Project State

Last updated: 2026-12-23
Latest checkpoint: `checkpoints/CP-20261222-1830-cofigs-command-dedup.md`
Estado do n8n conferido em: 23/12/2026 ~14h50 BRT

> **23/12, ~15h:** pendências encerradas a pedido do usuário ("resolva todas"). Sobras de teste na lixeira (3 planilhas TESTE CLAUDE, pasta TESTE CLAUDE API) e 2 workflows de teste arquivados. Memória medida pelo cgroup: 516 MiB em uso real, sem OOM → plano de memória encerrado. DNS comprovado no reinício real de 22/12 22h05 (voltou sozinho em ≤15 min). Credenciais do Google encerradas: o Alerta vigia a cada 15 min. O que sobrou virou gatilho ("se acontecer"), não tarefa.
> **23/12, ~00h30:** lembrete das ❓ (dias úteis 17h, resposta citando a foto) testado com a ❓ real de 16/12 e **aprovado na citação** (exec. 32285). Workflow `xMXqWn7MyGF0sKWs` **publicado** (`a16e165d`), primeira rodada automática 23/12 às 17h **conferida** (exec. 38289: cobrou só a 28290 linha 10, citando a foto). Coluna `participante` criada em `ure - log fotos`. Roteador `e58323d8` publicado com OK do usuário: a fila grava o participante (desfazer: republicar `08bc9c31`) → `CTX-PLN-20261223-unfilled-question-reminder`.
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
- **Reaplicar a 5b:** antes, recriar a Data Table `ure - fila trava` (colunas `nome`, `dono`, `ate`; apagada em 23/12) e trocar o id dela nos workflows; depois republicar Fila `4b4fac9b`, Roteador `613e4a77` e Inventário `7894baf9` → `CTX-EXP-20261222-queue-wake-5b`.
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

## Not proven (riscos aceitos, sem tarefa)
Não há teste marcado para estes casos: são raros ou só aparecem em uso real. Os erros ficam no n8n e o Alerta de Credenciais avisa no Configs.
- Fila: duas rodadas pegando a mesma foto; desvio de erro das consultas do Roteador; foto que espera muito; lote > 40.
- Etapa 5a com cota **real**; texto real dos erros de rede e do Gemini (só simulados).
- Alerta de credenciais com queda real; credenciais além de 7 dias (28/12): o próprio Alerta avisa se cair.
- Formato novo com foto real: resposta na aba TVs (sintética passou em 23/12) e legenda com uma bolinha só.
- Gatilhos das planilhas de configuração depois de uma edição.
- Educatron ❓; lote nos grupos novos; consumo de tokens do `modelo_etiqueta`.
- Nova tentativa da leitura do Sheets em produção; correção da planilha duplicada sem a 5b; Cofigs com a tabela `ure - comandos` falhando.
- Comprovado em 23/12: DNS fixo depois de um reinício real (`CTX-FCT-20261220-docker-dns-after-reboot`).

## Broken / limited
- **Queda de rede maior que ~10 min ainda termina em ⚠️:** são 2 devoluções de 3–4 min cada.
- **DNS depois de um reinício do servidor:** fixo no compose desde 22/12 e comprovado no reinício real de 22/12 22h05: voltou sozinho em ≤15 min. Uma foto nesses primeiros minutos pode dar ⚠️ → `CTX-FCT-20261220-docker-dns-after-reboot`.
- Cofigs: duas cópias do mesmo comando no mesmo segundo ainda passariam (a checagem não é atômica). A duplicata vista em 20/12 chegou ~4,5 min depois.
- Container do n8n limitado a 1 GiB: ~675–705 MiB parado e pico de 749,5 MiB durante um lote de 40 fotos (19/12; era 652 MiB parado em 15/12). Não precisa subir o limite por causa de lotes. Heap no padrão (sem `NODE_OPTIONS`). Pico do processo ~790 MB desde ~14/12. Folga: ~300 MiB parado, ~275 MiB no pico de lote. Com a fila só 5 fotos ficam na memória por vez, e o webhook não traz mais a foto.
  - **22/12 (cgroup, sem sudo):** ~545–557 MiB em repouso e pico de 657 MiB com 5 vagas, na chegada de 40 webhooks.
  - **23/12 (cgroup):** 516 MiB de uso real (anon) + 299 MiB de cache liberável, sem OOM. Plano de memória encerrado.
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
Nenhuma. A do `waitForSubWorkflow` foi encerrada em 23/12 (resolvida pela fila própria).

## Pending user actions
Nenhuma (23/12).
- Sobras de teste: nenhuma. Em 23/12, a pedido do usuário, foram apagadas a tabela `ure - fila trava` (só o workflow de teste arquivado a usava) e a linha `TESTE-CLAUDE-0605` de `ure - comandos`. Também em 23/12, a pedido do usuário, foram para a lixeira as ~270 fotos de teste de `INVENTÁRIO 1 / IMAGENS / DISPOSITIVOS` (20–22/12) e as planilhas 27285 e 27054 do `INVENTÁRIO 1`; ficaram só as pastas. Um teste novo no inventário 1 recria a planilha da escola.
- Mais cota do Sheets: não é preciso (lotes de 40–66 fotos sem cota).

## Se acontecer (gatilhos, não tarefas)
- **Aviso de credencial no Configs:** reconectar no n8n (Credentials → a credencial → Sign in with Google) → `CTX-FCT-20261221-credential-alert`.
- **Servidor novo com SSH:** seguir o checklist de `CTX-FCT-20261214-n8n-hosting` (volumes, chave de criptografia, túnel) e reconectar o Google por `http://localhost:5678` via `ssh -L` (`CTX-DEC-20261221-google-oauth-in-production`).
- **Cota do Sheets aparecendo:** fazer a 5c (gravação em lote) → `CTX-PLN-20261214-throughput-roadmap`.
- **Queda por memória ou repouso (anon) acima de ~800 MiB:** reabrir `CTX-PLN-20261215-n8n-memory-headroom`.
- **Reinício do servidor e DNS sem voltar em 15 min:** `sudo docker restart n8n-n8n-1 n8n-runners-1`.
- **Técnico errando legenda/resposta (👀):** ver `ure - log edicoes` e explicar o formato → `CTX-FCT-20261222-caption-and-reply-format`.
- **Foto real com ❓ sem `participante` em `ure - log fotos`:** o lembrete dela sai sem citar a foto; ver o nó `Fila: Gravar` do Roteador `e58323d8`. (Ainda não houve foto real depois de 23/12 00h para conferir.)
- **Lembrete de ❓ cobrando algo errado:** despublicar `xMXqWn7MyGF0sKWs` → `CTX-PLN-20261223-unfilled-question-reminder`.
- Decisões que só mudam com pedido do usuário: reaplicar a 5b (precisa recriar `ure - fila trava`); rotação da apikey (`CTX-DEC-20261214-defer-apikey-rotation`).

## Next likely steps
- Nenhum passo agendado. Próximo id de teste: `TESTE-CLAUDE-0609`.
- Depois disso, só a próxima prioridade que o usuário escolher.
