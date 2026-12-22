# Legenda da foto, edição por resposta e alerta de credenciais (21–22/12/2026)

Estes arquivos são a fonte do código colado nos nós Code do n8n e os testes dele. Se mudar um nó, mudar aqui, rodar os testes e colar de novo.

## Arquivos
- `padrao.js`: leitura do padrão de bolinhas. É o mesmo código no início do `Validador` (IV - Inventário) e do `Ler Resposta` (IV - Edição por Resposta).
- `gerar_codigo.py`: aplica as trocas no código atual do `Validador` e do `Formato Planilha`.
  - Uso: `python3 -I gerar_codigo.py <inventario.json> <saida>`.
  - Grava `validador.js` e `formato.js`. Cada troca precisa casar uma vez só; se o código do n8n mudou, o script para.
- `teste_inventario.js <saida>`: testes do parser e do Validador/Formato.
  - Compara o código antigo com o novo sem legenda: tem de dar igual.
  - Também cobre os casos com legenda.
- `edicao_nos.js` + `gerar_edicao.js`: nós e código SDK do IV - Edição por Resposta.
  - Teste: `node teste_edicao.js`.
- `alerta_nos.js` + `gerar_alerta.js`: nós e código SDK do IV - Alerta de Credenciais.
  - Teste: `node teste_alerta.js`.
- `pins_legenda.py`: pinData e linha sintética para testar a legenda no rascunho do Inventário com `test_workflow`. Nada é gravado nem enviado.

## Padrão (legenda e resposta), desde 22/12/2026

Até duas bolinhas, na ordem: a **1ª é o STATUS**, a **2ª é a AVALIAÇÃO**. O texto que sobra vai para DESCRIÇÃO. Não há mais ✏️ nem 📝.

| Bolinha | 1ª = STATUS | 2ª = AVALIAÇÃO |
|---|---|---|
| 🟢 | Disponível | Bom |
| 🟡 | (não vale) | Desgaste natural |
| 🔴 | Inservível | Mau uso |

Exemplos:
- `🟢🟢 Teste de legenda.` → Disponível / Bom / descrição "Teste de legenda."
- `🟢🔴 teclado arrancado` → Disponível / Mau uso.
- `🔴🟡 não liga` → Inservível / Desgaste natural.

Regras:
- **Legenda só com texto** (sem bolinha): Disponível / Mau uso, e o texto vai para DESCRIÇÃO. Emoji sozinho, sem letra nem número, não conta como texto.
- **Uma bolinha só:** muda só o status; a avaliação vem da tarja.
- **Erros** (a foto ou a resposta recebe 👀): 🟡 em 1º, três ou mais bolinhas, ou cor fora da tabela (⚫, 🩷, ❤️, 💗, 🔵...).
  - Na legenda, ficam o status e a avaliação da tarja, e o texto vai para a descrição.
  - Na resposta, nada é gravado.
- **Quem vence:** a legenda vence a tarja em cada campo que preencher. Com status e avaliação vindos da legenda, os avisos da tarja (fora do mapa, inconsistente) deixam de mandar para 👀.
- **Na resposta**, texto sem bolinha é ignorado: o Roteador só encaminha resposta com 🟢🟡🔴⚫🩷. ⚫ e 🩷 entram só para dar 👀 a quem usar o formato antigo.
- **Na aba "TVs e Educatrons"**, DESCRIÇÃO continua dizendo se é TV ou CPU, e o texto vai para OBSERVAÇÕES.
- **OBSERVAÇÕES** não é mais preenchida pela legenda nem pela resposta na aba de hardware.

## Workflows

| Workflow | Id | O que muda |
|---|---|---|
| IV - Inventário | `ZPSEPiNXGXbLJ2FJ` | `Validador` lê `imageMessage.caption`. `Formato Planilha` usa os campos da legenda. Nenhuma ligação mudou. |
| IV - Roteador | `lliKT21ZjkfrQZiS` | Ganha a saída 3 do `Rotear` (resposta com padrão), mais `Resposta: Montar` e `Chamar IV - Edição por Resposta`. |
| IV - Edição por Resposta | `781Y5g5bWcdQYdA2` | Novo. Tabela de registro: `ure - log edicoes` (`vUtAfU9R0tn7AYZB`). |
| IV - Alerta de Credenciais | `SlC9xfeyhO7m2drq` | Novo, a cada 15 min. Estado em `ure - alerta credenciais` (`2k4CbUFoPGWIdk2d`). |

## Proteções da edição por resposta
- Só edita foto com `status = feito` e reação ✅ 👀 ❓ 🔄 na `ure - log fotos`. Responder a texto, ou a foto que não está no registro, não muda nada.
- Acha a linha pelo serial (nunca por número guardado). Serial repetido na planilha: 👀 e nada muda.
- Confere o cabeçalho das colunas antes de gravar. Se mudou: ⚠️.
- Grava com `RAW` (fórmula vira texto) e só as células pedidas.
- Corrida: o Inventário insere foto nova na linha 2 e empurra as outras. Depois de gravar, `Reler Linha` lê o serial da linha. Se for outro equipamento, `Desfazer` regrava os valores lidos antes da gravação e reage ⚠️ pedindo para mandar de novo.

## Versões publicadas (22/12/2026, formato de duas bolinhas)

| Workflow | Versão | Backup |
|---|---|---|
| IV - Inventário | `00187900` | `backups/n8n/IV-Inventario_00187900_2026-12-22.json` |
| IV - Roteador | `08bc9c31` | `backups/n8n/IV-Roteador_08bc9c31_2026-12-22.json` |
| IV - Edição por Resposta | `8f277dc3` | `backups/n8n/IV-Edicao-por-Resposta_8f277dc3_2026-12-22.json` |
| IV - Alerta de Credenciais | `dda7d79b` | `backups/n8n/IV-Alerta-de-Credenciais_dda7d79b_2026-12-21.json` |

Testes de 22/12 no rascunho:
- Legenda: execuções 26657, 26661 e 26664 (`TESTE-CLAUDE-0599` a `0601`).
- Resposta pelo Roteador, na planilha de teste: 26668, 26675 e 26677 (`0602` a `0604`).
- Próximo id livre: `TESTE-CLAUDE-0605`.

Para voltar ao formato de uma cor com ✏️/📝 (21/12), republicar:
- Inventário `6360610b`;
- Roteador `21bc9ddf`;
- Edição `ada74e6b`.

Para tirar a legenda e a resposta de vez:
- republicar o Inventário `5b017729` e o Roteador `d1b7b216`;
- despublicar os dois workflows novos.
