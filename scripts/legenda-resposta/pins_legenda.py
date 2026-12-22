"""Gera pinData e a linha sintética da `ure - log fotos` para testar a LEGENDA no rascunho do IV - Inventário.

Uso: python3 -I pins_legenda.py <msg_id> <modo> <serial> <legenda|-> <tarja_cor|-> <tarja_texto|-> [saida_dir]
  modo: grupo | educatron    (educatron: o Gemini responde dispositivo TV)
  '-' = vazio. A gravação na planilha e as reações ficam fixadas (nada é gravado nem enviado).
Grupo e JID são falsos; a `mensagem` é inerte (sem mídia). Nada aqui é segredo.
"""
import datetime
import json
import os
import sys

MID, MODO, SERIAL = sys.argv[1], sys.argv[2], sys.argv[3]
LEG, COR, TXT = (None if a == "-" else a for a in sys.argv[4:7])
OUT = sys.argv[7] if len(sys.argv) > 7 else "."

now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
JID = "120363000000000000@g.us"
PART = "000000000000000@lid"
PLANILHA_TESTE = "1BmpqVCjd_iABg9SvY7D2QiCN7_RNwBWPKCRcL_KyaHA"

est = {k: {"value": v, "updatedAt": now} for k, v in
       (("cie_atual", "99999"), ("escola_atual", "TESTE CLAUDE"), ("inventario_atual", "1"))}
img = {"mimetype": "image/jpeg"}
if LEG is not None:
    img["caption"] = LEG
wh = {"body": {"event": "messages.upsert", "instance": "Número Teste", "server_url": "http://evolution-api:8080",
               "data": {"key": {"remoteJid": JID, "fromMe": False, "id": MID, "participant": PART},
                        "message": {"imageMessage": img}, "messageType": "imageMessage"}},
      "fila": {"msg_id": MID, "recebido_em": now, "tentativas": 0, "estado": est}}

GRUPOS = {
    "grupo": {"name_group": "IV - Chromebook Samsung Go (TESTE)", "categoria": "Notebook Sala de Aula",
              "fabricante": "SAMSUNG", "modelo": "Chromebook Samsung Go", "tam_serial": "14,15,16", "identificacao": "grupo"},
    "educatron": {"name_group": "IV - Educatron (TESTE)", "categoria": "", "fabricante": "", "modelo": "",
                  "tam_serial": "", "identificacao": "educatron"},
}
grupo = dict(GRUPOS[MODO], id_group=JID, id=9999)

PASTA_OK = {"files": [{"id": "PASTA-TESTE", "name": "INVENTÁRIO 1",
                       "mimeType": "application/vnd.google-apps.folder", "trashed": False}]}
PLANILHA_OK = {"files": [{"id": PLANILHA_TESTE, "name": "99999 - TESTE CLAUDE - INVENTÁRIO",
                          "mimeType": "application/vnd.google-apps.spreadsheet", "trashed": False}]}
leitura = {"serial": SERIAL, "modelo_etiqueta": None, "tarja_texto": TXT, "tarja_cor_fundo": COR, "tarja_cor_texto": None}
if MODO == "educatron":
    leitura["dispositivo"] = "TV"
gemini = {"content": {"parts": [{"text": json.dumps(leitura, ensure_ascii=False)}], "role": "model"},
          "finishReason": "STOP", "index": 0}
ler = {"majorDimension": "COLUMNS", "values": [["NÚMERO DE SÉRIE", "OUTRO0000000001"]]}

E = [{"json": {}}]
F = [{"json": {"files": []}}]
pins = {
    "Webhook": [{"json": wh}],
    "Buscar Grupo": [{"json": grupo}],
    "Buscar Estado": [{"json": {"name": k, "value": v["value"], "updatedAt": now}} for k, v in est.items()],
    "Baixar Foto": [{"json": {"base64": "AAAA", "mimetype": "image/jpeg"}}],
    "Analisar imagem": [{"json": gemini}],
    "Buscar Pasta Inventário": [{"json": PASTA_OK}],
    "Buscar Planilha da Escola": [{"json": PLANILHA_OK}],
    "Ler Seriais": [{"json": ler}],
    "Inserir na Planilha": [{"json": {"spreadsheetId": PLANILHA_TESTE, "replies": [{}, {}]}}],
    "Esperar Gemini": E, "Esperar Leitura": E, "Esperar Gravação": E, "Aguardar": E,
    "Enviar reaction": E, "Reagir Recebido": E, "Digitando": E, "Enviar Aviso": E, "Salvar Foto": E,
    "Criar Planilha da Base": E, "Conferir Cópias": F, "Apagar Duplicada": E,
    "Buscar IMAGENS": F, "Criar IMAGENS": E, "Reconferir IMAGENS": F,
    "Buscar DISPOSITIVOS": F, "Criar DISPOSITIVOS": E, "Reconferir DISPOSITIVOS": F,
}
row = {"msg_id": MID, "grupo": JID, "status": "processando", "tentativas": 0, "pego_em": now, "pego_por": "teste",
       "recebido_em": now, "estado": json.dumps(est, ensure_ascii=False), "emoji": "⏳",
       "mensagem": json.dumps({"instance": "Número Teste", "messageType": "imageMessage",
                               "key": {"remoteJid": JID, "fromMe": False, "id": MID, "participant": PART},
                               "message": {"imageMessage": {"mimetype": "image/jpeg"}}}, ensure_ascii=False)}

with open(os.path.join(OUT, f"pin_{MID}.json"), "w", encoding="utf-8") as fh:
    json.dump(pins, fh, ensure_ascii=False)
with open(os.path.join(OUT, f"row_{MID}.json"), "w", encoding="utf-8") as fh:
    json.dump(row, fh, ensure_ascii=False)
print(json.dumps(row, ensure_ascii=False))
