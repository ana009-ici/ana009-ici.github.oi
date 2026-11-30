import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
// Foto de uma atividade. Usa a url já assinada (visão pública/professor) ou assina na hora (visão do próprio aluno).
function useUrl(foto) {
  const [url, setUrl] = useState(foto?.url || "");
  useEffect(() => {
    if (!foto || foto.url || !foto.arquivo_path) return;
    supabase.storage.from("evidencias").createSignedUrl(foto.arquivo_path, 3600).then(({ data }) => setUrl(data?.signedUrl || ""));
  }, [foto?.arquivo_path]);
  return url;
}
// Miniatura quadrada da 1ª foto salva, mostrada no botão/cabeçalho da atividade
export function Miniatura({ foto }) {
  const url = useUrl(foto);
  if (!foto) return <span className="miniatura sem" aria-hidden="true" />;
  return url ? <img className="miniatura" src={url} alt="" loading="lazy" decoding="async" /> : <span className="miniatura sem" aria-hidden="true" />;
}
export default function Foto({ foto }) {
  const url = useUrl(foto);
  if (!url) return <div className="foto-ativ vazia" />;
  return <a href={url} target="_blank" rel="noreferrer" title="Abrir em tamanho original"><img className="foto-ativ" src={url} alt={foto.titulo || "Foto da atividade"} loading="lazy" decoding="async" /></a>;
}
