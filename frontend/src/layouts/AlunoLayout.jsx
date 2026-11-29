import { Outlet } from "react-router-dom";
import { Home, Landmark, BarChart3, Globe } from "lucide-react";
import Sidebar from "../components/Sidebar";
import TemaToggle from "../components/TemaToggle";
const ITENS = [["/", "Início — Quem Sou Eu?", Home, true], ["/sesi", "SESI", Landmark], ["/senai", "SENAI", Landmark],
  ["/progresso", "Meu progresso", BarChart3, false, true], ["/publico", "Ver portfólio público", Globe]];
export default function AlunoLayout() { return <div className="layout"><Sidebar itens={ITENS} /><TemaToggle /><main className="conteudo"><Outlet /></main></div>; }
