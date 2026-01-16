import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { listUsers, listPOSUsers, getPOSList } from '../../services/api';
import './Utilisateurs.css';

function Utilisateurs() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('system'); // 'system' ou 'pos'
  const [users, setUsers] = useState([]);
  const [posUsers, setPosUsers] = useState([]);
  const [poses, setPoses] = useState([]);
  const [selectedPOS, setSelectedPOS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    role: '',
    status: '',
    email: '',
    username: '',
    phone: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 20,
    total: 0
  });

  useEffect(() => {
    loadPOSes();
  }, []);

  useEffect(() => {
    if (activeTab === 'system') {
      loadUsers();
    } else if (activeTab === 'pos' && selectedPOS) {
      loadPOSUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, selectedPOS, filters, pagination.page]);

  const loadPOSes = async () => {
    try {
      console.log('📍 Chargement des points de vente...');
      const response = await getPOSList(1, 100);
      const formattedPOS = Array.isArray(response) ? response.map(pos => ({
        id: pos.id,
        name: pos.pos_business_name || pos.name || `POS ${pos.id}`,
        pos_type: 'store'
      })) : [];
      console.log('✅ Points de vente chargés:', formattedPOS);
      setPoses(formattedPOS);
      if (formattedPOS && formattedPOS.length > 0) {
        setSelectedPOS(formattedPOS[0].id);
      }
    } catch (err) {
      console.error('❌ Erreur lors du chargement des POS:', err);
    }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = {
        page: pagination.page,
        page_size: pagination.page_size,
        ...(filters.role && { role: filters.role }),
        ...(filters.status && { status: filters.status }),
        ...(filters.email && { email: filters.email }),
        ...(filters.username && { username: filters.username }),
        ...(filters.phone && { phone: filters.phone })
      };

      const response = await listUsers(params);
      setUsers(response.items || []);
      setPagination(prev => ({
        ...prev,
        total: response.total || 0
      }));
    } catch (err) {
      console.error('Error loading users:', err);
      setError(err.message || 'Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const loadPOSUsers = async () => {
    if (!selectedPOS) return;
    
    try {
      setLoading(true);
      setError('');
      console.log('👥 Chargement des utilisateurs POS:', selectedPOS);
      
      const response = await listPOSUsers(selectedPOS);
      console.log('✅ Utilisateurs POS reçus:', response);
      
      const posUsersList = Array.isArray(response) ? response : (response.items || response || []);
      setPosUsers(posUsersList);
      console.log('✅ Utilisateurs POS formatés:', posUsersList);
    } catch (err) {
      console.error('❌ Erreur lors du chargement des utilisateurs POS:', err);
      setError(err.message || 'Erreur lors du chargement des utilisateurs POS');
      setPosUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setFilters({
      role: '',
      status: '',
      email: '',
      username: '',
      phone: ''
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const getRoleLabel = (role) => {
    // Rôles système
    const systemRoles = {
      admin: '👑 Admin',
      checker: '✅ Checker',
      maker: '✏️ Maker',
      user: '👤 User',
      partner: '🤝 Partner',
      rh: '👥 RH',
      finance: '💰 Finance'
    };
    
    // Rôles POS
    const posRoles = {
      manager: '👔 Manager',
      cashier: '💰 Cashier',
      storekeeper: '📦 Storekeeper'
    };
    
    return systemRoles[role] || posRoles[role] || role;
  };

  const getStatusBadge = (status) => {
    const badges = {
      active: { label: '✅ Actif', class: 'status-active' },
      suspended: { label: '⏸️ Suspendu', class: 'status-suspended' },
      banned: { label: '🚫 Banni', class: 'status-banned' },
      inactive: { label: '💤 Inactif', class: 'status-inactive' },
      deleted: { label: '🗑️ Supprimé', class: 'status-deleted' }
    };
    return badges[status] || { label: status, class: '' };
  };

  const totalPages = Math.ceil(pagination.total / pagination.page_size);

  return (
    <div className="utilisateurs-page">
      <div className="page-header">
        <div className="header-content">
          <h1>👥 Utilisateurs Système</h1>
          <p>Gérer les utilisateurs admin et système</p>
        </div>
        <button 
          className="btn-add-user" 
          onClick={() => navigate(activeTab === 'system' ? '/utilisateurs/ajouter' : '/utilisateurs/ajouter-pos')}
        >
          ➕ Nouvel utilisateur {activeTab === 'pos' && 'POS'}
        </button>
      </div>

      {/* Tabs Type d'utilisateurs */}
      <div className="user-type-tabs">
        <button
          className={`tab-button ${activeTab === 'system' ? 'active' : ''}`}
          onClick={() => setActiveTab('system')}
        >
          <span className="tab-icon">👤</span>
          <div className="tab-content">
            <span className="tab-title">Utilisateurs Système</span>
            <span className="tab-desc">Admin, Checker, Maker, etc.</span>
          </div>
        </button>
        <button
          className={`tab-button ${activeTab === 'pos' ? 'active' : ''}`}
          onClick={() => setActiveTab('pos')}
        >
          <span className="tab-icon">🏪</span>
          <div className="tab-content">
            <span className="tab-title">Utilisateurs POS</span>
            <span className="tab-desc">Manager, Cashier, Storekeeper</span>
          </div>
        </button>
      </div>

      {/* Sélecteur POS (si tab POS) */}
      {activeTab === 'pos' && (
        <div className="pos-selector">
          <label>📍 Point de vente :</label>
          {poses.length === 0 ? (
            <div className="empty-state" style={{ marginTop: '10px' }}>
              <p>Aucun point de vente disponible</p>
            </div>
          ) : (
            <select 
              value={selectedPOS || ''} 
              onChange={(e) => setSelectedPOS(Number(e.target.value))}
              className="pos-select"
            >
              <option value="">Choisir un point de vente...</option>
              {poses.map(pos => (
                <option key={pos.id} value={pos.id}>
                  {pos.pos_type === 'store' ? '🏪' : '🍽️'} {pos.name}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Filtres */}
      {activeTab === 'system' && (
      <div className="filters-section">
        <h3>🔍 Filtres</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Rôle</label>
            <select name="role" value={filters.role} onChange={handleFilterChange}>
              <option value="">Tous les rôles</option>
              <option value="admin">👑 Admin</option>
              <option value="checker">✅ Checker</option>
              <option value="maker">✏️ Maker</option>
              <option value="user">👤 User</option>
              <option value="partner">🤝 Partner</option>
              <option value="rh">👥 RH</option>
              <option value="finance">💰 Finance</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Statut</label>
            <select name="status" value={filters.status} onChange={handleFilterChange}>
              <option value="">Tous les statuts</option>
              <option value="active">✅ Actif</option>
              <option value="suspended">⏸️ Suspendu</option>
              <option value="banned">🚫 Banni</option>
              <option value="inactive">💤 Inactif</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={filters.email}
              onChange={handleFilterChange}
              placeholder="Rechercher par email..."
            />
          </div>

          <div className="filter-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={filters.username}
              onChange={handleFilterChange}
              placeholder="Rechercher par username..."
            />
          </div>
        </div>
      </div>
      )}

      {/* Résultats */}
      {error && (
        <div className="alert alert-error">
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Chargement des utilisateurs...</p>
        </div>
      ) : (
        <>
          <div className="results-header">
            <p>{activeTab === 'system' ? pagination.total : posUsers.length} utilisateur(s) trouvé(s)</p>
          </div>

          {(activeTab === 'system' ? users.length === 0 : posUsers.length === 0) ? (
            <div className="empty-state">
              <h3>📭 Aucun utilisateur trouvé</h3>
              <p>{activeTab === 'system' 
                ? 'Aucun utilisateur ne correspond aux critères de recherche'
                : 'Aucun utilisateur trouvé pour ce point de vente. Cliquez sur "Nouvel utilisateur POS" pour en ajouter.'
              }</p>
              {activeTab === 'system' && (
              <button onClick={handleResetFilters} className="btn-secondary">
                Réinitialiser les filtres
              </button>
              )}
            </div>
          ) : (
            <>
              {activeTab === 'system' ? (
              <div className="users-table">
                <table>
                  <thead>
                    <tr>
                      <th>Utilisateur</th>
                      <th>Email</th>
                      <th>Téléphone</th>
                      <th>Rôle</th>
                      <th>Statut</th>
                      <th>Dernière connexion</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id}>
                        <td>
                          <div className="user-info">
                            <div className="user-avatar">
                              {user.first_name?.[0]}{user.last_name?.[0]}
                            </div>
                            <div>
                              <strong>{user.first_name} {user.last_name}</strong>
                              <small>{user.username}</small>
                            </div>
                          </div>
                        </td>
                        <td>{user.email}</td>
                        <td>{user.phone || '-'}</td>
                        <td>
                          <span className={`role-badge role-${user.role}`}>
                            {getRoleLabel(user.role)}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${getStatusBadge(user.status).class}`}>
                            {getStatusBadge(user.status).label}
                          </span>
                        </td>
                        <td>
                          {user.last_login 
                            ? new Date(user.last_login).toLocaleString('fr-FR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : 'Jamais'
                          }
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn-action"
                              onClick={() => navigate(`/utilisateurs/${user.id}`)}
                              title="Voir les détails"
                            >
                              👁️ Voir
                            </button>
                            <button 
                              className="btn-action btn-action-secondary"
                              onClick={() => navigate(`/utilisateurs/${user.id}/adresses`)}
                              title="Gérer les adresses"
                            >
                              📍
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              ) : (
              <div className="users-table">
                <table>
                  <thead>
                    <tr>
                      <th>Utilisateur</th>
                      <th>Téléphone</th>
                      <th>Email</th>
                      <th>Rôle</th>
                      <th>Actif</th>
                      <th>Horaires</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posUsers.map(user => (
                      <tr key={user.id}>
                        <td>
                          <div className="user-info">
                            <div className="user-avatar">
                              {user.first_name?.[0] || user.username?.[0]}{user.last_name?.[0] || user.username?.[1]}
                            </div>
                            <div>
                              <strong>{user.first_name || ''} {user.last_name || ''}</strong>
                              <small>@{user.username}</small>
                            </div>
                          </div>
                        </td>
                        <td>{user.phone || '-'}</td>
                        <td>{user.email || '-'}</td>
                        <td>
                          <span className={`role-badge role-${user.role}`}>
                            {getRoleLabel(user.role)}
                          </span>
                        </td>
                        <td>
                          <span className={user.is_active ? 'status-badge status-active' : 'status-badge status-inactive'}>
                            {user.is_active ? '✅ Actif' : '❌ Inactif'}
                          </span>
                        </td>
                        <td>
                          {user.allowed_login_start && user.allowed_login_end 
                            ? `${user.allowed_login_start} - ${user.allowed_login_end}`
                            : 'Non défini'
                          }
                        </td>
                        <td>
                          <button 
                            className="btn-action"
                            onClick={() => navigate(`/utilisateurs/pos/${user.id}`)}
                          >
                            ✏️ Modifier
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              )}

              {/* Pagination (système uniquement) */}
              {activeTab === 'system' && totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                    disabled={pagination.page === 1}
                  >
                    ← Précédent
                  </button>
                  <span>
                    Page {pagination.page} sur {totalPages}
                  </span>
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                    disabled={pagination.page >= totalPages}
                  >
                    Suivant →
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

export default Utilisateurs;
