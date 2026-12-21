---
id: CTX-NTE-20261214-index-google-workspace
type: note
title: Branch google-workspace — índice
branch: google-workspace
tags: [google-drive, google-sheets, gemini]
status: active
created_at: 2026-12-14
updated_at: 2026-12-21
---

# Branch: google-workspace

## Propósito
Drive (pastas, fotos, modelo), Sheets (planilhas por escola, cotas) e Gemini (extração do serial).

## Registros
| Id | Assunto |
|---|---|
| CTX-FCT-20261215-sheets-append-race | ✅ sem linha: gravações simultâneas se sobrescreviam (corrigido em `f11752a1`) |
| CTX-EXP-20261215-concurrent-write-methods | Métodos de gravação testados; só `insertDimension`+`pasteData` não perde |
| CTX-FCT-20261214-drive-sheets-structure | Ids de pastas/planilhas, padrão de nomes, `sheetId` e fórmulas T/U |
| CTX-FCT-20261214-sheets-read-quota | 60 leituras/min por usuário |
| CTX-FCT-20261214-gemini-extraction | Uso do Gemini e 429 |
| CTX-FCT-20261219-google-nodes-as-http | Inventário com Sheets/Drive por HTTP (desde `1f8b204d`) |
| CTX-PLN-20261216-stable-google-auth | Plano: autenticação sem reconectar à mão (feito em 21/12; conferir depois de 28/12) |
| CTX-DEC-20261221-google-oauth-in-production | OAuth com o app em produção, sem Service Account; como conectar no servidor novo |

## Restrições
- Não apagar arquivos; o conector do Drive não apaga o que o n8n criou.

## Relações
- throughput: cotas são a causa dos ⚠️ em lote.
