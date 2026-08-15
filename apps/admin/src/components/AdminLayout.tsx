import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { logoutAdmin } from '../lib/api';

export function AdminLayout() {
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">cansy admin</div>
        <nav>
          <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/">
            Dashboard
          </NavLink>
          <NavLink
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            to="/users"
          >
            Kullanıcılar
          </NavLink>
          <NavLink
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            to="/engagement"
          >
            Engagement
          </NavLink>
          <NavLink
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            to="/audit-log"
          >
            Audit log
          </NavLink>
          <div className="nav-section">Yakında</div>
          <span className="nav-disabled">Bildirimler</span>
          <span className="nav-disabled">Destek</span>
          <span className="nav-disabled">AI & Ayarlar</span>
        </nav>
        <div style={{ marginTop: 24, padding: '0 8px' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              void logoutAdmin().finally(() => {
                navigate('/login');
              });
            }}
          >
            Çıkış
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
