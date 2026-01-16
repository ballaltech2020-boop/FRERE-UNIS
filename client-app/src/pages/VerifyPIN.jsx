import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithPin, getPendingLogin } from '../services/api';
import './VerifyPIN.css';

export default function VerifyPIN() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const pendingPhone = getPendingLogin();
    if (!pendingPhone) {
      navigate('/login');
      return;
    }
    setPhone(pendingPhone);
  }, [navigate]);

  const handlePINChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPin(value);
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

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
      const response = await loginWithPin(phone, pin);
      
      if (response.access_token) {
        // PIN vérifié avec succès
        navigate('/dashboard');
      } else {
        setError('Erreur lors de la vérification du PIN');
      }
    } catch (err) {
      console.error('PIN verification error:', err);
      setError(err.message || 'Code PIN incorrect');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="verify-pin-container">
      <div className="verify-pin-card">
        <div className="pin-icon">🔐</div>
        <h1>Vérification de sécurité</h1>
        <p className="pin-subtitle">Entrez votre code PIN à 4-6 chiffres</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="pin">Code PIN</label>
            <input
              id="pin"
              type="password"
              inputMode="numeric"
              placeholder="••••"
              value={pin}
              onChange={handlePINChange}
              disabled={loading}
              maxLength="6"
              required
              autoFocus
            />
            <div className="pin-length">{pin.length}/6</div>
          </div>

          <button
            type="submit"
            disabled={loading || pin.length < 4}
            className="submit-button"
          >
            {loading ? 'Vérification...' : 'Confirmer'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => navigate('/login')}
          className="back-button"
          disabled={loading}
        >
          Retour
        </button>
      </div>
    </div>
  );
}
