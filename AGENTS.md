# AGENTS.md — IV (Inventário de Chromebooks via WhatsApp + n8n)

Este projeto não tem código-fonte local: o sistema vive no n8n (https://n8n.gnslab.com.br), no Evolution API e no Google Drive/Sheets.
Esta pasta guarda as instruções dos agentes e a memória do projeto (`Context/`).

## Regras de trabalho do projeto

- Responder sempre em português do Brasil, direto e crítico, sem validar ideias automaticamente.
- Separar **fato**, **hipótese** e **inferência**. Dizer explicitamente o que **não** foi testado.
- Respostas acionáveis, por prioridade. Quando precisar de algo do usuário, dar passo a passo detalhado.
- O WhatsApp Web no Chrome do usuário é o WhatsApp **pessoal** dele. Usar somente o grupo Configs e os grupos "IV - ...". Não abrir outros chats.
- Nunca buscar execuções do n8n com `includeData` em nós que carregam imagem (Webhook, Convert to File, DADOS: base64 gigante). Usar `nodeNames` + `truncateData:1` em nós pequenos. Nunca usar `includeData` em execução `crashed`: ela devolve o payload inteiro (com a apikey) mesmo com `nodeNames`.
- Não apagar nada (arquivos, linhas, workflows, execuções) sem pedido explícito. No Drive, só mandar para a lixeira, pela interface web do usuário.
- Não reiniciar o servidor nem alterar variáveis de ambiente sem autorização explícita. Reiniciar o n8n mata execuções em andamento: avisar antes.
- Execuções manuais no n8n usam o **rascunho** dos sub-workflows; produção usa a **versão publicada**. Depois de editar, publicar e registrar o id da versão. Não contar com o histórico do n8n para reverter: ele apaga versões antigas (`CTX-RSK-20261215-no-workflow-rollback`). Cópias ficam em `backups/n8n/`; guardar uma nova a cada publicação. Atenção: as **configurações** do workflow (`settings`, ex.: salvar execuções) valem na produção na hora, mesmo editadas no rascunho.
- Testar sem poluir dados reais: seguir o procedimento em `Context/branches/testing/_index.md`.
- Testes com foto real mudam a configuração global (`#1`/`#2`): fazer só à noite, com o usuário ciente, e restaurar antes das ~23:45 BRT. Depois da meia-noite, o CIE restaurado vale o dia seguinte inteiro. O agente de testes é `.claude/agents/iv-testador.md`.
- Fotos passam pela fila própria (`ure - log fotos` + IV - Fila de Fotos, `CTX-DEC-20261219-own-photo-queue`). Não criar outra fila nem voltar a chamar o Inventário direto do Roteador sem decisão nova do usuário.
- O projeto é usado em mais de uma máquina pelo GitHub (`gabrielneto-dev/inventory-flow`): `git pull` antes de começar; ao salvar o contexto, commit e push. O repositório é **público** por decisão do usuário (`CTX-DEC-20261215-public-repository`): antes de cada envio, procurar segredos no commit; nunca enviar senha, token, apikey, telefone ou foto, nem descrever falhas de segurança novas.
- Payloads de webhook do Evolution contêm a apikey. Nunca copiar payload bruto para `Context/`, chat ou arquivos.

<!-- CONTEXT-ENGINEERING:START -->

# Project Context System

Este projeto usa `Context/` como memória persistente e sistema de conhecimento.

## Descoberta de contexto

Para toda tarefa não trivial:

1. Ler `Context/MAP.md`.
2. Ler `Context/STATE.md`.
3. Decidir quais branches de contexto são relevantes.
4. Ler somente os `_index.md` dessas branches.
5. Abrir registros atômicos só quando necessário.
6. Seguir `related`, `depends_on`, `source_ids`, `supersedes` e `superseded_by` apenas quando afetarem a tarefa.
7. Não carregar recursivamente a pasta `Context/` inteira.

Carregamento progressivo: L0 (MAP/STATE) → L1 (`_index.md` da branch) → L2 (registros) → L3 (`sources/`).

## Fontes de verdade

- `AGENTS.md` — instruções operacionais permanentes.
- `Context/MAP.md` — roteamento e navegação.
- `Context/STATE.md` — estado atual do projeto.
- `Context/core/**` — fundamentos estáveis.
- `Context/branches/**` — conhecimento por domínio.
- `Context/global/**` — decisões, perguntas, hipóteses, riscos e planos transversais.
- `Context/checkpoints/**` — checkpoints destilados de sessão.
- `Context/sources/**` — proveniência e evidências.
- `Context/_meta/**` — configuração, taxonomia, catálogo e manutenção.

O estado real dos workflows está no n8n. Se `Context/` divergir do n8n, o n8n vence: corrigir o registro e anotar a divergência.

## Política de escrita

Leitura de contexto é automática em trabalho não trivial. Persistência é controlada.

Não escrever documentação a cada mensagem. Executar o Context Save Protocol (`Context/README.md`) quando o usuário pedir algo equivalente a:

- `salvar contexto` / `salve o contexto` / `save context`
- `persistir contexto` / `atualizar contexto` / `atualizar memória do projeto`
- `criar checkpoint` / `checkpoint da sessão`

Não copiar a conversa literalmente. Persistir conhecimento durável e destilado.

## Segurança

Nunca persistir em `Context/` senhas, tokens, API keys, chaves privadas, cookies ou valores de credenciais (incluindo a apikey do Evolution).
Referências a nomes de variáveis, ids de credenciais do n8n e locais de segredos são permitidas.

## Manutenção

Se surgir uma regra durável sobre COMO trabalhar no projeto, avaliar se ela pertence a `AGENTS.md` (seção "Regras de trabalho do projeto").
Estado transitório e conhecimento detalhado ficam em `Context/`.

<!-- CONTEXT-ENGINEERING:END -->
