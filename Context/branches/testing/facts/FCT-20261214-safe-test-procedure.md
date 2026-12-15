---
id: CTX-FCT-20261214-safe-test-procedure
type: fact
title: Procedimento de teste sem poluir dados reais
branch: testing
tags: [testing, n8n, execution]
status: active
confidence: verified
created_at: 2026-12-14
updated_at: 2026-12-15
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-test-coverage, CTX-FCT-20261214-whatsapp-groups]
---

# Teste sem poluir

- Base64 `"AAAA"` gera 📷 sem salvar arquivo no Drive.
- Mandar para o grupo **Samsung Go** (`120363433587189128@g.us`), que tem só usuário e bot.
- Executar o **IV - Roteador** com `executionMode:manual` e `triggerNodeName:"Webhook"`.
- Execuções manuais usam o **rascunho** dos sub-workflows; produção usa a **versão publicada**.

## Payload de teste

```json
{"event":"messages.upsert","instance":"Número Teste","server_url":"http://evolution-api:8080","data":{"key":{"fromMe":false,"id":"TESTE-CLAUDE-NNNN","participant":"86698209878123@lid","participantAlt":"5517997822073@s.whatsapp.net","remoteJid":"<jid do grupo>"},"message":{"base64":"AAAA","mediaUrl":"x"},"messageType":"imageMessage","pushName":"Teste Claude"}}
```

Sem `apikey` no payload de teste (o payload real traz; nunca copiar).

## IDs de mensagem já usados
`TESTE-CLAUDE-0301` a `0316`, `0401` a `0416`, `0501` a `0507`. Próximo: `0508`.
- Conferir teste de gravação **na planilha**, não só pela reação: ✅ não garante a linha.

## Variante sem base64 (rascunho `0fbc39b8`)
`"message":{"imageMessage":{"mimetype":"image/jpeg"}}` (sem `base64`) passa pelo `Baixar Foto`, que falha (sem `mediaKey`) → ⚠️, sem salvar nada. Testa a fiação, não o download real.

## Inspeção de execuções
Nunca `includeData` em Webhook, Convert to File, DADOS. Usar `nodeNames` + `truncateData:1` em nós pequenos.
