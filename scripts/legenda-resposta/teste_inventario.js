// Testes locais do padrão e do código novo do Validador/Formato Planilha (sem n8n).
// Uso: node teste_inventario.js <dir com validador.js, formato.js e validador_antigo.js, formato_antigo.js>
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { lerPadrao } = require('./padrao.js');

const dir = process.argv[2];
const ler = (n) => fs.readFileSync(path.join(dir, n), 'utf8');

// roda o código de um nó Code com $() simulado
function rodar(codigo, nos) {
  const $ = (n) => {
    if (!(n in nos)) throw new Error('nó não executado: ' + n);
    return { first: () => ({ json: nos[n] }), isExecuted: true };
  };
  const $now = { setZone: () => ({ toFormat: () => '21/12/2026' }) };
  return new Function('$', '$now', codigo)($, $now)[0].json;
}

let ok = 0;
const t = (nome, fn) => { fn(); ok++; console.log('ok -', nome); };

// ===== padrão =====
t('exemplo do usuário 🟢🟢', () => { const r = lerPadrao('🟢🟢 Teste de legenda.'); assert.equal(r.status, 'Disponível'); assert.equal(r.avaliacao, 'Bom'); assert.equal(r.descricao, 'Teste de legenda.'); assert.equal(r.erro, null); });
t('todas as combinações válidas', () => {
  const S = { '🟢': 'Disponível', '🔴': 'Inservível' }, A = { '🟢': 'Bom', '🟡': 'Desgaste natural', '🔴': 'Mau uso' };
  for (const s in S) for (const a in A) { const r = lerPadrao(s + a + ' x'); assert.equal(r.status, S[s]); assert.equal(r.avaliacao, A[a]); }
});
t('uma bolinha só muda o status', () => { const r = lerPadrao('🔴 não liga'); assert.equal(r.status, 'Inservível'); assert.equal(r.avaliacao, null); assert.equal(r.descricao, 'não liga'); });
t('🟡 em 1º é erro', () => { const r = lerPadrao('🟡🟢 x'); assert.equal(r.erro, '🟡 não vale como status'); assert.equal(r.status, null); assert.equal(r.avaliacao, null); });
t('🟡 sozinha é erro', () => { const r = lerPadrao('🟡'); assert.ok(r.erro); });
t('três bolinhas é erro', () => { const r = lerPadrao('🟢🟢🔴 x'); assert.equal(r.erro, 'mais de duas cores'); assert.equal(r.status, null); });
t('bolinhas separadas por espaço', () => { const r = lerPadrao('🔴 🟡 bateria'); assert.equal(r.status, 'Inservível'); assert.equal(r.avaliacao, 'Desgaste natural'); });
t('seletor de variação', () => { const r = lerPadrao('🟢\uFE0F🔴\uFE0F teclado'); assert.equal(r.avaliacao, 'Mau uso'); assert.equal(r.descricao, 'teclado'); });
t('só texto: sem cor', () => { const r = lerPadrao('tela riscada'); assert.equal(r.tem_cor, false); assert.equal(r.status, null); assert.equal(r.descricao, 'tela riscada'); });
t('⚫ e 🩷 (formato antigo) viram cor desconhecida', () => { const r = lerPadrao('⚫ x'); assert.equal(r.outras_cores, '⚫'); assert.equal(r.status, null); assert.equal(lerPadrao('🩷').outras_cores, '🩷'); });
t('cor desconhecida sai do texto', () => { const r = lerPadrao('❤️ tela'); assert.equal(r.tem_cor, true); assert.equal(r.outras_cores, '❤'); assert.equal(r.descricao, 'tela'); });
t('dois-pontos depois das bolinhas', () => { const r = lerPadrao('🟢🟢: ok'); assert.equal(r.descricao, 'ok'); });
t('vazio e nulo', () => { assert.equal(lerPadrao('').tem_cor, false); assert.equal(lerPadrao(undefined).descricao, null); });
t('limite de 500', () => { assert.equal(lerPadrao('🟢 ' + 'a'.repeat(800)).descricao.length, 500); });
t('quebra de linha vira espaço', () => { assert.equal(lerPadrao('linha 1\nlinha 2').descricao, 'linha 1 linha 2'); });

