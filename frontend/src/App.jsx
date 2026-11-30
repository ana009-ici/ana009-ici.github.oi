import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
const AuthLayout = lazy(() => import("./layouts/AuthLayout"));
const AlunoLayout = lazy(() => import("./layouts/AlunoLayout"));
const ProfessorLayout = lazy(() => import("./layouts/ProfessorLayout"));
const Login = lazy(() => import("./pages/auth/Login"));
const Cadastro = lazy(() => import("./pages/auth/Cadastro"));
const RecuperarSenha = lazy(() => import("./pages/auth/RecuperarSenha"));
const Inicio = lazy(() => import("./pages/aluno/Inicio"));
const Perfil = lazy(() => import("./pages/aluno/Perfil"));
const Progresso = lazy(() => import("./pages/aluno/Progresso"));
const Configuracoes = lazy(() => import("./pages/aluno/Configuracoes"));
const Areas = lazy(() => import("./pages/sesi/Areas"));
const Secoes = lazy(() => import("./pages/sesi/Secoes"));
const Secao = lazy(() => import("./pages/sesi/Secao"));
const RegistroDetalhe = lazy(() => import("./pages/sesi/RegistroDetalhe"));
const Unidades = lazy(() => import("./pages/senai/Unidades"));
const RegistrosSENAI = lazy(() => import("./pages/senai/Registros"));
const Projetos = lazy(() => import("./pages/senai/Projetos"));
const ProjetoDetalhe = lazy(() => import("./pages/senai/ProjetoDetalhe"));
const Dashboard = lazy(() => import("./pages/professor/Dashboard"));
const Alunos = lazy(() => import("./pages/professor/Alunos"));
const PortfolioAluno = lazy(() => import("./pages/professor/PortfolioAluno"));
const Avaliacao = lazy(() => import("./pages/professor/Avaliacao"));

import PublicoLayout from "./layouts/PublicoLayout";
import PublicoInicio from "./pages/publico/Inicio";
import PublicoPerfil from "./pages/publico/QuemSouEu";
import PublicoSesi from "./pages/publico/Sesi";
import PublicoSenai from "./pages/publico/Senai";
const Midias = lazy(() => import("./pages/aluno/Midias"));

export default function App() {
  return (
    <Suspense fallback={<p style={{ padding: 24 }}>Carregando…</p>}>
    <Routes>
      <Route path="/publico" element={<PublicoLayout />}>
        <Route index element={<PublicoInicio />} />
        <Route path="quem-sou-eu" element={<PublicoPerfil />} />
        <Route path="sesi" element={<PublicoSesi />} />
        <Route path="senai" element={<PublicoSenai />} />
      </Route>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/recuperar-senha" element={<RecuperarSenha />} />
      </Route>
      <Route element={<ProtectedRoute tipo={["aluno", "administrador"]}><AlunoLayout /></ProtectedRoute>}>
        <Route path="/" element={<Inicio />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/progresso" element={<Progresso />} />
        <Route path="/configuracoes" element={<Configuracoes />} />
        <Route path="/midias" element={<Midias />} />
        <Route path="/sesi" element={<Areas />} />
        <Route path="/sesi/:areaId" element={<Secoes />} />
        <Route path="/sesi/:areaId/:secao" element={<Secao />} />
        <Route path="/senai" element={<Unidades />} />
        <Route path="/senai/registro/:id" element={<RegistroDetalhe tipo="senai" />} />
        <Route path="/senai/projeto/:id" element={<ProjetoDetalhe />} />
        <Route path="/senai/:unidadeId" element={<Secoes inst="senai" />} />
        <Route path="/senai/:unidadeId/registros" element={<RegistrosSENAI />} />
        <Route path="/senai/:unidadeId/projetos" element={<Projetos />} />
        <Route path="/senai/:unidadeId/:secao" element={<Secao inst="senai" />} />
      </Route>
      <Route path="/professor" element={<ProtectedRoute tipo="professor"><ProfessorLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="alunos" element={<Alunos />} />
        <Route path="alunos/:id" element={<PortfolioAluno />} />
        <Route path="alunos/:id/avaliacao" element={<Avaliacao />} />
      </Route>
      <Route path="*" element={<Navigate to="/publico" replace />} />
    </Routes>
    </Suspense>
  );
}
