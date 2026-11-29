import DOMPurify from "dompurify";
import { FileText, Box, ChevronDown } from "lucide-react";
import { CFG } from "../config/campos";
import Anexo from "./Anexo";
// Registro (SESI/SENAI) ou projeto (SENAI) em bloco: fechado mostra só o título; ao clicar abre os campos com as respostas.
// `aberto` deixa o bloco já expandido (usado na página de detalhe).
export default function RegistroResumo({ tipo, item, semEv, acoes, aberto }) {
  const I = tipo === "projeto" ? Box : FileText;
  const campos = CFG[tipo].campos.filter(([k]) => k !== "titulo" && k !== "tags" && item[k]);
  return (<details className="bloco" open={aberto || undefined}>
    <summary className="bloco-topo"><span className="bloco-num"><I size={18} /></span><h3>{item.titulo}</h3><ChevronDown className="seta" /></summary>
    {item.tags?.length > 0 && <div className="bloco-chip">{item.tags.map((t) => <span className="chip" key={t}>{t}</span>)}</div>}
    <div className="bloco-pagina">
      <dl className="respostas">{campos.map(([k, l, t]) => (
        <div className="resposta" key={k}><dt>{l}</dt>{t === "r" ? <dd className="rico" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item[k]) }} /> : <dd>{item[k]}</dd>}</div>))}</dl>
      {!semEv && item.ev?.length > 0 && <div className="resposta"><dt>Evidências</dt>{item.ev.map((e) => <Anexo key={e.id} ev={e} />)}</div>}
      {acoes && acoes(tipo, item)}
    </div>
  </details>);
}
