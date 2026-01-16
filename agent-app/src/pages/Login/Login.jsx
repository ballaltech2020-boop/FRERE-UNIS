import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithPin, getCurrentUserInfo, setUserInfo } from '../../services/api';
import './Login.css';

function Login() {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Login avec PIN (sans OTP pour POS)
      await loginWithPin(phone, pin);
      
      // Récupérer les informations de l'utilisateur
      const userInfo = await getCurrentUserInfo();
      setUserInfo(userInfo);
      
      // Vérifier le rôle POS (manager, cashier, storekeeper)
      if (!['manager', 'cashier', 'storekeeper'].includes(userInfo.role)) {
        setError('Accès réservé aux utilisateurs POS uniquement');
        setLoading(false);
        return;
      }

      // Rediriger vers le dashboard
      navigate('/');
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Échec de la connexion. Vérifiez vos identifiants.');
    } finally {
      setLoading(false);
    }
  };

  const handlePinInput = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Seulement des chiffres
    if (value.length <= 6) {
      setPin(value);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🏪 FRÈRES-UNIS</h1>
          <p>Point de Vente - Agent</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="login-error">
              ⚠️ {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="phone">📱 Téléphone</label>
            <input
              type="tel"
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+224 XXX XX XX XX"
              required
              disabled={loading}
              autoComplete="tel"
            />
          </div>

          <div className="form-group">
            <label htmlFor="pin">🔐 Code PIN (6 chiffres)</label>
            <input
              type="password"
              id="pin"
              value={pin}
              onChange={handlePinInput}
              placeholder="••••••"
              maxLength="6"
              pattern="\d{6}"
              required
              disabled={loading}
              autoComplete="off"
              inputMode="numeric"
            />
            <small className="pin-hint">Entrez votre code PIN à 6 chiffres</small>
          </div>

          <button 
            type="submit" 
            className="btn-login"
            disabled={loading || phone.length === 0 || pin.length !== 6}
          >
            {loading ? '⏳ Connexion...' : '✓ Se connecter'}
          </button>
        </form>

        <div className="login-footer">
          <p>© 2026 FRÈRES-UNIS - Tous droits réservés</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
