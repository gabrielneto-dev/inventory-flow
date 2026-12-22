// ===== PADRÃO DE LEGENDA / RESPOSTA (igual no IV - Inventário e no IV - Edição por Resposta) =====
// Fonte única: scripts/legenda-resposta/padrao.js. Se mudar aqui, colar de novo nos dois workflows.
// Formato: até duas bolinhas, na ordem. A 1ª é o STATUS, a 2ª é a AVALIAÇÃO; o texto que sobra é a DESCRIÇÃO.
//   1ª (status):    🟢 Disponível · 🔴 Inservível          (🟡 não vale como status)
//   2ª (avaliação): 🟢 Bom · 🟡 Desgaste natural · 🔴 Mau uso
//   Ex.: "🟢🟢 Teste de legenda." → Disponível / Bom / descrição "Teste de legenda."
// Uma bolinha só muda só o status. Três ou mais, ou 🟡 em 1º, é erro (nada de cor é aplicado).
// Texto sem bolinha: a legenda decide (padrão Disponível / Mau uso); a resposta ignora.
const PADRAO_STATUS = { '🟢': 'Disponível', '🔴': 'Inservível' };
const PADRAO_AVALIACAO = { '🟢': 'Bom', '🟡': 'Desgaste natural', '🔴': 'Mau uso' };
const PADRAO_RE_COR = /🟢|🟡|🔴/gu;
// Outras bolinhas e corações não valem como cor: saem do texto e mandam para revisão (👀).
// Inclui ⚫ e 🩷, que eram do formato antigo de uma cor só.
const PADRAO_RE_OUTRA_COR = /⚫|🩷|🟠|🟣|🟤|🔵|⚪|❤|🧡|💛|💚|💙|💜|🤎|🖤|🤍|🩵|🩶|💗|💖|💓|💕|💞/gu;
const PADRAO_MAX = 500;
const padraoLimpar = (s) => String(s ?? '')
  .replace(/\s+/g, ' ')
  .trim()
  .replace(/^[:=\-–—]+\s*/, '')
  .trim()
  .slice(0, PADRAO_MAX);
function lerPadrao(texto) {
  // Algumas bolinhas chegam com seletor de variação (U+FE0F).
  const t = String(texto ?? '').replace(/\uFE0F/g, '');
  const seq = t.match(PADRAO_RE_COR) || [];
  const outras = [...new Set(t.match(PADRAO_RE_OUTRA_COR) || [])];
  const descricao = padraoLimpar(t.replace(PADRAO_RE_COR, ' ').replace(PADRAO_RE_OUTRA_COR, ' ')) || null;
  let erro = null;
  if (seq.length > 2) erro = 'mais de duas cores';
  else if (seq.length > 0 && !PADRAO_STATUS[seq[0]]) erro = seq[0] + ' não vale como status';
  return {
    tem_cor: seq.length > 0 || outras.length > 0,
    cores: seq.join(''),
    erro,
    outras_cores: outras.join(''),
    status: !erro && seq[0] ? PADRAO_STATUS[seq[0]] : null,
    avaliacao: !erro && seq[1] ? PADRAO_AVALIACAO[seq[1]] : null,
    descricao
  };
}
// ===== FIM DO PADRÃO =====

if (typeof module !== 'undefined') module.exports = { lerPadrao };
