import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPOS, updatePOS, createPOSUser, updatePOSUser } from '../../services/api';
import Modal from '../../components/Modal/Modal';
import './DetailsPOS.css';

function DetailsPOS() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [pos, setPos] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('informations');
  
  // Modal states
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  });

  // États pour le formulaire utilisateur
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userFormData, setUserFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    phone: '',
    email: '',
    role: 'cashier',
    is_active: true,
    allowed_login_start: '',
    allowed_login_end: '',
    password_hash: '',
    pin_hash: ''
  });

  useEffect(() => {
    loadPOS();
  }, [id]);

  const loadPOS = async () => {
    try {
      setLoading(true);
      const data = await getPOS(id);
      setPos(data);
    } catch (err) {
      console.error('Error loading POS:', err);
      setError(err.message || 'Erreur lors du chargement du point de vente');
    } finally {
      setLoading(false);
    }
  };

  const showModal = (title, message, type = 'info') => {
    setModalConfig({
      isOpen: true,
      title,
      message,
      type
    });
  };

  const closeModal = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
  };

  const handleUpdatePOS = async (updatedData) => {
    try {
      const result = await updatePOS(id, updatedData);
      setPos(result);
      showModal('Succès', 'Point de vente mis à jour avec succès', 'success');
    } catch (err) {
      showModal('Erreur', err.message || 'Erreur lors de la mise à jour', 'error');
    }
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setUserFormData({
      first_name: '',
      last_name: '',
      username: '',
      phone: '',
      email: '',
      role: 'cashier',
      is_active: true,
      allowed_login_start: '',
      allowed_login_end: '',
      password: '',
      pin: ''
    });
    setShowUserForm(true);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setUserFormData({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      username: user.username,
      phone: user.phone,
      email: user.email || '',
      role: user.role,
      is_active: user.is_active,
      allowed_login_start: user.allowed_login_start || '',
      allowed_login_end: user.allowed_login_end || '',
      password_hash: '',
      pin_hash: ''
    });
    setShowUserForm(true);
  };

  const handleUserFormSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingUser) {
        // Mise à jour utilisateur
        const updateData = { ...userFormData };
        // Supprimer password_hash et pin_hash s'ils sont vides
        if (!updateData.password_hash) delete updateData.password_hash;
        if (!updateData.pin_hash) delete updateData.pin_hash;
        
        await updatePOSUser(editingUser.id, updateData);
        showModal('Succès', 'Utilisateur mis à jour avec succès', 'success');
      } else {
        // Création utilisateur
        await createPOSUser(id, userFormData);
        showModal('Succès', 'Utilisateur créé avec succès', 'success');
      }
      
      setShowUserForm(false);
      loadPOS(); // Recharger les données
    } catch (err) {
      showModal('Erreur', err.message || 'Erreur lors de l\'opération', 'error');
    }
  };

  const handleUserFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUserFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  if (loading) {
    return (
      <div className="details-pos">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  if (error || !pos) {
    return (
      <div className="details-pos">
        <div className="error-container">
          <h2>⚠️ Erreur</h2>
          <p>{error || 'Point de vente introuvable'}</p>
          <button onClick={() => navigate('/points-vente')}>
            ← Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="details-pos">
      <div className="page-header">
        <button className="back-button" onClick={() => navigate('/points-vente')}>
          ← Retour
        </button>
        <div className="header-info">
          <h1>🏪 {pos.pos_business_name}</h1>
          <span className={`status-badge status-${pos.status}`}>
            {pos.status === 'active' && '✅ Actif'}
            {pos.status === 'created' && '🆕 Créé'}
            {pos.status === 'suspended' && '⏸️ Suspendu'}
            {pos.status === 'banned' && '🚫 Banni'}
            {pos.status === 'inactive' && '💤 Inactif'}
          </span>
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'informations' ? 'active' : ''}`}
          onClick={() => setActiveTab('informations')}
        >
          📋 Informations
        </button>
        <button
          className={`tab ${activeTab === 'utilisateurs' ? 'active' : ''}`}
          onClick={() => setActiveTab('utilisateurs')}
        >
          👥 Utilisateurs ({pos.users?.length || 0})
        </button>
      </div>

      {activeTab === 'informations' && (
        <div className="tab-content">
          <div className="info-card">
            <h3>Informations du Point de Vente</h3>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Type</span>
                <span className="info-value">
                  {pos.type === 'internal' ? '🏢 Interne' : '🤝 Externe'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Solde</span>
                <span className="info-value">{parseFloat(pos.balance || 0).toLocaleString()} GNF</span>
              </div>
              <div className="info-item">
                <span className="info-label">ID</span>
                <span className="info-value">#{pos.id}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'utilisateurs' && (
        <div className="tab-content">
          <div className="users-section">
            <div className="section-header">
              <h3>Utilisateurs du POS</h3>
              <button className="btn-add-user" onClick={handleAddUser}>
                ➕ Ajouter un utilisateur
              </button>
            </div>

            {showUserForm && (
              <div className="user-form-modal">
                <div className="user-form-content">
                  <h4>{editingUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}</h4>
                  <form onSubmit={handleUserFormSubmit}>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Prénom</label>
                        <input
                          type="text"
                          name="first_name"
                          value={userFormData.first_name}
                          onChange={handleUserFormChange}
                          placeholder="Prénom"
                        />
                      </div>
                      <div className="form-group">
                        <label>Nom</label>
                        <input
                          type="text"
                          name="last_name"
                          value={userFormData.last_name}
                          onChange={handleUserFormChange}
                          placeholder="Nom"
                        />
                      </div>
                      <div className="form-group">
                        <label>Nom d'utilisateur *</label>
                        <input
                          type="text"
                          name="username"
                          value={userFormData.username}
                          onChange={handleUserFormChange}
                          placeholder="username"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Téléphone *</label>
                        <input
                          type="tel"
                          name="phone"
                          value={userFormData.phone}
                          onChange={handleUserFormChange}
                          placeholder="+224..."
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Email</label>
                        <input
                          type="email"
                          name="email"
                          value={userFormData.email}
                          onChange={handleUserFormChange}
                          placeholder="email@exemple.com"
                        />
                      </div>
                      <div className="form-group">
                        <label>Rôle *</label>
                        <select
                          name="role"
                          value={userFormData.role}
                          onChange={handleUserFormChange}
                          required
                        >
                          <option value="manager">👔 Manager</option>
                          <option value="cashier">💰 Cashier</option>
                          <option value="storekeeper">📦 Storekeeper</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Mot de passe {!editingUser && '*'}</label>
                        <input
                          type="password"
                          name="password_hash"
                          value={userFormData.password_hash}
                          onChange={handleUserFormChange}
                          placeholder="••••••••"
                          required={!editingUser}
                        />
                      </div>
                      <div className="form-group">
                        <label>Code PIN {!editingUser && '*'}</label>
                        <input
                          type="password"
                          name="pin_hash"
                          value={userFormData.pin_hash}
                          onChange={handleUserFormChange}
                          placeholder="••••••"
                          maxLength="6"
                          required={!editingUser}
                        />
                      </div>
                      <div className="form-group">
                        <label>Heure début</label>
                        <input
                          type="time"
                          name="allowed_login_start"
                          value={userFormData.allowed_login_start}
                          onChange={handleUserFormChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Heure fin</label>
                        <input
                          type="time"
                          name="allowed_login_end"
                          value={userFormData.allowed_login_end}
                          onChange={handleUserFormChange}
                        />
                      </div>
                      <div className="form-group checkbox-group">
                        <label>
                          <input
                            type="checkbox"
                            name="is_active"
                            checked={userFormData.is_active}
                            onChange={handleUserFormChange}
                          />
                          Compte actif
                        </label>
                      </div>
                    </div>
                    <div className="form-actions">
                      <button type="button" onClick={() => setShowUserForm(false)}>
                        Annuler
                      </button>
                      <button type="submit" className="btn-primary">
                        {editingUser ? 'Mettre à jour' : 'Créer'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="users-list">
              {pos.users && pos.users.length > 0 ? (
                pos.users.map(user => (
                  <div key={user.id} className="user-card">
                    <div className="user-info">
                      <div className="user-avatar">
                        {user.first_name?.[0]}{user.last_name?.[0]}
                      </div>
                      <div>
                        <h4>{user.first_name} {user.last_name}</h4>
                        <p className="user-username">@{user.username}</p>
                        <p className="user-phone">📱 {user.phone}</p>
                      </div>
                    </div>
                    <div className="user-details">
                      <span className={`role-badge role-${user.role}`}>
                        {user.role === 'manager' && '👔 Manager'}
                        {user.role === 'cashier' && '💰 Cashier'}
                        {user.role === 'storekeeper' && '📦 Storekeeper'}
                      </span>
                      <span className={`status-badge ${user.is_active ? 'active' : 'inactive'}`}>
                        {user.is_active ? '✅ Actif' : '❌ Inactif'}
                      </span>
                    </div>
                    <button className="btn-edit-user" onClick={() => handleEditUser(user)}>
                      ✏️ Modifier
                    </button>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <p>Aucun utilisateur pour ce point de vente</p>
                  <button onClick={handleAddUser}>➕ Ajouter le premier utilisateur</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={modalConfig.isOpen}
        onClose={closeModal}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />
    </div>
  );
}

export default DetailsPOS;
