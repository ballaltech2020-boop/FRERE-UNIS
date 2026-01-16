import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

function Sidebar({ isOpen, toggleSidebar, isCollapsed }) {
  const [openMenus, setOpenMenus] = useState({});

  const toggleMenu = (index) => {
    setOpenMenus(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };
  const menuItems = [
    {
      title: 'Tableau de bord',
      icon: '📊',
      path: '/dashboard'
    },
    {
      title: 'Vente au comptoir',
      icon: '🛒',
      path: '/vente-comptoir'
    },
    {
      title: 'Mes ventes',
      icon: '💰',
      path: '/mes-ventes'
    },
    {
      title: 'Commandes',
      icon: '📋',
      path: '/commandes'
    },
    {
      title: 'Stock disponible',
      icon: '📦',
      path: '/stock'
    },
    {
      title: 'Mon profil',
      icon: '👤',
      path: '/profil'
    },
    {
      title: 'Paramètres',
      icon: '⚙️',
      path: '/parametres'
    }
  ];

  return (
    <>
      <div className={`sidebar ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <img src="/logo.jpg" alt="FRÈRE-UNIS" className="sidebar-logo" />
          {!isCollapsed && (
            <>
              <h3>FRÈRE-UNIS</h3>
              <p>Espace Agent</p>
            </>
          )}
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) => 
                isActive ? 'menu-link active' : 'menu-link'
              }
            >
              <span className="menu-icon">{item.icon}</span>
              <span className="menu-text">{item.title}</span>
            </NavLink>
          ))}
        </nav>
      </div>
      {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}
    </>
  );
}

export default Sidebar;
