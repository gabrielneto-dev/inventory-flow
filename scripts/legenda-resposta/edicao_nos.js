// Código dos nós Code do workflow "IV - Edição por Resposta". O gerar_edicao.js monta o workflow com eles.
// Cada função recebe o código do padrão (padrao.js) colado no início, quando precisa.

// ---- Ler Resposta: só segue se a resposta tiver o padrão e citar uma mensagem (de preferência uma foto)
const LER_RESPOSTA = `
const e = $input.first().json;
const p = lerPadrao(e.texto);   // na resposta, texto sem bolinha é conversa: ignorado
if (!p.tem_cor || !e.citado_id || !e.msg_id) return [];
if (e.citado_imagem === false) return [];   // respondeu a um texto, não a uma foto
return [{ json: { ...e, padrao: p } }];
`;

// ---- Achar Foto: confere o registro da foto em "ure - log fotos"
const ACHAR_FOTO = `
const r = $input.first().json || {};
const COM_LINHA = ['✅', '👀', '❓', '🔄'];   // reações em que a foto tem linha na planilha
const nao = (motivo) => [{ json: { acao: 'reagir', emoji: '🤷', motivo } }];
if (!r.msg_id) return nao('foto não encontrada no registro');
const resp = (() => { try { return $('Ler Resposta').first().json; } catch (e) { return {}; } })();
// Depois que o Inventário termina, "grupo" no registro vira o NOME do grupo; só dá para comparar enquanto ainda é o id (…@g.us).
// O WhatsApp só deixa citar mensagem do mesmo chat, então isto é uma trava extra, não a principal.
const ehJid = (g) => /@g\\.us$/.test(String(g || ''));
if (ehJid(r.grupo) && ehJid(resp.grupo) && r.grupo !== resp.grupo) return nao('foto é de outro grupo');
if (r.status !== 'feito') return nao('foto ainda não terminou (' + (r.status || 'sem status') + ')');
if (!COM_LINHA.includes(r.emoji)) return nao('foto sem linha na planilha (' + (r.emoji || '?') + ')');
if (!r.doc_id || !r.serial || !r.aba) return nao('registro da foto incompleto');
return [{ json: { acao: 'ler', doc_id: r.doc_id, aba: r.aba, serial: r.serial, cie: r.cie || null, foto_emoji: r.emoji } }];
`;

// ---- Montar Edição: acha a linha do serial e monta a gravação só das colunas pedidas
const MONTAR_EDICAO = `
const h = $input.first().json;
const a = $('Achar Foto').first().json;
const p = $('Ler Resposta').first().json.padrao;
const reagir = (emoji, motivo, extra) => [{ json: Object.assign({ acao: 'reagir', emoji, motivo }, extra || {}) }];
if (h.error) return reagir('⚠️', 'leitura: ' + String(typeof h.error === 'string' ? h.error : (h.error.message || JSON.stringify(h.error))).slice(0, 150));
if (p.erro) return reagir('👀', 'cores inválidas na resposta (' + p.cores + ': ' + p.erro + '): nada alterado');
if (p.outras_cores) return reagir('👀', 'cor fora do padrão na resposta (' + p.outras_cores + '): nada alterado');
const tv = a.aba === 'TVs e Educatrons';
const COL = tv
  ? { serial: 'F', status: 'G', avaliacao: 'H', descricao: 'I', observacoes: 'O' }
  : { serial: 'H', status: 'J', avaliacao: 'K', descricao: 'L', observacoes: 'R' };
const PREFIXO = { serial: 'NUMERO DE SERIE', status: 'STATUS', avaliacao: 'AVALIA', descricao: 'DESCRI', observacoes: 'OBSERVA' };
const norm = (s) => String(s ?? '').trim().toUpperCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
const vr = h.valueRanges || [];
const cab = ((vr[0] && vr[0].values) || []).map(c => (c && c[0]) || '');
const letra = (L) => L.charCodeAt(0) - 65;
for (const k of Object.keys(COL)) {
  if (!norm(cab[letra(COL[k])]).startsWith(PREFIXO[k])) return reagir('⚠️', 'colunas da planilha mudaram (' + COL[k] + ': "' + String(cab[letra(COL[k])] || '') + '")');
}
const col = ((vr[1] && vr[1].values) || [])[0] || [];
const alvo = norm(a.serial);
const linhas = [];
col.forEach((x, i) => { if (i > 0 && norm(x) === alvo) linhas.push(i + 1); });
if (linhas.length === 0) return reagir('🤷', 'serial não está na planilha');
if (linhas.length > 1) return reagir('👀', 'serial repetido na planilha (linhas ' + linhas.join(', ') + '): nada alterado');
const linha = linhas[0];
const aba = "'" + a.aba.replace(/'/g, "''") + "'!";
const campos = {};
// 1ª bolinha = status, 2ª = avaliação; o texto vai para DESCRIÇÃO
// (TVs e Educatrons: DESCRIÇÃO diz se é TV ou CPU, então o texto vai para OBSERVAÇÕES, igual à legenda).
if (p.status) campos.status = p.status;
if (p.avaliacao) campos.avaliacao = p.avaliacao;
if (p.descricao) campos[tv ? 'observacoes' : 'descricao'] = p.descricao;
if (Object.keys(campos).length === 0) return reagir('👀', 'nada para alterar na resposta');
const data = Object.entries(campos).map(([k, v]) => ({ range: aba + COL[k] + linha, values: [[v]] }));
return [{ json: {
  acao: 'gravar',
  emoji: '✅',
  motivo: '',
  linha,
  campos,
  corpo: { valueInputOption: 'RAW', data }
} }];
`;

