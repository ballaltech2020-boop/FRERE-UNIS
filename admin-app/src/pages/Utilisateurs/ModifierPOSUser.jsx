import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { updatePOSUser } from '../../services/api';
import './AjouterUtilisateur.css';

function ModifierPOSUser() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [poses, setPoses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    password: '',
    confirm_password: '',
    role: 'cashier',
    is_active: true,
    allowed_login_start: '',
    allowed_login_end: ''
  });
  const [currentPOS, setCurrentPOS] = useState(null);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Endpoints pas encore disponibles
      setError('La gestion des utilisateurs POS n\'est pas encore disponible. Les endpoints API sont en cours de développement.');
      
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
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

  const hashPassword = async (password) => {
    // Simple hash pour la démo - en production, utiliser bcrypt côté backend
    return password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validations
    if (formData.password && formData.password !== formData.confirm_password) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.password && formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (formData.allowed_login_start && formData.allowed_login_end) {
      if (formData.allowed_login_start >= formData.allowed_login_end) {
        setError('L\'heure de début doit être avant l\'heure de fin');
        return;
      }
    }

    try {
      setSaving(true);

      const userData = {
        first_name: formData.first_name || null,
        last_name: formData.last_name || null,
        phone: formData.phone || null,
        email: formData.email || null,
        role: formData.role,
        is_active: formData.is_active,
        allowed_login_start: formData.allowed_login_start || null,
        allowed_login_end: formData.allowed_login_end || null
      };

      // Ajouter password_hash seulement si un nouveau mot de passe est fourni
      if (formData.password) {
        userData.password_hash = await hashPassword(formData.password);
      }

      await updatePOSUser(id, userData);
      setSuccess('✅ Utilisateur modifié avec succès !');
      
      setTimeout(() => {
        navigate('/utilisateurs');
      }, 1500);
    } catch (err) {
      console.error('Error updating POS user:', err);
      setError(err.message || 'Erreur lors de la modification de l\'utilisateur');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="ajouter-utilisateur-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ajouter-utilisateur-page">
      <div className="page-header">
        <div className="header-content">
          <button onClick={() => navigate('/utilisateurs')} className="btn-back">
            ← Retour
          </button>
          <h1>✏️ Modifier Utilisateur POS</h1>
          <p>Modifier les informations de l'utilisateur du point de vente</p>
        </div>
      </div>

      {currentPOS && (
        <div className="info-banner">
          <span className="banner-icon">{currentPOS.pos_type === 'store' ? '🏪' : '🍽️'}</span>
          <div>
            <strong>Point de vente :</strong> {currentPOS.name}
          </div>
        </div>
      )}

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
        <div className="form-section">
          <h2>👤 Informations personnelles</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="first_name">Prénom</label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="Jean"
              />
            </div>

            <div className="form-group">
              <label htmlFor="last_name">Nom</label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Dupont"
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
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="jean.dupont@example.com"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>👔 Rôle et accès</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="role">Rôle</label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="manager">👔 Manager</option>
                <option value="cashier">💰 Cashier</option>
                <option value="storekeeper">📦 Storekeeper</option>
              </select>
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                />
                <span>Compte actif</span>
              </label>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>🕐 Horaires de connexion</h2>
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
              <small>Heure à partir de laquelle la connexion est autorisée</small>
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
              <small>Heure jusqu'à laquelle la connexion est autorisée</small>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>🔐 Modifier les identifiants (optionnel)</h2>
          <p className="section-note">Laissez vide pour conserver les identifiants actuels</p>
          <div className="alert alert-info" style={{marginBottom: '20px', background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '8px', padding: '12px 16px'}}>
            ℹ️ Pour modifier le code PIN, l'utilisateur doit le faire depuis son espace personnel après connexion.
          </div>
          
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="password">Nouveau mot de passe</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                minLength="6"
              />
              <small>Au moins 6 caractères</small>
            </div>

            <div className="form-group">
              <label htmlFor="confirm_password">Confirmer le mot de passe</label>
              <input
                type="password"
                id="confirm_password"
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                placeholder="••••••••"
                minLength="6"
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={() => navigate('/utilisateurs')} 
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
            {saving ? '⏳ Enregistrement...' : '💾 Enregistrer les modifications'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ModifierPOSUser;
