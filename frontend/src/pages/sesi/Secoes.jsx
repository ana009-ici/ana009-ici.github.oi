import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../services/api";
import { useSecoes } from "../../hooks/useSecoes";
import Header from "../../components/Header";
// Seções do portfólio de uma área (SESI, 7 seções) ou de uma unidade curricular (SENAI, as mesmas 7 + produção técnica)
export default function Secoes({ inst = "sesi" }) {
  const p = useParams(), id = p.areaId || p.unidadeId, senai = inst === "senai", secoes = useSecoes(inst), [pai, setPai] = useState(null), [pgs, setPgs] = useState([]);
  useEffect(() => { api(senai ? `/senai/unidades/${id}` : `/sesi/areas/${id}`).then(setPai); api(senai ? `/senai/paginas?unidade_id=${id}` : `/sesi/paginas?area_id=${id}`).then(setPgs); }, [id, inst]);
  if (!pai || !secoes) return <p>Carregando…</p>;
  return (<div><Header titulo={pai.nome} subtitulo="Escolha a seção do portfólio" voltar={<Link to={`/${inst}`}>← {senai ? "Unidades" : "Áreas"}</Link>} />
    {senai && <p className="abas"><Link className="btn sec" to={`/senai/${id}/registros`}>Registros avulsos</Link><Link className="btn sec" to={`/senai/${id}/projetos`}>Projetos e trabalhos</Link></p>}
    <div className="grid" style={{ marginTop: 16 }}>
    {secoes.map((s, idx) => { const total = s.periodo === "bimestral" ? 4 : 1, n = pgs.filter((x) => x.secao === s.id).length;
      return (<Link className="card" key={s.id} to={`/${inst}/${id}/${s.id}`}><h3>{idx + 1}. {s.nome}</h3>
        {!senai && <span className="chip">{s.periodo === "anual" ? "Anual" : "Bimestral"}</span>}<span className="chip">{senai ? (n ? "✓ Preenchida" : "A preencher") : `${n}/${total} página(s)`}</span></Link>); })}</div></div>);
}
