@AGENTS.md

<!-- CLAUDE-SPECIFIC:START -->

# Instruções específicas do Claude Code

- Ferramentas usadas neste projeto: conector MCP do n8n (workflows, execuções, Data Tables), conector do Google Drive, e Claude in Chrome para o WhatsApp Web do usuário (respeitar a regra de chats permitidos em `AGENTS.md`).
- O conector do Google Drive não consegue apagar arquivos criados pela credencial do n8n; pedir ao usuário que mande para a lixeira pela interface web.
- `ssh my-server` funciona no computador principal do usuário (confirmado em 19/12). O usuário do SSH **não** acessa o Docker: `docker` pede sudo com senha, e o agente não digita senha. Para containers, entregar o comando ao usuário. Para memória e CPU, usar `ps`/`/proc` sem sudo. Em outra máquina, testar antes com `ssh -o BatchMode=yes`.

<!-- CLAUDE-SPECIFIC:END -->
