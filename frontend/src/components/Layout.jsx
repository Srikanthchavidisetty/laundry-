
import { Link, useNavigate } from 'react-router-dom';
import {
  WashingMachine,
  LogOut,
  LayoutDashboard,
  Store,
  Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/">
          <span className="brand-icon">
            <WashingMachine size={23} />
          </span>
          <span>
            freshfold
            <small>LAUNDRY, SIMPLIFIED</small>
          </span>
        </Link>

        <div className="side-label">WORKSPACE</div>

        <Link to="/dashboard" className="side-link">
          <LayoutDashboard size={18} />
          Dashboard
        </Link>

        <Link to="/shops" className="side-link">
          <Store size={18} />
          Explore shops
        </Link>

        <Link to="/notifications" className="side-link">
          <Bell size={18} />
          Notifications
        </Link>

        <div className="side-bottom">
          <div className="avatar">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>

          <div className="profile">
            <b>{user?.name || 'Account'}</b>
            <small>{user?.role || 'User'}</small>
          </div>

          <button
            className="logout-btn"
            type="button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <span>Smart Laundry Management</span>
          <span className="online-dot">● Workspace</span>
        </header>

        <div className="page-content">
          {children}
        </div>
      </main>
    </div>
  );
}
