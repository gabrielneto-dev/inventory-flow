---
id: CTX-FCT-20261214-safe-test-procedure
type: fact
title: Procedimento de teste sem poluir dados reais
branch: testing
tags: [testing, n8n, execution]
status: active
confidence: verified
created_at: 2026-12-14
updated_at: 2026-12-21
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-test-coverage, CTX-FCT-20261214-whatsapp-groups]
---

# Teste sem poluir

- Base64 `"AAAA"` gera 📷 sem salvar arquivo no Drive.
- Mandar para o grupo **Samsung Go** (`120363433587189128@g.us`). **Desde 18/12 ele tem dois técnicos**: as respostas do bot (🏫, avisos) aparecem para eles.
- Executar o **IV - Roteador** com `executionMode:manual` e `triggerNodeName:"Webhook"`.
- Execuções manuais usam o **rascunho** dos sub-workflows; produção usa a **versão publicada**.

## Payload de teste

```json
{"event":"messages.upsert","instance":"Número Teste","server_url":"http://evolution-api:8080","data":{"key":{"fromMe":false,"id":"TESTE-CLAUDE-NNNN","participant":"86698209878123@lid","participantAlt":"5517997822073@s.whatsapp.net","remoteJid":"<jid do grupo>"},"message":{"base64":"AAAA","mediaUrl":"x"},"messageType":"imageMessage","pushName":"Teste Claude"}}
```

Sem `apikey` no payload de teste (o payload real traz; nunca copiar).

## IDs de mensagem já usados
`TESTE-CLAUDE-0301` a `0316`, `0401` a `0416`, `0501` a `0511`, `0512` a `0531` (fila, 19/12), `0532` a `0557` (etapa 5a e testes de 20–21/12), `0558` a `0571` (correção de rede/IPC), `0572` a `0576` (credenciais novas). Próximo: `0577`.

Para testar gravação/link/fórmulas sem o Roteador: workflow temporário (Schedule + Code + HTTP com a credencial Drive `wxDFQewWuW3oyiu8`) apontando só para a planilha TESTE; arquivar no fim (feito em 16/12 com o `nA5LrfFDB4B2IVmY`, arquivado).
- Conferir teste de gravação **na planilha**, não só pela reação: ✅ não garante a linha.

## Variante sem base64 (rascunho `0fbc39b8`)
`"message":{"imageMessage":{"mimetype":"image/jpeg"}}` (sem `base64`) passa pelo `Baixar Foto`, que falha (sem `mediaKey`) → ⚠️, sem salvar nada. Testa a fiação, não o download real.

## Testar um trecho com planilha real (Sheets) sem foto
Usado em 15/12 para a gravação: criar um workflow temporário com **cópia exata** dos nós do trecho (gerada do JSON do rascunho), trocando só as entradas por nós Code com o mesmo nome (`Buscar Grupo`, `Validador`, `Planilha Final`) e `Enviar reaction` por um Code que devolve o emoji. O `Planilha Final` de teste só aceita ids das planilhas TESTE. Disparar pelo webhook com `curl`; desativar e arquivar ao terminar (endereço público). O de 15/12 é `YHgubMs7kIbyHKTk` (arquivado).
- Planilhas de teste (pasta do modelo `1ywvdW1MDPh28SbtSqMo8UJmFcgJiOUto`; podem ir para a lixeira): "TESTE CLAUDE - gravação simultânea" `1BmpqVCjd_iABg9SvY7D2QiCN7_RNwBWPKCRcL_KyaHA`, "TESTE CLAUDE - cópia da 27285" `1u2_nuoQiyPjygG-08VkJ4jfU8No-y67gU9d-yC2VALk`, "TESTE CLAUDE - escola nova do modelo" `1JSDkNuRZeqADm7nB3DQOIANBXwk4HDllsXH5S5Mnc3s`. **Na lixeira desde 23/12** (as 3); para um novo teste sintético, criar outra cópia do modelo.
- Cópia do modelo feita com o conector do Drive sem `parentId` nasce na pasta do original; uma cópia de planilha de escola nasceria na pasta das escolas e o Inventário poderia escolhê-la. Sempre passar `parentId` da pasta do modelo.
- Ler resultados com `includeData` + `nodeNames` em nós pequenos (`Enviar reaction`, `Inserir na Planilha`, `Cota na Gravação?`), nunca no Webhook.

## Inspeção de execuções
Nunca `includeData` em Webhook, Convert to File, DADOS. Usar `nodeNames` + `truncateData:1` em nós pequenos.

## Teste com foto real (19/12, autorizado pelo usuário)
- **Onde gravar:** usar escola do **inventário 1**, que o usuário não usa. Comandos no Configs: `#2 1` e `#1 <cie>`.
- **Restaurar ao fim:** `#2 2` e `#1 <cie anterior>`. O CIE restaurado fica válido até 23h59 do dia, porque não dá para voltar ao estado "vencido".
- **Fotos:** pasta local `samsung-chomebook-4/`, que fica fora do git.
- **Envio:** WhatsApp Web do usuário pelo Claude in Chrome, no grupo do modelo das fotos (Samsung 4).
- **Anexar sem abrir o seletor de arquivos:**
  1. Trocar `HTMLInputElement.prototype.click` por uma versão que só marca o input de arquivo, sem abrir o seletor.
  2. Clicar em Anexar → "Fotos e vídeos".
  3. Usar `file_upload` no input `image/*,video/...` com `multiple`.
  4. Restaurar o `click` original no fim.
  - Se o input não estiver na página, anexá-lo ao `body` com um `aria-label` próprio, para o `find` achar (feito em 21/12).
- **Conferir:**
  - `ure - log fotos`: filtrar `status = feito`, porque linhas em andamento trazem `mensagem` com chaves de mídia;
  - a planilha exportada em CSV pelo conector do Drive: contar serial distinto e apagar o arquivo baixado.
- Resultado: `CTX-EXP-20261219-real-batches-via-queue`.

## 20–21/12
- **Teste sem WhatsApp e sem mudar a configuração, a qualquer hora:** cópia do Inventário (`CTX-FCT-20261220-test-agent-and-simulated-errors`).
- **Agente de testes, horário dos testes reais** (restaurar antes das ~23:45 BRT) e **técnica do erro simulado** numa cópia do Inventário: `CTX-FCT-20261220-test-agent-and-simulated-errors`.
- **`INVENTÁRIO 1` está liberado para o agente de testes:** pode mandar para a lixeira e recriar planilhas e fotos de teste ali dentro (autorização do usuário, 20/12). Ver o estado atual do Drive no checkpoint mais recente.
