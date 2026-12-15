@AGENTS.md

<!-- CLAUDE-SPECIFIC:START -->

# Instruções específicas do Claude Code

- Ferramentas usadas neste projeto: conector MCP do n8n (workflows, execuções, Data Tables), conector do Google Drive, e Claude in Chrome para o WhatsApp Web do usuário (respeitar a regra de chats permitidos em `AGENTS.md`).
- O conector do Google Drive não consegue apagar arquivos criados pela credencial do n8n; pedir ao usuário que mande para a lixeira pela interface web.
- O acesso SSH ao servidor (`ssh my-server`) existe só no computador do usuário; o agente não tem o alias. Para diagnóstico de servidor, entregar os comandos ao usuário.

<!-- CLAUDE-SPECIFIC:END -->
