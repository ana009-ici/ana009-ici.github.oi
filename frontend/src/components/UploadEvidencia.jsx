import { useState } from "react";
import { supabase } from "../services/supabase";
import { enviarArquivos } from "../services/api";
import { ACCEPT, TAMANHO_MAX_MB } from "../config/arquivos";
// O arquivo é enviado assim que escolhido (fica guardado mesmo se você sair da página).
// rotulo/accept/categoria são opcionais: a seção 8 do SENAI usa um grupo por tipo de material (código, fotos, vídeos...).
export default function UploadEvidencia({ arquivos, onChange, rotulo, accept = ACCEPT, categoria, dica }) {
  const [env, setEnv] = useState(false), [erro, setErro] = useState("");
  async function escolher(e) {
    const fs = [...e.target.files]; e.target.value = ""; setEnv(true); setErro("");
    try { const novos = await enviarArquivos(fs); onChange([...arquivos, ...(categoria ? novos.map((n) => ({ ...n, categoria })) : novos)]); } catch (x) { setErro(x.message); }
    setEnv(false);
  }
  const remover = (a, i) => { supabase.storage.from("evidencias").remove([a.arquivo_path]); onChange(arquivos.filter((_, j) => j !== i)); };
  return (<div>
    <label>{rotulo || "Evidências (imagens, vídeos, PDF, documentos, projetos de código)"}</label>
    <input type="file" multiple disabled={env} accept={accept} onChange={escolher} />
    <p className="mudo"><small>{dica || "Para projetos de código, envie um .zip (sem node_modules, .git e builds) ou os arquivos de código soltos (.js, .py, .java, .html, .sql…)."} Máx. {TAMANHO_MAX_MB} MB por arquivo.</small></p>
    {env && <p className="mudo">Enviando arquivo…</p>}{erro && <p className="erro">{erro}</p>}
    {arquivos.map((a, i) => <span className="chip" key={a.arquivo_path}>{a.titulo} <button type="button" onClick={() => remover(a, i)}>×</button></span>)}
  </div>);
}
