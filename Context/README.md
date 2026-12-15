# Context/ — manual da memória do projeto IV

`Context/` é a memória persistente do projeto. Uma sessão nova não tem memória de conversa: tudo que importa para continuar o trabalho tem de estar aqui.

Princípio: **SESSION ≠ MEMORY**. `AGENTS.md` diz COMO trabalhar; `Context/` guarda O QUE o projeto sabe.

## 1. Estrutura

```text
Context/
├── README.md          # este manual
├── MAP.md             # roteador: pergunta → branch → registro (L0)
├── STATE.md           # estado atual, curto (L0)
├── _meta/             # config.yaml, taxonomy.yaml, catalog.jsonl, changelog.md, templates/, tools/
├── core/              # overview, goals, constraints, glossary (estável)
├── branches/<b>/      # _index.md (L1) + facts/ research/ decisions/ assumptions/ questions/ plans/ risks/ experiments/ notes/ (L2)
├── global/            # decisões, perguntas, riscos, planos transversais
├── checkpoints/       # fotografias de continuidade por sessão
├── sources/           # evidências e proveniência (L3)
├── future/            # ideias não aprovadas
└── archive/           # material histórico fora do conjunto ativo
```

Subpastas vazias de uma branch podem não existir; crie quando precisar.

## 2. Fontes de verdade

| Assunto | Fonte |
|---|---|
| Regras de trabalho | `AGENTS.md` |
| Estado atual | `STATE.md` |
| Conhecimento | registros Markdown (canônicos) |
| Índice | `_meta/catalog.jsonl` (derivado; reconstruir se divergir) |
| Workflows reais | o n8n. Se o registro divergir do n8n, o n8n vence: corrigir o registro |

## 3. Tipos de registro

| Código | Tipo | Uso |
|---|---|---|
| FCT | fact | verdadeiro no escopo atual (com data/validade se puder mudar) |
| RES | research | investigação com fontes, achados, limitações |
| DEC | decision | decisão com contexto, opções, motivo |
| ASM | assumption | hipótese usada sem confirmação |
| QUE | question | pergunta aberta (não apagar quando respondida) |
| PLN | plan | candidate / planned / in-progress / completed / cancelled |
| RSK | risk | risco, impacto, mitigação |
| NTE | note | nota útil que não é fato nem decisão |
| EXP | experiment | hipótese, setup, resultado, interpretação |
| SRC | source | origem de informação |
| CP  | checkpoint | resumo de sessão |

Hipótese não é fato. Pesquisa não é decisão. Ideia futura não é plano aprovado.

## 4. Metadados (YAML frontmatter)

Obrigatórios: `id, type, title, branch, tags, status, created_at, updated_at`.
Opcionais: `confidence, source_ids, related, depends_on, supersedes, superseded_by, valid_from, valid_until, revisit_at, resolved_by, decided_by`.

Use listas YAML em bloco (`- item`) ou inline (`[a, b]`); o script de catálogo entende as duas.

## 5. Nomenclatura

- Arquivo: `<TYPE>-<YYYYMMDD>-<slug>.md` (kebab-case). Ex.: `DEC-20261214-global-config-state.md`.
- ID: `CTX-<TYPE>-<YYYYMMDD>-<slug>`. IDs são estáveis mesmo se o arquivo mudar de lugar.
- Checkpoint: `CP-<YYYYMMDD>-<HHMM>-<slug>.md`, id `CTX-CP-<YYYYMMDD>-<HHMM>-<slug>`.

## 6. Tags

Kebab-case, normalizadas em `_meta/taxonomy.yaml`. Antes de criar tag nova, procure equivalente. Ex.: use `rate-limit`, nunca `quota` ou `429`.

## 7. Protocolo de recuperação

1. Entender a tarefa: objetivo, entidades, branches e tags prováveis.
2. Ler `MAP.md` e `STATE.md`. Não ler a pasta inteira.
3. Ler o `_index.md` das branches relevantes.
4. Busca dirigida, por exemplo:
   ```bash
   rg -l "rate-limit" Context/
   rg "status: open" Context/ -l
   rg "CTX-DEC-" Context/_meta/catalog.jsonl
   ```
5. Abrir o registro, seguir relações a 1 salto; expandir só se necessário.
6. Priorizar: correspondência direta > branch > tags > status ativo > relações > mais recente > maior confiança.
7. `superseded`/`deprecated`/`archived` não é estado atual: seguir `superseded_by`.

## 8. Protocolo "salvar contexto" (Context Save Protocol)

