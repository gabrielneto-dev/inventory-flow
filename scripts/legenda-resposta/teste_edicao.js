// Testes locais dos nós Code do "IV - Edição por Resposta" (sem n8n). Uso: node teste_edicao.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const N = require('./edicao_nos.js');
const padrao = fs.readFileSync(path.join(__dirname, 'padrao.js'), 'utf8').split('// ===== FIM DO PADRÃO =====')[0];

function rodar(codigo, entrada, nos = {}) {
  const $ = (n) => { if (!(n in nos)) throw new Error('nó não executado: ' + n); return { first: () => ({ json: nos[n] }), isExecuted: true }; };
  const $input = { first: () => ({ json: entrada }) };
  const out = new Function('$', '$input', '$execution', padrao + codigo)($, $input, { id: 1 });
  return out.map(i => i.json);
}
let ok = 0;
const t = (nome, fn) => { fn(); ok++; console.log('ok -', nome); };
const resp = (texto, extra) => Object.assign({ instance: 'I', grupo: 'G@g.us', msg_id: 'R1', participant: 'P', texto, citado_id: 'F1', citado_imagem: true }, extra || {});

// Ler Resposta
t('resposta sem padrão é ignorada', () => assert.equal(rodar(N.LER_RESPOSTA, resp('obrigado!')).length, 0));
t('resposta a texto é ignorada', () => assert.equal(rodar(N.LER_RESPOSTA, resp('🔴', { citado_imagem: false })).length, 0));
t('sem citado é ignorada', () => assert.equal(rodar(N.LER_RESPOSTA, resp('🔴', { citado_id: '' })).length, 0));
t('citado desconhecido (null) segue', () => assert.equal(rodar(N.LER_RESPOSTA, resp('🔴', { citado_imagem: null })).length, 1));
t('resposta com padrão segue', () => { const r = rodar(N.LER_RESPOSTA, resp('🔴🟡 sala 2'))[0]; assert.equal(r.padrao.status, 'Inservível'); assert.equal(r.padrao.avaliacao, 'Desgaste natural'); assert.equal(r.padrao.descricao, 'sala 2'); });
t('resposta só com texto é ignorada (não vira Disponível / Mau uso)', () => assert.equal(rodar(N.LER_RESPOSTA, resp('tela riscada')).length, 0));
t('resposta com cor desconhecida segue (para dar 👀)', () => assert.equal(rodar(N.LER_RESPOSTA, resp('⚫ x')).length, 1));

// Achar Foto
const foto = { msg_id: 'F1', status: 'feito', emoji: '✅', doc_id: 'D', aba: 'Equipamentos de Hardware', serial: 'ABC123' };
t('foto não registrada → 🤷', () => assert.equal(rodar(N.ACHAR_FOTO, {})[0].emoji, '🤷'));
t('foto na fila → 🤷', () => assert.equal(rodar(N.ACHAR_FOTO, Object.assign({}, foto, { status: 'na_fila' }))[0].emoji, '🤷'));
t('foto 📷 → 🤷', () => assert.equal(rodar(N.ACHAR_FOTO, Object.assign({}, foto, { emoji: '📷' }))[0].emoji, '🤷'));
t('foto 🔄 → ler', () => assert.equal(rodar(N.ACHAR_FOTO, Object.assign({}, foto, { emoji: '🔄' }))[0].acao, 'ler'));
t('foto de outro grupo → 🤷', () => assert.equal(rodar(N.ACHAR_FOTO, Object.assign({}, foto, { grupo: 'B@g.us' }), { 'Ler Resposta': { grupo: 'A@g.us' } })[0].emoji, '🤷'));
t('registro com NOME do grupo (depois do Inventário) → ler', () => assert.equal(rodar(N.ACHAR_FOTO, Object.assign({}, foto, { grupo: "IV - Notebook's" }), { 'Ler Resposta': { grupo: 'A@g.us' } })[0].acao, 'ler'));
t('foto do mesmo grupo → ler', () => assert.equal(rodar(N.ACHAR_FOTO, Object.assign({}, foto, { grupo: 'A@g.us' }), { 'Ler Resposta': { grupo: 'A@g.us' } })[0].acao, 'ler'));
t('foto ✅ → ler', () => { const r = rodar(N.ACHAR_FOTO, foto)[0]; assert.equal(r.acao, 'ler'); assert.equal(r.serial, 'ABC123'); });

