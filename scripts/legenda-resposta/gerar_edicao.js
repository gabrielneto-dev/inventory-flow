// Gera o código SDK do workflow "IV - Edição por Resposta". Uso: node gerar_edicao.js > edicao_sdk.js
const fs = require('fs');
const path = require('path');
const N = require('./edicao_nos.js');
const padrao = fs.readFileSync(path.join(__dirname, 'padrao.js'), 'utf8').split('// ===== FIM DO PADRÃO =====')[0] + '// ===== FIM DO PADRÃO =====\n';
const J = JSON.stringify;
const LOG_FOTOS = 'VWfeiQRe5tdrCzvx';
const LOG_EDICOES = 'vUtAfU9R0tn7AYZB';
const SHEETS = "{ googleSheetsOAuth2Api: { id: 'eS7leobUGsFweJmh', name: 'Google Sheets account' } }";
const EVO = "{ httpHeaderAuth: { id: 'vPpkHJMrNH2F463g', name: 'Evolution API' } }";
const COLS = ['msg_id', 'foto_msg_id', 'grupo', 'serial', 'doc_id', 'aba', 'linha', 'campos', 'emoji', 'motivo', 'execucao', 'criado_em'];
const TIPO = { linha: 'number', criado_em: 'dateTime' };
const schema = COLS.map(c => ({ id: c, displayName: c, required: false, defaultMatch: false, display: true, type: TIPO[c] || 'string' }));
const valores = Object.fromEntries(COLS.map(c => [c, '={{ $json.' + c + ' }}']));
// Lê cabeçalho, coluna do serial e as 4 colunas editáveis (para poder desfazer). Ordem: cabeçalho, serial, status, avaliação, descrição, observações.
const URL_LER = "=https://sheets.googleapis.com/v4/spreadsheets/{{ $json.doc_id }}/values:batchGet?majorDimension=COLUMNS{{ (() => { const tv = $json.aba === 'TVs e Educatrons'; const q = \"'\" + $json.aba.replace(/'/g, \"''\") + \"'!\"; return ['A1:U1', tv ? 'F:F' : 'H:H'].concat(tv ? ['G:G', 'H:H', 'I:I', 'O:O'] : ['J:J', 'K:K', 'L:L', 'R:R']).map(r => '&ranges=' + encodeURIComponent(q + r)).join(''); })() }}";
const URL_RELER = "=https://sheets.googleapis.com/v4/spreadsheets/{{ $('Achar Foto').first().json.doc_id }}/values/{{ encodeURIComponent(\"'\" + $('Achar Foto').first().json.aba.replace(/'/g, \"''\") + \"'!\" + ($('Achar Foto').first().json.aba === 'TVs e Educatrons' ? 'F' : 'H') + $json.linha) }}";
const URL_GRAVAR = "=https://sheets.googleapis.com/v4/spreadsheets/{{ $('Achar Foto').first().json.doc_id }}/values:batchUpdate";
const cond = (expr) => ({ options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: 'c1', leftValue: expr, rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' });

const code = `
import { workflow, node, trigger, ifElse } from '@n8n/workflow-sdk';

const entrada = trigger({ type: 'n8n-nodes-base.executeWorkflowTrigger', version: 1.1, config: { name: 'Entrada', parameters: { inputSource: 'passthrough' }, position: [0, 300] } });

const lerResposta = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Ler Resposta', position: [220, 300], parameters: { jsCode: ${J(padrao + N.LER_RESPOSTA)} } } });

const buscarFoto = node({ type: 'n8n-nodes-base.dataTable', version: 1.1, config: { name: 'Buscar Foto', position: [440, 300], alwaysOutputData: true, onError: 'continueRegularOutput',
  parameters: { resource: 'row', operation: 'get', dataTableId: { __rl: true, mode: 'id', value: '${LOG_FOTOS}' }, matchType: 'allConditions',
    filters: { conditions: [{ keyName: 'msg_id', condition: 'eq', keyValue: '={{ $json.citado_id }}' }] }, returnAll: false, limit: 1 } } });

const acharFoto = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Achar Foto', position: [660, 300], parameters: { jsCode: ${J(N.ACHAR_FOTO)} } } });

const achouFoto = ifElse({ version: 2.2, config: { name: 'Achou Foto?', position: [880, 300], parameters: { conditions: ${J(cond("={{ $json.acao === 'ler' }}"))}, options: {} } } });

const lerPlanilha = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Ler Planilha', position: [1100, 200], onError: 'continueRegularOutput', retryOnFail: true, maxTries: 3, waitBetweenTries: 5000,
  credentials: ${SHEETS},
  parameters: { url: ${J(URL_LER)},
    authentication: 'predefinedCredentialType', nodeCredentialType: 'googleSheetsOAuth2Api', options: { timeout: 30000 } } } });

const montarEdicao = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Montar Edição', position: [1320, 200], parameters: { jsCode: ${J(N.MONTAR_EDICAO)} } } });

const gravar = ifElse({ version: 2.2, config: { name: 'Gravar?', position: [1540, 200], parameters: { conditions: ${J(cond("={{ $json.acao === 'gravar' }}"))}, options: {} } } });

const gravarEdicao = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Gravar Edição', position: [1760, 100], onError: 'continueRegularOutput', retryOnFail: true, maxTries: 3, waitBetweenTries: 5000,
  credentials: ${SHEETS},
  parameters: { method: 'POST', url: ${J("=https://sheets.googleapis.com/v4/spreadsheets/{{ $('Achar Foto').first().json.doc_id }}/values:batchUpdate")},
    authentication: 'predefinedCredentialType', nodeCredentialType: 'googleSheetsOAuth2Api', sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify($json.corpo) }}', options: { timeout: 30000 } } } });

const conferirGravacao = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Conferir Gravação', position: [1980, 100], parameters: { jsCode: ${J(N.CONFERIR_GRAVACAO)} } } });

const gravou = ifElse({ version: 2.2, config: { name: 'Gravou?', position: [2200, 0], parameters: { conditions: ${J(cond("={{ $json.acao === 'feito' }}"))}, options: {} } } });

const relerLinha = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Reler Linha', position: [2420, -100], onError: 'continueRegularOutput', retryOnFail: true, maxTries: 3, waitBetweenTries: 3000,
  credentials: ${SHEETS},
  parameters: { url: ${J(URL_RELER)}, authentication: 'predefinedCredentialType', nodeCredentialType: 'googleSheetsOAuth2Api', options: { timeout: 30000 } } } });

const conferirLinha = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Conferir Linha', position: [2640, -100], parameters: { jsCode: ${J(N.CONFERIR_LINHA)} } } });

const desfazerQ = ifElse({ version: 2.2, config: { name: 'Desfazer?', position: [2860, -100], parameters: { conditions: ${J(cond("={{ $json.acao === 'desfazer' }}"))}, options: {} } } });

const desfazer = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Desfazer', position: [3080, -200], onError: 'continueRegularOutput', retryOnFail: true, maxTries: 3, waitBetweenTries: 3000,
  credentials: ${SHEETS},
  parameters: { method: 'POST', url: ${J(URL_GRAVAR)},
    authentication: 'predefinedCredentialType', nodeCredentialType: 'googleSheetsOAuth2Api', sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify($json.corpo) }}', options: { timeout: 30000 } } } });

const depoisDesfazer = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Depois de Desfazer', position: [3300, -200], parameters: { jsCode: ${J(N.DEPOIS_DESFAZER)} } } });

const resultado = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Resultado', position: [2200, 300], parameters: { jsCode: 'return [{ json: $input.first().json }];' } } });

const reagir = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Reagir', position: [2420, 300], onError: 'continueRegularOutput',
  credentials: ${EVO},
  parameters: { method: 'POST', url: ${J("=http://evolution-api:8080/message/sendReaction/{{ encodeURIComponent($('Ler Resposta').first().json.instance) }}")},
    authentication: 'genericCredentialType', genericAuthType: 'httpHeaderAuth', sendBody: true, specifyBody: 'json',
    jsonBody: ${J("={{ JSON.stringify({ key: { remoteJid: $('Ler Resposta').first().json.grupo, fromMe: false, id: $('Ler Resposta').first().json.msg_id, participant: $('Ler Resposta').first().json.participant }, reaction: $json.emoji }) }}")},
    options: { timeout: 10000 } } } });

const dadosLog = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Dados do Log', position: [2640, 300], parameters: { jsCode: ${J(N.DADOS_LOG)} } } });

const logEdicao = node({ type: 'n8n-nodes-base.dataTable', version: 1.1, config: { name: 'Log Edição', position: [2860, 300], onError: 'continueRegularOutput',
  parameters: { operation: 'insert', dataTableId: { __rl: true, mode: 'id', value: '${LOG_EDICOES}' },
    columns: { mappingMode: 'defineBelow', matchingColumns: [], schema: ${J(schema)}, value: ${J(valores)} }, options: {} } } });

export default workflow('iv-edicao-resposta', 'IV - Edição por Resposta')
  .add(entrada).to(lerResposta).to(buscarFoto).to(acharFoto).to(achouFoto
    .onTrue(lerPlanilha.to(montarEdicao).to(gravar
      .onTrue(gravarEdicao.to(conferirGravacao).to(gravou
        .onTrue(relerLinha.to(conferirLinha).to(desfazerQ
          .onTrue(desfazer.to(depoisDesfazer).to(resultado))
          .onFalse(resultado)))
        .onFalse(resultado)))
      .onFalse(resultado)))
    .onFalse(resultado))
  .add(resultado).to(reagir).to(dadosLog).to(logEdicao);
`;
process.stdout.write(code);