// ===== Validador / Formato Planilha =====
const vNovo = ler('validador.js'), vVelho = ler('validador_antigo.js');
const fNovo = ler('formato.js'), fVelho = ler('formato_antigo.js');
const gemini = (o) => ({ content: { parts: [{ text: JSON.stringify(Object.assign({ serial: '0ANS9ABCDE12345', modelo_etiqueta: null, tarja_texto: null, tarja_cor_fundo: null, tarja_cor_texto: null }, o)) }] } });
const grupo = { name_group: 'IV - Teste', categoria: 'Notebook Sala de Aula', fabricante: 'SAMSUNG', modelo: 'Chromebook Samsung Go', tam_serial: '14,15,16', identificacao: 'grupo' };
const wh = (caption) => ({ body: { data: { key: { id: 'X' }, message: { imageMessage: caption === undefined ? { mimetype: 'image/jpeg' } : { mimetype: 'image/jpeg', caption } }, messageType: 'imageMessage' } } });
const nos = (gem, caption, modo = 'grupo', g = grupo) => ({ 'Buscar Grupo': g, Prompt: { modo }, 'Analisar imagem': gem, Webhook: wh(caption) });
const formato = (codigo, val, aba) => rodar(codigo, { Validador: val, 'Planilha Final': { cie: '99999', doc_id: 'D' } });
const NOVOS = ['legenda', 'legenda_cor', 'legenda_descricao', 'legenda_observacoes'];
const semNovos = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !NOVOS.includes(k)));

const casos = [
  ['sem tarja', gemini({})],
  ['tarja verde', gemini({ tarja_texto: 'OK', tarja_cor_fundo: 'verde', tarja_cor_texto: 'branco' })],
  ['tarja vermelha', gemini({ tarja_texto: 'TELA QUEBRADA', tarja_cor_fundo: 'vermelho', tarja_cor_texto: 'branco' })],
  ['tarja branca (fora do mapa)', gemini({ tarja_texto: 'X', tarja_cor_fundo: 'branco', tarja_cor_texto: 'branco' })],
  ['tarja sem texto', gemini({ tarja_cor_fundo: 'amarelo' })],
  ['serial curto', gemini({ serial: 'ABC' })],
  ['json inválido', { content: { parts: [{ text: 'não é json' }] } }]
];
for (const [nome, gem] of casos) {
  for (const cap of [undefined, '']) {
    t('regressão sem legenda: ' + nome + (cap === '' ? ' (legenda vazia)' : ''), () => {
      const a = rodar(vVelho, nos(gem, cap)), b = rodar(vNovo, nos(gem, cap));
      assert.deepEqual(semNovos(b), a);
      assert.deepEqual(formato(fNovo, b), formato(fVelho, a));
    });
  }
}
// regressão nos grupos novos
t('regressão serial-tablet', () => {
  const g = Object.assign({}, grupo, { identificacao: 'serial-tablet', tam_serial: '' });
  const gem = gemini({ serial: '4AC868K6A' });
  const a = rodar(vVelho, nos(gem, undefined, 'serial-tablet', g)), b = rodar(vNovo, nos(gem, undefined, 'serial-tablet', g));
  assert.deepEqual(semNovos(b), a);
});
t('regressão educatron', () => {
  const g = Object.assign({}, grupo, { identificacao: 'educatron', tam_serial: '' });
  const gem = gemini({ serial: 'TVSERIAL123456', dispositivo: 'TV', tarja_texto: 'SEM CONTROLE', tarja_cor_fundo: 'amarelo' });
  const a = rodar(vVelho, nos(gem, undefined, 'educatron', g)), b = rodar(vNovo, nos(gem, undefined, 'educatron', g));
  assert.deepEqual(semNovos(b), a);
  assert.deepEqual(formato(fNovo, b), formato(fVelho, a));
});

