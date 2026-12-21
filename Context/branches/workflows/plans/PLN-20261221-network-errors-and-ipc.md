---
id: CTX-PLN-20261221-network-errors-and-ipc
type: plan
title: Erro de rede/DNS tratado como temporário (devolve à fila) e serial IPC lido como 1PC
branch: workflows
tags: [n8n, workflow, queue, gemini, google-sheets, google-drive, serial-number, dns]
status: proposed
confidence: high
created_at: 2026-12-21
updated_at: 2026-12-21
source_ids: []
related: [CTX-FCT-20261220-quota-returns-to-queue, CTX-EXP-20261220-post-5a-production-tests, CTX-FCT-20261220-docker-dns-after-reboot, CTX-FCT-20261216-serial-identification-groups, CTX-PLN-20261218-overload-protection]
depends_on: []
supersedes: null
superseded_by: null
valid_from: null
valid_until: null
revisit_at: null
---

# Correção pendente: erro de rede como temporário + IPC → 1PC

**Status:** o usuário pediu "Corrigir os dois" em 21/12, por volta de 00:00 BRT.
- As operações foram preparadas e **não aplicadas**: a sessão foi interrompida para a passagem de conta.
- O rascunho do Inventário continua igual à produção, `240cb35b` (conferido em 21/12 ~03:00 UTC).
- Arquivos prontos: `scripts/fix-rede-ipc/`.

## Problema 1: erro de rede ou DNS dá ⚠️ na hora (fato, testado)
- **Testado:** C4 do `CTX-EXP-20261220-post-5a-production-tests`.
  - "The DNS server returned an error… EAI_AGAIN" no Gemini dá `Cota no Gemini?` falso já na 1ª volta, sem espera, e termina em ⚠️.
- **Inferência pelo código:** numa queda de DNS, o primeiro passo a falhar nem é o Gemini.
  - O primeiro é a busca da pasta no Drive (`Buscar Pasta Inventário` → `Resolver Pasta` motivo `erro_drive_pasta` → ⚠️ direto).
  - Por isso não basta mudar os regex.
- A queda real de 20/12 está em `CTX-FCT-20261220-docker-dns-after-reboot`.

## Correção desenhada (`ops-inventario.json`)
- **Regex de rede** acrescentada aos 6 IFs de cota (`Cota no Gemini?`, `Cota na Leitura?`, `Cota na Gravação?`, `Gemini: Devolver?`, `Leitura: Devolver?`, `Gravação: Devolver?`):
  `EAI_AGAIN|ENOTFOUND|ECONNREFUSED|EHOSTUNREACH|ENETUNREACH|ENETDOWN|EPIPE|socket hang up|getaddrinfo|DNS server returned an error|refused the connection|server is offline`
- **Os IFs passam a testar só o erro.** `JSON.stringify($json.error ?? $json)` em vez de `JSON.stringify($json)`.
  - **Fato** (C2): na gravação, o item de erro carrega o `corpo` com os seriais.
  - Um serial com "503" ou "429" (ex.: `…B10503X`) fazia um erro permanente parecer cota. Era pré-existente; corrigido de carona.
- **3 IFs novos**, todos com saída verdadeira para `Cota: Devolver à Fila`:
  - **`Drive: Devolver?`**, nas saídas falsas de `Pasta OK?` e `Planilha OK?`.
    - Só para `motivo` `erro_drive_pasta` ou `erro_drive_planilha`, quando o erro bruto do nó de busca (`.json.error`) casa com cota ou rede.
    - Senão vai para `Enviar reaction`, como antes (📂, 🏫 etc. continuam).
  - **`Cópia: Devolver?`**, na saída de erro de `Criar Planilha da Base`. Senão vai para `Emoji Erro`.
  - **`Download: Devolver?`**, na saída de erro de `Baixar Foto`, que vai ao Evolution.
    - Regex sem `quota` e sem `500`: mídia expirada dá erro permanente.
    - Senão vai para `Emoji Erro`.
  - Os três exigem `fila` e `tentativas + 1 < 3`, igual aos outros pontos de devolução. Não têm esperas dentro do workflow: devolvem direto.
- **`motivo` da devolução:** passa a ser `erro temporário (<etapa>): devolvida à fila (tentativa N)`.
  - Etapas: gravação, gemini, leitura, drive, cópia da planilha, download.
  - Antes era "cota <etapa>". Nada lê esse texto: a Fila só o cita numa nota.
- **Inferência a testar:** a devolução depende de `execucao` já gravada pelo `Log Recebido`.
  - No C1, a ordem v1 rodou o ramo `Reagir Recebido → Log Recebido` antes do ramo do Gemini.
  - Para o Drive vale a mesma ordem, mas é mais cedo no fluxo: testar.

## Problema 2: IPC (fato, testado com foto real)
- **Fato** (R2b do EXP): o Gemini leu `IPC236N10100448` no lugar de `1PC…` e a foto deu ❓ `serial_sem_regra`, com a linha gravada sem categoria.
- **Correção** (`validador.js`): `sn` passa a ser `let`. Se `/^IPC[A-Z0-9]{12}$/` casar, troca o "I" por "1" e grava `serial_corrigido: true` na saída do Validador.
  - Vale em todos os modos, inclusive nos grupos M11W de modelo fixo.
  - A foto continua ✅, sem 👀.
- **Hipótese não verificada:** nenhum serial real começa com "IPC". A base de 16/12 não foi consultada para isso.

## Testes a fazer depois de aplicar no rascunho
Usar `test_workflow` com os fixados de sempre (`pins_teste.py`). Para as etapas que pedem erro do Gemini ou da gravação, usar uma cópia temporária com os dois nós trocados por Code, como em 21/12. Arquivar a cópia no fim.

| Caso | Esperado |
|---|---|
| Drive: `Buscar Pasta Inventário` fixado com `{"error":{"message":"The DNS server returned an error, perhaps the server is offline"}}`, tentativas 0 | `espera`, tentativas 1, motivo "erro temporário (drive)…" |
| O mesmo com tentativas 2 | ⚠️ `feito` |
| Drive com pasta inexistente | 📂, como antes (o aviso continua) |
| Cópia: `Criar Planilha da Base` fixado só sai pela saída normal | Teste estático, ou na cópia temporária troca por Code |
| Download: idem | Cópia temporária com Code no lugar de `Baixar Foto` |
| Gemini: rede (`geminiDNS` na cópia) | 4 esperas e devolve (antes: ⚠️ na hora) |
| Gravação: erro 400 sem palavra de cota, com serial contendo "503" | ⚠️ direto, sem esperas |
| IPC: `Analisar imagem` fixado com serial `IPC236N10100448` em `serial-notebook` | `sn` `1PC236N10100448`, `serial_corrigido` true, ✅ M11W |
| Regressões: ✅, 🔄, ❌, 🏫, `4AB12P50C` no Notebook's (✅ N1110) e no Samsung (❌) | Iguais a antes |

## Publicação
- Seguir `AGENTS.md`: cópia antes e depois em `backups/n8n/`, registrar o id da versão nova e reconferir a produção.
- **Desfazer:** republicar a `240cb35b`.
