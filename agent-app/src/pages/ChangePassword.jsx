import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { changePassword, getCurrentUserInfo, clearTokens } from '../services/api';
import './Login.css';

function ChangePassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userInfo, setUserInfo] = useState(null);
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    // Récupérer les infos utilisateur depuis localStorage
    const storedUserInfo = localStorage.getItem('user_info');
    if (storedUserInfo) {
      try {
        setUserInfo(JSON.parse(storedUserInfo));
      } catch (e) {
        console.error('Error parsing user info:', e);
      }
    }
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validation
    if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
      setError('Veuillez remplir tous les champs');
      setLoading(false);
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    // Vérifier la longueur minimale
    if (formData.newPassword.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      setLoading(false);
      return;
    }

    // Vérifier si le mot de passe contient au moins un caractère spécial
    const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;
    if (!specialCharRegex.test(formData.newPassword)) {
      setError('Le mot de passe doit contenir au moins un caractère spécial (!@#$%^&*(),.?":{}|<>)');
      setLoading(false);
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setError('Le nouveau mot de passe doit être différent de l\'ancien');
      setLoading(false);
      return;
    }

    try {
      // Utiliser le nouvel endpoint /auth/change-password
      await changePassword(
        formData.currentPassword,
        formData.newPassword,
        formData.confirmPassword
      );

      // Récupérer les infos utilisateur à jour pour mettre à jour le localStorage
      const updatedUserInfo = await getCurrentUserInfo();
      localStorage.setItem('user_info', JSON.stringify(updatedUserInfo));

      setSuccess('Mot de passe changé avec succès !');
      
      // Rediriger vers le dashboard après 2 secondes
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      console.error('Password change error:', err);
      setError(err.message || 'Erreur lors du changement de mot de passe');
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearTokens();
    navigate('/login');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <img src="/logo.jpg" alt="FRÈRE-UNIS Logo" className="logo" />
          <h1>ERP FRÈRE-UNIS</h1>
          <h2>Changement de mot de passe requis</h2>
          <p style={{ fontSize: '14px', color: '#666', marginTop: '10px', lineHeight: '1.6' }}>
            {userInfo ? (
              <>
                Bonjour <strong style={{ color: '#dc2626' }}>{userInfo.first_name} {userInfo.last_name}</strong>,
                <br />
                Pour des raisons de sécurité, vous devez changer votre mot de passe avant de continuer.
              </>
            ) : (
              "Pour des raisons de sécurité, vous devez changer votre mot de passe avant de continuer."
            )}
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}
          {success && (
            <div style={{ 
              padding: '12px', 
              marginBottom: '20px', 
              backgroundColor: '#10b981', 
              color: 'white', 
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              {success}
            </div>
          )}
          
          <div className="form-group">
            <label htmlFor="currentPassword">Mot de passe actuel</label>
            <input
              type="password"
              id="currentPassword"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">Nouveau mot de passe</label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              required
              disabled={loading}
            />
            <small style={{ fontSize: '12px', color: '#666', display: 'block', marginTop: '5px' }}>
              Minimum 8 caractères, incluant au moins un caractère spécial
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Changement en cours...' : 'Changer le mot de passe'}
          </button>

          <button 
            type="button" 
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '12px',
              marginTop: '10px',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChangePassword;
