import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClientInvoices } from '../services/api';
import './Invoices.css';

function Invoices() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadInvoices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const userInfo = JSON.parse(localStorage.getItem('user_info'));
      const clientId = userInfo?.id;

      if (!clientId) {
        setError('Identifiant client introuvable');
        return;
      }

      const data = await getClientInvoices(clientId, { page, page_size: 10 });
      setInvoices(data.items || []);
      setTotalPages(data.pages || 1);
    } catch (err) {
      setError('Impossible de charger les factures');
      console.error('Error loading invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'status-paid';
      case 'pending':
        return 'status-pending';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'status-default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'paid':
        return 'Payée';
      case 'pending':
        return 'En attente';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="invoices-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Chargement des factures...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="invoices-page">
      <div className="page-header">
        <h1>Mes Factures</h1>
        <p>Consultez toutes vos factures</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      {invoices.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📄</div>
          <h3>Aucune facture</h3>
          <p>Vous n'avez pas encore de factures</p>
        </div>
      ) : (
        <>
          <div className="invoices-grid">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="invoice-card">
                <div className="invoice-header">
                  <div className="invoice-number">
                    <span className="label">Facture</span>
                    <span className="value">#{invoice.invoice_number || invoice.id}</span>
                  </div>
                  <span className={`status ${getStatusColor(invoice.status)}`}>
                    {getStatusLabel(invoice.status)}
                  </span>
                </div>

                <div className="invoice-body">
                  <div className="invoice-info">
                    <div className="info-item">
                      <span className="label">Date</span>
                      <span className="value">
                        {new Date(invoice.created_at).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="label">Montant HT</span>
                      <span className="value">{invoice.total_ht?.toFixed(2) || '0.00'} FCFA</span>
                    </div>
                    <div className="info-item">
                      <span className="label">TVA</span>
                      <span className="value">{invoice.total_tax?.toFixed(2) || '0.00'} FCFA</span>
                    </div>
                  </div>

                  <div className="invoice-total">
                    <span className="label">Total TTC</span>
                    <span className="value">{invoice.total_ttc?.toFixed(2) || '0.00'} FCFA</span>
                  </div>

                  {invoice.due_date && (
                    <div className="invoice-due">
                      <span className="label">Date d'échéance</span>
                      <span className="value">
                        {new Date(invoice.due_date).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  )}
                </div>

                <div className="invoice-footer">
                  <button 
                    className="btn-view"
                    onClick={() => navigate(`/invoices/${invoice.id}`)}
                  >
                    Voir détails
                  </button>
                  {invoice.status === 'pending' && (
                    <button 
                      className="btn-pay"
                      onClick={() => navigate(`/payments/new?invoice=${invoice.id}`)}
                    >
                      Payer
                    </button>
                  )}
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

export default Invoices;
