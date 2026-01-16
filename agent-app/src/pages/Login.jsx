import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithPassword, getCurrentUserInfo, setUserInfo } from '../services/api';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!formData.email || !formData.password) {
      setError('Veuillez remplir tous les champs');
      setLoading(false);
      return;
    }

    try {
      // Connexion avec email et mot de passe via API
      await loginWithPassword(formData.email, null, formData.password);
      
      // Récupérer les informations de l'utilisateur
      const userInfo = await getCurrentUserInfo();
      setUserInfo(userInfo);
      
      // Vérifier le rôle POS (manager, cashier, storekeeper)
      if (!['manager', 'cashier', 'storekeeper'].includes(userInfo.role)) {
        setError('Accès réservé aux utilisateurs POS uniquement');
        setLoading(false);
        return;
      }

      // Vérifier si le compte est actif
      if (userInfo.is_active === false) {
        setError('Votre compte a été désactivé. Contactez votre administrateur.');
        setLoading(false);
        return;
      }

      // Vérifier les heures de connexion autorisées
      if (userInfo.allowed_login_start && userInfo.allowed_login_end) {
        const now = new Date();
        const currentTime = now.toTimeString().split(' ')[0]; // Format HH:MM:SS
        
        const startTime = userInfo.allowed_login_start.includes('T') 
          ? userInfo.allowed_login_start.split('T')[1].split('.')[0] 
          : userInfo.allowed_login_start;
        const endTime = userInfo.allowed_login_end.includes('T') 
          ? userInfo.allowed_login_end.split('T')[1].split('.')[0] 
          : userInfo.allowed_login_end;

        if (currentTime < startTime || currentTime > endTime) {
          setError(`Connexion autorisée uniquement entre ${startTime.substring(0,5)} et ${endTime.substring(0,5)}`);
          setLoading(false);
          return;
        }
      }

      // Vérifier si changement de mot de passe requis
      if (userInfo.require_password_change) {
        navigate('/change-password');
        return;
      }

      // Redirection vers le dashboard
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Email ou mot de passe incorrect');
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <img src="/logo.jpg" alt="FRÈRE-UNIS Logo" className="logo" />
          <h1>ERP FRÈRE-UNIS</h1>
          <h2>Espace Agent</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="votre.email@exemple.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="form-footer">
            <a href="/forgot-password" className="forgot-password-link">
              Mot de passe oublié ?
            </a>
          </div>

          <button 
            type="submit" 
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
