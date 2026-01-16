import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUserInfo, updateUser } from '../../services/api';
import './MonProfil.css';

function MonProfil() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [changePassword, setChangePassword] = useState(false);
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    currentPassword: ''
  });

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const userData = await getCurrentUserInfo();
      setUser(userData);
      
      setFormData({
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        username: userData.username || '',
        email: userData.email || '',
        phone: userData.phone || '',
        password: '',
        confirmPassword: '',
        currentPassword: ''
      });
      
      setLoading(false);
    } catch (err) {
      console.error('Error loading profile:', err);
      setError('Erreur lors du chargement du profil');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    // Validation si changement de mot de passe
    if (changePassword) {
      if (!formData.currentPassword) {
        setError('Veuillez entrer votre mot de passe actuel');
        setSaving(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Les nouveaux mots de passe ne correspondent pas');
        setSaving(false);
        return;
      }

      if (formData.password.length < 8) {
        setError('Le nouveau mot de passe doit contenir au moins 8 caractères');
        setSaving(false);
        return;
      }

      // Vérifier si le mot de passe contient au moins un caractère spécial
      const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;
      if (!specialCharRegex.test(formData.password)) {
        setError('Le nouveau mot de passe doit contenir au moins un caractère spécial (!@#$%^&*(),.?":{}|<>)');
        setSaving(false);
        return;
      }
    }

    try {
      // Préparer les données pour l'API
      const updateData = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        username: formData.username,
        email: formData.email,
        phone: formData.phone || null,
      };

      // Ajouter le mot de passe seulement si changement demandé
      if (changePassword && formData.password) {
        updateData.password = formData.password;
      }

      await updateUser(user.id, updateData);
      
      setSuccess('✅ Profil mis à jour avec succès');
      setEditMode(false);
      setChangePassword(false);
      
      // Recharger les données
      await loadUserProfile();
      
      // Réinitialiser les champs de mot de passe
      setFormData(prev => ({
        ...prev,
        password: '',
        confirmPassword: '',
        currentPassword: ''
      }));
      
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.message || 'Erreur lors de la mise à jour du profil');
    } finally {
      setSaving(false);
    }
  };

  const getRoleLabel = (role) => {
    const roles = {
      admin: '👑 Administrateur',
      checker: '✅ Checker',
      maker: '📝 Maker',
      user: '👤 Utilisateur',
      partner: '🤝 Partenaire',
      rh: '👥 Ressources Humaines',
      finance: '💰 Finance'
    };
    return roles[role] || role;
  };

  const getStatusLabel = (status) => {
    const statuses = {
      active: '✅ Actif',
      suspended: '⏸️ Suspendu',
      banned: '🚫 Banni',
      inactive: '💤 Inactif'
    };
    return statuses[status] || status;
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="mon-profil-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Chargement du profil...</p>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="mon-profil-page">
        <div className="error-state">
          <p>⚠️ {error}</p>
          <button onClick={loadUserProfile} className="btn-primary">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mon-profil-page">
      <div className="page-header">
        <h1>👤 Mon Profil</h1>
        {!editMode && (
          <button 
            className="btn-primary"
            onClick={() => setEditMode(true)}
          >
            ✏️ Modifier mon profil
          </button>
        )}
      </div>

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

      <div className="profile-container">
        {!editMode ? (
          // Mode lecture
          <>
            <div className="profile-section">
              <h2>📋 Informations personnelles</h2>
              <div className="profile-grid">
                <div className="profile-item">
                  <span className="profile-label">Prénom</span>
                  <span className="profile-value">{user.first_name || '-'}</span>
                </div>
                <div className="profile-item">
                  <span className="profile-label">Nom</span>
                  <span className="profile-value">{user.last_name || '-'}</span>
                </div>
                <div className="profile-item">
                  <span className="profile-label">Nom d'utilisateur</span>
                  <span className="profile-value">{user.username}</span>
                </div>
                <div className="profile-item">
                  <span className="profile-label">Email</span>
                  <span className="profile-value">{user.email}</span>
                </div>
                <div className="profile-item">
                  <span className="profile-label">Téléphone</span>
                  <span className="profile-value">{user.phone || '-'}</span>
                </div>
              </div>
            </div>

            <div className="profile-section">
              <h2>🎭 Rôle et statut</h2>
              <div className="profile-grid">
                <div className="profile-item">
                  <span className="profile-label">Rôle</span>
                  <span className="profile-value">
                    <span className="role-badge">{getRoleLabel(user.role)}</span>
                  </span>
                </div>
                <div className="profile-item">
                  <span className="profile-label">Statut</span>
                  <span className="profile-value">
                    <span className={`status-badge status-${user.status}`}>
                      {getStatusLabel(user.status)}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="profile-section">
              <h2>🕐 Horaires de connexion</h2>
              <div className="profile-grid">
                <div className="profile-item">
                  <span className="profile-label">Heure de début</span>
                  <span className="profile-value">{user.allowed_login_start || 'Aucune restriction'}</span>
                </div>
                <div className="profile-item">
                  <span className="profile-label">Heure de fin</span>
                  <span className="profile-value">{user.allowed_login_end || 'Aucune restriction'}</span>
                </div>
              </div>
            </div>

            <div className="profile-section">
              <h2>📊 Activité</h2>
              <div className="profile-grid">
                <div className="profile-item">
                  <span className="profile-label">Date de création</span>
                  <span className="profile-value">{formatDateTime(user.created_at)}</span>
                </div>
                <div className="profile-item">
                  <span className="profile-label">Dernière connexion</span>
                  <span className="profile-value">
                    {user.last_login ? formatDateTime(user.last_login) : 'Jamais'}
                  </span>
                </div>
              </div>
            </div>
          </>
        ) : (
          // Mode édition
          <form onSubmit={handleSubmit} className="profile-form">
            <div className="profile-section">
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

            <div className="profile-section">
              <div className="section-header-with-toggle">
                <h2>🔒 Changer le mot de passe</h2>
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
                    <label htmlFor="currentPassword">Mot de passe actuel *</label>
                    <input
                      type="password"
                      id="currentPassword"
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      required={changePassword}
                      placeholder="Votre mot de passe actuel"
                    />
                  </div>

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
                    <label htmlFor="confirmPassword">Confirmer le nouveau mot de passe *</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required={changePassword}
                      minLength="8"
                      placeholder="Répéter le nouveau mot de passe"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => {
                  setEditMode(false);
                  setChangePassword(false);
                  setError('');
                  setSuccess('');
                  loadUserProfile();
                }}
                className="btn-secondary"
                disabled={saving}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={saving}
              >
                {saving ? 'Enregistrement...' : '✅ Enregistrer les modifications'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default MonProfil;
