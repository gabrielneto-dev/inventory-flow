import json,sys,datetime
# uso: pins3.py <msg_id> <tentativas> <teste_modo> <ler: NOVO|DUP> [serial]
mid=sys.argv[1]; tent=int(sys.argv[2]); modo=sys.argv[3]; ler=sys.argv[4]; serial=sys.argv[5] if len(sys.argv)>5 else 'TSTCLAUDE'+mid[-4:]+'00'
now=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
JID="120363000000000000@g.us"; PART="000000000000000@lid"
est={"cie_atual":{"value":"99999","updatedAt":now},"escola_atual":{"value":"TESTE CLAUDE","updatedAt":now},"inventario_atual":{"value":"1","updatedAt":now}}
wh={"body":{"event":"messages.upsert","instance":"Número Teste","server_url":"http://evolution-api:8080",
  "data":{"key":{"remoteJid":JID,"fromMe":False,"id":mid,"participant":PART},"message":{"imageMessage":{"mimetype":"image/jpeg"}},"messageType":"imageMessage"}},
  "fila":{"msg_id":mid,"recebido_em":now,"tentativas":tent,"estado":est},"teste_modo":modo,"teste_serial":serial}
LER={"NOVO":{"majorDimension":"COLUMNS","values":[["NÚMERO DE SÉRIE","OUTRO0000000001"]]},
     "DUP":{"majorDimension":"COLUMNS","values":[["NÚMERO DE SÉRIE","OUTRO0000000001",serial]]}}[ler]
E=[{"json":{}}]; F=[{"json":{"files":[]}}]
p={"Webhook":[{"json":wh}],
 "Buscar Grupo":[{"json":{"name_group":"IV - Chromebook Samsung Go (TESTE)","id_group":JID,"categoria":"Notebook Sala de Aula","fabricante":"SAMSUNG","modelo":"Chromebook Samsung Go","tam_serial":"14,15,16","identificacao":"grupo","id":9999}}],
 "Buscar Estado":[{"json":{"name":k,"value":v["value"],"updatedAt":now}} for k,v in est.items()],
 "Baixar Foto":[{"json":{"base64":"AAAA","mimetype":"image/jpeg"}}],
 "Buscar Pasta Inventário":[{"json":{"files":[{"id":"PASTA-TESTE","name":"INVENTÁRIO 1","mimeType":"application/vnd.google-apps.folder","trashed":False}]}}],
 "Buscar Planilha da Escola":[{"json":{"files":[{"id":"1BmpqVCjd_iABg9SvY7D2QiCN7_RNwBWPKCRcL_KyaHA","name":"99999 - TESTE CLAUDE - INVENTÁRIO","mimeType":"application/vnd.google-apps.spreadsheet","trashed":False}]}}],
 "Ler Seriais":[{"json":LER}],
 "Esperar Gemini":E,"Esperar Leitura":E,"Esperar Gravação":E,"Aguardar":E,
 "Enviar reaction":E,"Reagir Recebido":E,"Digitando":E,"Enviar Aviso":E,"Salvar Foto":E,
 "Criar Planilha da Base":E,"Conferir Cópias":F,"Apagar Duplicada":E,"Buscar IMAGENS":F,"Criar IMAGENS":E,"Reconferir IMAGENS":F,"Buscar DISPOSITIVOS":F,"Criar DISPOSITIVOS":E,"Reconferir DISPOSITIVOS":F}
row={"msg_id":mid,"grupo":JID,"status":"processando","tentativas":tent,"pego_em":now,"pego_por":"teste","recebido_em":now,"estado":json.dumps(est,ensure_ascii=False),"emoji":"⏳",
 "mensagem":json.dumps({"instance":"Número Teste","messageType":"imageMessage","key":{"remoteJid":JID,"fromMe":False,"id":mid,"participant":PART},"message":{"imageMessage":{"mimetype":"image/jpeg"}}},ensure_ascii=False)}
json.dump(p,open(f'pin_{mid}.json','w'),ensure_ascii=False)
json.dump(row,open(f'row_{mid}.json','w'),ensure_ascii=False)
print(json.dumps(row,ensure_ascii=False)); print(json.dumps(p,ensure_ascii=False))