// legenda
const val = (cap, o = { tarja_texto: 'OK', tarja_cor_fundo: 'verde' }) => rodar(vNovo, nos(gemini(o), cap));
t('🟢🟢 Teste de legenda. → Disponível / Bom / descrição', () => {
  const b = val('🟢🟢 Teste de legenda.', { tarja_texto: 'TELA QUEBRADA', tarja_cor_fundo: 'vermelho' });
  assert.equal(b.status_do_equipamento, 'Disponível'); assert.equal(b.avaliacao_do_tecnico, 'Bom'); assert.equal(b.revisar, false);
  const f = formato(fNovo, b); assert.equal(f.descricao, 'Teste de legenda.'); assert.equal(f.observacoes, null);
});
t('🔴🟡 → Inservível / Desgaste natural', () => { const b = val('🔴🟡 não liga'); assert.equal(b.status_do_equipamento, 'Inservível'); assert.equal(b.avaliacao_do_tecnico, 'Desgaste natural'); });
t('só texto → Disponível / Mau uso, vence a tarja', () => {
  const b = val('tela riscada'); assert.equal(b.status_do_equipamento, 'Disponível'); assert.equal(b.avaliacao_do_tecnico, 'Mau uso'); assert.equal(b.revisar, false);
  assert.equal(formato(fNovo, b).descricao, 'tela riscada');
  const c = val('tela riscada', { tarja_texto: 'X', tarja_cor_fundo: 'vermelho' }); assert.equal(c.status_do_equipamento, 'Disponível'); assert.equal(c.avaliacao_do_tecnico, 'Mau uso');
});
t('só texto tira o aviso da tarja fora do mapa', () => { const b = val('obs', { tarja_texto: 'X', tarja_cor_fundo: 'branco' }); assert.equal(b.revisar, false); });
t('só pontuação/emoji não é texto: mantém tarja', () => { const b = val('👍', { tarja_texto: 'TELA', tarja_cor_fundo: 'vermelho' }); assert.equal(b.status_do_equipamento, 'Inservível'); });
t('uma bolinha: status da legenda, avaliação da tarja', () => {
  const b = val('🔴 sem bateria', { tarja_texto: 'OK', tarja_cor_fundo: 'verde' });
  assert.equal(b.status_do_equipamento, 'Inservível'); assert.equal(b.avaliacao_do_tecnico, 'Bom');
});
t('uma bolinha sem tarja: avaliação fica como sem tarja', () => {
  const a = rodar(vVelho, nos(gemini({}), undefined)); const b = val('🟢', {});
  assert.equal(b.status_do_equipamento, 'Disponível'); assert.equal(b.avaliacao_do_tecnico, a.avaliacao_do_tecnico);
});
t('uma bolinha mantém o aviso da tarja fora do mapa', () => { const b = val('🟢', { tarja_texto: 'X', tarja_cor_fundo: 'branco' }); assert.equal(b.revisar, true); });
t('duas bolinhas tiram o aviso da tarja fora do mapa', () => { const b = val('🟢🟢', { tarja_texto: 'X', tarja_cor_fundo: 'branco' }); assert.equal(b.revisar, false); });
t('🟡 em 1º → revisar, mantém tarja', () => {
  const b = val('🟡🟢 x'); assert.equal(b.revisar, true); assert.ok(b.motivo_revisao.includes('legenda_cores:🟡🟢'));
  assert.equal(b.status_do_equipamento, 'Disponível'); assert.equal(b.avaliacao_do_tecnico, 'Bom');
});
t('três bolinhas → revisar', () => { const b = val('🔴🔴🔴'); assert.equal(b.revisar, true); assert.equal(b.avaliacao_do_tecnico, 'Bom'); });
t('cor desconhecida → revisar, mantém tarja, texto vira descrição', () => {
  const b = val('❤️ tela riscada'); assert.equal(b.revisar, true); assert.ok(b.motivo_revisao.includes('legenda_cor_desconhecida:❤'));
  assert.equal(b.avaliacao_do_tecnico, 'Bom'); assert.equal(b.legenda_descricao, 'tela riscada');
  const c = val('🔴🔴 💗 ok'); assert.equal(c.status_do_equipamento, 'Inservível'); assert.ok(c.motivo_revisao.includes('legenda_cor_desconhecida:💗'));
});
t('formato antigo ⚫ → revisar', () => { const b = val('⚫ tela'); assert.equal(b.revisar, true); assert.ok(b.motivo_revisao.includes('legenda_cor_desconhecida:⚫')); });
t('legenda não salva serial ilegível', () => { assert.equal(rodar(vNovo, nos(gemini({ serial: 'NAO_LEGIVEL' }), '🟢🟢')).valido, false); });
t('educatron: texto vai para OBSERVAÇÕES, DESCRIÇÃO continua TV', () => {
  const g = Object.assign({}, grupo, { identificacao: 'educatron', tam_serial: '' });
  const b = rodar(vNovo, nos(gemini({ serial: 'TVSERIAL123456', dispositivo: 'TV', tarja_texto: 'X', tarja_cor_fundo: 'amarelo' }), '🔴🔴 sem imagem', 'educatron', g));
  const f = formato(fNovo, b); assert.equal(f.descricao, 'TV LG 75"'); assert.equal(f.observacoes, 'sem imagem'); assert.equal(f.status_do_equipamento, 'Inservível'); assert.equal(f.avaliacao_do_tecnico, 'Mau uso');
});
t('educatron só texto → Disponível / Mau uso, texto em OBSERVAÇÕES', () => {
  const g = Object.assign({}, grupo, { identificacao: 'educatron', tam_serial: '' });
  const b = rodar(vNovo, nos(gemini({ serial: 'TVSERIAL123456', dispositivo: 'TV' }), 'sem controle', 'educatron', g));
  const f = formato(fNovo, b); assert.equal(f.observacoes, 'sem controle'); assert.equal(f.avaliacao_do_tecnico, 'Mau uso');
});
t('legenda sem Webhook acessível não quebra', () => {
  const n = nos(gemini({}), undefined); n.Webhook = { body: {} };
  const b = rodar(vNovo, n); assert.equal(b.legenda, null);
});
console.log(ok + ' testes passaram');
