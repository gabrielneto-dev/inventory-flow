---
id: CTX-PLN-20261214-webhook-without-base64
type: plan
title: Webhook do Evolution sem base64, baixando a foto só na hora de processar
branch: throughput
tags: [evolution-api, queue, crash, rate-limit]
status: in-progress
confidence: medium
created_at: 2026-12-14
updated_at: 2026-12-15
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
