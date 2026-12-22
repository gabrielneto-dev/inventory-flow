"""Gera o código novo do Validador e do Formato Planilha (IV - Inventário) com a legenda da foto.

Uso: python3 -I gerar_codigo.py <inventario.json> <saida_dir>
Lê o código atual dos dois nós no JSON do workflow, aplica as trocas abaixo (cada uma precisa casar uma vez só)
e grava validador.js e formato.js em saida_dir. Nada aqui é segredo.
"""
import json
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
wf = json.load(open(sys.argv[1], encoding="utf-8"))
out = sys.argv[2]
code = {n["name"]: n["parameters"].get("jsCode") for n in wf["nodes"]}

padrao = open(os.path.join(AQUI, "padrao.js"), encoding="utf-8").read()
padrao = padrao.split("// ===== FIM DO PADRÃO =====")[0] + "// ===== FIM DO PADRÃO =====\n\n"


def trocar(texto, velho, novo):
    n = texto.count(velho)
    if n != 1:
        raise SystemExit(f"esperava 1 ocorrência, achei {n}: {velho[:60]!r}")
    return texto.replace(velho, novo)


v = code["Validador"]
v = padrao + v

v = trocar(v, "const st = MAPA[tarja_cor] ?? (tarja_cor === null ? SEM_TARJA : { status_do_equipamento: null, avaliacao_do_tecnico: null });\n",
"""const stTarja = MAPA[tarja_cor] ?? (tarja_cor === null ? SEM_TARJA : { status_do_equipamento: null, avaliacao_do_tecnico: null });

// ===== LEGENDA DA FOTO (padrão de bolinhas, lido aqui no código, sem o Gemini) =====
// 1ª bolinha = status, 2ª = avaliação, o resto = descrição. A legenda vence a tarja em cada campo que preencher.
// Legenda só com texto (sem bolinha): padrão Disponível / Mau uso.
const legenda = (() => { try { return String($('Webhook').first().json.body?.data?.message?.imageMessage?.caption ?? '').trim(); } catch (e) { return ''; } })();
const lg = lerPadrao(legenda);
const lgSoTexto = !lg.tem_cor && /[\\p{L}\\p{N}]/u.test(lg.descricao || '');
const lgStatus = lg.status ?? (lgSoTexto ? 'Disponível' : null);
const lgAvaliacao = lg.avaliacao ?? (lgSoTexto ? 'Mau uso' : null);
const lgDefiniuTudo = !!(lgStatus && lgAvaliacao);
const st = {
  status_do_equipamento: lgStatus ?? stTarja.status_do_equipamento,
  avaliacao_do_tecnico: lgAvaliacao ?? stTarja.avaliacao_do_tecnico
};
""")

v = trocar(v, """if (tarja_inconsistente) motivos.push('tarja_inconsistente');
if (tarja_cor !== null && !MAPA[tarja_cor]) motivos.push('cor_fora_do_mapa:' + tarja_cor);
if (fundoMapeado && textoMapeado && fundoMapeado !== textoMapeado && textoMapeado !== 'preto') motivos.push('conflito_cor:' + textoMapeado + '/' + fundoMapeado);
""", """if (!lgDefiniuTudo) {
  if (tarja_inconsistente) motivos.push('tarja_inconsistente');
  if (tarja_cor !== null && !MAPA[tarja_cor]) motivos.push('cor_fora_do_mapa:' + tarja_cor);
  if (fundoMapeado && textoMapeado && fundoMapeado !== textoMapeado && textoMapeado !== 'preto') motivos.push('conflito_cor:' + textoMapeado + '/' + fundoMapeado);
}
if (lg.erro) motivos.push('legenda_cores:' + lg.cores);
if (lg.outras_cores) motivos.push('legenda_cor_desconhecida:' + lg.outras_cores);
""")

v = trocar(v, """  revisar: motivos.length > 0,
""", """  legenda: legenda || null,
  legenda_cor: lg.cores || null,
  legenda_descricao: lg.descricao,
  legenda_observacoes: null,
  revisar: motivos.length > 0,
""")

# O norm() antigo tem os acentos combinantes literais na regex; vira escape (mesmo efeito) para colar sem erro.
v = trocar(v, "replace(/[\u0300-\u036f]/g, '')", "replace(/[\\u0300-\\u036f]/g, '')")

f = code["Formato Planilha"]
f = trocar(f, """    // Educatron: DESCRIÇÃO diz se é a CPU ou a TV; o texto da tarja vai para OBSERVAÇÕES.
    descricao: educatron ? data.descricao_equip : data.tarja_texto,
""", """    // Educatron: DESCRIÇÃO diz se é a CPU ou a TV; o texto da tarja vai para OBSERVAÇÕES.
    // Legenda da foto: o texto depois das bolinhas → DESCRIÇÃO, e vence a tarja. No Educatron, vai para OBSERVAÇÕES.
    descricao: educatron ? data.descricao_equip : (data.legenda_descricao ?? data.tarja_texto),
""")
f = trocar(f, """    observacoes: educatron ? data.tarja_texto : null
""", """    observacoes: educatron
      ? ([data.legenda_descricao, data.legenda_observacoes].filter(Boolean).join(' | ') || data.tarja_texto)
      : (data.legenda_observacoes ?? null)
""")

open(os.path.join(out, "validador.js"), "w", encoding="utf-8").write(v)
open(os.path.join(out, "formato.js"), "w", encoding="utf-8").write(f)
print("ok", len(v), len(f))
