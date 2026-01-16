import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUserInfo, clearTokens } from '../../services/api';
import ChangePasswordModal from '../ChangePasswordModal/ChangePasswordModal';
import './Header.css';

function Header({ toggleSidebar, toggleCollapse, isCollapsed }) {
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const loadUserInfo = async () => {
    try {
      const user = await getCurrentUserInfo();
      setUserInfo(user);
    } catch (err) {
      console.error('Error loading user info:', err);
    }
  };

  useEffect(() => {
    loadUserInfo();
  }, []);

  const handleLogout = () => {
    clearTokens();
    navigate('/login');
    setShowUserMenu(false);
  };

  const getInitials = () => {
    if (!userInfo) return 'A';
    const firstInitial = userInfo.first_name?.[0] || '';
    const lastInitial = userInfo.last_name?.[0] || '';
    return (firstInitial + lastInitial).toUpperCase() || 'A';
  };

  const getDisplayName = () => {
    if (!userInfo) return 'Administrateur';
    return `${userInfo.first_name || ''} ${userInfo.last_name || ''}`.trim() || 'Administrateur';
  };

  const getRoleLabel = () => {
    if (!userInfo) return '';
    const roleLabels = {
      'admin': 'Admin',
      'checker': 'Checker',
      'maker': 'Maker',
      'user': 'Utilisateur',
      'partner': 'Partenaire',
      'rh': 'RH',
      'finance': 'Finance'
    };
    return roleLabels[userInfo.role] || userInfo.role;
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
        <h1 className="header-title">ERP FRÈRE-UNIS</h1>
      </div>

      <div className="header-right">
        <button className="notification-btn">
          🔔
          <span className="notification-badge">3</span>
        </button>

        <div className="user-menu">
          <button 
            className="user-btn"
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <div className="user-avatar">{getInitials()}</div>
            <div className="user-info">
              <span className="user-name">{getDisplayName()}</span>
              {userInfo && <span className="user-role">{getRoleLabel()}</span>}
            </div>
            <span className="dropdown-arrow">▼</span>
          </button>

          {showUserMenu && (
            <div className="user-dropdown">
              <button 
                onClick={() => {
                  navigate('/profil');
                  setShowUserMenu(false);
                }}
                className="dropdown-item"
              >
                👤 Mon profil
              </button>
              <button 
                onClick={() => {
                  setShowPasswordModal(true);
                  setShowUserMenu(false);
                }}
                className="dropdown-item"
              >
                🔐 Changer le mot de passe
              </button>
              <hr className="dropdown-divider" />
              <button 
                onClick={handleLogout}
                className="dropdown-item logout"
              >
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
