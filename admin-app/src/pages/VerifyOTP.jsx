import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { verifyOTP, getCurrentUserInfo, setUserInfo, getPendingLogin, clearPendingLogin } from '../services/api';
import './VerifyOTP.css';

function VerifyOTP() {
  const navigate = useNavigate();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    // Vérifier si un login est en attente
    const pendingEmail = getPendingLogin();
    if (!pendingEmail) {
      // Si pas de login en attente, rediriger vers la page de connexion
      navigate('/login');
      return;
    }
    setEmail(pendingEmail);
  }, [navigate]);

  const handleOtpInput = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Seulement des chiffres
    if (value.length <= 6) {
      setOtp(value);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (otp.length !== 6) {
      setError('Le code OTP doit contenir 6 chiffres');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Vérifier le code OTP
      const otpResponse = await verifyOTP(email, otp);
      console.log('OTP verification response:', otpResponse);
      
      // Récupérer les informations de l'utilisateur
      let userInfo;
      try {
        userInfo = await getCurrentUserInfo();
        console.log('Current user info:', userInfo);
      } catch (err) {
        console.error('Error fetching user info:', err);
        // Si on ne peut pas récupérer les infos, utiliser les données de la réponse OTP
        if (otpResponse && otpResponse.user) {
          userInfo = otpResponse.user;
        } else {
          throw new Error('Impossible de récupérer les informations utilisateur');
        }
      }
      
      // Stocker les informations utilisateur
      setUserInfo(userInfo);
      
      // Vérifier le rôle système (admin, checker, maker, user, partner, rh, finance)
      const systemRoles = ['admin', 'checker', 'maker', 'user', 'partner', 'rh', 'finance'];
      if (!systemRoles.includes(userInfo.role)) {
        setError('Accès réservé aux utilisateurs système uniquement');
        clearPendingLogin();
        setLoading(false);
        return;
      }

      // Nettoyer le login en attente
      clearPendingLogin();
      
      // Rediriger vers le dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 100);
    } catch (err) {
      console.error('OTP verification error:', err);
      setError(err.message || 'Code OTP invalide ou expiré');
      setLoading(false);
    }
  };

  const handleCancel = () => {
    clearPendingLogin();
    navigate('/login');
  };

  return (
    <div className="verify-otp-container">
      <div className="verify-otp-card">
        <div className="verify-otp-header">
          <img src="/logo.jpg" alt="FRÈRE-UNIS Logo" className="logo" />
          <h1>Vérification de sécurité</h1>
          <p>Un code OTP a été envoyé à <strong>{email}</strong></p>
        </div>

        <form onSubmit={handleSubmit} className="verify-otp-form">
          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="otp">Code OTP (6 chiffres)</label>
            <input
              type="text"
              id="otp"
              value={otp}
              onChange={handleOtpInput}
              placeholder="••••••"
              maxLength="6"
              pattern="\d{6}"
              autoFocus
              disabled={loading}
              inputMode="numeric"
              autoComplete="off"
              className="otp-input"
            />
            <small className="otp-hint">Entrez le code reçu par email</small>
          </div>

          <div className="button-group">
            <button 
              type="button"
              className="cancel-button"
              onClick={handleCancel}
              disabled={loading}
            >
              ← Retour
            </button>
            <button 
              type="submit" 
              className="verify-button"
              disabled={loading || otp.length !== 6}
            >
              {loading ? '⏳ Vérification...' : '✓ Vérifier'}
            </button>
          </div>

          <div className="resend-section">
            <p>Code non reçu ?</p>
            <button 
              type="button" 
              className="resend-button"
              disabled={loading}
            >
              Renvoyer le code
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default VerifyOTP;
