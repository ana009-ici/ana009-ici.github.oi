const supabase = require("../config/supabase");
// Assinatura de URLs do Storage em LOTE (1 chamada para até 100 arquivos, em vez de 1 chamada por arquivo)
// com cache em memória: a mesma URL é reaproveitada por ~50 min. Assim a resposta é rápida e as imagens
// mantêm a mesma URL entre uma atualização e outra (o navegador não baixa tudo de novo).
const VALIDADE_S = 3600, REUSO_MS = 50 * 60 * 1000, LOTE = 100;
const cache = new Map(); // caminho -> { url, ate }

async function assinarCaminhos(caminhos) {
  const agora = Date.now();
  if (cache.size > 3000) for (const [k, v] of cache) if (v.ate <= agora) cache.delete(k);
  const faltam = [...new Set((caminhos || []).filter(Boolean))].filter((p) => !(cache.get(p)?.ate > agora));
  const lotes = [];
  for (let i = 0; i < faltam.length; i += LOTE) lotes.push(faltam.slice(i, i + LOTE));
  await Promise.all(lotes.map(async (lote) => {
    const { data } = await supabase.storage.from("evidencias").createSignedUrls(lote, VALIDADE_S);
    for (const r of data || []) if (r.signedUrl && r.path) cache.set(r.path, { url: r.signedUrl, ate: agora + REUSO_MS });
  }));
  return (p) => cache.get(p)?.url;
}

// Preenche `url` nas fotos das atividades e nas evidências (ev) de todas as listas, com uma única rodada de assinaturas.
// remover=true apaga o `arquivo_path` (visão pública não expõe caminhos internos).
async function assinarListas(listas, { remover = false } = {}) {
  const itens = listas.flatMap((l) => l || []), caminhos = [];
  for (const i of itens) {
    for (const a of i.conteudo?.atividades || []) for (const f of a.fotos || []) caminhos.push(f.arquivo_path);
    for (const e of i.ev || []) caminhos.push(e.arquivo_path);
  }
  const url = await assinarCaminhos(caminhos);
  const aplicar = (o) => { o.url = url(o.arquivo_path); if (remover) delete o.arquivo_path; };
  for (const i of itens) {
    for (const a of i.conteudo?.atividades || []) for (const f of a.fotos || []) aplicar(f);
    for (const e of i.ev || []) aplicar(e);
  }
}
module.exports = { assinarCaminhos, assinarListas };
