import { useState } from 'react';
import './Profil.css';
import Modal from '../../components/Modal/Modal';
import PinValidation from '../../components/PinValidation/PinValidation';
import { usePinValidation } from '../../hooks/usePinValidation';

function Profil() {
  const userEmail = localStorage.getItem('userEmail') || 'agent@freresunis.com';
  const { showPinValidation, operationType, requirePin, handlePinValidated, handlePinCancelled } = usePinValidation();
  
  const [activeTab, setActiveTab] = useState('info');
  
  // États pour le modal
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    onConfirm: null,
    showCancel: false
  });

  const showModal = (title, message, type = 'info') => {
    setModalConfig({
      isOpen: true,
      title,
      message,
      type,
      onConfirm: null,
      showCancel: false
    });
  };

  const closeModal = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
  };
  const [formData, setFormData] = useState({
    nom: 'SYLLA',
    prenom: 'Mamadou',
    email: userEmail,
    telephone: '+224 622 00 00 00',
    adresse: 'Conakry, Guinée',
    poste: 'Agent de vente',
    dateEmbauche: '2025-01-01'
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const stats = [
    { label: 'Ventes totales', value: '0 GNF', icon: '💰' },
    { label: 'Transactions', value: '0', icon: '📝' },
    { label: 'Clients servis', value: '0', icon: '👥' },
    { label: 'Jours travaillés', value: '0', icon: '📅' }
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmitInfo = (e) => {
    e.preventDefault();
    
    requirePin(() => {
      // TODO: API call to update profile
      showModal('Succès', 'Profil mis à jour avec succès!', 'success');
    }, 'modification du profil');
  };

  const handleSubmitPassword = (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showModal('Erreur', 'Les mots de passe ne correspondent pas', 'error');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      showModal('Erreur', 'Le mot de passe doit contenir au moins 6 caractères', 'error');
      return;
    }

    requirePin(() => {
      // TODO: API call to change password
      showModal('Succès', 'Mot de passe modifié avec succès!', 'success');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    }, 'modification du mot de passe');
  };

  return (
    <div className="profil-page">
      <div className="profil-header">
        <div className="profil-banner">
          <div className="profil-avatar-large">
            {formData.prenom.charAt(0)}{formData.nom.charAt(0)}
          </div>
          <div className="profil-identity">
            <h1>{formData.prenom} {formData.nom}</h1>
            <p>{formData.poste}</p>
            <p className="profil-email">{formData.email}</p>
          </div>
        </div>
      </div>

      <div className="stats-overview">
        {stats.map((stat, index) => (
          <div key={index} className="stat-box">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-details">
              <p className="stat-label">{stat.label}</p>
              <p className="stat-value">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="profil-content">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => setActiveTab('info')}
          >
            📋 Informations
          </button>
          <button
            className={`tab ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => setActiveTab('password')}
          >
            🔒 Mot de passe
          </button>
          <button
            className={`tab ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            📊 Activité
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'info' && (
            <form onSubmit={handleSubmitInfo} className="profil-form">
              <h2>Informations personnelles</h2>
              
              <div className="form-grid">
                <div className="form-group">
                  <label>Nom</label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Prénom</label>
                  <input
                    type="text"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Téléphone</label>
                  <input
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>Adresse</label>
                  <input
                    type="text"
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Poste</label>
                  <input
                    type="text"
                    name="poste"
                    value={formData.poste}
                    onChange={handleInputChange}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label>Date d'embauche</label>
                  <input
                    type="date"
                    name="dateEmbauche"
                    value={formData.dateEmbauche}
                    onChange={handleInputChange}
                    disabled
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-submit">
                  💾 Enregistrer les modifications
                </button>
              </div>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handleSubmitPassword} className="profil-form">
              <h2>Changer le mot de passe</h2>
              
              <div className="form-vertical">
                <div className="form-group">
                  <label>Mot de passe actuel</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Nouveau mot de passe</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    required
                    minLength="6"
                  />
                  <small>Minimum 6 caractères</small>
                </div>

                <div className="form-group">
                  <label>Confirmer le nouveau mot de passe</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                    minLength="6"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-submit">
                  🔒 Modifier le mot de passe
                </button>
              </div>
            </form>
          )}

          {activeTab === 'activity' && (
            <div className="activity-section">
              <h2>Historique d'activité</h2>
              
              <div className="activity-stats">
                <div className="activity-card">
                  <h3>📅 Cette semaine</h3>
                  <p className="big-number">0</p>
                  <p className="activity-label">ventes réalisées</p>
                </div>

                <div className="activity-card">
                  <h3>📆 Ce mois</h3>
                  <p className="big-number">0</p>
                  <p className="activity-label">transactions totales</p>
                </div>

                <div className="activity-card">
                  <h3>🏆 Performance</h3>
                  <p className="big-number">0%</p>
                  <p className="activity-label">objectif atteint</p>
                </div>
              </div>

              <div className="recent-activity">
                <h3>Dernières activités</h3>
                <div className="empty-activity">
                  <p>Aucune activité récente</p>
                  <p className="text-muted">Vos actions apparaîtront ici</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={modalConfig.isOpen}
        onClose={closeModal}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onConfirm={modalConfig.onConfirm}
        showCancel={modalConfig.showCancel}
      />

      {/* PIN Validation Modal */}
      <PinValidation
        isOpen={showPinValidation}
        onValidate={handlePinValidated}
        onCancel={handlePinCancelled}
        operation={operationType}
      />
    </div>
  );
}

export default Profil;
