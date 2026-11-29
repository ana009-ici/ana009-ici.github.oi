// Entidade independente de HTTP: valida uma página do portfólio conforme as 7 seções do POP.
const { SECOES, secao } = require("../config/secoes");
const campo = (c) => ({ k: c[0], obrig: !!c[4] });
const MAX_ATIVIDADES = 50, MAX_FOTOS = 10;
const txt = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
// Lista de atividades (seção 4): cada uma com título, descrição e fotos. As fotos precisam estar na pasta do próprio aluno no Storage.
function atividades(lista, uid, det) {
  if (lista === undefined || lista === null) return [];
  if (!Array.isArray(lista)) { det.push({ field: "atividades", message: "Formato de atividades inválido." }); return []; }
  if (lista.length > MAX_ATIVIDADES) det.push({ field: "atividades", message: `Máximo de ${MAX_ATIVIDADES} atividades por bimestre.` });
  const saida = [];
  lista.slice(0, MAX_ATIVIDADES).forEach((a, i) => {
    const fotos = (Array.isArray(a?.fotos) ? a.fotos : []).slice(0, MAX_FOTOS).filter((f) => typeof f?.arquivo_path === "string").map((f) => {
      if (!uid || !f.arquivo_path.startsWith(uid + "/") || f.arquivo_path.includes("..")) det.push({ field: "atividades", message: "Foto fora da sua pasta." });
      return { titulo: txt(f.titulo, 200), arquivo_path: f.arquivo_path, tipo_arquivo: txt(f.tipo_arquivo, 100) };
    });
    const titulo = txt(a?.titulo, 200), descricao = txt(a?.descricao, 5000);
    if (!titulo && !descricao && !fotos.length) return;   // atividade em branco: ignorada
    saida.push({ id: txt(a?.id, 64) || `a${i}`, titulo: titulo || `Atividade ${saida.length + 1}`, descricao, fotos });
  });
  return saida;
}
module.exports = {
  // parcial = true na atualização (área, seção e bimestre não mudam)
  // opcoes.chave: "area_id" (SESI) ou "unidade_id" (SENAI); opcoes.lista: as seções da instituição
  validar(body = {}, parcial = false, uid = null, { chave = "area_id", lista = SECOES } = {}) {
    const det = [], s = secao(body.secao, lista);
    if (!parcial) {
      if (!body[chave]) det.push({ field: chave, message: chave === "area_id" ? "A área do conhecimento é obrigatória." : "A unidade curricular é obrigatória." });
      if (!s) det.push({ field: "secao", message: `A seção deve ser um número de 1 a ${lista.length}.` });
    }
    if (s && !parcial) {
      const b = body.bimestre;
      if (s.periodo === "bimestral" && ![1, 2, 3, 4].includes(Number(b))) det.push({ field: "bimestre", message: "Seção bimestral: informe o bimestre (1, 2, 3 ou 4)." });
      if (s.periodo === "anual" && b !== undefined && b !== null && b !== "") det.push({ field: "bimestre", message: "Seção anual tem apenas uma página; não informe bimestre." });
    }
    const alvo = s || secao(body._secao, lista);
    const conteudo = {};
    if (alvo) {
      alvo.campos.map(campo).forEach(({ k, obrig }) => {
        const v = typeof body.conteudo?.[k] === "string" ? body.conteudo[k].trim() : "";
        if (v) conteudo[k] = v; else if (obrig) det.push({ field: k, message: `O campo ${k} é obrigatório.` });
      });
    }
    if (alvo?.atividades) { const l = atividades(body.conteudo?.atividades, uid, det); if (l.length) conteudo.atividades = l; }
    if (det.length) throw Object.assign(new Error("Dados inválidos"), { status: 400, details: det });
    return { [chave]: body[chave], secao: s?.id, bimestre: s?.periodo === "bimestral" ? Number(body.bimestre) : null, conteudo };
  },
};
