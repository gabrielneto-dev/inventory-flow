---
id: CTX-RSK-20261215-no-workflow-rollback
type: risk
title: O n8n apaga versões antigas dos workflows — não há reversão garantida
branch: workflows
tags: [n8n, workflow]
status: open
created_at: 2026-12-15
updated_at: 2026-12-16
related: [CTX-FCT-20261214-inventory-workflow]
---

# Sem reversão pelo histórico

- **Fato (15/12)**: o histórico do IV - Inventário só tem a `daee5a4d`. Buscar a `0fbc39b8` devolve "not found… may have been pruned by workflow history retention". Ela tinha ~1 dia.
- **Inferência**: a retenção é de cerca de 24 h; o valor configurado não foi verificado.
- **Impacto**: se uma publicação quebrar o fluxo e o defeito só aparecer no dia seguinte, não dá para voltar à versão anterior; é preciso desfazer à mão.
- **Mitigação (15/12)**: cópia da `daee5a4d` em `backups/n8n/IV-Inventario_daee5a4d_2026-12-14.json` (63 nós, sem segredos: credenciais só com id e nome). Restauração **não testada**. Para restaurar: importar o JSON num workflow novo do n8n, conferir as credenciais e copiar os nós para o IV - Inventário; o Roteador chama pelo id `ZPSEPiNXGXbLJ2FJ`, então um workflow novo sozinho não recebe fotos.
- **Cópias dos demais (15/12)**, todas com rascunho = publicada e sem segredos:

| Workflow | Id | Versão | Arquivo em `backups/n8n/` |
|---|---|---|---|
| IV - Roteador | `lliKT21ZjkfrQZiS` | `856e6922` | `IV-Roteador_856e6922_2026-12-14.json` |
| IV - Cofigs | `QJo08P73HogrZaTY` | `2479a993` | `IV-Cofigs_2479a993_2026-12-14.json` |
| IV - Config Grupos | `iGUTee0jLkHrE2hQ` | `0f9583bd` (16/12; anterior `c3c61dca`) | `IV-Config-Grupos_0f9583bd_2026-12-16.json` (anterior: `IV-Config-Grupos_c3c61dca_2026-12-14.json`) |
| IV - Config Escolas | `DP7SZYDF4rOiAUHX` | `b6fcd732` | `IV-Config-Escolas_b6fcd732_2026-12-14.json` |

- A data no nome é a da última alteração do workflow no n8n, não a da cópia.
- A cópia do Cofigs contém o número do bot (faz parte do código que detecta menção).
- **Não coberto**: conteúdo das Data Tables, credenciais, planilhas. Cópias só neste computador.
- **Falta**: repetir a cópia a cada publicação.
- **15/12 noite**: publicada a `f11752a1`; cópias da nova e da anterior em `backups/n8n/` (`IV-Inventario_f11752a1_2026-12-15.json`, `IV-Inventario_daee5a4d_2026-12-14.json`). Para voltar: importar a cópia anterior num rascunho e publicar (não testado).
- **16/12 madrugada**: publicadas Inventário `b8451772` (grupos novos: identificação por serial e Educatron) e Config Grupos `0f9583bd` (coluna IDENTIFICAÇÃO). Anteriores: `f11752a1` e `c3c61dca`. As cópias `IV-Inventario_b8451772_2026-12-16.json` e `IV-Config-Grupos_0f9583bd_2026-12-16.json` foram **remontadas** a partir da cópia anterior + as mesmas alterações aplicadas no n8n (não exportadas do n8n; o id do nó Prompt na cópia difere do real).
- **16/12 ~02:10**: publicada a Inventário `d1b00bd3` (correções do 1º teste real: serial do Educatron até 30 caracteres; título de tela não conta como tarja). Anterior: `b8451772`. Cópia `IV-Inventario_d1b00bd3_2026-12-16.json`, remontada do mesmo jeito.
- **16/12 ~02:50**: publicada a Inventário `9e92091f` (Notebook's com modelo da etiqueta; só regras com mais de 10 casos; ❓ sem modelo e com link da foto no nº de série). Anterior: `d1b00bd3`. Cópia `IV-Inventario_9e92091f_2026-12-16.json`, remontada do mesmo jeito.
