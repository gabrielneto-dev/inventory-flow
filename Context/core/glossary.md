---
id: CTX-NTE-20261214-core-glossary
type: note
title: Glossário
branch: global
tags: [inventory]
status: active
created_at: 2026-12-14
updated_at: 2026-12-14
---

# Glossário

| Termo | Significado |
|---|---|
| IV | Inventário: nome do sistema e prefixo dos workflows e grupos ("IV - ..."). |
| CIE | Código da escola na rede estadual de SP. Usado em `#1 <cie>` e no nome da planilha. |
| URE Jales | Unidade Regional de Ensino de Jales (antiga Diretoria de Ensino). |
| FDE / SEDUC-SP | Fundação para o Desenvolvimento da Educação / Secretaria da Educação de SP. |
| Inventário N | Número da rodada de inventário; define a pasta `INVENTÁRIO N` no Drive. |
| Escola atual / inventário atual | Estado global configurado por `#1` e `#2`. |
| Grupo de modelo | Grupo de WhatsApp de um modelo de Chromebook (Samsung 4, M11W 128, etc.). |
| Grupo Configs | Grupo de comandos (`#1`, `#2`). |
| Evolution | Evolution API: ponte WhatsApp → webhook. |
| Roteador | Workflow `IV - Roteador`, único webhook. |
| Rascunho / versão publicada | No n8n, execução manual usa o rascunho; produção usa a versão publicada. |
| Fila manual | Fila de fotos via Data Table + espera de 3 s. Removida (`CTX-EXP-20261214-manual-photo-queue`). |
| 429 | Erro HTTP de cota (rate limit). Tag canônica: `rate-limit`. |
| JID | Identificador do WhatsApp; grupos terminam em `@g.us`. |
