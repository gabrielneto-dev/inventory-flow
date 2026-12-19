---
id: CTX-CP-20261219-2045-real-batches-and-handoff
type: checkpoint
title: Fila validada com fotos reais, webhook sem base64, memória medida — passagem para outra conta
branch: global
tags: [queue, batch, evolution-api, server, docker, handoff, testing]
status: active
created_at: 2026-12-19
updated_at: 2026-12-19
related: [CTX-CP-20261219-1915-own-queue-live, CTX-EXP-20261219-real-batches-via-queue, CTX-FCT-20261219-own-queue-live, CTX-FCT-20261214-n8n-hosting, CTX-PLN-20261218-overload-protection]
---

# Session Checkpoint

## Objective
- Validar com fotos reais a fila própria, que entrou em produção às ~19:09 UTC de 19/12.
- Desligar o base64 do webhook.
- Medir a memória do servidor.
- Em seguida, o usuário vai **continuar o projeto em outra conta do Claude, no mesmo computador**. Este checkpoint é a passagem.

## What changed (sessão inteira de 18–19/12)
- **Inventário `fcc56b32`:**
  - Sheets e Drive por HTTP desde `1f8b204d` (`CTX-FCT-20261219-google-nodes-as-http`).
  - Aceita a entrada `fila`.
  - Baixa a foto pelo Evolution quando ela não vem em base64.
- **Roteador `d1b7b216`:** só grava a foto na fila (`ure - log fotos`) e reage com ⏳.
- **IV - Fila de Fotos `6RywuICUu6fpKEFa`** (publicado `4f4c520a`):
  - roda a cada 10 s e pega até 3 fotos;
  - 3 tentativas;
  - vigia de 15 min.
- **Evolution, instância "Número Teste":** "Webhook Base64" **desligado** pelo Manager. O webhook usa a URL interna `http://n8n:5678/...` e só o evento `MESSAGES_UPSERT`.
- **`.git/info/exclude`:** passou a ignorar `samsung-chomebook-4/`, a pasta local de fotos de teste. A regra é local: não vai para o GitHub.
- **Commits do dia:**
  - `8786ab9` — fila e HTTP;
  - `2b723f0` — fotos reais e base64;
  - `eb67253` — `docker stats`;
  - `7bba03d` — lote de 40;
  - mais o deste checkpoint.

## Decisions
- Nenhuma decisão nova. Seguem valendo:
  - `CTX-DEC-20261219-own-photo-queue`;
  - não subir o limite de memória agora (`CTX-PLN-20261215-n8n-memory-headroom`, nota de 19/12).
- O usuário autorizou testar com foto real em qualquer escola do **inventário 1**, que ele não usa.

## Discoveries
- **Testes reais (inventário 1, grupo Samsung 4, escola 27285):**
  - Lotes de 1 + 1 + 5 + 10 + 22 + 40 fotos.
  - Todos os ✅ viraram linhas: 36 = 36 e 39 = 39. Nenhuma perda, nenhuma duplicata, nenhuma execução com erro.
  - Os ❌ (serial curto) e o 🔄 (repetida) saíram certos.
  - Detalhes em `CTX-EXP-20261219-real-batches-via-queue`.
- **Proteção contra planilha duplicada comprovada:**
  - 3 execuções em paralelo criaram 3 cópias no mesmo segundo.
  - Duas foram para a lixeira sozinhas e todas as linhas ficaram na cópia que sobrou.
- **Vazão:** ~9 fotos/min, uma rodada de 3 a cada ~20 s. Um lote de 40 leva ~5 min.
- **Memória do container n8n (limite 1 GiB):**
  - parado: 652 MiB em 15/12 e ~675–705 MiB em 19/12;
  - durante o lote de 40: pico de **749,5 MiB**;
  - CPU < 1%.
- **Acesso ao servidor:**
  - `ssh my-server` funciona neste computador.
  - O usuário do SSH não acessa o Docker: `sudo` pede senha, e o agente não digita senha.
  - Sem sudo, `/proc` e `ps` funcionam.
- **Grupos:** Samsung Go e Samsung 4 têm dois técnicos, além do usuário e do bot. Não são mais grupos só de teste.

