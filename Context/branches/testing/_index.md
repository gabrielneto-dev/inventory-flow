---
id: CTX-NTE-20261214-index-testing
type: note
title: Branch testing — índice
branch: testing
tags: [testing]
status: active
created_at: 2026-12-14
updated_at: 2026-12-23
---

# Branch: testing

## Propósito
Como testar o IV sem poluir planilhas, Drive e grupos reais, e o que já foi testado.

## Registros
| Id | Assunto |
|---|---|
| CTX-FCT-20261214-safe-test-procedure | Payload "AAAA", grupo Samsung Go, IDs usados, teste de trecho com planilhas TESTE |
| CTX-FCT-20261214-test-coverage | Testado / não testado |
| CTX-FCT-20261220-test-agent-and-simulated-errors | Agente `iv-testador`, horário dos testes reais, erro simulado em cópia do Inventário, próximo id |
| CTX-EXP-20261220-post-5a-production-tests | Rodadas 1–3 com fotos reais e bloco C (erros simulados), achados |
| CTX-EXP-20261221-new-google-credentials | Credenciais novas: cópia do fluxo, WhatsApp e primeira foto real na `5b017729` |
| CTX-EXP-20261222-caption-reply-real-test | Legenda e resposta: testes no rascunho e com fotos reais, resposta sintética na aba TVs (23/12); como mandar foto com legenda pelo WhatsApp Web |

## Lembretes
- Manual = rascunho; produção = publicada. Testar no rascunho, publicar depois.
- Atualizar a lista de IDs `TESTE-CLAUDE-*` ao usar novos. Próximo livre: `TESTE-CLAUDE-0609`.
- Para achar seriais livres na planilha de teste, exportar o CSV: o `read_file_content` mostra só uma amostra.
