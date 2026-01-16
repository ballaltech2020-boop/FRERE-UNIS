import { Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { clearTokens } from '../../services/api';
import './MainLayout.css';

function MainLayout() {
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}');

  const handleLogout = () => {
    clearTokens();
    navigate('/login');
  };

  return (
    <div className="main-layout">
      <header className="client-header">
        <div className="header-left">
          <img src="/logo.jpg" alt="FRÈRE-UNIS" className="header-logo" />
          <h1>FRÈRE-UNIS</h1>
        </div>
        
        <nav className="header-nav">
          <button onClick={() => navigate('/dashboard')} className="nav-link">
            🏠 Accueil
          </button>
          <button onClick={() => navigate('/my-pos')} className="nav-link">
            🏪 POS
          </button>
          <button onClick={() => navigate('/invoices')} className="nav-link">
            📄 Factures
          </button>
          <button onClick={() => navigate('/payments')} className="nav-link">
            💳 Paiements
          </button>
          <button onClick={() => navigate('/returns')} className="nav-link">
            ↩️ Retours
          </button>
        </nav>

        <div className="header-right">
          <div className="user-menu">
            <button 
              className="user-button"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <span className="user-avatar">
                {userInfo.first_name?.[0]}{userInfo.last_name?.[0]}
              </span>
              <span className="user-name">
                {userInfo.first_name} {userInfo.last_name}
              </span>
              <span className="dropdown-icon">▼</span>
            </button>

            {showUserMenu && (
              <div className="user-dropdown">
                <button onClick={() => {
                  navigate('/profile');
                  setShowUserMenu(false);
                }}>
                  👤 Mon profil
                </button>
                <button onClick={handleLogout} className="logout-btn">
                  🚪 Déconnexion
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="client-footer">
        <p>&copy; 2026 FRÈRE-UNIS - Tous droits réservés</p>
      </footer>
    </div>
  );
}

export default MainLayout;
