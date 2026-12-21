---
id: CTX-FCT-20261219-google-nodes-as-http
type: fact
title: Inventário sem nós do Google Sheets/Drive — tudo por HTTP (desde 1f8b204d)
branch: google-workspace
tags: [google-drive, google-sheets, n8n, http]
status: active
confidence: high
created_at: 2026-12-19
updated_at: 2026-12-21
source_ids: []
related: [CTX-PLN-20261218-overload-protection, CTX-FCT-20261214-drive-sheets-structure, CTX-FCT-20261214-inventory-workflow, CTX-PLN-20261216-stable-google-auth]
valid_from: 2026-12-19
---

# Sheets e Drive por HTTP no IV - Inventário

Pedido do usuário (18–19/12). Publicado em `1f8b204d` e mantido em `fcc56b32`. No Inventário só resta o Gemini como nó do Google.

## Sheets
- **`Ler Seriais`** (HTTP 4.2, credencial Sheets `eS7leobUGsFweJmh`, erro não interrompe, timeout 30 s):
  - `GET …/spreadsheets/{doc_id}/values/'{aba}'!H:H` (F:F em "TVs e Educatrons") `?majorDimension=COLUMNS`.
  - Lê só a coluna do serial, não a aba inteira.
- **`Buscar Existencia`** (Code):
  - Confere o cabeçalho `NÚMERO DE SÉRIE`; se mudou, devolve erro `coluna_do_serial_mudou` → ⚠️.
  - Devolve `{row_number}`, `{}` ou `{error}`, igual ao nó antigo (o `Cota na Leitura?` continua funcionando).
- `Inserir na Planilha` já era HTTP (`batchUpdate`).

## Drive (12 nós trocados, mesmos nomes e posições, credencial Drive `wxDFQewWuW3oyiu8`)
- **Busca:** `GET https://www.googleapis.com/drive/v3/files` com:
  - `q = '<pasta>' in parents and name contains '<x>' and trashed = false [and mimeType = folder]`;
  - `fields = files(id,name,mimeType,createdTime,trashed)`, `pageSize 1000`, `supportsAllDrives`, `includeItemsFromAllDrives`.
  - Os Code seguintes achatam a lista: `$input.all().flatMap(i => Array.isArray(i.json.files) ? i.json.files : [i.json])`.
- **Cópia do modelo:** `POST /files/{id}/copy`.
- **Criar pasta:** `POST /files`.
- **Lixeira da cópia duplicada:** `PATCH {trashed:true}`.
- **Salvar Foto:** `POST https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart`.
  - Corpo montado no `Anexar Foto`: `multipart/related; boundary=iv_foto_lim`, com a parte da foto marcada `Content-Transfer-Encoding: base64`.
  - Timeout 120 s, erro não interrompe.
- **Erro HTTP** com `continueRegularOutput`: chega como `{error:{message, description, …}}`.

## Testado (19/12, workflow temporário arquivado)
- Pasta "TESTE CLAUDE API (pode ir para a lixeira)" `1Kc_XTqkTm39u3b1i--S1qv79snfdDFXB`, dentro da pasta do modelo.
- Cópia "99999 - TESTE CLAUDE API - INVENTÁRIO" `11_9xn-bdcAaBrGgx4ezHapAUOPZRR8kdT_R8HnQjfNg`, pasta IMAGENS e foto com md5 igual ao original.
- Leitura da coluna achou as linhas certas.
- ~~Não testado com foto real~~ **Corrigido em 21/12:** testado com fotos reais nos lotes de 19/12 (`CTX-EXP-20261219-real-batches-via-queue`) e de 20–21/12 (`CTX-EXP-20261220-post-5a-production-tests`): busca de pasta e planilha, cópia do modelo, gravação e upload da foto, tudo por HTTP.

## Conta do Google (conferido em 21/12)
- Os 14 nós HTTP usam a conta do usuário por OAuth (`predefinedCredentialType`), com as mesmas credenciais dos nós nativos. Não é "API" separada da conta.
- Manter assim: `CTX-DEC-20261221-google-oauth-in-production`.

## Ainda com nós do Google (não convertidos)
- Cofigs: `Atualizar Escola Atual`, `Atualizar Cie Atual`, `Atualizar Sheets Inventário` (Sheets); `Buscar Pasta`, `Criar Pasta` (Drive).
- Config Escolas: `Buscar escolas` e gatilho do Sheets.
- Config Grupos: `Buscar Grupos` e gatilho do Sheets.
- Os gatilhos são por consulta periódica; trocar exigiria agendamento + leitura.
