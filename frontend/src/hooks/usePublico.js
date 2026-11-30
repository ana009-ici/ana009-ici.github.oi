import { useEffect, useState } from "react";
import { apiPublica } from "../services/api";
// Dados da visão pública, compartilhados entre todas as páginas (Início, Quem Sou Eu, SESI, SENAI).
// Ao trocar de página os dados já em memória aparecem na hora e são atualizados em segundo plano.
// Atualiza ao abrir, a cada 30 s e quando a aba volta ao foco, sem repetir pedidos em sequência.
const INTERVALO = 30000, MIN_ENTRE = 4000;
let dado = null, erroAtual = "", json = "", busca = null, ultima = 0;
const ouvintes = new Set();
function ler() {
  if (busca) return busca;
  if (Date.now() - ultima < MIN_ENTRE) return Promise.resolve();
  busca = apiPublica("/publico/portfolio")
    .then((x) => { const s = JSON.stringify(x); if (s !== json) { json = s; dado = x; } erroAtual = ""; })   // só re-renderiza se algo mudou
    .catch((e) => { if (!dado) erroAtual = e.message; })
    .finally(() => { busca = null; ultima = Date.now(); ouvintes.forEach((f) => f()); });
  return busca;
}
export function usePublico() {
  const [, atualizar] = useState(0);
  useEffect(() => {
    const f = () => atualizar((n) => n + 1);
    ouvintes.add(f); ler();
    const t = setInterval(() => document.visibilityState === "visible" && ler(), INTERVALO);
    const foco = () => document.visibilityState === "visible" && ler();
    document.addEventListener("visibilitychange", foco); window.addEventListener("focus", foco);
    return () => { ouvintes.delete(f); clearInterval(t); document.removeEventListener("visibilitychange", foco); window.removeEventListener("focus", foco); };
  }, []);
  return { d: dado, erro: dado ? "" : erroAtual };
}
