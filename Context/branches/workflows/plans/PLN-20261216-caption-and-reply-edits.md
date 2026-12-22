---
id: CTX-PLN-20261216-caption-and-reply-edits
type: plan
title: Legenda com emojis para preencher campos e resposta à foto para alterar a linha
branch: workflows
tags: [whatsapp, workflow, google-sheets, reactions]
status: superseded
confidence: medium
created_at: 2026-12-16
updated_at: 2026-12-22
source_ids: []
related: [CTX-FCT-20261214-inventory-workflow, CTX-FCT-20261214-reaction-emojis, CTX-FCT-20261216-serial-identification-groups, CTX-FCT-20261214-router-architecture]
depends_on: []
supersedes: null
superseded_by: CTX-FCT-20261222-caption-and-reply-format
valid_from: null
valid_until: null
revisit_at: null
---

# Legenda e resposta com padrão de emoji (pedido do usuário em 16/12, para depois)

> **Implementado em 21–22/12.** O formato final é outro (duas bolinhas): ver `CTX-FCT-20261222-caption-and-reply-format`. Este plano fica como histórico.

## Ideia
1. **Legenda na foto:** o técnico escreve na legenda da foto um padrão de emoji + texto para informar campos que hoje vêm da tarja ou ficam vazios: situação do equipamento (STATUS), avaliação técnica, descrição, observações etc.
2. **Responder a uma foto já enviada:** o técnico responde (função "responder" do WhatsApp) à foto com o mesmo padrão, e o sistema altera a linha daquela foto na planilha.

Esclarecimento do usuário (16/12): **não é edição da foto nem da legenda depois de enviada** (mensagem editada no WhatsApp não entra). É texto enviado junto: (1) a legenda que vai com a foto no envio; (2) uma mensagem nova enviada como resposta à foto.

## Por quê
Hoje STATUS/AVALIAÇÃO vêm só da cor da tarja (sem tarja → Disponível/Bom) e não há como corrigir pelo WhatsApp: o técnico precisa abrir a planilha.

## Esboço técnico (nada implementado; partes marcadas como inferência)
- Ler a legenda e o padrão **no código** (regex de emoji), sem o Gemini: custo de token zero.
- Inferência (payload não inspecionado): a legenda vem em `data.message.imageMessage.caption`; uma resposta vem como mensagem de texto com `contextInfo.stanzaId` = id da foto respondida. Conferir sem copiar payload bruto (ele tem a apikey): nó Code que extrai só esses campos.
- Resposta exige mudar o **Roteador** (hoje só fotos seguem para o Inventário) e um fluxo novo de edição.
- Achar a linha: o número da linha muda (linhas novas entram no topo), então não guardar nº de linha. Proposta: ao gravar, registrar numa Data Table `id da mensagem → planilha, aba, serial` (a escola ativa pode ter mudado até a resposta). Na edição, buscar a linha pelo serial nessa planilha. Alternativa mais frágil: achar a foto no Drive pelos 6 caracteres do id no nome.
- Gravar só as colunas do padrão (não reescrever a linha). Reação na resposta para confirmar (emoji a definir) e outra para "padrão não entendido" ou "foto não encontrada".

## Decisões em aberto (do usuário)
- Tabela de emojis: qual emoji para cada campo e valor (ex.: um emoji por combinação STATUS/AVALIAÇÃO, como as cores da tarja: verde = Disponível/Bom, amarelo = Disponível/Desgaste natural, preto = Disponível/Mau uso, vermelho = Inservível/Mau uso, rosa = Inservível/Desgaste natural).
- Sugestão dada em 16/12 (não decidida): 🟢 Disponível/Bom · 🟡 Disponível/Desgaste natural · ⚫ Disponível/Mau uso · 🔴 Inservível/Mau uso · 🩷 Inservível/Desgaste natural.
- Quais campos entram: STATUS, AVALIAÇÃO, DESCRIÇÃO, OBSERVAÇÕES, AMBIENTE, HOSTNAME, ID interno, chamado, modelo (para corrigir ❓)?
- Prioridade quando legenda e tarja discordam (proposta: legenda vence).
- Foto duplicada (🔄) com legenda: altera a linha existente ou ignora?
- Quem pode alterar (qualquer membro do grupo?) e se a alteração fica anotada (ex.: em OBSERVAÇÕES).
- Vale para os 9 grupos ou só para alguns.

## Riscos
- Texto livre gera erro de interpretação: padrão precisa ser curto e fixo, com reação de erro clara.
- Alterar a linha errada se o serial estiver duplicado na planilha.
