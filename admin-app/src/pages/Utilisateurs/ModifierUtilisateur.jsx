import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getUserById, updateUser } from '../../services/api';
import './AjouterUtilisateur.css';

function ModifierUtilisateur() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [changePassword, setChangePassword] = useState(false);
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    phone: '',
    role: 'user',
    status: 'active',
    password: '',
    confirmPassword: '',
    allowed_login_start: '',
    allowed_login_end: '',
    require_password_change: false
  });

  useEffect(() => {
    loadUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadUserData = async () => {
    try {
      setLoadingData(true);
      const userData = await getUserById(id);
      
      setFormData({
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        username: userData.username || '',
        email: userData.email || '',
        phone: userData.phone || '',
        role: userData.role || 'user',
        status: userData.status || 'active',
        password: '',
        confirmPassword: '',
        allowed_login_start: userData.allowed_login_start || '',
        allowed_login_end: userData.allowed_login_end || '',
        require_password_change: userData.require_password_change || false
      });
      
      setLoadingData(false);
    } catch (err) {
      console.error('Error loading user:', err);
      setError(err.message || 'Erreur lors du chargement de l\'utilisateur');
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validation des horaires de connexion
    if (formData.allowed_login_start && formData.allowed_login_end) {
      // Accepter 00:00 comme minuit (fin de journée)
      const endTime = formData.allowed_login_end === '00:00' || formData.allowed_login_end === '00:00:00' 
        ? '24:00' 
        : formData.allowed_login_end;
      
      if (formData.allowed_login_start >= endTime) {
        setError('L\'heure de début doit être antérieure à l\'heure de fin. Pour "jusqu\'à minuit", utilisez 23:59');
        setLoading(false);
        return;
      }
    }

    // Validation si changement de mot de passe
    if (changePassword) {
      if (formData.password !== formData.confirmPassword) {
        setError('Les mots de passe ne correspondent pas');
        setLoading(false);
        return;
      }

      if (formData.password.length < 8) {
        setError('Le mot de passe doit contenir au moins 8 caractères');
        setLoading(false);
        return;
      }

      // Vérifier si le mot de passe contient au moins un caractère spécial
      const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;
      if (!specialCharRegex.test(formData.password)) {
        setError('Le mot de passe doit contenir au moins un caractère spécial (!@#$%^&*(),.?":{}|<>)');
        setLoading(false);
        return;
      }
    }

    try {
      // Préparer les données pour l'API
      const userData = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        username: formData.username,
        email: formData.email,
        phone: formData.phone || null,
        role: formData.role,
        status: formData.status,
        allowed_login_start: formData.allowed_login_start || null,
        allowed_login_end: formData.allowed_login_end || null,
        require_password_change: formData.require_password_change
      };

      // Ajouter le mot de passe seulement si changement demandé
      if (changePassword && formData.password) {
        userData.password = formData.password;
      }

      await updateUser(id, userData);
      setSuccess(`✅ Utilisateur modifié avec succès`);
      
      // Rediriger après succès
      setTimeout(() => {
        navigate(`/utilisateurs/${id}`);
      }, 2000);
    } catch (err) {
      console.error('Error updating user:', err);
      setError(err.message || 'Erreur lors de la modification de l\'utilisateur');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="ajouter-utilisateur-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Chargement des données...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ajouter-utilisateur-page">
      <div className="page-header">
        <button className="back-button" onClick={() => navigate(`/utilisateurs/${id}`)}>
          ← Retour
        </button>
        <h1>✏️ Modifier l'utilisateur</h1>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="user-form">
          {error && (
            <div className="alert alert-error">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              {success}
            </div>
          )}

          <div className="form-section">
            <h2>📋 Informations personnelles</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="first_name">Prénom *</label>
                <input
                  type="text"
                  id="first_name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                  minLength="2"
                  maxLength="120"
                  placeholder="Prénom"
                />
              </div>

              <div className="form-group">
                <label htmlFor="last_name">Nom *</label>
                <input
                  type="text"
                  id="last_name"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                  minLength="2"
                  maxLength="120"
                  placeholder="Nom"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="username">Nom d'utilisateur *</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  minLength="2"
                  maxLength="120"
                  placeholder="Nom d'utilisateur"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="user@example.com"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="phone">Téléphone</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                maxLength="15"
                placeholder="+224 XXX XX XX XX"
              />
            </div>
          </div>

          <div className="form-section">
            <h2>🎭 Rôle et statut</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="role">Rôle *</label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="user">👤 Utilisateur</option>
                  <option value="admin">👑 Administrateur</option>
                  <option value="checker">✅ Checker</option>
                  <option value="maker">📝 Maker</option>
                  <option value="partner">🤝 Partenaire</option>
                  <option value="rh">👥 Ressources Humaines</option>
                  <option value="finance">💰 Finance</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="status">Statut *</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                >
                  <option value="active">✅ Actif</option>
                  <option value="suspended">⏸️ Suspendu</option>
                  <option value="banned">🚫 Banni</option>
                  <option value="inactive">💤 Inactif</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="section-header-with-toggle">
              <h2>🔒 Mot de passe</h2>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={changePassword}
                  onChange={(e) => setChangePassword(e.target.checked)}
                />
                <span className="toggle-slider"></span>
                <span className="toggle-label">
                  {changePassword ? 'Modifier le mot de passe' : 'Conserver le mot de passe actuel'}
                </span>
              </label>
            </div>

            {changePassword && (
              <>
                <div className="form-group">
                  <label htmlFor="password">Nouveau mot de passe *</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required={changePassword}
                    minLength="8"
                    placeholder="Minimum 8 caractères"
                  />
                  <small className="form-help">
                    Minimum 8 caractères, doit contenir au moins un caractère spécial (!@#$%^&*(),.?":{}|&lt;&gt;)
                  </small>
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirmer le mot de passe *</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required={changePassword}
                    minLength="8"
                    placeholder="Répéter le mot de passe"
                  />
                </div>
              </>
            )}

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="require_password_change"
                  checked={formData.require_password_change}
                  onChange={handleChange}
                />
                <span>Exiger le changement de mot de passe à la prochaine connexion</span>
              </label>
            </div>
          </div>

          <div className="form-section">
            <h2>🕐 Horaires de connexion</h2>
            <p className="section-description">
              Définissez les plages horaires pendant lesquelles l'utilisateur peut se connecter
            </p>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="allowed_login_start">Heure de début</label>
                <input
                  type="time"
                  id="allowed_login_start"
                  name="allowed_login_start"
                  value={formData.allowed_login_start}
                  onChange={handleChange}
                />
                <small className="form-help">Ex: 08:00 pour 8h du matin</small>
              </div>

              <div className="form-group">
                <label htmlFor="allowed_login_end">Heure de fin</label>
                <input
                  type="time"
                  id="allowed_login_end"
                  name="allowed_login_end"
                  value={formData.allowed_login_end}
                  onChange={handleChange}
                />
                <small className="form-help">Ex: 23:59 pour jusqu'à minuit, 18:00 pour 18h</small>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate(`/utilisateurs/${id}`)}
              className="btn-secondary"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Modification en cours...' : '✅ Enregistrer les modifications'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ModifierUtilisateur;