Gatilhos (intenção, não string exata): salvar contexto, save context, persistir/atualizar contexto, atualizar memória do projeto, criar checkpoint, checkpoint da sessão.

Pipeline:

```text
SESSÃO → INSPECIONAR MUDANÇAS (n8n: versões publicadas/rascunhos, Data Tables, Drive) → ANALISAR → DESTILAR
→ CLASSIFICAR → DEDUPLICAR → RELACIONAR → CRIAR/ATUALIZAR REGISTROS → CHECKPOINT → STATE
→ _index.md DAS BRANCHES → MAP (se preciso) → CATÁLOGO → CHANGELOG (se estrutural) → AVALIAR AGENTS.md → VALIDAR
```

Filtro: *uma sessão nova precisaria disso para continuar, evitar retrabalho ou decidir melhor?* Se não, descartar.

Analisar: objetivo, tarefas, problemas, causas, tentativas relevantes, abordagens que falharam, soluções validadas, decisões e motivos, mudanças (ids de versão do n8n), testes e resultados, fatos novos, hipóteses, perguntas abertas/respondidas, riscos, pendências, informação obsoleta, regras operacionais novas.

Este projeto não tem git: a evidência de mudança é o n8n (histórico de versões, `get_workflow_versions_diff`) e as Data Tables. Prefira checar lá a confiar na lembrança da conversa.

Deduplicar antes de criar: buscar por assunto, tags, título, IDs. Atualizar registro existente quando for o mesmo conhecimento; se mudou de verdade, usar supersession.

Conhecimento negativo: registrar abordagem que falhou quando houver risco de alguém repetir (abordagem, condição, resultado, causa conhecida, quando tentar de novo).

## 9. Checkpoints

Cada "salvar contexto" relevante cria um checkpoint em `checkpoints/` (template em `_meta/templates/checkpoint.md`). Checkpoint não substitui registros atômicos: o conhecimento durável vai para o tipo certo. Depois, `STATE.md` aponta para o checkpoint mais recente e mantém só o presente.

## 10. Supersession e arquivo

Não apagar conhecimento importante. No antigo: `status: superseded` + `superseded_by: CTX-...`. No novo: `supersedes: CTX-...`. Material sem uso ativo, mas com valor histórico, vai para `archive/`.

## 11. Conflitos

Não escolher em silêncio. Comparar data, status, escopo, origem, confiança e validade. Se continuar ambíguo, abrir/atualizar uma `question` e registrar o conflito nos dois registros.

## 12. Fontes

Informação externa (docs do n8n, mensagens de erro do Google, relato do usuário, arquivo de passagem) ganha um registro em `sources/` e é citada por `source_ids`. Informação temporal (cotas, versões) leva data.

## 13. Segurança

Proibido persistir valores de senha, token, API key, chave privada, cookie, código de recuperação. A apikey do Evolution aparece em todo payload de webhook: nunca colar payload bruto aqui. Permitido: nomes de variáveis, ids de credenciais do n8n, local do segredo.

## 14. Comandos semânticos

- **salvar contexto** — seção 8.
- **carregar contexto** — ler MAP, STATE e as branches relevantes antes de continuar.
- **buscar contexto <assunto>** — buscar por tags, títulos, conteúdo, IDs e relações; devolver primeiro os mais relevantes.
- **status do contexto** — resumir STATE, último checkpoint, branches, perguntas críticas e bloqueios.
- **auditar contexto** — seção 15.

## 15. Auditoria

Verificar: IDs duplicados ou inexistentes; tags sinônimas; registros contraditórios; perguntas respondidas ainda `open`; registros `superseded` tratados como ativos; links quebrados; branches/documentos grandes demais; MAP desatualizado; STATE com histórico demais; catálogo divergente; regras duplicadas entre AGENTS/CLAUDE; segredos persistidos.

O script abaixo cobre parte disso (IDs duplicados, relações quebradas, campos obrigatórios, padrões de segredo):

```bash
python Context/_meta/tools/rebuild_catalog.py
```

## 16. Adicionar uma branch

1. Confirmar que é uma área independente (não criar branch artificial).
2. Criar `branches/<nome>/_index.md` (propósito, escopo, estado, registros-chave, perguntas, riscos, relações).
3. Registrar o nome em `_meta/taxonomy.yaml`, a rota em `MAP.md` e a mudança em `_meta/changelog.md`.

## 17. Reconstruir o catálogo

`_meta/catalog.jsonl` é derivado dos arquivos Markdown. Rodar `python Context/_meta/tools/rebuild_catalog.py` após qualquer gravação; em divergência, o Markdown vence.
