// Código dos nós Code do workflow "IV - Alerta de Credenciais".
// Cada string vira o jsCode de um nó. teste_alerta.js roda estas strings com $ simulado.

// Credenciais conferidas. "no" é o nome do nó HTTP que testa cada uma.
const CREDENCIAIS = `const CREDENCIAIS = [
  { chave: 'drive', nome: 'Google Drive', no: 'Testar Drive' },
  { chave: 'sheets', nome: 'Google Sheets', no: 'Testar Sheets' },
  { chave: 'sheets_trigger', nome: 'Google Sheets (gatilho)', no: 'Testar Sheets Trigger' },
  { chave: 'gemini', nome: 'Gemini (leitura das fotos)', no: 'Testar Gemini' }
];
`;

// Avaliar: junta o resultado dos testes com o estado salvo e decide o aviso.
const AVALIAR = CREDENCIAIS + `
const SEIS_HORAS = 6 * 60 * 60 * 1000;
const LIMITE = { auth: 1, rede: 2, temp: 2, outro: 2 };   // falhas seguidas até avisar
const DESCRICAO = {
  auth: 'acesso recusado: a credencial precisa ser reconectada no n8n',
  rede: 'sem conexão com o Google',
  temp: 'o Google está recusando por limite ou instabilidade',
  outro: 'erro inesperado ao testar'
};

function classificar(erro) {
  const t = [erro?.message, erro?.description, erro?.code, erro?.status]
    .filter(v => v !== undefined && v !== null).map(String).join(' ');
  const TEMP = /rate.?limit|limit exceeded|quota|RESOURCE_EXHAUSTED|backendError|UNAVAILABLE/i;
  const AUTH = /UNAUTHENTICATED|invalid authentication|access token|invalid_grant|invalid_client|unauthori[sz]ed|expired or revoked|token.*(expired|revoked)|API key not valid|API_KEY_INVALID|PERMISSION_DENIED|authorization failed|check your credentials|credentials? (are|is) (not valid|invalid)/i;
  // O nó HTTP do n8n devolve o código em status (AxiosError) ou httpCode (NodeApiError). Ele vale mais que o texto.
  // status pode vir em texto ("UNAUTHENTICATED", formato da API do Google): aí vale o código numérico de outro campo (code, httpCode).
  const num = (v) => { const n = Number(v); return Number.isInteger(n) && n >= 100 && n <= 599 ? n : 0; };
  const http = num(erro?.status) || num(erro?.httpCode) || num(erro?.statusCode) || num(erro?.code);
  if (http) {
    if (http === 429 || http >= 500) return 'temp';
    if (http === 401) return 'auth';
    if (http === 403) return TEMP.test(t) ? 'temp' : 'auth';
    return AUTH.test(t) ? 'auth' : 'outro';
  }
  if (/EAI_AGAIN|ENOTFOUND|ETIMEDOUT|ECONNRESET|ECONNREFUSED|ECONNABORTED|getaddrinfo|DNS|timeout|timed out|socket hang up|network/i.test(t)) return 'rede';
  if (TEMP.test(t)) return 'temp';
  if (AUTH.test(t)) return 'auth';
  return 'outro';
}

function resultado(no) {
  let j;
  try { j = $(no).first().json; } catch (e) { return { ok: false, tipo: 'outro', detalhe: 'teste não rodou' }; }
  if (j && j.error) return { ok: false, tipo: classificar(j.error), detalhe: String(j.error.message ?? j.error.description ?? 'erro').slice(0, 200) };
  if (!j || Object.keys(j).length === 0) return { ok: false, tipo: 'outro', detalhe: 'resposta vazia' };
  return { ok: true, tipo: 'ok', detalhe: '' };
}

// Sem o estado salvo não dá para saber o que já foi avisado: não avisa nem grava (evita aviso a cada 15 min).
if ($('Buscar Estado').all().some(i => i.json && i.json.error)) return [];

const salvos = {};
for (const it of $('Buscar Estado').all()) if (it.json && it.json.credencial) salvos[it.json.credencial] = it.json;

const agora = $now.toUTC().toISO();
const agoraMs = Date.parse(agora);
const linhas = [], problemas = [], voltaram = [];
for (const c of CREDENCIAIS) {
  const r = resultado(c.no);
  const ant = salvos[c.chave] ?? { estado: 'ok', falhas: 0, alertado: false, alertado_em: null };
  const antAlertado = ant.alertado === true || ant.alertado === 'true';
  const antAlertadoEm = ant.alertado_em ?? null;
  if (r.ok) {
    if (antAlertado) voltaram.push(c.nome);
    linhas.push({ credencial: c.chave, estado: 'ok', falhas: 0, alertado: false, alertado_em: antAlertadoEm, detalhe: '', conferido_em: agora,
      ant_alertado: antAlertado, ant_alertado_em: antAlertadoEm });
    continue;
  }
  const falhas = (Number(ant.falhas) || 0) + 1;
  const passou = !antAlertadoEm || (agoraMs - Date.parse(antAlertadoEm)) >= SEIS_HORAS;
  const avisar = falhas >= LIMITE[r.tipo] && (!antAlertado || passou);
  if (avisar) problemas.push('• *' + c.nome + '*: ' + DESCRICAO[r.tipo] + (falhas > 1 ? ' (' + falhas + ' testes seguidos)' : ''));
  linhas.push({ credencial: c.chave, estado: r.tipo, falhas, alertado: avisar ? true : antAlertado, alertado_em: avisar ? agora : antAlertadoEm,
    detalhe: r.detalhe, conferido_em: agora, ant_alertado: antAlertado, ant_alertado_em: antAlertadoEm });
}

const partes = [];
if (problemas.length) partes.push('*⚠️ CREDENCIAL COM PROBLEMA*\\n' + problemas.join('\\n') + '\\n\\nAs fotos podem ficar sem gravar até resolver. Avise o responsável.');
if (voltaram.length) partes.push('*✅ CREDENCIAL VOLTOU A FUNCIONAR*\\n' + voltaram.map(n => '• ' + n).join('\\n'));
return [{ json: { texto: partes.join('\\n\\n'), linhas } }];
`;

// Linhas: uma por credencial, para o upsert. Se o aviso não saiu, mantém o "alertado" de antes para tentar de novo no próximo teste.
const LINHAS = `
const a = $('Avaliar').first().json;
let enviou = true;
if (a.texto) {
  try {
    const r = $('Enviar Aviso').first().json;
    enviou = !!r && !r.error && Object.keys(r).length > 0;
  } catch (e) { enviou = false; }
}
return a.linhas.map(l => {
  const { ant_alertado, ant_alertado_em, ...linha } = l;
  if (enviou) return { json: linha };
  return { json: { ...linha, alertado: ant_alertado, alertado_em: ant_alertado_em } };
});
`;

module.exports = { AVALIAR, LINHAS };
