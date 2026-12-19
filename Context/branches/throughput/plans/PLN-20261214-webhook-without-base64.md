---
id: CTX-PLN-20261214-webhook-without-base64
type: plan
title: Webhook do Evolution sem base64, baixando a foto só na hora de processar
branch: throughput
tags: [evolution-api, queue, crash, rate-limit]
status: completed
confidence: medium
created_at: 2026-12-14
updated_at: 2026-12-19
related: [CTX-RES-20261214-evolution-media-download, CTX-ASM-20261214-crash-memory-pressure, CTX-PLN-20261214-throughput-roadmap, CTX-RES-20261214-n8n-concurrency-limit]
revisit_at: ao escolher o desenho de serialização
---

# Webhook sem base64

## Ideia
Desligar o envio do base64 no webhook do Evolution (flag `webhookBase64` da instância, confirmado no código da 2.3.7). O IV - Inventário baixaria a foto por `getBase64FromMediaMessage` só quando fosse processá-la. Avaliação: `CTX-RES-20261214-evolution-media-download`.

## Por quê
Execuções enfileiradas ou em espera passam a segurar só alguns KB, em vez da foto. Isso ataca o fator comum às hipóteses da queda e torna qualquer fila (nativa ou não) bem mais barata. Não resolve a exposição da apikey: ela continua no corpo do webhook.

## Custos e riscos
- Mais uma chamada HTTP por foto ao Evolution.
- A mídia precisa continuar disponível para download no momento do processamento.
- Muda o Roteador, o Filtro de Base64 e o DADOS; precisa de teste completo.

## Migração proposta (sem janela de quebra)
1. Inventário aceita os dois formatos: se vier `data.message.base64`, usa; senão, chama `getBase64FromMediaMessage` (com retry) logo antes do `DADOS`. Ajustar `Filtro de Base64` para checar o resultado do download.
2. Testar o caminho sem base64 no grupo Samsung Go, com uma foto real, por execução manual (rascunho).
3. Só então o usuário desliga "Webhook Base64" na instância "Número Teste" (Evolution Manager), sem mexer na URL nem nos eventos.
4. Conferir uma foto real em produção; em caso de erro, religar o flag (reversão imediata).

Status (14/12 ~07:53 BRT): passo 1 feito e **publicado** com aprovação do usuário (`0fbc39b8`). Testes: rascunho exec. 753/755, produção exec. 757 ("AAAA" → 📷). Passo 2 (download real) fica junto do 3: o usuário desliga "Webhook Base64" e manda **uma** foto real no Samsung Go; se der ⚠️, religar. Em 15/12 07:30 BRT o webhook ainda mandava base64 (exec. 1011): passo 3 não feito.

## 16/12: carga no Evolution e no n8n (pendente, decisão do usuário: resolver mais tarde)
- Não existe fila hoje: o "Baixar Foto" roda poucos segundos depois de a foto chegar (fica antes do Gemini). Depois do download, a foto fica na memória da execução até o fim, incluindo as esperas de nova tentativa.
- Ganho no n8n (inferência): Roteador e entrada do Inventário passam a carregar KB; com 22 fotos simultâneas, as 22 continuam na memória quase juntas. O ganho fica grande só se um dia houver limite de concorrência nativo (fotos esperando a vez ocupariam KB e seriam baixadas na vez delas).
- Carga no Evolution (mesmo servidor do n8n): o trabalho por foto é o mesmo (baixar do WhatsApp, decifrar, gerar base64), só muda o momento. Pelo código da 2.3.7, com o flag ligado o Evolution faz isso para **toda** mídia recebida pela instância, de qualquer conversa; desligado, só para as fotos que o n8n pedir. Inferência: igual ou mais leve. Não medido.
- Medir antes/depois (usuário, via SSH): `docker stats --no-stream --format "table {{.Name}}\t{{.MemUsage}}\t{{.CPUPerc}}"` parado, durante algumas fotos e depois de desligar o flag.
- Passos para o usuário: Evolution Manager → instância "Número Teste" → Webhook → desligar só "Webhook Base64" (sem mexer em URL e eventos) → mandar 1 foto no IV - Chromebook Samsung Go → conferir a execução (`Baixar Foto`). Se der ⚠️ ou o Evolution pesar, religar o flag. Avisar que vale para todos os grupos ao mesmo tempo.

## 19/12: fila própria no ar
- Com a fila (`CTX-FCT-20261219-own-queue-live`), o Inventário já baixa toda foto da fila por `Baixar Foto` (download testado com foto real, tamanho igual ao `fileLength`).
- O base64 que o Evolution ainda manda só passa pelo Roteador, que o descarta. Desligar o flag agora tira esse peso do webhook sem mudar nenhum workflow.
- Atenção: no desvio de erro do Roteador (fila falhou) a foto vai direto e também é baixada, então funciona com o flag desligado.
- Passo seguinte: usuário desliga "Webhook Base64" e mede `docker stats` antes/depois.

## Concluído (19/12)
Flag desligado pelo agente no Manager com autorização do usuário. Fotos reais sem base64: 1 + 5 + 10 + 22 sem erro (`CTX-EXP-20261219-real-batches-via-queue`). Não medido antes/depois; memória depois em `CTX-EXP-20261219-real-batches-via-queue`.
