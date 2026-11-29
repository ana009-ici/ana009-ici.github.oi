import { ChevronDown } from "lucide-react";
import Anexo from "./Anexo";
import Foto, { Miniatura } from "./Foto";
// Visualização em blocos de uma área do SESI: um bloco por seção do portfólio (ex.: "Fundamentos Teóricos").
// Fechado mostra só o nome; ao clicar abre as respostas. Seções bimestrais têm um sub-bloco por bimestre.
// Atividades do bimestre (seção 4): cada uma é um bloco com o título; ao clicar, aparecem as fotos e a descrição.
function Atividades({ lista }) {
  return lista.map((a, i) => (<details className="bloco atividade" key={a.id || i}>
    <summary className="bloco-topo"><span className="bloco-num">{i + 1}</span><Miniatura foto={a.fotos?.[0]} /><h3>{a.titulo}</h3>{a.fotos?.length > 0 && <span className="chip">{a.fotos.length} foto(s)</span>}<ChevronDown className="seta" /></summary>
    <div className="bloco-pagina">
      {a.fotos?.length > 0 && <div className="fotos">{a.fotos.map((f, j) => <Foto key={f.arquivo_path || j} foto={f} />)}</div>}
      {a.descricao && <p className="descricao-ativ">{a.descricao}</p>}
      {!a.descricao && !a.fotos?.length && <p className="mudo">Sem fotos nem descrição.</p>}
    </div>
  </details>));
}
function Respostas({ s, pagina, acoes }) {
  const campos = s.campos.filter(([k]) => pagina.conteudo?.[k]), ativ = s.atividades ? pagina.conteudo?.atividades || [] : [];
  return (<div className="bloco-pagina">
    {campos.length === 0 && ativ.length === 0 && !pagina.ev?.length && <p className="mudo">Sem respostas preenchidas.</p>}
    {ativ.length > 0 && <Atividades lista={ativ} />}
    <dl className="respostas">{campos.map(([k, l]) => (<div className="resposta" key={k}><dt>{l}</dt><dd>{pagina.conteudo[k]}</dd></div>))}</dl>
    {s.uploads ? s.uploads.map(([cat, rotulo]) => { const l = (pagina.ev || []).filter((e) => e.categoria === cat); return l.length > 0 && <div className="resposta" key={cat}><dt>{rotulo}</dt>{l.map((e) => <Anexo key={e.id} ev={e} />)}</div>; })
      : pagina.ev?.length > 0 && <div className="resposta"><dt>Evidências visuais</dt>{pagina.ev.map((e) => <Anexo key={e.id} ev={e} />)}</div>}
    {acoes && acoes("pagina", pagina)}
  </div>);
}
export default function SecoesBloco({ paginas, secoes, acoes }) {
  return (<div>
    {secoes.map((s, idx) => {
      const pgs = paginas.filter((p) => p.secao === s.id).sort((a, b) => (a.bimestre || 0) - (b.bimestre || 0));
      if (pgs.length === 0) return null;
      const bim = s.periodo === "bimestral";
      return (<details className="bloco" key={s.id}>
        <summary className="bloco-topo"><span className="bloco-num">{idx + 1}</span><h3>{s.nome}</h3><ChevronDown className="seta" /></summary>
        <span className="chip bloco-chip">{bim ? `${pgs.length}/4 bimestre(s)` : "Anual"}</span>
        {bim ? pgs.map((p) => (<div className="sub-bloco" key={p.id}><h4>{p.bimestre}º bimestre</h4><Respostas s={s} pagina={p} acoes={acoes} /></div>))
          : <Respostas s={s} pagina={pgs[0]} acoes={acoes} />}
      </details>);
    })}
  </div>);
}
