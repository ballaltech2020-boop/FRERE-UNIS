import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { changePassword, getCurrentUserInfo, clearTokens } from '../services/api';
import './ChangePassword.css';

function ChangePassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userInfo, setUserInfo] = useState(null);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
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
      setError('Les nouveaux mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    if (formData.newPassword.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères');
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

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  return (
    <div className="change-password-container">
      <div className="change-password-card">
        <div className="change-password-header">
          <div className="change-password-icon">
            🔐
          </div>
          <h2>Changement de mot de passe requis</h2>
          <p className="change-password-description">
            {userInfo ? (
              <>
                Bonjour <strong>{userInfo.first_name} {userInfo.last_name}</strong>,
                <br />
                Pour des raisons de sécurité, vous devez changer votre mot de passe avant de continuer à utiliser l'application.
              </>
            ) : (
              "Pour des raisons de sécurité, vous devez changer votre mot de passe avant de continuer à utiliser l'application."
            )}
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="change-password-form">
          {error && <div className="alert-message alert-error">{error}</div>}
          {success && <div className="alert-message alert-success">{success}</div>}
          
          <div className="form-group">
            <label htmlFor="currentPassword">Mot de passe actuel</label>
            <div className="password-input-wrapper">
              <input
                type={showPasswords.current ? "text" : "password"}
                id="currentPassword"
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                placeholder="Entrez votre mot de passe actuel"
                required
                disabled={loading}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => togglePasswordVisibility('current')}
                disabled={loading}
              >
                {showPasswords.current ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">Nouveau mot de passe</label>
            <div className="password-input-wrapper">
              <input
                type={showPasswords.new ? "text" : "password"}
                id="newPassword"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Minimum 8 caractères"
                required
                minLength="8"
                disabled={loading}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => togglePasswordVisibility('new')}
                disabled={loading}
              >
                {showPasswords.new ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            <div className="password-hint">
              Minimum 8 caractères avec au moins un caractère spécial
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</label>
            <div className="password-input-wrapper">
              <input
                type={showPasswords.confirm ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Répétez le nouveau mot de passe"
                required
                minLength="8"
                disabled={loading}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => togglePasswordVisibility('confirm')}
                disabled={loading}
              >
                {showPasswords.confirm ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="change-password-button"
            disabled={loading}
          >
            {loading && <span className="spinner"></span>}
            {loading ? 'Changement en cours...' : 'Changer le mot de passe'}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="logout-button"
            disabled={loading}
          >
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChangePassword;
