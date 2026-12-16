---
id: CTX-NTE-20261214-index-google-workspace
type: note
title: Branch google-workspace — índice
branch: google-workspace
tags: [google-drive, google-sheets, gemini]
status: active
created_at: 2026-12-14
updated_at: 2026-12-15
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

## Restrições
- Não apagar arquivos; o conector do Drive não apaga o que o n8n criou.

## Relações
- throughput: cotas são a causa dos ⚠️ em lote.
