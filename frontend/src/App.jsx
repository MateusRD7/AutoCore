import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Vendas from './pages/Vendas';
import NovaVenda from './pages/NovaVenda';
import Produtos from './pages/Produtos';
import Servicos from './pages/Servicos';
import Veiculos from './pages/Veiculos';
import Historico from './pages/Historico';
import Usuarios from './pages/Usuarios';
import Config from './pages/Config';
import Loading from './components/Loading';
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;

  return children;
}


function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <Loading />;
  if (user) return <Navigate to="/" replace />;

  return children;
}

export default function App() {

  return (
    <Routes>

      <Route path="/login" element={
        <PublicRoute><Login /></PublicRoute>
      } />


      <Route path="/" element={
        <PrivateRoute><Layout /></PrivateRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="vendas" element={<Vendas />} />
        <Route path="vendas/nova" element={<NovaVenda />} />
        <Route path="produtos" element={<Produtos />} />
        <Route path="servicos" element={<Servicos />} />
        <Route path="veiculos" element={<Veiculos />} />
        <Route path="historico" element={<Historico />} />
        <Route path="usuarios" element={<Usuarios />} />
        <Route path="config" element={<Config />} />
      </Route>


      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}