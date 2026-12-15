# inventory-flow — IV (Inventário de Chromebooks)

Inventário por foto: WhatsApp → Evolution API → n8n → Gemini → Google Sheets/Drive.
O sistema roda no n8n; aqui ficam as instruções, a memória do projeto e as cópias dos workflows.

**Manter este repositório privado**: contém telefones, endereços internos e riscos de segurança conhecidos.

| Pasta | Conteúdo |
|---|---|
| `AGENTS.md`, `CLAUDE.md` | Regras de trabalho dos agentes |
| `Context/` | Memória do projeto (começar por `MAP.md` e `STATE.md`) |
| `backups/n8n/` | Cópias dos workflows (sem credenciais) |
| `scripts/` | Diagnóstico do servidor |

## Continuar em outra máquina
1. Clonar: `git clone https://github.com/gabrielneto-dev/inventory-flow.git`
2. Abrir a pasta no Claude Code e conferir os conectores (n8n e Google Drive).
3. Pedir: "leia o contexto e continue".

Antes de começar: `git pull`. Ao terminar: salvar o contexto, commit e `git push`.
As conversas do Claude não vão junto; o que precisa continuar tem que estar em `Context/`.
