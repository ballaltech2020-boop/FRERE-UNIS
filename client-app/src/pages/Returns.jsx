import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClientReturns } from '../services/api';
import './Returns.css';

function Returns() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [returns, setReturns] = useState([]);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadReturns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const loadReturns = async () => {
    try {
      setLoading(true);
      const data = await getClientReturns({ page, page_size: 10 });
      setReturns(data.items || []);
      setTotalPages(data.pages || 1);
    } catch (err) {
      setError('Impossible de charger les retours');
      console.error('Error loading returns:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'status-pending';
      case 'approved':
        return 'status-approved';
      case 'rejected':
        return 'status-rejected';
      case 'completed':
        return 'status-completed';
      default:
        return 'status-default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'approved':
        return 'Approuvé';
      case 'rejected':
        return 'Rejeté';
      case 'completed':
        return 'Terminé';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="returns-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Chargement des retours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="returns-page">
      <div className="page-header">
        <div className="header-content">
          <div>
            <h1>Mes Retours</h1>
            <p>Gérez vos demandes de retour de produits</p>
          </div>
          <button 
            className="btn-new-return"
            onClick={() => navigate('/returns/new')}
          >
            + Nouveau retour
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {returns.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h3>Aucun retour</h3>
          <p>Vous n'avez pas encore effectué de demande de retour</p>
          <button 
            className="btn-start"
            onClick={() => navigate('/returns/new')}
          >
            Créer un retour
          </button>
        </div>
      ) : (
        <>
          <div className="returns-grid">
            {returns.map((returnItem) => (
              <div key={returnItem.id} className="return-card">
                <div className="return-header">
                  <div className="return-info">
                    <span className="return-id">Retour #{returnItem.id}</span>
                    <span className="return-date">
                      {new Date(returnItem.created_at).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <span className={`status ${getStatusColor(returnItem.status)}`}>
                    {getStatusLabel(returnItem.status)}
                  </span>
                </div>

                <div className="return-body">
                  <div className="return-detail">
                    <span className="label">Produit</span>
                    <span className="value">{returnItem.product_name || 'Non spécifié'}</span>
                  </div>

                  <div className="return-detail">
                    <span className="label">Quantité</span>
                    <span className="value">{returnItem.quantity || 0}</span>
                  </div>

                  {returnItem.reason && (
                    <div className="return-detail">
                      <span className="label">Raison</span>
                      <span className="value reason">{returnItem.reason}</span>
                    </div>
                  )}

                  {returnItem.notes && (
                    <div className="return-notes">
                      <span className="label">Notes</span>
                      <p>{returnItem.notes}</p>
                    </div>
                  )}
                </div>

                <div className="return-footer">
                  <button 
                    className="btn-view-details"
                    onClick={() => navigate(`/returns/${returnItem.id}`)}
                  >
                    Voir détails
                  </button>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-page"
              >
                Précédent
              </button>
              <span className="page-info">
                Page {page} sur {totalPages}
              </span>
              <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-page"
              >
                Suivant
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Returns;
