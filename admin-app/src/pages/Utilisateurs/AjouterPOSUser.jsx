import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPOSUser, getPOSList } from '../../services/api';
import './AjouterUtilisateur.css';

function AjouterPOSUser() {
  const navigate = useNavigate();
  const [poses, setPoses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    pos_id: '',
    first_name: '',
    last_name: '',
    username: '',
    phone: '',
    email: '',
    password: '',
    confirm_password: '',
    role: 'cashier',
    is_active: true,
    allowed_login_start: '',
    allowed_login_end: ''
  });

  useEffect(() => {
    loadPOSes();
  }, []);

  const loadPOSes = async () => {
    try {
      console.log('Loading POS list...');
      const response = await getPOSList();
      console.log('POS List Response:', response);
      
      if (!response) {
        console.error('Response is null or undefined');
        setError('Aucun POS retourné du serveur');
        return;
      }
      
      const posList = Array.isArray(response) ? response : (response?.items || response?.data || []);
      console.log('Processed POS list:', posList);
      
      setPoses(posList);
      if (posList.length > 0) {
        setFormData(prev => ({ ...prev, pos_id: posList[0].id }));
        console.log('First POS selected:', posList[0].id);
      }
    } catch (err) {
      console.error('Error loading POS:', err);
      setError(`Erreur lors du chargement des points de vente: ${err.message}`);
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
    if (!formData.pos_id) {
      setError('Veuillez sélectionner un point de vente');
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.password.length < 6) {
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
      setLoading(true);

      const userData = {
        first_name: formData.first_name || null,
        last_name: formData.last_name || null,
        username: formData.username,
        phone: formData.phone,
        email: formData.email || null,
        role: formData.role,
        is_active: formData.is_active,
        allowed_login_start: formData.allowed_login_start || null,
        allowed_login_end: formData.allowed_login_end || null,
        password_hash: formData.password,
        pin_hash: '0000'
      };

      console.log('📋 Form data before submission:', formData);
      console.log('📝 User data object (prepared for API):', userData);
      console.log('🎯 Target POS ID:', formData.pos_id);
      console.log('🔐 Password field sent:', userData.password ? '✓ Present' : '✗ Missing');
      console.log('🎯 PIN field sent:', userData.pin ? '✓ Present (0000)' : '✗ Missing');

      await createPOSUser(formData.pos_id, userData);
      setSuccess('✅ Utilisateur POS créé avec succès !');
      
      setTimeout(() => {
        navigate('/utilisateurs');
      }, 1500);
    } catch (err) {
      console.error('Error creating POS user:', err);
      setError(err.message || 'Erreur lors de la création de l\'utilisateur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ajouter-utilisateur-page">
      <div className="page-header">
        <div className="header-content">
          <button onClick={() => navigate('/utilisateurs')} className="btn-back">
            ← Retour
          </button>
          <h1>➕ Nouvel Utilisateur POS</h1>
          <p>Créer un compte pour un utilisateur du point de vente</p>
        </div>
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

      <form onSubmit={handleSubmit} className="user-form">
        <div className="form-section">
          <h2>🏪 Point de vente</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="pos_id">Point de vente *</label>
              <select
                id="pos_id"
                name="pos_id"
                value={formData.pos_id}
                onChange={handleChange}
                required
              >
                <option value="">Sélectionner un POS ({poses.length} disponibles)</option>
                {poses.map(pos => (
                  <option key={pos.id} value={pos.id}>
                    {pos.pos_business_name || pos.name || pos.nom || `POS ${pos.id}`}
                  </option>
                ))}
              </select>
              {poses.length === 0 && (
                <div style={{color: 'red', fontSize: '0.9em', marginTop: '5px'}}>
                  Aucun POS disponible. Vérifiez votre authentification.
                </div>
              )}
            </div>
          </div>
        </div>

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
                placeholder=""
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
                placeholder=""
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
                placeholder=""
                minLength="3"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Téléphone *</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+224 XXX XX XX XX"
                required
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
                placeholder=""
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>👔 Rôle et accès</h2>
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
          <h2>🔐 Sécurité</h2>
          <div className="alert alert-info" style={{marginBottom: '20px', background: '#e3f2fd', border: '1px solid #90caf9', borderRadius: '8px', padding: '12px 16px'}}>
            ℹ️ Le code PIN par défaut sera <strong>0000</strong>. L'utilisateur devra le changer lors de sa première connexion.
          </div>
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
                minLength="6"
                required
              />
              <small>Au moins 6 caractères</small>
            </div>

            <div className="form-group">
              <label htmlFor="confirm_password">Confirmer le mot de passe *</label>
              <input
                type="password"
                id="confirm_password"
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                placeholder="••••••••"
                minLength="6"
                required
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={() => navigate('/utilisateurs')} 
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
            {loading ? '⏳ Création en cours...' : '✅ Créer l\'utilisateur'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AjouterPOSUser;
