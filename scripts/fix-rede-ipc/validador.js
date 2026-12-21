const cfg = $('Buscar Grupo').first().json;
const modo = $('Prompt').first().json.modo;   // grupo | serial-notebook | serial-tablet | educatron
const REVISAR_SEM_TARJA = false;

const CORES_FUNDO = ['vermelho', 'verde', 'amarelo', 'rosa', 'preto', 'branco', 'outro'];
const CORES_TEXTO = ['vermelho', 'verde', 'amarelo', 'rosa', 'preto', 'branco', 'outro'];

const MAPA = {
  verde:    { status_do_equipamento: 'Disponível', avaliacao_do_tecnico: 'Bom' },
  amarelo:  { status_do_equipamento: 'Disponível', avaliacao_do_tecnico: 'Desgaste natural' },
  preto:    { status_do_equipamento: 'Disponível', avaliacao_do_tecnico: 'Mau uso' },
  vermelho: { status_do_equipamento: 'Inservível', avaliacao_do_tecnico: 'Mau uso' },
  rosa:     { status_do_equipamento: 'Inservível', avaliacao_do_tecnico: 'Desgaste natural' }
};

// ===== REGRAS DE SERIAL (grupos IV - Tablet's e IV - Notebook's) =====
// Base: 30 planilhas do inventário anterior (1.255 tablets, 2.598 notebooks), conferida em 16/12/2026.
// Só entra regra com acerto >= 75% contra o cadastro dos técnicos e MAIS DE 10 casos (decisão do usuário, 16/12/2026: saíram 4AK, 0A2 e T6). Serial sem regra = ❓ (grava sem categoria/fabricante/modelo).
// acerto = % dos seriais com esse padrão que estavam cadastrados com esse modelo.
const REGRAS = {
  'serial-tablet': [
    { re: /^4AL0[A-Z0-9]{5}$/,      cat: 'Tablet', fab: 'POSITIVO', mod: 'T2070',  acerto: 1.00, n: 66 },
    { re: /^4AL[1-9][A-Z0-9]{5}$/,  cat: 'Tablet', fab: 'POSITIVO', mod: 'T2072',  acerto: 1.00, n: 784 },
    { re: /^4A[CD][A-Z0-9]{6}$/,    cat: 'Tablet', fab: 'POSITIVO', mod: 'T2040',  acerto: 1.00, n: 304 },
    { re: /^R[89][A-Z0-9]{9}$/,     cat: 'Tablet', fab: 'SAMSUNG',  mod: 'TAB A9', acerto: 0.89, n: 37 }
  ],
  'serial-notebook': [
    { re: /^4A[B9][A-Z0-9]{6}$/,     cat: 'Notebook Sala de Aula',       fab: 'POSITIVO',   mod: 'N1110 (64 GB)',        acerto: 0.91, n: 511 },
    { re: /^4AJ[A-Z0-9]{6}$/,        cat: 'Notebook Sala de Aula',       fab: 'POSITIVO',   mod: 'N1210 (128 GB)',       acerto: 0.87, n: 173 },
    { re: /^1PC[A-Z0-9]{12}$/,       cat: 'Notebook Sala de Aula',       fab: 'MULTILASER', mod: 'M11W PRO CL (64 GB)',  acerto: 0.97, n: 485 },
    { re: /^09X09[A-Z0-9]{9,11}$/,   cat: 'Notebook Sala de Aula',       fab: 'SAMSUNG',    mod: 'Chromebook Samsung 4', acerto: 0.95, n: 375 },
    { re: /^0ANS9[A-Z0-9]{9,11}$/,   cat: 'Notebook Sala de Aula',       fab: 'SAMSUNG',    mod: 'Chromebook Samsung Go', acerto: 0.85, n: 267 },
    { re: /^5A5(3|47)[A-Z0-9]{4,5}$/, cat: 'Notebook Avançado',          fab: 'POSITIVO',   mod: 'N8440',                acerto: 0.90, n: 106 },
    { re: /^5A58[A-Z0-9]{5}$/,       cat: 'Notebook Multiplica',         fab: 'POSITIVO',   mod: 'N6440',                acerto: 1.00, n: 14 },
    { re: /^PE0[A-Z0-9]{5}$/,        cat: 'Notebook Avançado',           fab: 'LENOVO',     mod: 'THINKPAD L14',         acerto: 1.00, n: 23 },
    { re: /^[0-9]{14,15}$/,          cat: 'Notebook Básico Educacional', fab: 'MULTILASER', mod: 'ULTRABOOK UL150',      acerto: 0.95, n: 127 }
  ]
};
const DESCRICAO_EDUCATRON = { TV: 'TV LG 75"', CPU: 'CPU' };

