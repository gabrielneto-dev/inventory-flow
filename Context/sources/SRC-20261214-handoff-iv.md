---
id: CTX-SRC-20261214-handoff-iv
type: source
title: Arquivo de passagem "Contexto IV Inventario.md" (sessão anterior)
branch: global
tags: [inventory, decision-log]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-14
origin: arquivo local do usuário, Downloads/Contexto IV Inventario.md, escrito pelo agente da sessão anterior em 14/12/2026 ~00:15 BRT
---

# Fonte: arquivo de passagem da sessão anterior

Cópia literal (evidência L3) do documento que originou a primeira população de `Context/`. Os registros atômicos são a versão canônica; este arquivo é só proveniência. Verificado: não contém valores de segredos.

---

# Contexto de passagem: sistema IV (Inventário de Chromebooks via WhatsApp + n8n)

Atualizado em 14/12/2026 ~00:15 (America/Sao_Paulo). Responder sempre em português do Brasil, direto e crítico, sem validar ideias automaticamente. Separar fato, hipótese e inferência. Dizer o que NÃO foi testado.

## 1. O que é
Técnico de inventário das escolas estaduais de SP (FDE/SEDUC-SP, URE Jales). Fotos de números de série de Chromebooks chegam em 6 grupos de WhatsApp (um por modelo) via Evolution API (instância "Número Teste") para o n8n (https://n8n.gnslab.com.br). Fluxo: Gemini extrai o serial, valida, evita duplicado, grava na planilha Google da escola, reage com emoji e salva a foto no Drive. Comandos no grupo Configs (`120363412851426199@g.us`): `#1 <cie>` troca a escola atual, `#2 <n> [criar]` troca o inventário atual. O estado é GLOBAL por decisão do usuário (reconfirmado).

## 2. Workflows n8n (pasta "Inventory Flow", id vlUtBIYHubp21mPT)
- IV - Roteador `lliKT21ZjkfrQZiS`: único webhook `invenctory-flow`. Switch: remoteJid == grupo Configs -> IV - Cofigs; imageMessage -> IV - Inventário. Responde "imediatamente" e chama os sub-workflows com `waitForSubWorkflow:false`.
- IV - Inventário `ZPSEPiNXGXbLJ2FJ` (54 nodes; versão publicada `eedce2b8-9ef4-467e-bed7-a1d548dc0f26`): processa a foto. Inclui "Digitando" (sendPresence 12 s, a partir do Filter), salvamento da foto em `INVENTÁRIO N / IMAGENS / DISPOSITIVOS` e aviso de "sem escola ativa".
- IV - Cofigs `QJo08P73HogrZaTY`, IV - Config Grupos `iGUTee0jLkHrE2hQ`, IV - Config Escolas `DP7SZYDF4rOiAUHX`.
- Data Tables (projeto `H1A9jYKkinyNaNG8`): `ure - config` (RbU23pzBfsKxLW9a), `ure - config inventory` (hxp6I3ABIGahSyug), `ure - escolas` (uqdsRcvmqRGW1MKN), `ure - fila fotos` (rDrNm1asbEYRjvYs; criada nesta sessão, fila manual REMOVIDA, tabela sem uso, linhas fantasma 12 a 22 podem ser ignoradas).
- Credencial HTTP "Evolution API" id `vPpkHJMrNH2F463g`. A apikey do Evolution aparece em todo payload de webhook; rotação adiada pelo usuário ("Ainda não, estamos desenvolvendo ainda!").

## 3. Emojis
✅ inserido; 🔄 duplicado; 👀 inserido, revisar; 📷 ilegível/JSON inválido; ❌ tamanho de serial errado; ⚠️ erro de sistema/Drive/Sheets/base64 corrompido; 🏫 sem escola ativa hoje; 📂 pasta do inventário/planilha da escola não encontrada.

## 4. Problema atual (o mais importante)
1. Lotes de ~22 fotos simultâneas geram 429: Google Sheets (60 leituras/min por usuário, projeto 658082523018) e Gemini. Na análise das execuções 610 a 652: 15 ✅, 1 🔄, 6 ⚠️ (632, 644, 646, 648, 650, 652), todas por cota, não por causa da foto. Essas 6 precisam ser reenviadas.
2. Implementei uma fila manual (Data Table + loop de espera de 3 s). Funcionou nos testes e processou fotos a ~15 s cada, mas às 03:06:32 UTC (00:06 BRT) o n8n caiu (Cloudflare 502). Execuções 731 a 751 (11 fotos) ficaram `crashed`; 729 e anteriores terminaram OK. Não há prova da causa. Hipótese: sobrecarga/memória do servidor com ~22 execuções em espera segurando payload base64. Nenhuma edição minha coincidiu com a queda (a última publicação foi 15 min antes). A fila manual foi removida e o fluxo voltou ao estado estável (paralelo, sem fila).
3. Estado atual: sem fila; lotes grandes voltam a estourar cota. Orientação ao usuário: no máximo ~8 fotos por vez e reenviar as que ficaram sem reação do lote das 00:03 BRT.

## 5. Plano recomendado (pendente)
1. Descobrir a causa da queda no servidor (acesso via `ssh my-server`, só no computador do usuário; eu não tenho o alias):
   - `docker ps` e `docker stats --no-stream`; `free -m`
   - `docker inspect <container n8n> --format '{{.State.OOMKilled}} {{.State.StartedAt}} {{.RestartCount}}'`
   - `docker logs <container n8n> --since 2026-12-14T03:00:00Z --until 2026-12-14T03:10:00Z | tail -60`
   - `docker inspect <container n8n> --format '{{json .Config.Env}}'` (mascarar segredos). Ver se roda via docker-compose ou Easypanel.
2. Se for falta de RAM: aumentar memória/limite do container e reduzir o tamanho das imagens antes de entrarem no fluxo.
3. Serialização nativa: `N8N_CONCURRENCY_PRODUCTION_LIMIT=1` (n8n em modo regular; fila FIFO nativa). ATENÇÃO: o limite NÃO conta sub-workflows ("integrated"), conforme a documentação do n8n. Como o Roteador chama o Inventário com `waitForSubWorkflow:false`, hoje o limite não serializaria nada. Seria preciso mudar o Roteador para `waitForSubWorkflow:true` no ramo de Inventário e testar antes: (a) como o webhook "imediato" se comporta com execução enfileirada; (b) se o Evolution estoura timeout; (c) efeito colateral: comandos de Configs (#1/#2) também esperam atrás das fotos. Reiniciar o n8n para aplicar a variável mata execuções em andamento: avisar antes.
4. Adicionar retry com backoff para 429 nos nós de Sheets (Buscar Existencia, Inserir na Planilha, etc.) e no Gemini, e avisar no grupo quando o motivo do ⚠️ for cota.
5. Depois que o limite nativo estiver funcionando, não reativar a fila manual (evitar duas filas).

## 6. Estado dos testes (honesto)
- Testado: ✅, 🔄, 📷, ⚠️ (base64 corrompido), criação de planilha para escola nova, salvamento de foto 📷 em IMAGENS/DISPOSITIVOS (execução 591), fila manual com 3 execuções simultâneas (antes da queda).
- NÃO testado: ✅/👀/❌ salvando foto com imagem real (mesmo caminho de código), texto do aviso "sem escola ativa" ponta a ponta, o "digitando" visível no WhatsApp do usuário (o usuário relatou que não aparece), lote real grande sob o limite nativo, trigger do Config Grupos disparando na edição da aba "Grupos".
- Estado atual de configuração: escola 27133 "Francisco Molina Molina", inventário 1, trocados por alguém às ~23:41 BRT de 13/12 (não fui eu). Perguntar se foi intencional.

## 7. Drive / Sheets
- Raiz dos inventários `1ysRQMcq8R-ow_j6JhNoLWGy28Qd3b-DF`. Modelo `MODELO BASE - INVENTÁRIO (não apagar)` `1A6siwPPj3laka91eUJtBQ1Ctwxw3QTu-WBdfbaE60hM` (locale Brasil, fuso GMT-03 São Paulo). Planilha da escola: `<CIE> - <NOME> - INVENTÁRIO`, criada na primeira foto, aba "Equipamentos de Hardware" (cabeçalho na linha 1). "Config Inventário" `1h4V1rv2BOLNsGKVVvOVTTXp0sarLlV5v-4PuyAN0o0s`.
- O Drive MCP não consegue apagar arquivos criados pela credencial do n8n; apagar pela interface web do Drive do usuário (somente lixeira, nunca apagar sem instrução).
- Grupos de modelo: Samsung 4 `120363430109826663@g.us`; M11W 128 `120363414307608891@g.us`; M11W 64 `120363434419719856@g.us`; Positivo N1210 `120363414823917627@g.us`; Positivo N1110 `120363411366969742@g.us`; Samsung Go `120363433587189128@g.us` (só usuário e bot; seguro para testes). Grupo não cadastrado `120363433596691971@g.us` (mensagem de teste enviada; o usuário não disse qual modelo é).

## 8. Regras de segurança e cuidados
- O WhatsApp Web no Chrome do usuário é o WhatsApp pessoal dele. Ficar só no grupo Configs e nos grupos "IV - ...". Não abrir outros chats.
- Nunca buscar execuções com `includeData` em nós com imagem (Webhook, Convert to File, DADOS têm base64 gigante). Usar `nodeNames` + `truncateData:1` em nós pequenos.
- Teste sem poluir: base64 `"AAAA"` gera 📷 sem salvar arquivo; mandar ao grupo Samsung Go via IV - Roteador (`executionMode:manual`, `triggerNodeName:"Webhook"`). Execuções manuais usam o rascunho dos sub-workflows; produção usa a versão publicada.
- Formato do payload de teste: `{"event":"messages.upsert","instance":"Número Teste","server_url":"http://evolution-api:8080","data":{"key":{"fromMe":false,"id":"TESTE-CLAUDE-NNNN","participant":"86698209878123@lid","participantAlt":"5517997822073@s.whatsapp.net","remoteJid":"<jid do grupo>"},"message":{"base64":"AAAA","mediaUrl":"x"},"messageType":"imageMessage","pushName":"Teste Claude"}}`. IDs já usados: TESTE-CLAUDE-0301 a 0316, 0401 a 0416.
- Não apagar nada sem o usuário pedir. Não reiniciar servidor nem mudar variáveis sem autorização explícita.
- Preferências do usuário: respostas acionáveis por prioridade; quando precisar de algo dele, dar passo a passo detalhado.
