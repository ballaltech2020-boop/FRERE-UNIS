import { useEffect, useState, useCallback } from 'react';
import { listClients, reviewClientApproval, activateClient, listClientApprovals } from '../../services/api';
import '../SharedStyles.css';
import './Clients.css';

function ListClients() {
  const [clients, setClients] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [showActivationModal, setShowActivationModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [activationForm, setActivationForm] = useState({ password: '', pin: '' });
  const [activatingClientId, setActivatingClientId] = useState(null);

  const loadClients = useCallback(async () => {
    try {
      setLoading(true);
      const response = await listClients(page, pageSize);
      
      if (response && response.items) {
        setClients(response.items);
        setTotal(response.total);
      } else {
        setClients([]);
        setTotal(0);
      }
      setError(null);
    } catch (err) {
      console.error('❌ Erreur lors du chargement des clients:', err);
      setError(err.message || 'Erreur lors du chargement');
      setClients([]);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  const loadApprovals = useCallback(async () => {
    try {
      const response = await listClientApprovals();
      if (response && Array.isArray(response)) {
        setApprovals(response);
      }
    } catch (err) {
      console.error('❌ Erreur lors du chargement des approbations:', err);
    }
  }, []);

  useEffect(() => {
    loadClients();
    loadApprovals();
  }, [loadClients, loadApprovals]);

  // Filtrer les clients localement
  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone?.includes(searchTerm) ||
      client.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = !statusFilter || client.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleApproveClient = async (approval) => {
    try {
      setLoading(true);
      await reviewClientApproval(approval.id, {
        status: 'approved'
      });
      // Afficher le formulaire d'activation
      setSelectedClient(approval);
      setShowActivationModal(true);
      await loadApprovals();
    } catch (err) {
      console.error('❌ Erreur lors de l\'approbation:', err);
      setError(err.message || 'Erreur lors de l\'approbation');
    } finally {
      setLoading(false);
    }
  };

  const handleActivateClient = async (e) => {
    e.preventDefault();
    if (!activationForm.password || !activationForm.pin) {
      setError('Veuillez remplir tous les champs');
      return;
    }
    if (activationForm.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    if (activationForm.pin.length < 4 || activationForm.pin.length > 6) {
      setError('Le PIN doit contenir entre 4 et 6 chiffres');
      return;
    }

    try {
      setActivatingClientId(selectedClient.client_id);
      setLoading(true);
      
      await activateClient(selectedClient.client_id, {
        password: activationForm.password,
        pin: activationForm.pin
      });

      setError(null);
      setShowActivationModal(false);
      setActivationForm({ password: '', pin: '' });
      setSelectedClient(null);
      
      // Afficher un message de succès
      alert(`✅ Client ${selectedClient.first_name} ${selectedClient.last_name} activé avec succès!`);
      await loadClients();
      await loadApprovals();
    } catch (err) {
      console.error('❌ Erreur lors de l\'activation:', err);
      setError(err.message || 'Erreur lors de l\'activation');
    } finally {
      setLoading(false);
      setActivatingClientId(null);
    }
  };

  const handleRejectApproval = async (approval) => {
    const reason = prompt('Entrez la raison du rejet:');
    if (!reason) return;

    try {
      setLoading(true);
      await reviewClientApproval(approval.id, {
        status: 'rejected',
        rejection_reason: reason
      });
      setError(null);
      await loadApprovals();
      alert(`Demande rejetée pour ${approval.first_name} ${approval.last_name}`);
    } catch (err) {
      console.error('❌ Erreur lors du rejet:', err);
      setError(err.message || 'Erreur lors du rejet');
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  const getStatusBadge = (status) => {
    const statusMap = {
      active: { color: '#10B981', label: 'Actif' },
      suspended: { color: '#F59E0B', label: 'Suspendu' },
      banned: { color: '#EF4444', label: 'Bloqué' },
      inactive: { color: '#9CA3AF', label: 'Inactif' },
      deleted: { color: '#6B7280', label: 'Supprimé' }
    };
    const statusInfo = statusMap[status] || { color: '#9CA3AF', label: status };
    return (
      <span className="status-badge" style={{ backgroundColor: statusInfo.color + '20', color: statusInfo.color }}>
        {statusInfo.label}
      </span>
    );
  };

  const getClientTypeBadge = (type) => {
    const typeMap = {
      partner_client: { color: '#3B82F6', label: 'Partenaire' },
      ordinary: { color: '#8B5CF6', label: 'Ordinaire' }
    };
    const typeInfo = typeMap[type] || { color: '#9CA3AF', label: type };
    return (
      <span className="type-badge" style={{ backgroundColor: typeInfo.color + '20', color: typeInfo.color }}>
        {typeInfo.label}
      </span>
    );
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Clients</h1>
          <p>Gestion complète de tous les clients</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <span className="stat-label">Total Clients</span>
            <span className="stat-value">{total}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">En attente</span>
            <span className="stat-value" style={{ color: '#F59E0B' }}>{approvals.filter(a => a.status === 'pending').length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Page actuelle</span>
            <span className="stat-value">{page}/{totalPages || 1}</span>
          </div>
        </div>
      </div>

      {/* Section des demandes d'approbation en attente */}
      {approvals.filter(a => a.status === 'pending').length > 0 && (
        <div className="card approvals-section">
          <div className="approvals-header">
            <h2>📋 Demandes d'approbation en attente ({approvals.filter(a => a.status === 'pending').length})</h2>
          </div>
          <div className="approvals-list">
            {approvals.filter(a => a.status === 'pending').map(approval => (
              <div key={approval.id} className="approval-item">
                <div className="approval-info">
                  <div className="approval-avatar">{approval.first_name?.charAt(0)}{approval.last_name?.charAt(0)}</div>
                  <div className="approval-details">
                    <h4>{approval.first_name} {approval.last_name}</h4>
                    <p className="approval-meta">
                      <span>👤 {approval.username}</span>
                      <span>📱 {approval.phone}</span>
                      <span>✉️ {approval.email || 'N/A'}</span>
                    </p>
                    <p className="approval-type">Type: <strong>{approval.type === 'partner_client' ? 'Partenaire' : 'Ordinaire'}</strong></p>
                  </div>
                </div>
                <div className="approval-actions">
                  <button 
                    className="btn btn-success"
                    onClick={() => handleApproveClient(approval)}
                    disabled={loading}
                  >
                    ✓ Approuver
                  </button>
                  <button 
                    className="btn btn-danger"
                    onClick={() => handleRejectApproval(approval)}
                    disabled={loading}
                  >
                    ✕ Rejeter
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="page-filters">
        <input
          type="text"
          placeholder="Rechercher par nom, username, email, téléphone..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select 
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">Tous les statuts</option>
          <option value="active">Actif</option>
          <option value="suspended">Suspendu</option>
          <option value="banned">Bloqué</option>
          <option value="inactive">Inactif</option>
          <option value="deleted">Supprimé</option>
        </select>
        <div className="view-toggle">
          <button 
            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
            title="Vue Grille"
          >
            ⊞
          </button>
          <button 
            className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => setViewMode('table')}
            title="Vue Tableau"
          >
            ☰
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {loading ? (
        <div className="loading-spinner">Chargement des clients...</div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="clients-grid">
              {filteredClients.length === 0 ? (
                <div className="empty-state" style={{ gridColumn: '1/-1' }}>
                  <span className="empty-icon">👥</span>
                  <h3>Aucun client trouvé</h3>
                  <p>{searchTerm || statusFilter ? 'Essayez de modifier votre recherche' : 'Aucun client enregistré'}</p>
                </div>
              ) : (
                filteredClients.map(client => (
                  <div key={client.id} className="client-card">
                    <div className="card-header">
                      <h3>{client.first_name} {client.last_name}</h3>
                      <div className="card-badges">
                        {getClientTypeBadge(client.type)}
                        {getStatusBadge(client.status)}
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="info-row">
                        <label>Username:</label>
                        <span>{client.username}</span>
                      </div>
                      <div className="info-row">
                        <label>Email:</label>
                        <span>{client.email || 'N/A'}</span>
                      </div>
                      <div className="info-row">
                        <label>Téléphone:</label>
                        <span>{client.phone}</span>
                      </div>
                      <div className="info-row">
                        <label>Solde:</label>
                        <span className="balance">{parseFloat(client.current_balance || 0).toFixed(2)} GNF</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="card">
              {filteredClients.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">👥</span>
                  <h3>Aucun client trouvé</h3>
                  <p>{searchTerm || statusFilter ? 'Essayez de modifier votre recherche' : 'Aucun client enregistré'}</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Nom</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Téléphone</th>
                        <th>Type</th>
                        <th>Statut</th>
                        <th>Solde actuel</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredClients.map(client => (
                        <tr key={client.id}>
                          <td className="name-cell">
                            <div className="name-info">
                              <div className="client-avatar">{client.first_name?.charAt(0)}{client.last_name?.charAt(0)}</div>
                              <div>
                                <div className="client-name">{client.first_name} {client.last_name}</div>
                              </div>
                            </div>
                          </td>
                          <td>{client.username}</td>
                          <td>{client.email || 'N/A'}</td>
                          <td>{client.phone}</td>
                          <td>{getClientTypeBadge(client.type)}</td>
                          <td>{getStatusBadge(client.status)}</td>
                          <td className="balance-cell">
                            <span className="balance-value">{parseFloat(client.current_balance || 0).toFixed(2)}</span>
                            <span className="balance-currency">GNF</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {filteredClients.length > 0 && (
            <div className="pagination">
              <button 
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="pagination-btn"
              >
                ← Précédent
              </button>
              
              <div className="pagination-info">
                Page <strong>{page}</strong> sur <strong>{totalPages}</strong>
              </div>

              <select 
                value={pageSize}
                onChange={(e) => {
                  setPageSize(parseInt(e.target.value));
                  setPage(1);
                }}
                className="page-size-select"
              >
                <option value="10">10 par page</option>
                <option value="20">20 par page</option>
                <option value="50">50 par page</option>
                <option value="100">100 par page</option>
              </select>

              <button 
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="pagination-btn"
              >
                Suivant →
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal d'activation du client */}
      {showActivationModal && selectedClient && (
        <div className="modal-overlay" onClick={() => !loading && setShowActivationModal(false)}>
          <div className="modal-content activation-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🔐 Activer le client</h2>
              <button 
                className="modal-close"
                onClick={() => !loading && setShowActivationModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <p className="modal-subtitle">
                Définissez un mot de passe et un PIN pour <strong>{selectedClient.first_name} {selectedClient.last_name}</strong>
              </p>

              <form onSubmit={handleActivateClient} className="activation-form">
                <div className="form-group">
                  <label htmlFor="password">Mot de passe (minimum 8 caractères)</label>
                  <input
                    id="password"
                    type="password"
                    className="form-input"
                    placeholder="Entrez un mot de passe sécurisé"
                    value={activationForm.password}
                    onChange={(e) => setActivationForm({ ...activationForm, password: e.target.value })}
                    disabled={loading}
                    required
                  />
                  <small>Le client utilisera ce mot de passe pour se connecter</small>
                </div>

                <div className="form-group">
                  <label htmlFor="pin">PIN (4-6 chiffres)</label>
                  <input
                    id="pin"
                    type="password"
                    className="form-input"
                    placeholder="Entrez un PIN de 4 à 6 chiffres"
                    value={activationForm.pin}
                    onChange={(e) => setActivationForm({ ...activationForm, pin: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                    disabled={loading}
                    maxLength="6"
                    pattern="[0-9]{4,6}"
                    required
                  />
                  <small>Le PIN est utilisé pour les authentifications rapides</small>
                </div>

                {error && (
                  <div className="error-message">
                    ❌ {error}
                  </div>
                )}

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => !loading && setShowActivationModal(false)}
                    disabled={loading}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading && activatingClientId === selectedClient.client_id ? '🔄 Activation...' : '✓ Activer le client'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ListClients;
