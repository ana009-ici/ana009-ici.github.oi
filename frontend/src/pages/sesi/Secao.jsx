import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../services/api";
import { useSecoes } from "../../hooks/useSecoes";
import { useRascunho } from "../../hooks/useRascunho";
import Header from "../../components/Header";
import UploadEvidencia from "../../components/UploadEvidencia";
import Anexo from "../../components/Anexo";
import AtividadesEditor from "../../components/AtividadesEditor";
import { ACCEPT_POR_TIPO } from "../../config/arquivos";
import { supabase } from "../../services/supabase";

function FormPagina({ s, areaId, bimestre, pagina, prefill, comentarios, onMudou, inst }) {
  const chave = inst === "senai" ? "unidade_id" : "area_id";
  const [est, setEst, acoes, restaurado] = useRascunho(`${inst === "senai" ? "pagina-senai" : "pagina"}:${areaId}:${s.id}:${bimestre || 0}`, () => ({ v: { ...prefill, ...(pagina?.conteudo || {}) }, arquivos: [], removidos: [] }));
  const [erro, setErro] = useState(""), [env, setEnv] = useState(false), [conf, setConf] = useState(false), [confEv, setConfEv] = useState(null);
  const set = (k) => (e) => setEst((x) => ({ ...x, v: { ...x.v, [k]: e.target.value } }));
  async function enviar(e) {
    e.preventDefault(); setErro(""); setEnv(true); acoes.limpar();
    try {
      let id = pagina?.id;
      if (id) await api(`/${inst}/paginas/${id}`, { method: "PUT", body: { conteudo: est.v } });
      else id = (await api(`/${inst}/paginas`, { method: "POST", body: { [chave]: areaId, secao: s.id, bimestre, conteudo: est.v } })).id;
      for (const a of est.arquivos) await api(`/${inst}/pagina-evidencias`, { method: "POST", body: { ...a, pagina_id: id } });
      if (est.removidos?.length) await supabase.storage.from("evidencias").remove(est.removidos).catch(() => {}); // fotos tiradas das atividades
      setEst((x) => ({ ...x, arquivos: [], removidos: [] })); setEnv(false);   // evita reenviar evidências e destrava o botão
      onMudou("Página salva com sucesso.");
    } catch (x) { acoes.regravar(); setErro(x.message); setEnv(false); }
  }
  async function excluirPagina() { try { acoes.limpar(); await api(`/${inst}/paginas/${pagina.id}`, { method: "DELETE" }); onMudou("Página excluída."); } catch (x) { setErro(x.message); setConf(false); } }
  async function excluirEv(id) { try { await api(`/${inst}/pagina-evidencias/${id}`, { method: "DELETE" }); onMudou("Evidência excluída."); } catch (x) { setErro(x.message); setConfEv(null); } }
  const upload = ([cat, rotulo, tipo]) => (<div key={cat} className="resposta">
    <UploadEvidencia rotulo={rotulo} categoria={cat} accept={ACCEPT_POR_TIPO[tipo]} arquivos={est.arquivos.filter((a) => a.categoria === cat)}
      onChange={(novos) => setEst((x) => ({ ...x, arquivos: [...x.arquivos.filter((a) => a.categoria !== cat), ...novos] }))} />
    {pagina?.ev?.filter((e) => e.categoria === cat).map((e) => <p key={e.id}><Anexo ev={e} /> {confEv === e.id
      ? <><button type="button" className="btn perigo" onClick={() => excluirEv(e.id)}>Confirmar</button> <button type="button" className="btn sec" onClick={() => setConfEv(null)}>Cancelar</button></>
      : <button type="button" className="btn sec" onClick={() => setConfEv(e.id)}>Excluir</button>}</p>)}</div>);
  const legado = s.atividades && pagina?.ev?.length > 0; // evidências do formato antigo da seção 4
  return (<form className="card" onSubmit={enviar}>
    {restaurado && <p className="mudo">Rascunho restaurado automaticamente.</p>}
    {s.atividades && <div>{s.dica && <p className="mudo">{s.dica}</p>}
      <AtividadesEditor periodo={inst === "senai" ? "nesta unidade" : "neste bimestre"} atividades={est.v.atividades || []} onChange={(l) => setEst((x) => ({ ...x, v: { ...x.v, atividades: l } }))}
        onFotoRemovida={(ps) => setEst((x) => ({ ...x, removidos: [...(x.removidos || []), ...ps] }))} /></div>}
    {s.dica && !s.atividades && <p className="mudo">{s.dica}</p>}
    {s.campos.filter(([k]) => !s.atividades || est.v[k]).map(([k, l, t, dica, obrig]) => (<div key={k}>
      {dica && <p className="mudo">{dica}</p>}<label>{l}{obrig ? " *" : ""}</label>
      {t === "a" ? <textarea value={est.v[k] || ""} onChange={set(k)} /> : <input type="text" required={!!obrig} value={est.v[k] || ""} onChange={set(k)} />}
      {s.uploads?.filter((u) => u[3] === k).map(upload)}</div>))}
    {s.uploads?.filter((u) => !s.campos.some(([k]) => k === u[3])).map(upload)}
    {!s.uploads && (s.evidencias || legado) && <div>{s.evidencias && <><p className="mudo">Evidências visuais e materiais produzidos.</p>
      <UploadEvidencia arquivos={est.arquivos} onChange={(a) => setEst((x) => ({ ...x, arquivos: a }))} /></>}
      {pagina?.ev?.map((e) => <p key={e.id}><Anexo ev={e} /> {confEv === e.id
        ? <><button type="button" className="btn perigo" onClick={() => excluirEv(e.id)}>Confirmar</button> <button type="button" className="btn sec" onClick={() => setConfEv(null)}>Cancelar</button></>
        : <button type="button" className="btn sec" onClick={() => setConfEv(e.id)}>Excluir</button>}</p>)}</div>}
    {comentarios.length > 0 && <div><hr />{comentarios.map((c) => <p key={c.id}>💬 {c.conteudo}</p>)}</div>}
    {erro && <p className="erro">{erro}</p>}
    <p><button className="btn" disabled={env}>{env ? "Salvando…" : "Salvar página"}</button>{" "}
      {pagina && (conf ? <><button type="button" className="btn perigo" onClick={excluirPagina}>Confirmar exclusão</button> <button type="button" className="btn sec" onClick={() => setConf(false)}>Cancelar</button></>
        : <button type="button" className="btn sec" onClick={() => setConf(true)}>Excluir página</button>)}</p>
  </form>);
}