## Problems solved
- **Anexar fotos no WhatsApp Web sem abrir o seletor de arquivos:** ver o procedimento em `CTX-FCT-20261214-safe-test-procedure`.
- **Ler a fila sem vazar chaves de mídia:** consultar `ure - log fotos` filtrando `status = feito`. Linhas `na_fila` e `processando` trazem `mensagem` com a mediaKey, que nunca deve ser copiada.

## Failed approaches worth remembering
- **`sudo docker ...` no computador local:** não funciona, porque o Docker está no servidor. O comando certo é `ssh -t my-server 'sudo docker stats --no-stream ...'`, ou rodar dentro do servidor.

## Current state
- Produção (19/12):
  - Roteador `d1b7b216`;
  - Fila `4f4c520a`;
  - Inventário `fcc56b32`;
  - Config Grupos `0f9583bd`;
  - Cofigs `2479a993`;
  - Config Escolas `b6fcd732`.
- Em todos, o rascunho é igual à versão publicada.
- **Config (restaurada às 20:29 UTC):** escola **27145** (EE "Dr. Euphly Jalles"), inventário **2**. O CIE vale até 23h59 de 19/12.
- Fila vazia; nenhuma execução rodando.

## Passagem para outra conta (mesmo computador)
- **Vem pelo repositório:** `AGENTS.md`, `CLAUDE.md` e todo o `Context/`, depois de `git pull`.
- **Não vem pelo repositório:** a memória automática do Claude em `~/.claude/projects/.../memory/`, que é por conta e configuração.
  - Ela só tinha um item: a autenticação do Google sem reconexão manual.
  - Esse item já está em `CTX-PLN-20261216-stable-google-auth`.
- **Continua no computador, fora do git:**
  - `samsung-chomebook-4/` (ignorada por `.git/info/exclude`);
  - `diag.txt` e `diag2.txt`, que nunca devem ir para o commit;
  - `backups/n8n/`, que é versionado.
- **A nova conta precisa ter conectados:**
  - o MCP do n8n (`https://n8n.gnslab.com.br`, projeto `H1A9jYKkinyNaNG8`);
  - o conector do Google Drive na conta Google do usuário;
  - o Claude in Chrome com o WhatsApp Web e o Evolution Manager já logados;
  - opcional: o Notion, que não foi usado neste projeto.
- **Antes de mexer em qualquer coisa:**
  1. Conferir as versões publicadas no n8n, porque o n8n vence o `Context/`.
  2. Conferir a escola e o inventário em `ure - config` (`RbU23pzBfsKxLW9a`).

## Open questions
- Se o UPDATE com filtro de status é atômico o bastante para duas rodadas simultâneas. Ainda não testado.
- O ⏳ que ficou nas fotos de 18/12 no Samsung 4: a execução foi concluída e o ✅ enviado. Hipótese: a reação não foi entregue ao WhatsApp.

## Next steps
1. **Etapa 5 do plano** (`CTX-PLN-20261218-overload-protection`):
   - cota estourada devolve a foto à fila;
   - o Roteador acorda o processador, para não esperar a batida de 10 s;
   - gravação em lote por planilha.
2. Converter para HTTP os nós do Google no Cofigs e no Config. Perguntar ao usuário antes.
3. Autenticação estável do Google (`CTX-PLN-20261216-stable-google-auth`).
4. Repetir `sudo docker stats --no-stream` no servidor daqui a alguns dias, para ver se o uso parado cresce.
5. Próximo id de teste sintético: `TESTE-CLAUDE-0532`.

## Files or artifacts affected
- **Drive (inventário 1):**
  - planilha de teste "27285 - JUVENAL GIRALDELLI - INVENTÁRIO" `1Wsyuaq8Tm0QozFHf7XpddzdZfVBvuH1Nf35-E1YY5_A`, com 39 linhas;
  - as fotos dessa planilha;
  - a anterior (`13i_20FT…`) e as duas cópias duplicadas já estão na lixeira.
- O usuário pode mandar a planilha de teste e as fotos para a lixeira.

## Context records created or updated
- **Criados:**
  - `CTX-EXP-20261219-real-batches-via-queue`;
  - este checkpoint.
- **Atualizados:**
  - safe-test-procedure;
  - whatsapp-groups;
  - evolution-api;
  - webhook-without-base64 (concluído);
  - own-queue-live;
  - interim-batch-limit (concluído);
  - n8n-hosting;
  - n8n-memory-headroom;
  - STATE, MAP, índices, catálogo, changelog;
  - `CLAUDE.md` (SSH).
