import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { enviarArquivos } from "../services/api";
import Foto, { Miniatura } from "./Foto";
// Editor das atividades de um bimestre (seção "Projetos e Trabalhos Desenvolvidos"): quantas o aluno quiser,
// cada uma com título, fotos e descrição. As fotos sobem assim que escolhidas; as removidas só são apagadas do Storage ao salvar.
function Atividade({ a, n, onChange, onRemover, onFotoRemovida }) {
  const [env, setEnv] = useState(false), [erro, setErro] = useState(""), [conf, setConf] = useState(false), [aberta] = useState(!a.titulo && !a.descricao && !a.fotos?.length); // abre sozinha só quando é nova
  async function fotos(e) {
    const fs = [...e.target.files]; e.target.value = ""; setErro("");
    if (fs.some((f) => !f.type.startsWith("image/"))) return setErro("Envie apenas imagens (JPG, PNG, WEBP…).");
    setEnv(true);
    try { onChange({ ...a, fotos: [...(a.fotos || []), ...(await enviarArquivos(fs))] }); } catch (x) { setErro(x.message); }
    setEnv(false);
  }
  const tirar = (f) => { onFotoRemovida([f.arquivo_path]); onChange({ ...a, fotos: a.fotos.filter((x) => x.arquivo_path !== f.arquivo_path) }); };
  return (<details className="bloco atividade-edit" open={aberta || undefined}>
    <summary className="bloco-topo"><span className="bloco-num">{n}</span><Miniatura foto={a.fotos?.[0]} /><h3>{a.titulo || `Atividade ${n}`}</h3>{a.fotos?.length > 0 && <span className="chip">{a.fotos.length} foto(s)</span>}<ChevronDown className="seta" /></summary>
    <div className="bloco-pagina">
      <div className="resposta"><label>Título da atividade</label><input type="text" maxLength={200} value={a.titulo} onChange={(e) => onChange({ ...a, titulo: e.target.value })} /></div>
      <div className="resposta"><label>Fotos</label><input type="file" accept="image/*" multiple disabled={env} onChange={fotos} />
        {env && <p className="mudo">Enviando foto…</p>}{erro && <p className="erro">{erro}</p>}
        <div className="fotos">{a.fotos?.map((f) => (<div className="foto-wrap" key={f.arquivo_path}><Foto foto={f} />
          <button type="button" className="foto-x" title="Remover foto" onClick={() => tirar(f)}>×</button></div>))}</div></div>
      <div className="resposta"><label>Descrição</label><textarea value={a.descricao || ""} onChange={(e) => onChange({ ...a, descricao: e.target.value })} /></div>
      <p>{conf ? <><button type="button" className="btn perigo" onClick={onRemover}>Confirmar remoção</button> <button type="button" className="btn sec" onClick={() => setConf(false)}>Cancelar</button></>
        : <button type="button" className="btn sec" onClick={() => setConf(true)}>Remover atividade</button>}</p>
    </div>
  </details>);
}
export default function AtividadesEditor({ periodo = "neste bimestre", atividades, onChange, onFotoRemovida }) {
  const nova = () => onChange([...atividades, { id: crypto.randomUUID(), titulo: "", descricao: "", fotos: [] }]);
  const mudar = (i, a) => onChange(atividades.map((x, j) => (j === i ? a : x)));
  const remover = (i) => { onFotoRemovida((atividades[i].fotos || []).map((f) => f.arquivo_path)); onChange(atividades.filter((_, j) => j !== i)); };
  return (<div>
    {atividades.length === 0 && <p className="mudo">Nenhuma atividade {periodo} ainda.</p>}
    {atividades.map((a, i) => <Atividade key={a.id} a={a} n={i + 1} onChange={(x) => mudar(i, x)} onRemover={() => remover(i)} onFotoRemovida={onFotoRemovida} />)}
    <p><button type="button" className="btn sec" onClick={nova}>+ Adicionar atividade</button></p>
  </div>);
}
