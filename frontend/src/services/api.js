import { supabase } from "./supabase";
import { nomeSeguro, TAMANHO_MAX_MB } from "../config/arquivos";
const base = import.meta.env.VITE_API_URL || "http://localhost:3333/api";
export async function api(caminho, { method = "GET", body } = {}) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(base + caminho, {
    method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.details?.[0]?.message || json.message || "Erro na requisição.");
  return json;
}
// Fotos de celular chegam a 5–10 MB e deixavam a tela de visualização lenta. Reduz para no máx. 1600 px (JPEG),
// só quando isso realmente diminui o arquivo. GIF/SVG e arquivos pequenos seguem como estão.
async function otimizarImagem(file) {
  if (!file.type.startsWith("image/") || /gif|svg/.test(file.type) || file.size < 300 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, w, h); cx.drawImage(bmp, 0, 0, w, h); bmp.close?.();
    const blob = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch { return file; }
}
// Envia arquivos para o Storage privado (pasta = id do usuário) e devolve os metadados
export async function enviarArquivos(files) {
  const { data } = await supabase.auth.getUser();
  const saida = [];
  for (const file of files) {
    if (file.size > TAMANHO_MAX_MB * 1024 * 1024) throw new Error(`${file.name} excede ${TAMANHO_MAX_MB} MB. Compacte o projeto sem node_modules, .git e builds.`);
    const arq = await otimizarImagem(file);
    const path = `${data.user.id}/${crypto.randomUUID()}-${nomeSeguro(arq.name)}`;
    const tipo = arq.type || "application/octet-stream"; // arquivos de código costumam vir sem tipo
    const { error } = await supabase.storage.from("evidencias").upload(path, arq, { contentType: tipo, cacheControl: "31536000" });
    if (error) throw new Error(error.message);
    saida.push({ titulo: file.name, arquivo_path: path, tipo_arquivo: tipo });
  }
  return saida;
}
// Leitura pública (sem token)
export async function apiPublica(caminho) {
  const res = await fetch(base + caminho);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Erro na requisição.");
  return json;
}