export default function Secao({ inst = "sesi" }) {
  const p = useParams(), areaId = p.areaId || p.unidadeId, secao = p.secao, senai = inst === "senai", secoes = useSecoes(inst), [area, setArea] = useState(null), [pgs, setPgs] = useState(null), [perfil, setPerfil] = useState(undefined);
  const [bim, setBim] = useState(1), [msg, setMsg] = useState(""), [coment, setComent] = useState([]);
  const s = secoes?.find((x) => x.id === Number(secao));
  const carregar = () => api(senai ? `/senai/paginas?unidade_id=${areaId}&secao=${secao}` : `/sesi/paginas?area_id=${areaId}&secao=${secao}`).then(setPgs);
  useEffect(() => { setPgs(null); api(senai ? `/senai/unidades/${areaId}` : `/sesi/areas/${areaId}`).then(setArea); carregar(); if (Number(secao) === 1) api("/perfil-aluno").catch(() => null).then(setPerfil); else setPerfil(null); }, [areaId, secao, inst]);
  const pagina = pgs?.find((p) => (s?.periodo === "anual" ? true : p.bimestre === bim));
  useEffect(() => { setComent([]); if (pagina) api(`/professor/comentarios?registro_id=${pagina.id}`).then(setComent).catch(() => {}); }, [pagina?.id]);
  if (!s || !area || !pgs || perfil === undefined) return <p>Carregando…</p>;
  const bimestral = s.periodo === "bimestral", b = bimestral ? bim : null;
  const prefill = perfil ? { nome: perfil.nome_completo, serie: perfil.serie, itinerario_formativo: perfil.itinerario_formativo, turma: perfil.turma } : {};
  const qtd = (n) => { const l = pgs.find((p) => p.bimestre === n)?.conteudo?.atividades?.length || 0; return l ? `· ${l} ativ.` : ""; };
  const mudou = (m) => { setMsg(m); carregar(); };
  return (<div><Header titulo={`${secoes.findIndex((x) => x.id === s.id) + 1}. ${s.nome}`} subtitulo={`${area.nome} · ${bimestral ? "Seção bimestral: uma página por bimestre" : senai ? "Uma única página por unidade" : "Seção anual: uma única página"}`} voltar={<Link to={`/${inst}/${areaId}`}>← Seções</Link>} />
    {bimestral && <p>{[1, 2, 3, 4].map((n) => <span key={n}><button className={n === bim ? "btn" : "btn sec"} onClick={() => { setBim(n); setMsg(""); }}>{n}º bimestre{pgs.some((p) => p.bimestre === n) ? (s.atividades ? ` ✓ ${qtd(n)}` : " ✓") : ""}</button>{" "}</span>)}</p>}
    {msg && <p className="card">{msg}</p>}
    <FormPagina key={`${inst}-${bimestral ? bim : 0}-${pagina?.id || "nova"}`} s={s} areaId={areaId} bimestre={b} pagina={pagina} prefill={prefill} comentarios={coment} onMudou={mudou} inst={inst} />
  </div>);
}