// ---- Conferir Gravação
const CONFERIR_GRAVACAO = `
const r = $input.first().json;
const m = $('Montar Edição').first().json;
if (r.error || !r.totalUpdatedCells) {
  const e = r.error ? (typeof r.error === 'string' ? r.error : (r.error.message || JSON.stringify(r.error))) : 'resposta sem células gravadas';
  return [{ json: { acao: 'reagir', emoji: '⚠️', motivo: 'gravação: ' + String(e).slice(0, 150), linha: m.linha, campos: m.campos } }];
}
return [{ json: { acao: 'feito', emoji: m.emoji, motivo: m.motivo, linha: m.linha, campos: m.campos, celulas: r.totalUpdatedCells } }];
`;

// ---- Conferir Linha: depois de gravar, a linha ainda é do mesmo serial?
// O Inventário insere cada foto nova na linha 2 e empurra as outras para baixo. Se uma foto entrou entre a leitura e a
// gravação, a linha calculada passou a ser de outro equipamento: desfaz com os valores lidos antes e pede para reenviar.
const CONFERIR_LINHA = `
const r = $input.first().json;
const g = $('Conferir Gravação').first().json;
const a = $('Achar Foto').first().json;
const h = $('Ler Planilha').first().json;
const norm = (s) => String(s ?? '').trim().toUpperCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
if (r.error) return [{ json: { ...g, acao: 'feito', motivo: [g.motivo, 'não deu para reler a linha depois de gravar'].filter(Boolean).join(' | ') } }];
const atual = norm(((r.values || [])[0] || [])[0]);
if (atual === norm(a.serial)) return [{ json: g }];
const vr = h.valueRanges || [];
const coluna = (i) => ((vr[i] && vr[i].values) || [])[0] || [];
const seriais = coluna(1);
const IDX = { status: 2, avaliacao: 3, descricao: 4, observacoes: 5 };
const antes = [];
seriais.forEach((x, i) => { if (i > 0 && atual && norm(x) === atual) antes.push(i); });
const base = 'a planilha mudou durante a edição (linha ' + g.linha + ' agora é ' + (atual || 'vazia') + ')';
if (antes.length !== 1) return [{ json: { acao: 'reagir', emoji: '⚠️', motivo: base + ': NÃO deu para desfazer, conferir a linha', linha: g.linha, campos: g.campos } }];
const tv = a.aba === 'TVs e Educatrons';
const COL = tv ? { status: 'G', avaliacao: 'H', descricao: 'I', observacoes: 'O' } : { status: 'J', avaliacao: 'K', descricao: 'L', observacoes: 'R' };
const aba = "'" + a.aba.replace(/'/g, "''") + "'!";
const data = Object.keys(g.campos || {}).map(k => ({ range: aba + COL[k] + g.linha, values: [[coluna(IDX[k])[antes[0]] ?? '']] }));
return [{ json: { acao: 'desfazer', motivo: base, linha: g.linha, campos: g.campos, corpo: { valueInputOption: 'RAW', data } } }];
`;

// ---- Depois de Desfazer
const DEPOIS_DESFAZER = `
const r = $input.first().json;
const d = $('Conferir Linha').first().json;
const ok = !r.error && !!r.totalUpdatedCells;
return [{ json: { acao: 'reagir', emoji: '⚠️', motivo: d.motivo + (ok ? ': desfeito, mande a resposta de novo' : ': FALHOU ao desfazer, conferir a linha'), linha: d.linha, campos: d.campos } }];
`;

// ---- Dados do Log
const DADOS_LOG = `
const tryGet = (f) => { try { return f(); } catch (e) { return null; } };
const e = $('Ler Resposta').first().json;
const ran = (n) => tryGet(() => $(n).isExecuted) === true;
const a = ran('Achar Foto') ? (tryGet(() => $('Achar Foto').first().json) || {}) : {};
const fim = tryGet(() => $('Resultado').first().json) || {};
const reacao = $input.first().json || {};
let motivo = String(fim.motivo || '');
if (reacao.error) motivo = (motivo ? motivo + ' | ' : '') + 'reação não enviada';
return [{ json: {
  msg_id: e.msg_id,
  foto_msg_id: e.citado_id,
  grupo: e.grupo,
  serial: a.serial || null,
  doc_id: a.doc_id || null,
  aba: a.aba || null,
  linha: fim.linha || null,
  campos: fim.campos ? JSON.stringify(fim.campos) : '',
  emoji: fim.emoji || '?',
  motivo: motivo.slice(0, 250),
  execucao: String($execution.id),
  criado_em: new Date().toISOString()
} }];
`;

module.exports = { LER_RESPOSTA, ACHAR_FOTO, MONTAR_EDICAO, CONFERIR_GRAVACAO, CONFERIR_LINHA, DEPOIS_DESFAZER, DADOS_LOG };
