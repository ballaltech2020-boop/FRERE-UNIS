import { Navigate } from 'react-router-dom';
import { getAccessToken } from '../services/api';

function ProtectedRoute({ children }) {
  const accessToken = getAccessToken();
  const userInfo = localStorage.getItem('user_info');
  
  // Vérifier s'il y a un token et des infos utilisateur
  if (!accessToken || !userInfo) {
    console.log('Missing auth:', { hasToken: !!accessToken, hasUserInfo: !!userInfo });
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(userInfo);
    
    // Si l'utilisateur doit changer son mot de passe, le forcer
    if (user.require_password_change) {
      return <Navigate to="/change-password" replace />;
    }
  } catch (e) {
    console.error('Error parsing user_info:', e);
    localStorage.removeItem('user_info');
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
