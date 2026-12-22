// Testes da lógica do alerta. Uso: node teste_alerta.js
const assert = require('assert');
const N = require('./alerta_nos.js');

function rodar(code, nos, agoraIso) {
  const $ = (nome) => {
    if (!(nome in nos)) throw new Error('nó não rodou: ' + nome);
    const itens = nos[nome];
    return { first: () => itens[0], all: () => itens };
  };
  const $now = { toUTC: () => ({ toISO: () => agoraIso }) };
  return new Function('$', '$now', code)($, $now);
}
const OK = [{ json: { id: 'x' } }];
const erro = (message, extra = {}) => [{ json: { error: { message, ...extra } } }];
const testes = (o = {}) => ({ 'Testar Drive': OK, 'Testar Sheets': OK, 'Testar Sheets Trigger': OK, 'Testar Gemini': OK, ...o });
const estado = (linhas) => ({ 'Buscar Estado': linhas.length ? linhas.map(j => ({ json: j })) : [{ json: {} }] });
const T0 = '2026-12-21T12:00:00.000Z', T1 = '2026-12-21T12:15:00.000Z', T7 = '2026-12-21T18:30:00.000Z';
let n = 0;
const caso = (nome, fn) => { fn(); n++; };

caso('tudo ok, sem estado: sem aviso, 4 linhas ok', () => {
  const r = rodar(N.AVALIAR, { ...testes(), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.texto, '');
  assert.strictEqual(r.linhas.length, 4);
  assert(r.linhas.every(l => l.estado === 'ok' && l.falhas === 0 && l.alertado === false));
});

caso('invalid_grant no Drive: avisa na 1ª falha', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('invalid_grant', { description: 'Token has been expired or revoked.' }) }), ...estado([]) }, T0)[0].json;
  assert(r.texto.includes('CREDENCIAL COM PROBLEMA') && r.texto.includes('Google Drive') && r.texto.includes('reconectada'));
  const d = r.linhas.find(l => l.credencial === 'drive');
  assert.strictEqual(d.estado, 'auth'); assert.strictEqual(d.alertado, true); assert.strictEqual(d.alertado_em, T0);
});

caso('erro de DNS: 1ª falha não avisa, 2ª avisa', () => {
  const dns = erro('The DNS server returned an error', { description: 'getaddrinfo EAI_AGAIN www.googleapis.com' });
  const r1 = rodar(N.AVALIAR, { ...testes({ 'Testar Sheets': dns }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r1.texto, '');
  const s = r1.linhas.find(l => l.credencial === 'sheets');
  assert.strictEqual(s.estado, 'rede'); assert.strictEqual(s.falhas, 1); assert.strictEqual(s.alertado, false);
  const r2 = rodar(N.AVALIAR, { ...testes({ 'Testar Sheets': dns }), ...estado([s]) }, T1)[0].json;
  assert(r2.texto.includes('Google Sheets') && r2.texto.includes('sem conexão') && r2.texto.includes('2 testes seguidos'));
});

caso('429 é temporário, não auth', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Gemini': erro('Request failed with status code 429', { httpCode: '429' }) }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.linhas.find(l => l.credencial === 'gemini').estado, 'temp');
  assert.strictEqual(r.texto, '');
});

caso('403 de cota (rateLimitExceeded) é temporário', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('403 - User Rate Limit Exceeded', { httpCode: '403' }) }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.linhas.find(l => l.credencial === 'drive').estado, 'temp');
});

caso('API key inválida do Gemini é auth', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Gemini': erro('400 - API key not valid. Please pass a valid API key.') }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.linhas.find(l => l.credencial === 'gemini').estado, 'auth');
  assert(r.texto.includes('Gemini'));
});

caso('já avisado há 15 min: não repete', () => {
  const ant = { credencial: 'drive', estado: 'auth', falhas: 1, alertado: true, alertado_em: T0 };
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('invalid_grant') }), ...estado([ant]) }, T1)[0].json;
  assert.strictEqual(r.texto, '');
  const d = r.linhas.find(l => l.credencial === 'drive');
  assert.strictEqual(d.falhas, 2); assert.strictEqual(d.alertado, true); assert.strictEqual(d.alertado_em, T0);
});

caso('já avisado há mais de 6 h: lembra de novo', () => {
  const ant = { credencial: 'drive', estado: 'auth', falhas: 25, alertado: true, alertado_em: T0 };
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('invalid_grant') }), ...estado([ant]) }, T7)[0].json;
  assert(r.texto.includes('Google Drive') && r.texto.includes('26 testes seguidos'));
  assert.strictEqual(r.linhas.find(l => l.credencial === 'drive').alertado_em, T7);
});

caso('voltou a funcionar depois de aviso: mensagem de volta, zera', () => {
  const ant = { credencial: 'gemini', estado: 'auth', falhas: 3, alertado: true, alertado_em: T0 };
  const r = rodar(N.AVALIAR, { ...testes(), ...estado([ant]) }, T1)[0].json;
  assert(r.texto.includes('VOLTOU A FUNCIONAR') && r.texto.includes('Gemini'));
  assert(!r.texto.includes('PROBLEMA'));
  const g = r.linhas.find(l => l.credencial === 'gemini');
  assert.strictEqual(g.falhas, 0); assert.strictEqual(g.alertado, false); assert.strictEqual(g.estado, 'ok');
});

caso('voltou sem ter avisado (1 falha de rede): sem mensagem', () => {
  const ant = { credencial: 'sheets', estado: 'rede', falhas: 1, alertado: false, alertado_em: null };
  const r = rodar(N.AVALIAR, { ...testes(), ...estado([ant]) }, T1)[0].json;
  assert.strictEqual(r.texto, '');
});

