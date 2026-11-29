import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
export default function ProtectedRoute({ tipo, children }) {
  const { session, usuario, carregando } = useAuth();
  if (carregando) return <p style={{ padding: 24 }}>Carregando…</p>;
  if (session && !usuario) return <Navigate to="/login" replace />;   // logou mas o backend não respondeu: o Login mostra o aviso
  if (!session) return <Navigate to="/publico" replace />;   // visitante sempre cai na tela de visualização; o login é só pelo botão do administrador
  if (tipo && ![].concat(tipo).includes(usuario.tipo)) return <Navigate to={usuario.tipo === "professor" ? "/professor" : "/"} replace />;
  return children;
}
