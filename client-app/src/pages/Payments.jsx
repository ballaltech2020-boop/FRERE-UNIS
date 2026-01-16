import { useState, useEffect } from 'react';
import { getClientPayments } from '../services/api';
import './Payments.css';

function Payments() {
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadPayments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const userInfo = JSON.parse(localStorage.getItem('user_info'));
      const clientId = userInfo?.id;

      if (!clientId) {
        setError('Identifiant client introuvable');
        return;
      }

      const data = await getClientPayments(clientId, { page, page_size: 10 });
      setPayments(data.items || []);
      setTotalPages(data.pages || 1);
    } catch (err) {
      setError('Impossible de charger les paiements');
      console.error('Error loading payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'status-completed';
      case 'pending':
        return 'status-pending';
      case 'failed':
        return 'status-failed';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'status-default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'completed':
        return 'Terminé';
      case 'pending':
        return 'En attente';
      case 'failed':
        return 'Échoué';
      case 'cancelled':
        return 'Annulé';
      default:
        return status;
    }
  };

  const getPaymentMethodLabel = (method) => {
    switch (method) {
      case 'cash':
        return 'Espèces';
      case 'card':
        return 'Carte bancaire';
      case 'mobile_money':
        return 'Mobile Money';
      case 'bank_transfer':
        return 'Virement bancaire';
      default:
        return method;
    }
  };

  if (loading) {
    return (
      <div className="payments-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Chargement des paiements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="payments-page">
      <div className="page-header">
        <h1>Mes Paiements</h1>
        <p>Historique de tous vos paiements</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      {payments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💳</div>
          <h3>Aucun paiement</h3>
          <p>Vous n'avez effectué aucun paiement pour le moment</p>
        </div>
      ) : (
        <>
          <div className="payments-table-container">
            <table className="payments-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Référence</th>
                  <th>Méthode</th>
                  <th>Montant</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>
                      <div className="payment-date">
                        <div className="date-main">
                          {new Date(payment.created_at).toLocaleDateString('fr-FR')}
                        </div>
                        <div className="date-time">
                          {new Date(payment.created_at).toLocaleTimeString('fr-FR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="payment-ref">
                        {payment.reference || `PAY-${payment.id}`}
                      </div>
                    </td>
                    <td>
                      <div className="payment-method">
                        {getPaymentMethodLabel(payment.payment_method)}
                      </div>
                    </td>
                    <td>
                      <div className="payment-amount">
                        {payment.amount?.toFixed(2) || '0.00'} FCFA
                      </div>
                    </td>
                    <td>
                      <span className={`status ${getStatusColor(payment.status)}`}>
                        {getStatusLabel(payment.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

export default Payments;