// ===== REGRAS PELO MODELO DA ETIQUETA (só IV - Notebook's, quando o serial não casa com nenhuma regra) =====
// Acerto pelo cadastro da base: N1110 → 64 GB em 88% (544 de 617); M11W → 64 GB em 94% (637 de 674); demais modelos têm uma opção só.
// MOTION (Positivo Motion, notebook comercial): decisão do usuário em 16/12/2026 → Notebook Legado / POSITIVO / OUTRO.
const MODELOS_ETIQUETA = [
  { re: /N1110/,                 cat: 'Notebook Sala de Aula',       fab: 'POSITIVO',   mod: 'N1110 (64 GB)' },
  { re: /N1210/,                 cat: 'Notebook Sala de Aula',       fab: 'POSITIVO',   mod: 'N1210 (128 GB)' },
  { re: /M11W/,                  cat: 'Notebook Sala de Aula',       fab: 'MULTILASER', mod: 'M11W PRO CL (64 GB)' },
  { re: /N8440/,                 cat: 'Notebook Avançado',           fab: 'POSITIVO',   mod: 'N8440' },
  { re: /N6440/,                 cat: 'Notebook Multiplica',         fab: 'POSITIVO',   mod: 'N6440' },
  { re: /THINKPAD.*L14|\bL14\b/,  cat: 'Notebook Avançado',           fab: 'LENOVO',     mod: 'THINKPAD L14' },
  { re: /UL150/,                 cat: 'Notebook Básico Educacional', fab: 'MULTILASER', mod: 'ULTRABOOK UL150' },
  { re: /MOTION/,                cat: 'Notebook Legado',             fab: 'POSITIVO',   mod: 'OUTRO' }
];

// ===== PARSE DA RESPOSTA DO GEMINI =====
// o JSON pode vir dividido em várias partes de texto: junta todas (ignora partes só com thoughtSignature)
const parts = $('Analisar imagem').first().json.content?.parts ?? [];
const raw = parts
  .filter(p => typeof p.text === 'string')
  .map(p => p.text)
  .join('')
  .replace(/```json|```/g, '')
  .trim();

let d = null;
try { d = JSON.parse(raw); } catch (e) {}

const norm = (s) => (s === null || s === undefined)
  ? null
  : s.toString().trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const normCor = (v, lista) => {
  const c = norm(v);
  if (c === null || c === '' || c === 'null') return null;
  return lista.includes(c) ? c : 'outro';
};

// ===== SERIAL: legibilidade e tamanho =====
// grupos antigos: tam_serial vem do grupo (ex.: "14,15,16"). Grupos novos: só exige 6 a 20 caracteres; o modelo vem da regra.
const tamanhos = modo === 'grupo' ? String(cfg.tam_serial ?? '').split(',').map(s => Number(s.trim())).filter(Boolean) : [];
let sn = (d?.serial ?? '').toString().toUpperCase().replace(/[^A-Z0-9]/g, '');
// O Gemini às vezes lê o "1" inicial do serial Multilaser (1PC + 12) como "I" (21/12/2026: IPC236N10100448 → ❓).
// Com 15 caracteres e o resto igual ao padrão 1PC, troca o I por 1. A troca fica registrada em serial_corrigido.
const serial_corrigido = /^IPC[A-Z0-9]{12}$/.test(sn);
if (serial_corrigido) sn = '1' + sn.slice(1);
const legivel = sn !== '' && !sn.includes('NAOLEGIVEL');
// Educatron: o serial da TV pode ser longo (ex.: 23 caracteres na TV 75" de 16/12/2026). Demais grupos novos: 6 a 20.
const TAM_MAX = modo === 'educatron' ? 30 : 20;
const tamanhoOk = tamanhos.length === 0 ? (sn.length >= 6 && sn.length <= TAM_MAX) : tamanhos.includes(sn.length);
const valido = legivel && tamanhoOk;

