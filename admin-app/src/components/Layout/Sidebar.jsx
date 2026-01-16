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
      title: 'Fournisseurs',
      icon: '🏭',
      subItems: [
        { title: 'Liste des fournisseurs', path: '/fournisseurs' },
        { title: 'Ajouter fournisseur', path: '/fournisseurs/ajouter' },
        { title: 'Factures', path: '/fournisseurs/factures' },
        { title: 'Achats retournés', path: '/fournisseurs/retours' },
        { title: 'Soldes', path: '/fournisseurs/soldes' }
      ]
    },
    {
      title: 'Clients',
      icon: '👥',
      subItems: [
        { title: 'Tous les clients', path: '/clients' },
        { title: 'Clients partenaires', path: '/clients/partenaires' },
        { title: 'Clients ordinaires', path: '/clients/ordinaires' },
        { title: 'Clients comptoir', path: '/clients/comptoir' },
        { title: 'Validation inscriptions', path: '/clients/validation-inscriptions' },
        { title: 'Soldes clients', path: '/clients/soldes' }
      ]
    },
    {
      title: 'Approvisionnements',
      icon: '📦',
      subItems: [
        { title: 'Liste des achats', path: '/approvisionnements/achats' },
        { title: 'Ajouter un achat', path: '/approvisionnements/ajouter' },
        { title: 'Retours fournisseurs', path: '/approvisionnements/retours' },
        { title: 'Bons de commande', path: '/approvisionnements/bons-commande' }
      ]
    },
    {
      title: 'Ventes',
      icon: '💰',
      subItems: [
        { title: 'Toutes les ventes', path: '/ventes' },
        { title: 'Ajouter une vente', path: '/ventes/ajouter' },
        { title: 'Ventes comptoir', path: '/ventes/comptoir' },
        { title: 'Récapitulatif caisse', path: '/ventes/caisse' },
        { title: 'Mises en attente', path: '/ventes/attente' },
        { title: 'Retours clients', path: '/ventes/retours' }
      ]
    },
    {
      title: 'Stock',
      icon: '📊',
      subItems: [
        { title: 'État des stocks', path: '/stock' },
        { title: 'Mouvements', path: '/stock/mouvements' },
        { title: 'Inventaire', path: '/stock/inventaire' }
      ]
    },
    {
      title: 'Points de vente',
      icon: '🏪',
      path: '/points-vente'
    },
    {
      title: 'Utilisateurs',
      icon: '👤',
      path: '/utilisateurs'
    },
    {
      title: 'Adresses',
      icon: '📍',
      subItems: [
        { title: 'Pays', path: '/adresses/pays' },
        { title: 'Régions', path: '/adresses/regions' },
        { title: 'Villes', path: '/adresses/villes' }
      ]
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
              <p></p>
            </>
          )}
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item, index) => (
            <div key={index} className="menu-item">
              {item.subItems ? (
                <>
                  <div className="menu-title" onClick={() => toggleMenu(index)}>
                    <span className="menu-icon">{item.icon}</span>
                    <span className="menu-text">{item.title}</span>
                    {!isCollapsed && (
                      <span className="menu-arrow">{openMenus[index] ? '▼' : '▶'}</span>
                    )}
                  </div>
                  <div className={`submenu ${openMenus[index] ? 'open' : ''}`}>
                    {item.subItems.map((subItem, subIndex) => (
                      <NavLink
                        key={subIndex}
                        to={subItem.path}
                        className={({ isActive }) => 
                          isActive ? 'submenu-link active' : 'submenu-link'
                        }
                      >
                        {subItem.title}
                      </NavLink>
                    ))}
                  </div>
                </>
              ) : (
                <NavLink
                  to={item.path}
                  className={({ isActive }) => 
                    isActive ? 'menu-link active' : 'menu-link'
                  }
                >
                  <span className="menu-icon">{item.icon}</span>
                  <span className="menu-text">{item.title}</span>
                </NavLink>
              )}
            </div>
          ))}
        </nav>
      </div>
      {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}
    </>
  );
}

export default Sidebar;
