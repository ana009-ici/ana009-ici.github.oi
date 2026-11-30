const { supabase, erro, ok } = require("./crud");
const { assinarCaminhos, assinarListas } = require("./urls");
const { SECOES, SECOES_SENAI } = require("../config/secoes");
// Portfólio público = o da conta definida em PORTFOLIO_PUBLICO_EMAIL. Somente leitura, sem login.
let usuarioCache = null; // { email, id }: o id da conta não muda, então evita 1 consulta a cada visita
let emVoo = null;        // visitas simultâneas dividem a mesma consulta

async function montar() {
  const email = (process.env.PORTFOLIO_PUBLICO_EMAIL || "").trim().toLowerCase();
  if (!email) throw erro(404, "Portfólio público ainda não configurado.");
  let uid = usuarioCache?.email === email ? usuarioCache.id : null;
  if (!uid) {
    const u = ok(await supabase.from("usuarios").select("id").eq("email", email).maybeSingle());
    if (!u) throw erro(404, "Portfólio público não encontrado.");
    usuarioCache = { email, id: (uid = u.id) };
  }
  const pf = ok(await supabase.from("portfolios").select("id, ano_letivo").eq("aluno_id", uid).order("ano_letivo", { ascending: false }).limit(1).maybeSingle());
  const pid = pf?.id, vazio = Promise.resolve({ data: [] });
  const q = (t, emb) => (pid ? supabase.from(t).select(emb).eq("portfolio_id", pid) : vazio);
  const [perfil, areas, unidades, sesi, senai, projetos, pgSenai] = await Promise.all([
    supabase.from("perfis_alunos").select("*").eq("usuario_id", uid).maybeSingle(),
    supabase.from("areas_conhecimento").select("*").eq("ativo", true), supabase.from("unidades_curriculares").select("*").eq("ativo", true),
    q("paginas_portfolio", "*, ev:evidencias_paginas(*)"), q("registros_senai", "*"), q("projetos_senai", "*, ev:evidencias_senai(*)"), q("paginas_senai", "*, ev:evidencias_paginas_senai(*)")]);
  const listas = [sesi.data || [], projetos.data || [], pgSenai.data || []];
  // todas as assinaturas (fotos, evidências e foto de perfil) saem em paralelo e em lote
  const [urlPerfil] = await Promise.all([assinarCaminhos([perfil.data?.foto_url]), assinarListas(listas, { remover: true })]);
  let p = perfil.data;
  // só campos próprios para exibição pública (sem matrícula nem ids internos)
  p = p && { nome_completo: p.nome_completo, serie: p.serie, turma: p.turma, itinerario_formativo: p.itinerario_formativo, ano_letivo: p.ano_letivo, foto: p.foto_url ? urlPerfil(p.foto_url) : undefined,
    expectativas_ano: p.expectativas_ano, objetivos_pessoais: p.objetivos_pessoais, objetivos_academicos: p.objetivos_academicos,
    objetivos_profissionais: p.objetivos_profissionais, expectativas_formacao: p.expectativas_formacao };
  return { ano_letivo: pf?.ano_letivo, perfil: p, areas: areas.data, unidades: unidades.data, secoes: SECOES, paginas: listas[0], senai: senai.data || [], projetos: listas[1], secoes_senai: SECOES_SENAI, paginas_senai: listas[2] };
}
module.exports = {
  portfolio() {
    if (!emVoo) emVoo = montar().finally(() => { emVoo = null; });
    return emVoo;
  },
};
