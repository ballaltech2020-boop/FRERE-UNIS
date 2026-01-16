import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getUserById, deleteUser } from '../../services/api';
import './DetailsUtilisateur.css';

function DetailsUtilisateur() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadUserDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadUserDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const userData = await getUserById(id);
      setUser(userData);
      setLoading(false);
    } catch (err) {
      console.error('Error loading user details:', err);
      setError(err.message || 'Erreur lors du chargement des détails de l\'utilisateur');
      setLoading(false);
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

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteUser(id);
      // Rediriger vers la liste après suppression
      navigate('/utilisateurs', { 
        state: { message: 'Utilisateur supprimé avec succès' } 
      });
    } catch (err) {
      console.error('Error deleting user:', err);
      setError(err.message || 'Erreur lors de la suppression de l\'utilisateur');
      setShowDeleteModal(false);
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="details-utilisateur-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Chargement des détails...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="details-utilisateur-page">
        <div className="error-state">
          <p>⚠️ {error || 'Utilisateur non trouvé'}</p>
          <button onClick={() => navigate('/utilisateurs')} className="btn-primary">
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="details-utilisateur-page">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/utilisateurs')}>
          ← Retour
        </button>
        <h1>👤 Détails de l'utilisateur</h1>
      </div>

      <div className="user-details-container">
        {/* Informations principales */}
        <div className="details-section">
          <h2>📋 Informations générales</h2>
          
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">ID</span>
              <span className="detail-value">#{user.id}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Nom d'utilisateur</span>
              <span className="detail-value">{user.username}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Prénom</span>
              <span className="detail-value">{user.first_name || '-'}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Nom</span>
              <span className="detail-value">{user.last_name || '-'}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Email</span>
              <span className="detail-value">{user.email}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Téléphone</span>
              <span className="detail-value">{user.phone || '-'}</span>
            </div>
          </div>
        </div>

        {/* Rôle et statut */}
        <div className="details-section">
          <h2>🎭 Rôle et statut</h2>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Rôle</span>
              <span className="detail-value">
                <span className="role-badge">{getRoleLabel(user.role)}</span>
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Statut</span>
              <span className="detail-value">
                <span className={`status-badge status-${user.status}`}>
                  {getStatusLabel(user.status)}
                </span>
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Tentatives échouées</span>
              <span className="detail-value">{user.failed_attempts}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Suspendu jusqu'à</span>
              <span className="detail-value">
                {user.suspended_until ? formatDateTime(user.suspended_until) : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Horaires de connexion */}
        <div className="details-section">
          <h2>🕐 Horaires de connexion</h2>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Heure de début</span>
              <span className="detail-value">{user.allowed_login_start || 'Aucune restriction'}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Heure de fin</span>
              <span className="detail-value">{user.allowed_login_end || 'Aucune restriction'}</span>
            </div>
          </div>
        </div>

        {/* Sécurité */}
        <div className="details-section">
          <h2>🔒 Sécurité</h2>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Changement de mot de passe requis</span>
              <span className="detail-value">
                {user.require_password_change ? '✅ Oui' : '❌ Non'}
              </span>
            </div>
          </div>
        </div>

        {/* Activité */}
        <div className="details-section">
          <h2>📊 Activité</h2>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Date de création</span>
              <span className="detail-value">{formatDateTime(user.created_at)}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Dernière connexion</span>
              <span className="detail-value">
                {user.last_login ? formatDateTime(user.last_login) : 'Jamais'}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="details-actions">
          <div className="actions-left">
            <button 
              className="btn-secondary"
              onClick={() => navigate('/utilisateurs')}
            >
              Retour à la liste
            </button>
            <button 
              className="btn-info"
              onClick={() => navigate(`/utilisateurs/${id}/adresses`)}
            >
              📍 Gérer les adresses
            </button>
          </div>
          <div className="actions-right">
            <button 
              className="btn-danger"
              onClick={() => setShowDeleteModal(true)}
            >
              🗑️ Supprimer
            </button>
            <button 
              className="btn-primary"
              onClick={() => navigate(`/utilisateurs/modifier/${id}`)}
            >
              ✏️ Modifier
            </button>
          </div>
        </div>
      </div>

      {/* Modal de confirmation de suppression */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => !deleting && setShowDeleteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>⚠️ Confirmer la suppression</h2>
            <p>
              Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{user.username}</strong> ?
            </p>
            <p className="warning-text">
              Cette action est irréversible et supprimera définitivement toutes les données de cet utilisateur.
            </p>
            <div className="modal-actions">
              <button 
                className="btn-secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
              >
                Annuler
              </button>
              <button 
                className="btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Suppression...' : '🗑️ Supprimer définitivement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DetailsUtilisateur;