// Montar Edição
const CAB_HW = ['CIE', 'URE', 'AMBIENTE', 'TIPO DE EQUIPAMENTO', 'FABRICANTE', 'MODELO', 'HOSTNAME', 'NÚMERO DE SÉRIE', 'ID', 'STATUS', 'AVALIAÇÃO TÉCNICA', 'DESCRIÇÃO', 'DATA ABERTURA', 'Nº CHAMADO', 'DATA VISITA', 'TÉCNICO', 'STATUS DA VISITA', 'OBSERVAÇÕES', '', '', ''];
const CAB_TV = ['CIE', 'URE', 'AMBIENTE', 'TIPO DE EQUIPAMENTO', 'MODELO', 'NÚMERO DE SÉRIE', 'STATUS', 'AVALIAÇÃO', 'DESCRIÇÃO', 'DATA', 'Nº', 'DATA VISITA', 'TÉCNICO', 'STATUS DA VISITA', 'OBSERVAÇÕES'];
const leitura = (cab, col) => ({ valueRanges: [{ values: cab.map(c => [c]) }, { values: [col] }] });
const ctx = (texto, aba = 'Equipamentos de Hardware') => ({
  'Achar Foto': { acao: 'ler', doc_id: 'D', aba, serial: 'abc123' },
  'Ler Resposta': { padrao: rodar(N.LER_RESPOSTA, resp(texto))[0].padrao }
});
t('edição hardware: status + avaliação + descrição', () => {
  const r = rodar(N.MONTAR_EDICAO, leitura(CAB_HW, ['NÚMERO DE SÉRIE', 'X1', 'ABC123', 'X2']), ctx('🔴🔴 tela quebrada'))[0];
  assert.equal(r.acao, 'gravar'); assert.equal(r.emoji, '✅'); assert.equal(r.linha, 3);
  assert.deepEqual(r.corpo.data, [
    { range: "'Equipamentos de Hardware'!J3", values: [['Inservível']] },
    { range: "'Equipamentos de Hardware'!K3", values: [['Mau uso']] },
    { range: "'Equipamentos de Hardware'!L3", values: [['tela quebrada']] }]);
  assert.equal(r.corpo.valueInputOption, 'RAW');
});
t('edição TV: texto vai para OBSERVAÇÕES', () => {
  const r = rodar(N.MONTAR_EDICAO, leitura(CAB_TV, ['NÚMERO DE SÉRIE', 'ABC123']), ctx('🟢🟢 sala 1', 'TVs e Educatrons'))[0];
  assert.deepEqual(r.corpo.data.map(d => d.range), ["'TVs e Educatrons'!G2", "'TVs e Educatrons'!H2", "'TVs e Educatrons'!O2"]);
  assert.equal(r.corpo.data[2].values[0][0], 'sala 1');
});
t('serial ausente → 🤷', () => assert.equal(rodar(N.MONTAR_EDICAO, leitura(CAB_HW, ['NÚMERO DE SÉRIE', 'X']), ctx('🔴'))[0].emoji, '🤷'));
t('serial repetido → 👀 sem gravar', () => { const r = rodar(N.MONTAR_EDICAO, leitura(CAB_HW, ['NÚMERO DE SÉRIE', 'ABC123', 'abc123 ']), ctx('🔴'))[0]; assert.equal(r.acao, 'reagir'); assert.equal(r.emoji, '👀'); });
t('cabeçalho mudou → ⚠️', () => { const c = CAB_HW.slice(); c[9] = 'FABRICANTE'; assert.equal(rodar(N.MONTAR_EDICAO, leitura(c, ['NÚMERO DE SÉRIE', 'ABC123']), ctx('🔴'))[0].emoji, '⚠️'); });
t('erro de leitura → ⚠️', () => assert.equal(rodar(N.MONTAR_EDICAO, { error: { message: '429' } }, ctx('🔴'))[0].emoji, '⚠️'));
t('uma bolinha só grava só o status', () => { const r = rodar(N.MONTAR_EDICAO, leitura(CAB_HW, ['NÚMERO DE SÉRIE', 'ABC123']), ctx('🔴'))[0]; assert.deepEqual(r.corpo.data.map(d => d.range), ["'Equipamentos de Hardware'!J2"]); assert.equal(r.emoji, '✅'); });
t('🟡 em 1º → 👀 sem gravar', () => { const r = rodar(N.MONTAR_EDICAO, leitura(CAB_HW, ['NÚMERO DE SÉRIE', 'ABC123']), ctx('🟡🟢 x'))[0]; assert.equal(r.acao, 'reagir'); assert.equal(r.emoji, '👀'); });
t('três bolinhas → 👀 sem gravar', () => { const r = rodar(N.MONTAR_EDICAO, leitura(CAB_HW, ['NÚMERO DE SÉRIE', 'ABC123']), ctx('🟢🟢🟢 x'))[0]; assert.equal(r.acao, 'reagir'); assert.equal(r.emoji, '👀'); });
t('cor desconhecida → 👀 sem gravar', () => { const r = rodar(N.MONTAR_EDICAO, leitura(CAB_HW, ['NÚMERO DE SÉRIE', 'ABC123']), ctx('🟢⚫ x'))[0]; assert.equal(r.acao, 'reagir'); assert.equal(r.emoji, '👀'); });
t('aspas simples no nome da aba', () => { const c = ctx('🔴'); c['Achar Foto'].aba = "Aba d'x"; c['Achar Foto'].aba = 'Equipamentos de Hardware'; assert.ok(rodar(N.MONTAR_EDICAO, leitura(CAB_HW, ['NÚMERO DE SÉRIE', 'ABC123']), c)[0].corpo); });

