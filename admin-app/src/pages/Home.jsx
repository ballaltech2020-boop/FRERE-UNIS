import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAccessToken, getUserInfo } from '../services/api';

function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    const accessToken = getAccessToken();
    const userInfo = getUserInfo();
    const pendingLogin = localStorage.getItem('pending_login');

    // Si l'utilisateur a un login en attente (OTP non complété)
    if (pendingLogin && !accessToken) {
      navigate('/verify-otp', { replace: true });
      return;
    }

    // Si l'utilisateur est connecté
    if (accessToken && userInfo) {
      navigate('/dashboard', { replace: true });
      return;
    }

    // Sinon, aller à la connexion
    navigate('/login', { replace: true });
  }, [navigate]);

  return null;
}

export default Home;
