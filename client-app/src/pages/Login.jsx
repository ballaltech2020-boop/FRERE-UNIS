import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithPin } from '../services/api';
import './Login.css';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validatePhone = (value) => {
    // Valider le format du téléphone (format international ou local)
    const phoneRegex = /^(\+?[1-9]\d{1,14}|[0-9]{8,15})$/;
    return phoneRegex.test(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!phone.trim()) {
      setError('Le numéro de téléphone est requis');
      return;
    }

    if (!validatePhone(phone)) {
      setError('Numéro de téléphone invalide');
      return;
    }

    if (!pin) {
      setError('Le code PIN est requis');
      return;
    }

    if (pin.length < 4) {
      setError('Le code PIN doit contenir au moins 4 chiffres');
      return;
    }

    setLoading(true);

    try {
      await loginWithPin(phone, pin);
      
      // Rediriger vers le dashboard
      navigate('/dashboard');
    } catch (err) {
      console.error('Full error:', err);
      setError(err.message || 'Erreur lors de la connexion. Vérifiez vos identifiants.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <img src="/logo.jpg" alt="FRÈRE-UNIS" className="logo" />
        <h1>Connexion</h1>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="phone">Numéro de téléphone</label>
            <input
              id="phone"
              type="tel"
              placeholder=""
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (error) setError('');
              }}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="pin">Code PIN</label>
            <div className="password-input-wrapper">
              <input
                id="pin"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                placeholder=""
                value={pin}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setPin(value);
                  if (error) setError('');
                }}
                disabled={loading}
                maxLength="6"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPin(!showPin)}
                disabled={loading}
                title={showPin ? 'Masquer le PIN' : 'Afficher le PIN'}
              >
                {showPin ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Connexion en cours...' : 'Connexion'}
          </button>
        </form>

        <div className="register-link">
          Pas encore de compte ? <a href="/register">S'inscrire</a>
        </div>

        <div className="footer-text">
          <p>© 2024 FRERE-UNIS. Tous droits réservés.</p>
        </div>
      </div>
    </div>
  );
}