// Conferir Gravação
t('gravação ok', () => assert.equal(rodar(N.CONFERIR_GRAVACAO, { totalUpdatedCells: 2 }, { 'Montar Edição': { emoji: '✅', motivo: '', linha: 3, campos: {} } })[0].emoji, '✅'));
t('gravação com erro → ⚠️', () => assert.equal(rodar(N.CONFERIR_GRAVACAO, { error: { message: 'x' } }, { 'Montar Edição': { emoji: '✅', linha: 3, campos: {} } })[0].emoji, '⚠️'));
t('gravação sem células → ⚠️', () => assert.equal(rodar(N.CONFERIR_GRAVACAO, {}, { 'Montar Edição': { emoji: '✅', linha: 3, campos: {} } })[0].emoji, '⚠️'));

// Conferir Linha (corrida com foto nova inserida na linha 2)
const lido = { valueRanges: [ { values: [['h']] },
  { values: [['NÚMERO DE SÉRIE', 'NOVO1', 'X1', 'ABC123', 'X2']] },
  { values: [['STATUS', 'Disponível', 'Disponível', 'Inservível', 'Disponível']] },
  { values: [['AVALIAÇÃO', 'Bom', 'Bom', 'Mau uso', 'Bom']] },
  { values: [['DESCRIÇÃO', '', 'risco x1', '', '']] },
  { values: [['OBS']] } ] };
const gravado = { acao: 'feito', emoji: '✅', motivo: '', linha: 3, campos: { status: 'Inservível', descricao: 'tela' }, celulas: 2 };
const ctxL = { 'Conferir Gravação': gravado, 'Achar Foto': { aba: 'Equipamentos de Hardware', serial: 'abc123' }, 'Ler Planilha': lido };
t('linha conferida (mesmo serial) → feito', () => { const r = rodar(N.CONFERIR_LINHA, { values: [['ABC123']] }, ctxL)[0]; assert.equal(r.acao, 'feito'); assert.equal(r.emoji, '✅'); });
t('linha virou outro equipamento → desfaz com os valores antigos dele', () => {
  // leitura antiga: X1 estava na linha 3 (índice 2); agora a linha 3 mostra X1? não: com 1 inserção, linha 3 = equipamento que estava na 2 (NOVO1)
  const r = rodar(N.CONFERIR_LINHA, { values: [['NOVO1']] }, ctxL)[0];
  assert.equal(r.acao, 'desfazer');
  assert.deepEqual(r.corpo.data, [
    { range: "'Equipamentos de Hardware'!J3", values: [['Disponível']] },
    { range: "'Equipamentos de Hardware'!L3", values: [['']] }]);
});
t('linha virou outro e o antigo tinha descrição → restaura a descrição', () => {
  const r = rodar(N.CONFERIR_LINHA, { values: [['X1']] }, ctxL)[0];
  assert.equal(r.corpo.data[1].values[0][0], 'risco x1');
});
t('linha virou serial desconhecido → ⚠️ sem desfazer', () => { const r = rodar(N.CONFERIR_LINHA, { values: [['ZZZ']] }, ctxL)[0]; assert.equal(r.acao, 'reagir'); assert.equal(r.emoji, '⚠️'); });
t('releitura falhou → feito com aviso no motivo', () => { const r = rodar(N.CONFERIR_LINHA, { error: { message: 'x' } }, ctxL)[0]; assert.equal(r.acao, 'feito'); assert.ok(r.motivo.includes('reler')); });
t('depois de desfazer ok → ⚠️ "mande de novo"', () => {
  const r = rodar(N.DEPOIS_DESFAZER, { totalUpdatedCells: 2 }, { 'Conferir Linha': { motivo: 'mudou', linha: 3, campos: {} } })[0];
  assert.equal(r.emoji, '⚠️'); assert.ok(r.motivo.includes('mande a resposta de novo'));
});
t('depois de desfazer com erro → ⚠️ "FALHOU"', () => {
  const r = rodar(N.DEPOIS_DESFAZER, { error: { message: 'x' } }, { 'Conferir Linha': { motivo: 'mudou', linha: 3, campos: {} } })[0];
  assert.ok(r.motivo.includes('FALHOU'));
});
console.log(ok + ' testes passaram');
