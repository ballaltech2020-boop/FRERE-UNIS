import { useState, useEffect } from 'react';
import { getClientInfo, updateClientInfo } from '../services/api';
import './Profile.css';

function Profile() {
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [clientInfo, setClientInfo] = useState(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    phone: '',
    email: ''
  });

  useEffect(() => {
    loadClientInfo();
  }, []);

  const loadClientInfo = async () => {
    try {
      setLoading(true);
      const userInfo = JSON.parse(localStorage.getItem('user_info'));
      const clientId = userInfo?.id;

      if (!clientId) {
        setError('Identifiant client introuvable');
        return;
      }

      const data = await getClientInfo(clientId);
      setClientInfo(data);
      setFormData({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        username: data.username || '',
        phone: data.phone || '',
        email: data.email || ''
      });
    } catch (err) {
      setError('Impossible de charger les informations du profil');
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
  };

  const handleEdit = () => {
    setEditing(true);
    setError('');
    setSuccess('');
  };

  const handleCancel = () => {
    setEditing(false);
    setFormData({
      first_name: clientInfo.first_name || '',
      last_name: clientInfo.last_name || '',
      username: clientInfo.username || '',
      phone: clientInfo.phone || '',
      email: clientInfo.email || ''
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.first_name || !formData.last_name) {
      setError('Le nom et le prénom sont obligatoires');
      return;
    }

    if (!formData.phone || formData.phone.length < 8) {
      setError('Veuillez entrer un numéro de téléphone valide');
      return;
    }

    if (formData.email && !formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError('Veuillez entrer une adresse email valide');
      return;
    }

    try {
      setSaving(true);
      setError('');
      
      const userInfo = JSON.parse(localStorage.getItem('user_info'));
      const clientId = userInfo?.id;

      await updateClientInfo(clientId, formData);
      
      const updatedData = await getClientInfo(clientId);
      setClientInfo(updatedData);
      setEditing(false);
      setSuccess('Profil mis à jour avec succès');
      
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour du profil');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">
          <div className="spinner"></div>
          <p>Chargement du profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            {clientInfo?.first_name?.[0]}{clientInfo?.last_name?.[0]}
          </div>
          <div className="profile-info">
            <h1>{clientInfo?.first_name} {clientInfo?.last_name}</h1>
            <p className="profile-role">Client {clientInfo?.type === 'partner_client' ? 'Partenaire' : 'Ordinaire'}</p>
            <p className={`profile-status status-${clientInfo?.status}`}>
              {clientInfo?.status === 'active' ? 'Actif' : 
               clientInfo?.status === 'suspended' ? 'Suspendu' : 
               clientInfo?.status === 'banned' ? 'Banni' : 'Inactif'}
            </p>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="profile-section">
          <div className="section-title">
            <h2>Informations personnelles</h2>
            {!editing && (
              <button onClick={handleEdit} className="btn-edit">
                Modifier
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="profile-form">
            <div className="form-row">
              <div className="form-group">
                <label>Prénom</label>
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group">
                <label>Nom</label>
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Nom d'utilisateur</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>
            </div>

            {editing && (
              <div className="form-actions">
                <button type="button" onClick={handleCancel} className="btn-cancel">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="btn-save">
                  {saving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            )}
          </form>
        </div>

        <div className="profile-section">
          <h2>Détails du compte</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">ID Client</span>
              <span className="info-value">{clientInfo?.id}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Type de compte</span>
              <span className="info-value">
                {clientInfo?.type === 'partner_client' ? 'Client Partenaire' : 'Client Ordinaire'}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Statut</span>
              <span className={`info-value status-${clientInfo?.status}`}>
                {clientInfo?.status === 'active' ? 'Actif' : 
                 clientInfo?.status === 'suspended' ? 'Suspendu' : 
                 clientInfo?.status === 'banned' ? 'Banni' : 'Inactif'}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Date de création</span>
              <span className="info-value">
                {clientInfo?.created_at ? new Date(clientInfo.created_at).toLocaleDateString('fr-FR') : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