// ===== IDENTIFICAÇÃO DO EQUIPAMENTO =====
let aba = 'Equipamentos de Hardware';
let categoria = null, fabricante = null, modelo = null, dispositivo = null, descricao_equip = null, regra = null;
let identificado = false;
if (modo === 'grupo') {
  categoria = cfg.categoria; fabricante = cfg.fabricante; modelo = cfg.modelo; identificado = true;
} else if (REGRAS[modo]) {
  const r = REGRAS[modo].find(x => x.re.test(sn));
  if (r) { categoria = r.cat; fabricante = r.fab; modelo = r.mod; regra = r.re.source; identificado = true; }
  else if (modo === 'serial-notebook' && valido) {
    const texto = String(d?.modelo_etiqueta ?? '').toUpperCase();
    const m = texto ? MODELOS_ETIQUETA.find(x => x.re.test(texto)) : null;
    if (m) { categoria = m.cat; fabricante = m.fab; modelo = m.mod; regra = 'modelo:' + m.re.source; identificado = true; }
  }
} else if (modo === 'educatron') {
  aba = 'TVs e Educatrons';
  const disp = String(d?.dispositivo ?? '').trim().toUpperCase();
  dispositivo = DESCRICAO_EDUCATRON[disp] ? disp : null;
  descricao_equip = dispositivo ? DESCRICAO_EDUCATRON[dispositivo] : null;
  categoria = 'Educatron'; modelo = 'OUTRO';          // TIPO DE EQUIPAMENTO e MODELO da aba "TVs e Educatrons"
  identificado = dispositivo !== null;
}
// ❓ (não identificado): a linha vai sem nenhuma informação de equipamento (decisão do usuário, 16/12/2026).
// Educatron sem TV/CPU também fica sem TIPO, MODELO e DESCRIÇÃO; o técnico completa olhando a foto (link no nº de série).
if (!identificado) { categoria = null; fabricante = null; modelo = null; descricao_equip = null; }
// modo desconhecido (erro na aba Grupos): identificado = false → ❓

// ===== TARJA =====
let tarja_texto = d?.tarja_texto ?? null;
if (tarja_texto !== null) {
  tarja_texto = tarja_texto.toString().trim();
  if (tarja_texto === '' || tarja_texto.toLowerCase() === 'null') tarja_texto = null;
}
// Grupos novos: título de tela do aparelho não é tarja (o Gemini leu o cabeçalho verde "Sobre o aplicativo" como tarja em 16/12/2026).
const TITULO_DE_TELA = /^(sobre o (aplicativo|tablet|dispositivo|telefone)|configura[cç][oõ]es|status|informa[cç][oõ]es do (tablet|dispositivo))$/i;
let tarja_tela = false;
if (modo !== 'grupo' && tarja_texto !== null && TITULO_DE_TELA.test(tarja_texto)) { tarja_texto = null; tarja_tela = true; }
const tarja_cor_fundo = tarja_tela ? null : normCor(d?.tarja_cor_fundo, CORES_FUNDO);
const tarja_cor_texto = tarja_tela ? null : normCor(d?.tarja_cor_texto, CORES_TEXTO);

const fundoMapeado = MAPA[tarja_cor_fundo] ? tarja_cor_fundo : null;
const textoMapeado = MAPA[tarja_cor_texto] ? tarja_cor_texto : null;
const tarja_cor = fundoMapeado ?? textoMapeado ?? tarja_cor_fundo ?? tarja_cor_texto;
const tarja_cor_origem = fundoMapeado ? 'fundo' : (textoMapeado ? 'texto' : null);
const tarja_inconsistente = (tarja_texto === null) !== (tarja_cor === null);
// Sem tarja: assume Disponível / Bom. Com tarja fora do mapa (branco/outro), continua null e vai para revisão.
const SEM_TARJA = { status_do_equipamento: 'Disponível', avaliacao_do_tecnico: 'Bom' };
const st = MAPA[tarja_cor] ?? (tarja_cor === null ? SEM_TARJA : { status_do_equipamento: null, avaliacao_do_tecnico: null });

// ===== REVISÃO =====
const motivos = [];
if (d === null) motivos.push('json_invalido');
if (!legivel) motivos.push('serial_ilegivel');
else if (!tamanhoOk) motivos.push('serial_tamanho:' + sn.length);
if (tarja_inconsistente) motivos.push('tarja_inconsistente');
if (tarja_cor !== null && !MAPA[tarja_cor]) motivos.push('cor_fora_do_mapa:' + tarja_cor);
if (fundoMapeado && textoMapeado && fundoMapeado !== textoMapeado && textoMapeado !== 'preto') motivos.push('conflito_cor:' + textoMapeado + '/' + fundoMapeado);
if (REVISAR_SEM_TARJA && tarja_texto === null && tarja_cor === null) motivos.push('sem_tarja');
if (valido && !identificado) motivos.push(modo === 'educatron' ? 'educatron_sem_tipo' : 'serial_sem_regra');

return [{ json: {
  parse_ok: d !== null,
  grupo: cfg.name_group,
  modo,
  aba,
  sn,
  serial_corrigido,
  valido,
  identificado,
  categoria,
  fabricante,
  modelo,
  regra,
  modelo_etiqueta: d?.modelo_etiqueta ?? null,
  dispositivo,
  descricao_equip,
  tarja_texto,
  tarja_cor_fundo,
  tarja_cor_texto,
  tarja_cor,
  tarja_cor_origem,
  tarja_inconsistente,
  status_do_equipamento: st.status_do_equipamento,
  avaliacao_do_tecnico: st.avaliacao_do_tecnico,
  revisar: motivos.length > 0,
  motivo_revisao: motivos.join(', ')
}}];
