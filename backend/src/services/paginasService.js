const { supabase, erro, ok, portfolio, evidencias } = require("./crud");
const modelo = require("../models/PaginaPortfolio");
const { SECOES } = require("../config/secoes");
// Páginas do portfólio (as seções do POP). Servem ao SESI (pai = área) e ao SENAI (pai = unidade curricular).
function fabricaPaginas({ tabela, tabelaEv, chave, lista, extrasEv = [] }) {
  const EMB = `*, ev:${tabelaEv}(*)`, opcoes = { chave, lista };
  async function buscarDoAluno(uid, id) {
    const p = await portfolio(uid);
    const d = ok(await supabase.from(tabela).select(EMB).eq("id", id).eq("portfolio_id", p.id).maybeSingle());
    if (!d) throw erro(404, "Página não encontrada.");
    return d;
  }
  const paginas = {
    async listar(uid, q = {}) {
      const p = await portfolio(uid);
      let s = supabase.from(tabela).select(EMB).eq("portfolio_id", p.id).order("secao").order("bimestre");
      [chave, "secao", "bimestre"].forEach((f) => { if (q[f]) s = s.eq(f, q[f]); });
      return ok(await s);
    },
    buscar: buscarDoAluno,
    async criar(uid, body) {
      const d = modelo.validar(body, false, uid, opcoes), p = await portfolio(uid);
      let s = supabase.from(tabela).select("id").eq("portfolio_id", p.id).eq(chave, d[chave]).eq("secao", d.secao);
      s = d.bimestre ? s.eq("bimestre", d.bimestre) : s.is("bimestre", null);
      if (ok(await s.maybeSingle())) throw erro(409, d.bimestre ? "Já existe a página deste bimestre. Edite a existente." : "Esta seção anual já tem sua única página. Edite a existente.");
      return ok(await supabase.from(tabela).insert({ ...d, portfolio_id: p.id }).select().single());
    },
    async atualizar(uid, id, body) {
      const atual = await buscarDoAluno(uid, id);
      const d = modelo.validar({ ...body, _secao: atual.secao }, true, uid, opcoes);
      return ok(await supabase.from(tabela).update({ conteudo: d.conteudo, atualizado_em: new Date() }).eq("id", id).select().single());
    },
    async excluir(uid, id) {
      const atual = await buscarDoAluno(uid, id);
      ok(await supabase.from(tabela).delete().eq("id", id));
      const fotos = (atual.conteudo?.atividades || []).flatMap((a) => (a.fotos || []).map((f) => f.arquivo_path)).filter((x) => x?.startsWith(uid + "/"));
      const anexos = (atual.ev || []).map((e) => e.arquivo_path).filter((x) => x?.startsWith(uid + "/"));
      if (fotos.length + anexos.length) await supabase.storage.from("evidencias").remove([...fotos, ...anexos]); // limpa fotos e anexos
    },
  };
  return { paginas, secoes: { async listar() { return lista; } }, evidencias: evidencias(tabelaEv, tabela, "pagina_id", extrasEv) };
}
module.exports = {
  ...fabricaPaginas({ tabela: "paginas_portfolio", tabelaEv: "evidencias_paginas", chave: "area_id", lista: SECOES }),
  fabricaPaginas,
};
