import { Navigate } from 'react-router-dom';
import { getAccessToken } from '../../services/api';

function ProtectedRoute({ children }) {
  const token = getAccessToken();

  if (!token) {
    // Rediriger vers la page de login si pas de token
    return <Navigate to="/login" replace />;
  }

  // Vérifier si l'utilisateur doit changer son mot de passe
  const userInfo = localStorage.getItem('user_info');
  if (userInfo) {
    try {
      const user = JSON.parse(userInfo);
      if (user.require_password_change) {
        return <Navigate to="/change-password" replace />;
      }
    } catch (e) {
      console.error('Error parsing user_info:', e);
    }
  }

  return children;
}

export default ProtectedRoute;
