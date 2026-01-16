import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithPassword } from '../services/api';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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
      const response = await loginWithPassword(formData.email, null, formData.password);
      
      console.log('✅ Login response received:', response);
      console.log('Response type:', typeof response);
      console.log('Response keys:', Object.keys(response || {}));
      
      // Si OTP requis, rediriger vers la page de vérification OTP
      if (response && response.requires_otp) {
        console.log('🔐 OTP required - redirecting to verify-otp');
        navigate('/verify-otp');
        return;
      }
      
      // Si changement de mot de passe requis
      if (response && response.require_password_change) {
        console.log('🔄 Password change required - redirecting to change-password');
        // Stocker temporairement le token si disponible
        if (response.access_token) {
          // setTokens sera appelé par le backend
        }
        navigate('/change-password');
        return;
      }
      
      // Sinon, rediriger directement vers le dashboard
      console.log('✅ Login successful - redirecting to dashboard');
      navigate('/dashboard');
    } catch (err) {
      console.error('❌ Login error:', err);
      const errorMsg = err && err.message ? err.message : 'Email ou mot de passe incorrect';
      console.error('Error message:', errorMsg);
      setError(errorMsg);
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <img src="/logo.jpg" alt="FRÈRE-UNIS Logo" className="logo" />
          <h1>ERP FRÈRE-UNIS</h1>
          <h2>Espace Administrateur</h2>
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
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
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
