// Gera o código SDK do workflow "IV - Alerta de Credenciais". Uso: node gerar_alerta.js > alerta_sdk.js
const N = require('./alerta_nos.js');
const J = JSON.stringify;
const ESTADO = '2k4CbUFoPGWIdk2d';                      // ure - alerta credenciais
const GRUPO_CONFIGS = '120363412851426199@g.us';
const INSTANCIA = 'Número Teste';
const PASTA_RAIZ = '1ysRQMcq8R-ow_j6JhNoLWGy28Qd3b-DF';  // pasta raiz do inventário (Drive)
const PLANILHA_CONFIG = '1h4V1rv2BOLNsGKVVvOVTTXp0sarLlV5v-4PuyAN0o0s';
const COLS = ['credencial', 'estado', 'falhas', 'alertado', 'alertado_em', 'detalhe', 'conferido_em'];
const TIPO = { falhas: 'number', alertado: 'boolean', alertado_em: 'dateTime', conferido_em: 'dateTime' };
const schema = COLS.map(c => ({ id: c, displayName: c, required: false, defaultMatch: false, display: true, type: TIPO[c] || 'string' }));
const valores = Object.fromEntries(COLS.map(c => [c, '={{ $json.' + c + ' }}']));
const cond = (expr) => ({ options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: 'c1', leftValue: expr, rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' });

const teste = (nome, x, url, tipo, cred) => `node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: '${nome}', position: [${x}, 300], onError: 'continueRegularOutput', alwaysOutputData: true,
  credentials: ${cred},
  parameters: { url: ${J(url)}, authentication: 'predefinedCredentialType', nodeCredentialType: '${tipo}', options: { timeout: 20000 } } } })`;

const code = `
import { workflow, node, trigger, ifElse } from '@n8n/workflow-sdk';

const agendamento = trigger({ type: 'n8n-nodes-base.scheduleTrigger', version: 1.2, config: { name: 'A cada 15 min', position: [0, 300],
  parameters: { rule: { interval: [{ field: 'minutes', minutesInterval: 15 }] } } } });

const testarDrive = ${teste('Testar Drive', 220, `https://www.googleapis.com/drive/v3/files/${PASTA_RAIZ}?fields=id&supportsAllDrives=true`, 'googleDriveOAuth2Api', "{ googleDriveOAuth2Api: { id: 'wxDFQewWuW3oyiu8', name: 'Drive' } }")};
const testarSheets = ${teste('Testar Sheets', 440, `https://sheets.googleapis.com/v4/spreadsheets/${PLANILHA_CONFIG}?fields=spreadsheetId`, 'googleSheetsOAuth2Api', "{ googleSheetsOAuth2Api: { id: 'eS7leobUGsFweJmh', name: 'Google Sheets account' } }")};
const testarTrigger = ${teste('Testar Sheets Trigger', 660, `https://sheets.googleapis.com/v4/spreadsheets/${PLANILHA_CONFIG}?fields=spreadsheetId`, 'googleSheetsTriggerOAuth2Api', "{ googleSheetsTriggerOAuth2Api: { id: 'ttyKUwvt6tKLwgqV', name: 'Sheets Trigger' } }")};
const testarGemini = ${teste('Testar Gemini', 880, 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', 'googlePalmApi', "{ googlePalmApi: { id: 'Jgq05YGxLMuNA13K', name: 'LLM' } }")};

const buscarEstado = node({ type: 'n8n-nodes-base.dataTable', version: 1.1, config: { name: 'Buscar Estado', position: [1100, 300], alwaysOutputData: true, onError: 'continueRegularOutput',
  parameters: { operation: 'get', dataTableId: { __rl: true, mode: 'id', value: '${ESTADO}' }, returnAll: true } } });

const avaliar = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Avaliar', position: [1320, 300], parameters: { jsCode: ${J(N.AVALIAR)} } } });

const temAviso = ifElse({ version: 2.2, config: { name: 'Tem Aviso?', position: [1540, 300], parameters: { conditions: ${J(cond("={{ !!$json.texto }}"))}, options: {} } } });

const enviarAviso = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Enviar Aviso', position: [1760, 200], onError: 'continueRegularOutput', retryOnFail: true, maxTries: 2, waitBetweenTries: 5000,
  credentials: { httpHeaderAuth: { id: 'vPpkHJMrNH2F463g', name: 'Evolution API' } },
  parameters: { method: 'POST', url: ${J('=http://evolution-api:8080/message/sendText/' + encodeURIComponent(INSTANCIA))},
    authentication: 'genericCredentialType', genericAuthType: 'httpHeaderAuth', sendBody: true, specifyBody: 'json',
    jsonBody: ${J("={{ JSON.stringify({ number: '" + GRUPO_CONFIGS + "', text: $json.texto }) }}")}, options: { timeout: 15000 } } } });

const linhas = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Linhas', position: [1980, 300], parameters: { jsCode: ${J(N.LINHAS)} } } });

const salvarEstado = node({ type: 'n8n-nodes-base.dataTable', version: 1.1, config: { name: 'Salvar Estado', position: [2200, 300], onError: 'continueRegularOutput',
  parameters: { operation: 'upsert', dataTableId: { __rl: true, mode: 'id', value: '${ESTADO}' },
    filters: { conditions: [{ condition: 'eq', keyName: 'credencial', keyValue: '={{ $json.credencial }}' }] }, matchType: 'allConditions',
    columns: { mappingMode: 'defineBelow', matchingColumns: [], schema: ${J(schema)}, value: ${J(valores)} }, options: {} } } });

export default workflow('iv-alerta-credenciais', 'IV - Alerta de Credenciais')
  .add(agendamento).to(testarDrive).to(testarSheets).to(testarTrigger).to(testarGemini).to(buscarEstado).to(avaliar).to(temAviso
    .onTrue(enviarAviso.to(linhas))
    .onFalse(linhas))
  .add(linhas).to(salvarEstado);
`;
process.stdout.write(code);
