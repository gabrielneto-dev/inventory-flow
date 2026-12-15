---
id: CTX-NTE-20261214-core-overview
type: note
title: Visão geral do projeto IV
branch: global
tags: [inventory, n8n, whatsapp]
status: active
created_at: 2026-12-14
updated_at: 2026-12-14
source_ids: [CTX-SRC-20261214-handoff-iv]
---

# Visão geral

**IV** é um sistema de inventário de Chromebooks das escolas estaduais de SP (FDE/SEDUC-SP, URE Jales), operado por um técnico de inventário (o usuário).

## Como funciona

1. O técnico fotografa o número de série de cada Chromebook e envia a foto num dos 6 grupos de WhatsApp (um grupo por modelo).
2. O Evolution API (instância "Número Teste") manda a mensagem por webhook para o n8n.
3. O n8n (workflow **IV - Roteador** → **IV - Inventário**):
   - usa o Gemini para extrair o serial;
   - valida o serial e evita duplicados;
   - grava na planilha Google da escola atual;
   - reage à mensagem com um emoji de status;
   - salva a foto no Drive.
4. Comandos no grupo **Configs** (`#1`, `#2`) trocam a escola e o inventário atuais (estado global).

## Componentes

| Componente | Onde |
|---|---|
| Orquestração | n8n self-hosted, https://n8n.gnslab.com.br, pasta "Inventory Flow" |
| WhatsApp | Evolution API, instância "Número Teste" |
| OCR / extração | Gemini |
| Dados | Google Sheets (uma planilha por escola) + Data Tables do n8n (config) |
| Fotos | Google Drive |

Detalhes: `MAP.md` → branches.

## O que esta pasta é

Não há código local. A pasta do projeto contém só `AGENTS.md`, `CLAUDE.md` e `Context/`. Os workflows vivem no n8n.
