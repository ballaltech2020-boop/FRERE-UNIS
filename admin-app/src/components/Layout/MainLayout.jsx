import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { getAccessToken, clearTokens } from '../../services/api';
import Sidebar from './Sidebar';
import Header from './Header';
import './MainLayout.css';

function MainLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    // Vérifier si l'utilisateur est connecté
    const token = getAccessToken();
    if (!token) {
      // Rediriger vers login si pas de token
      navigate('/login', { replace: true });
    }

    // Ajouter un listener pour les changements d'onglet (détection de logout)
    const handleStorageChange = (e) => {
      if (e.key === 'access_token' && !e.newValue) {
        // Token a été supprimé dans un autre onglet
        console.log('📌 Token supprimé - redirection vers login');
        navigate('/login', { replace: true });
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [navigate]);

  // Ajouter un interceptor global pour les erreurs 401
  useEffect(() => {
    const handleUnauthorized = (event) => {
      // Vérifier si c'est une erreur d'authentification
      if (event.detail && event.detail.status === 401) {
        console.warn('🔐 Erreur d\'authentification détectée - redirection vers login');
        clearTokens();
        navigate('/login', { replace: true });
      }
    };

    window.addEventListener('api-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('api-unauthorized', handleUnauthorized);
  }, [navigate]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const toggleCollapse = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className="main-layout">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} isCollapsed={sidebarCollapsed} />
      <Header toggleSidebar={toggleSidebar} toggleCollapse={toggleCollapse} isCollapsed={sidebarCollapsed} />
      <main className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
