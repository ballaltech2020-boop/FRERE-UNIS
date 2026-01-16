import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout, getUserInfo } from '../../services/api';
import ChangePasswordModal from '../ChangePasswordModal/ChangePasswordModal';
import './Header.css';

function Header({ toggleSidebar, toggleCollapse, isCollapsed }) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const userInfo = getUserInfo(); // Récupérer directement sans useEffect
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Même en cas d'erreur, rediriger vers login
      navigate('/login');
    }
  };

  const getInitials = () => {
    if (!userInfo) return 'AG';
    const firstInitial = userInfo.first_name?.[0] || '';
    const lastInitial = userInfo.last_name?.[0] || '';
    return (firstInitial + lastInitial).toUpperCase() || 'AG';
  };

  const getUserDisplayName = () => {
    if (!userInfo) return 'Agent';
    return `${userInfo.first_name || ''} ${userInfo.last_name || ''}`.trim() || userInfo.username || 'Agent';
  };

  return (
    <header className={`header ${isCollapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="header-left">
        <button className="menu-toggle" onClick={toggleSidebar}>
          ☰
        </button>
        <button className="collapse-toggle" onClick={toggleCollapse} title={isCollapsed ? 'Étendre' : 'Réduire'}>
          {isCollapsed ? '»' : '«'}
        </button>
        <h1 className="header-title">Point de Vente</h1>
      </div>

      <div className="header-right">
        <button className="notification-btn">
          🔔
          <span className="notification-badge">2</span>
        </button>

        <div className="user-menu">
          <button 
            className="user-btn"
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <div className="user-avatar">{getInitials()}</div>
            <span className="user-name">{getUserDisplayName()}</span>
            <span className="dropdown-arrow">▼</span>
          </button>

          {showUserMenu && (
            <div className="user-dropdown">
              <a href="/profil" className="dropdown-item">
                👤 Mon profil
              </a>
              <button 
                onClick={() => {
                  setShowPasswordModal(true);
                  setShowUserMenu(false);
                }}
                className="dropdown-item"
              >
                🔐 Changer le mot de passe
              </button>
              {userInfo && (
                <div className="dropdown-item user-role">
                  🏷️ {userInfo.role}
                </div>
              )}
              <hr className="dropdown-divider" />
              <button onClick={handleLogout} className="dropdown-item logout">
                🚪 Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>

      <ChangePasswordModal 
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </header>
  );
}

export default Header;
