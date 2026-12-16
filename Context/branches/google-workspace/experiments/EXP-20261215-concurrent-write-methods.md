---
id: CTX-EXP-20261215-concurrent-write-methods
type: experiment
title: Gravação simultânea no Sheets — métodos testados (só um não perde linha)
branch: google-workspace
tags: [google-sheets, inventory, execution, testing]
status: completed
confidence: verified
created_at: 2026-12-15
updated_at: 2026-12-15
related: [CTX-FCT-20261215-sheets-append-race, CTX-DEC-20261215-insert-at-top, CTX-PLN-20261215-fix-concurrent-append, CTX-FCT-20261214-drive-sheets-structure]
---

# Métodos de gravação testados (15/12/2026)

Testes em cópias de planilha (nunca nas das escolas), com 22 gravações disparadas ao mesmo tempo por um workflow temporário (`YHgubMs7kIbyHKTk`, hoje arquivado).

| Método | Resultado |
|---|---|
| Nó Google Sheets `append` sem opções (o de produção até 15/12) | **Perde linhas**: lê a planilha, calcula a última linha e grava numa posição fixa |
| Mesmo nó com `useAppend` ("Minimize API Calls") | **Também perde linhas**. Não tentar de novo |
| API `values.append` com `insertDataOption=OVERWRITE` | **Sobrescreveu dados que já existiam** |
| API `values.append` com `INSERT_ROWS` | Nunca perdeu em silêncio (8 de 22 deram HTTP 503, erro visível). Mas nas planilhas das escolas o Google não acha o fim da tabela e grava na **linha 2, com a formatação do cabeçalho** (data vira número 46371). Descartado |
| `batchUpdate` com `insertDimension` + `pasteData` no mesmo pedido | **Funciona.** 22 de 22 gravadas, nenhuma duplicada, linhas antigas idênticas e na mesma ordem. É o método em produção desde `f11752a1` |

## Detalhes do método que funcionou
- Inserir uma linha vazia na posição N e colar os valores nela, num único `batchUpdate`: o Google aplica os dois juntos. Com dois pedidos na mesma posição, o segundo empurra o primeiro para baixo.
- `pasteData` com tabulação como separador age como digitação: "15/12/2026" vira data; as fórmulas de T/U (com `;`) funcionam.
- **Armadilha do `pasteData`**: valor que **começa com aspas** faz o Google juntar o resto da linha numa célula só. Aspas no meio do texto não têm problema. Solução: apóstrofo na frente de valores que começam com `= + - @ " '`.
- A linha inserida copia a formatação da linha de baixo (`inheritFromBefore: false`). Se essa linha estiver formatada como texto, a data nova também sai como texto (aconteceu na cópia de teste, cuja linha 2 era de um teste anterior).
- Sob 22 simultâneas, ~8 pedidos passam de 60 s e dão tempo esgotado. **Em pelo menos 1 caso o Google gravou mesmo assim**: por isso a nova tentativa precisa reconferir o serial antes de gravar de novo.

## Quando reavaliar
Se a aba "Equipamentos de Hardware" for recriada (muda o `sheetId`) ou o modelo mudar de colunas.
