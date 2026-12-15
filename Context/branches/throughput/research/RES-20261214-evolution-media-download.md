---
id: CTX-RES-20261214-evolution-media-download
type: research
title: Dá para receber a foto sem base64 no webhook e baixar pelo Evolution na hora de processar?
branch: throughput
tags: [evolution-api, queue, crash]
status: active
confidence: medium
created_at: 2026-12-14
updated_at: 2026-12-14
source_ids: [CTX-SRC-20261214-evolution-source-2-3-7]
related: [CTX-PLN-20261214-webhook-without-base64, CTX-ASM-20261214-crash-memory-pressure, CTX-FCT-20261214-evolution-api, CTX-FCT-20261214-inventory-workflow]
---

# Webhook sem base64 + download sob demanda

## Pergunta
Tirar a foto do payload do webhook e baixá-la só quando a execução for processar é viável no Evolution 2.3.7 e nos workflows atuais?

## Achados no código do Evolution 2.3.7 (fato)
- O base64 no webhook é controlado **por instância** pelo flag `webhookBase64` (`if (isMedia && this.localWebhook.webhookBase64)`). Não existe variável global para isso na 2.3.7. Na instância "Número Teste" ele está ligado hoje (o payload chega com `data.message.base64`).
- Download sob demanda: rota `POST /chat/getBase64FromMediaMessage/{instance}` (caminho **confirmado** por teste em 14/12, exec. 755), corpo `{ "message": <WebMessageInfo>, "convertToMp4": false }`, resposta 201 com `base64`, `mimetype`, `mediaType`, `fileName`, `size`.
- Se o `message` enviado tiver a propriedade `.message` (mensagem completa: `key` + `message`), **não consulta o banco**. Se vier só a `key`, busca na tabela `Message`, que só é gravada com `DATABASE_SAVE_DATA_NEW_MESSAGE=true` (padrão do código: false; valor no servidor: desconhecido).
- O download vem dos servidores do WhatsApp (Baileys `downloadMediaMessage` com reupload; fallback por `directPath`). O tempo de retenção da mídia não está no código, mas é irrelevante para processar em minutos.
- `mediaUrl` só aparece com S3 ligado (`S3_ENABLED`) **e** `DATABASE_SAVE_DATA_NEW_MESSAGE`. O "mediaUrl" dos testes é inventado.

## Achados nos workflows (fato)
- Hoje a foto existe em várias cópias por execução: payload do trigger do Inventário (vindo do Roteador), `DADOS.base64`, binário do Convert to File e de novo no binário do `Preparar Foto`. O Roteador também guarda o payload inteiro na execução dele.
- Dependem do base64 do webhook: `Filtro de Base64` (IF), `DADOS` e `Preparar Foto` (lê `$('DADOS').base64`). O teste com `"AAAA"` também.
- Outros workflows da mesma instância: "AA - Entrada" (filtra a instância "Número Teste", webhook `/webhook/whatsapp`) e "Webhook WhatsApp" (inativo). Nenhum usa base64. Desligar `webhookBase64` não os quebraria (o AA não aparece nas execuções recentes; se ainda recebe eventos, não foi verificado).

## Teste em 14/12 (rascunho `0fbc39b8`, exec. 755)
Mensagem falsa sem base64 e com `imageMessage` sem `mediaKey`: o Evolution respondeu 400 "Cannot derive from empty media key". Ou seja, a rota existe, aceitou a mensagem completa e foi direto ao download, **sem consultar o banco**. O fluxo deu ⚠️ como esperado. As 3 tentativas para um erro 400 custaram ~19 s; inútil para 400, mas inofensivo.

## Conclusão
**Viável e recomendável**, com um risco técnico a testar:
- Execuções em espera ou na fila passariam a segurar KB em vez da foto, o que ataca o fator comum às hipóteses da queda e barateia qualquer fila. Também reduz o tamanho das execuções gravadas no banco do n8n.
- **Risco principal (não testado)**: passar a mensagem completa de volta exige que campos binários (`mediaKey`, `fileSha256`) sobrevivam à ida e volta em JSON. Se não sobreviverem, o caminho alternativo é a busca por `key` com `DATABASE_SAVE_DATA_NEW_MESSAGE=true` no Evolution.
- Custo: uma chamada HTTP a mais por foto ao Evolution (rede interna), mais latência de download.

## Limitações
- Default de `webhookBase64` e nome exato do campo no `POST /webhook/set` não confirmados no código.
- Formato real de `data.message.imageMessage` no payload desta instância não inspecionado (o payload real contém base64 e apikey; não foi lido de propósito).
