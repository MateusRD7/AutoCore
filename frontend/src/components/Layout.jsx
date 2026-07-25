import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../hooks/useSettings';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  useSettings();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const workshopName = localStorage.getItem('workshop_name') || 'Oficina';
  const workshopType = localStorage.getItem('workshop_type') === 'motorcycle' ? 'Motos' : 'Carros';

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>🔧 {workshopName}</h2>
          <span>{workshopType} • {user.name}</span>
        </div>
        <ul className="sidebar-nav">
          <li><NavLink to="/"><span className="nav-icon">📊</span> Dashboard</NavLink></li>
          <li><NavLink to="/vendas"><span className="nav-icon">💰</span> Vendas</NavLink></li>
          <li><NavLink to="/vendas/nova"><span className="nav-icon">➕</span> Nova Venda</NavLink></li>
          <li><NavLink to="/produtos"><span className="nav-icon">📦</span> Estoque</NavLink></li>
          <li><NavLink to="/servicos"><span className="nav-icon">🔧</span> Serviços</NavLink></li>
          <li><NavLink to="/veiculos"><span className="nav-icon">🚗</span> Veículos</NavLink></li>
          <li><NavLink to="/historico"><span className="nav-icon">📋</span> Histórico</NavLink></li>
          {user.role === 'admin' && (
            <>
              <li><NavLink to="/usuarios"><span className="nav-icon">👥</span> Usuários</NavLink></li>
              <li><NavLink to="/config"><span className="nav-icon">⚙️</span> Configurações</NavLink></li>
            </>
          )}
          <li style={{ marginTop: 'auto', borderTop: '1px solid var(--gray-700)', paddingTop: '1rem' }}>
            <button onClick={handleLogout}>
              <span className="nav-icon">🚪</span> Sair
            </button>
          </li>
        </ul>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}