caso('duas com problema e uma voltando: uma mensagem só com as duas partes', () => {
  const ant = { credencial: 'sheets_trigger', estado: 'auth', falhas: 1, alertado: true, alertado_em: T0 };
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('invalid_grant'), 'Testar Gemini': erro('API key not valid') }), ...estado([ant]) }, T1)[0].json;
  assert(r.texto.includes('Google Drive') && r.texto.includes('Gemini') && r.texto.includes('VOLTOU') && r.texto.includes('gatilho'));
});

caso('alertado vindo como texto "true" da tabela', () => {
  const ant = { credencial: 'drive', estado: 'auth', falhas: 1, alertado: 'true', alertado_em: T0 };
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('invalid_grant') }), ...estado([ant]) }, T1)[0].json;
  assert.strictEqual(r.texto, '');
});

caso('resposta vazia conta como falha "outro"', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Sheets': [{ json: {} }] }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.linhas.find(l => l.credencial === 'sheets').estado, 'outro');
});

caso('erro desconhecido: avisa só na 2ª', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('404 - File not found') }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.texto, '');
  assert.strictEqual(r.linhas.find(l => l.credencial === 'drive').estado, 'outro');
});

// LINHAS
const avaliado = (linhas, texto) => ({ 'Avaliar': [{ json: { texto, linhas } }] });
const L = [
  { credencial: 'drive', estado: 'auth', falhas: 1, alertado: true, alertado_em: T1, detalhe: 'x', conferido_em: T1, ant_alertado: false, ant_alertado_em: null },
  { credencial: 'gemini', estado: 'ok', falhas: 0, alertado: false, alertado_em: T0, detalhe: '', conferido_em: T1, ant_alertado: true, ant_alertado_em: T0 }
];

caso('LINHAS: sem texto, passa direto e tira os campos ant_', () => {
  const r = rodar(N.LINHAS, avaliado([L[0]], ''), T1);
  assert.strictEqual(r.length, 1); assert.strictEqual(r[0].json.alertado, true);
  assert(!('ant_alertado' in r[0].json) && !('ant_alertado_em' in r[0].json));
});

caso('LINHAS: aviso enviado mantém alertado', () => {
  const r = rodar(N.LINHAS, { ...avaliado(L, 'msg'), 'Enviar Aviso': [{ json: { key: { id: 'abc' } } }] }, T1);
  assert.strictEqual(r[0].json.alertado, true); assert.strictEqual(r[1].json.alertado, false);
});

caso('LINHAS: aviso falhou volta ao alertado anterior (tenta de novo)', () => {
  const r = rodar(N.LINHAS, { ...avaliado(L, 'msg'), 'Enviar Aviso': [{ json: { error: { message: '401' } } }] }, T1);
  assert.strictEqual(r[0].json.alertado, false); assert.strictEqual(r[0].json.alertado_em, null);
  assert.strictEqual(r[1].json.alertado, true); assert.strictEqual(r[1].json.alertado_em, T0);
  assert.strictEqual(r[0].json.falhas, 1);
});

caso('LINHAS: nó de envio não rodou conta como falha', () => {
  const r = rodar(N.LINHAS, avaliado(L, 'msg'), T1);
  assert.strictEqual(r[0].json.alertado, false);
});

caso('formato real do n8n (AxiosError com status 400 e "503" no texto) não vira temporário', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('400 - "serial TSTB10503X"', { name: 'AxiosError', code: 'ERR_BAD_REQUEST', status: 400 }) }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.linhas.find(l => l.credencial === 'drive').estado, 'outro');
});

caso('AxiosError 401 é auth; 503 é temporário; 400 com API key inválida é auth', () => {
  const t = (e) => rodar(N.AVALIAR, { ...testes({ 'Testar Gemini': [{ json: { error: e } }] }), ...estado([]) }, T0)[0].json.linhas.find(l => l.credencial === 'gemini').estado;
  assert.strictEqual(t({ message: '401 - Unauthorized', status: 401 }), 'auth');
  assert.strictEqual(t({ message: '503 - Service Unavailable', status: 503 }), 'temp');
  assert.strictEqual(t({ message: '400 - API key not valid', status: 400 }), 'auth');
  assert.strictEqual(t({ message: '404 - not found', httpCode: '404' }), 'outro');
});

caso('erro de OAuth sem código HTTP (invalid_grant) é auth', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Sheets': erro('invalid_grant') }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.linhas.find(l => l.credencial === 'sheets').estado, 'auth');
});

caso('status em texto UNAUTHENTICATED com code 401 → auth', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('Request had invalid authentication credentials.', { status: 'UNAUTHENTICATED', code: 401 }) }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.linhas.find(l => l.credencial === 'drive').estado, 'auth');
});
caso('"Unable to sign without access token" → auth', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Sheets': erro('Unable to sign without access token') }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.linhas.find(l => l.credencial === 'sheets').estado, 'auth');
});
caso('403 Daily Limit Exceeded → temporário', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('403 - Daily Limit Exceeded', { status: 403 }) }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.linhas.find(l => l.credencial === 'drive').estado, 'temp');
});
caso('code de texto (ERR_BAD_REQUEST) não conta como código HTTP', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('getaddrinfo EAI_AGAIN', { code: 'EAI_AGAIN' }) }), ...estado([]) }, T0)[0].json;
  assert.strictEqual(r.linhas.find(l => l.credencial === 'drive').estado, 'rede');
});
caso('Buscar Estado com erro → não avisa nem grava', () => {
  const r = rodar(N.AVALIAR, { ...testes({ 'Testar Drive': erro('invalid_grant') }), 'Buscar Estado': [{ json: { error: { message: 'db' } } }] }, T0);
  assert.strictEqual(r.length, 0);
});
console.log(n + ' testes passaram');
