---
id: CTX-QUE-20261215-router-ignored-messages
type: question
title: Que mensagem chega ao Roteador segundos depois de quase toda foto e é ignorada?
branch: workflows
tags: [n8n, execution, whatsapp]
status: answered
created_at: 2026-12-15
updated_at: 2026-12-15
resolved_by: CTX-CP-20261215-2100-top-insert-and-crash-cause
related: [CTX-FCT-20261214-router-architecture]
---

# Mensagens ignoradas pelo Roteador

## Fato
Desde 14/12 ~09:13 BRT, quase toda foto avulsa gera uma segunda execução do Roteador, em geral 1 a 4 s depois e às vezes ~10 s (ex.: 1163 foto, 1165 extra), sem chamar nenhum sub-workflow. No lote de 10 fotos isso não aconteceu.

## Why this matters
Se for texto que o técnico digita junto com a foto (observação, ambiente), essa informação está se perdendo. Se for evento técnico do WhatsApp, é inofensivo.

## Atualização (15/12)
O usuário confirmou que o sistema ignora essas mensagens e **quer melhorar isso**. Falta saber o que ele escreve e em que coluna deve entrar (OBSERVAÇÕES e AMBIENTE são candidatas; AMBIENTE hoje sai sempre "Pedagógico").

## Resposta (15/12/2026, noite)
Não é texto do técnico. Provavelmente é a versão em alta resolução da mesma foto que o WhatsApp manda logo depois (hipótese, não conferida no payload por causa da apikey). O texto que interessa é o da **tarja dentro da foto**, que o Gemini lê e já vai para DESCRIÇÃO; o usuário gosta desse formato e **não quer mudar**. Pergunta encerrada.

## How to resolve
Pedir 2 ou 3 exemplos ao usuário e desenhar como ligar o texto à foto. Não ler o payload do Webhook (contém a apikey).
