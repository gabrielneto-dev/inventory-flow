# Correção: erro de rede como temporário + serial IPC (aplicada e publicada em 21/12/2026: Inventário `5b017729`)

Estes arquivos ficam como registro e para refazer testes.

Plano completo: `Context/branches/workflows/plans/PLN-20261221-network-errors-and-ipc.md`.

## Arquivos
- `ops-inventario.json`: 25 operações para `update_workflow` no **rascunho** do IV - Inventário (`ZPSEPiNXGXbLJ2FJ`), feitas sobre a `240cb35b`:
  - 6 `setNodeParameter` nos IFs de cota;
  - 3 `addNode`, os IFs novos `Drive: Devolver?`, `Cópia: Devolver?` e `Download: Devolver?`;
  - 4 `removeConnection` e 10 `addConnection`;
  - o `motivo` do `Cota: Devolver à Fila`;
  - o `jsCode` do `Validador`, igual a `validador.js`.
- `validador.js`: Validador da `240cb35b` com a troca `IPC…` → `1PC…` e o campo `serial_corrigido`. Diferença: `diff` contra o Validador de `backups/n8n/IV-Inventario_240cb35b_2026-12-20.json`.
- `pins_rascunho.py`: gera a linha sintética e o pinData para testar o **rascunho**. Modos: `grupo` ou `serial-notebook`; resposta da planilha `NOVO` ou `DUP`; Drive `ok`, `pasta_dns`, `planilha_dns` ou `pasta_inexistente`.
- `pins_teste.py` (antigo, do bloco C): gera a linha sintética e o pinData de `test_workflow`.
  - Uso: `python3 -I pins_teste.py TESTE-CLAUDE-NNNN <tentativas> <teste_modo> <NOVO|DUP>`.
  - O `teste_modo` só tem efeito numa cópia em que `Analisar imagem` e `Inserir na Planilha` foram trocados por nós Code que simulam erro. Ver a técnica em `CTX-FCT-20261220-test-agent-and-simulated-errors`.

## Antes de aplicar
1. Confirmar que o Inventário continua com rascunho = publicada = `240cb35b`. Se não, refazer as operações sobre a versão atual.
2. Aplicar com `update_workflow` em duas chamadas: primeiro as 24 operações estruturais, depois só a do `Validador`.
3. Conferir com `get_workflow_versions_diff`, contra a `240cb35b`, que só mudou o previsto. Isso cobre erro de digitação no código colado.
