import { useEffect, useState } from "react";
import { api } from "../services/api";
// As seções do portfólio vêm da API (fonte única no backend): 7 no SESI e 8 no SENAI. Guardadas em memória após a 1ª leitura.
const cache = {};
export function useSecoes(inst = "sesi") {
  const [s, setS] = useState(cache[inst] || null);
  useEffect(() => { if (!cache[inst]) api(`/${inst}/secoes`).then((x) => { cache[inst] = x; setS(x); }).catch(() => {}); }, [inst]);
  return s;
}
