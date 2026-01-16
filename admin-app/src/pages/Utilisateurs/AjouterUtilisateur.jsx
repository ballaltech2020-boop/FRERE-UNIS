import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUser } from '../../services/api';
import './AjouterUtilisateur.css';

function AjouterUtilisateur() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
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

    // Validation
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
        password: formData.password,
        allowed_login_start: formData.allowed_login_start || null,
        allowed_login_end: formData.allowed_login_end || null,
        require_password_change: formData.require_password_change
      };

      const result = await createUser(userData);
      setSuccess(`✅ Utilisateur créé avec succès`);
      
      // Réinitialiser le formulaire
      setTimeout(() => {
        navigate('/utilisateurs');
      }, 2000);
    } catch (err) {
      console.error('Error creating user:', err);
      setError(err.message || 'Erreur lors de la création de l\'utilisateur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ajouter-utilisateur-page">
      <div className="page-header">
        <button className="back-button" onClick={() => navigate('/utilisateurs')}>
          ← Retour
        </button>
        <h1>👤 Créer un Utilisateur Système</h1>
        <p>Ajouter un nouvel utilisateur admin/système à la plateforme</p>
      </div>

      <div className="form-container">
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

        <form onSubmit={handleSubmit} className="user-form">
          {/* Informations personnelles */}
          <div className="form-section">
            <h3>📋 Informations Personnelles</h3>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="first_name">Prénom *</label>
                <input
                  type="text"
                  id="first_name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  placeholder="Prénom"
                  minLength="2"
                  maxLength="120"
                  required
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
                  placeholder="Nom"
                  minLength="2"
                  maxLength="120"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="username">Nom d'utilisateur *</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="username123"
                  minLength="2"
                  maxLength="120"
                  required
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
                  placeholder="user@freres-unis.com"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Téléphone</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+224 XXX XX XX XX"
                  maxLength="15"
                />
              </div>
            </div>
          </div>

          {/* Rôle et Statut */}
          <div className="form-section">
            <h3>🔐 Rôle et Permissions</h3>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="role">Rôle *</label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="admin">👑 Admin</option>
                  <option value="checker">✅ Checker</option>
                  <option value="maker">✏️ Maker</option>
                  <option value="user">👤 User</option>
                  <option value="partner">🤝 Partner</option>
                  <option value="rh">👥 RH</option>
                  <option value="finance">💰 Finance</option>
                </select>
                <small>Définit les permissions de l'utilisateur</small>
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

          {/* Sécurité */}
          <div className="form-section">
            <h3>🔑 Sécurité</h3>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="password">Mot de passe *</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  minLength="8"
                  maxLength="128"
                  required
                />
                <small>Minimum 8 caractères, doit contenir au moins un caractère spécial (!@#$%^&*...)</small>
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirmer mot de passe *</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  minLength="8"
                  maxLength="128"
                  required
                />
              </div>
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="require_password_change"
                  checked={formData.require_password_change}
                  onChange={handleChange}
                />
                Obliger le changement de mot de passe à la première connexion
              </label>
            </div>
          </div>

          {/* Heures de connexion */}
          <div className="form-section">
            <h3>🕐 Heures de Connexion Autorisées</h3>
            <p className="section-description">
              Définir les plages horaires pendant lesquelles l'utilisateur peut se connecter (optionnel)
            </p>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="allowed_login_start">Heure de début</label>
                <input
                  type="time"
                  id="allowed_login_start"
                  name="allowed_login_start"
                  value={formData.allowed_login_start}
                  onChange={handleChange}
                  step="1"
                />
                <small>Ex: 08:00 pour 8h du matin - Heure à partir de laquelle la connexion est autorisée</small>
              </div>

              <div className="form-group">
                <label htmlFor="allowed_login_end">Heure de fin</label>
                <input
                  type="time"
                  id="allowed_login_end"
                  name="allowed_login_end"
                  value={formData.allowed_login_end}
                  onChange={handleChange}
                  step="1"
                />
                <small>Ex: 23:59 pour jusqu'à minuit, 18:00 pour 18h - Doit être après l'heure de début</small>
              </div>
            </div>

            {formData.allowed_login_start && formData.allowed_login_end && (
              <div className="hours-preview">
                <strong>📅 Plage horaire :</strong> 
                <span className="time-range">
                  {formData.allowed_login_start} - {formData.allowed_login_end}
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => navigate('/utilisateurs')}
              className="btn-cancel"
              disabled={loading}
            >
              Annuler
            </button>
            <button 
              type="submit" 
              className="btn-submit"
              disabled={loading}
            >
              {loading ? '⏳ Création en cours...' : '✓ Créer l\'utilisateur'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AjouterUtilisateur;
