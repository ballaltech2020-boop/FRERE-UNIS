import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClientInfo, getClientInvoices, getClientPayments, getClientReturns } from '../services/api';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [clientInfo, setClientInfo] = useState(null);
  const [stats, setStats] = useState({
    totalInvoices: 0,
    totalPaid: 0,
    totalPending: 0,
    totalReturns: 0
  });
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);

  const loadDashboardData = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}');
      const clientId = userInfo.id;

      if (!clientId) {
        navigate('/login');
        return;
      }

      // Charger les informations du client
      const client = await getClientInfo(clientId);
      setClientInfo(client);

      // Charger les factures
      const invoicesData = await getClientInvoices(clientId, { page: 1, page_size: 5 });
      setRecentInvoices(invoicesData.items || []);
      setStats(prev => ({ ...prev, totalInvoices: invoicesData.total || 0 }));

      // Charger les paiements
      const paymentsData = await getClientPayments(clientId, { page: 1, page_size: 5 });
      setRecentPayments(paymentsData.items || []);
      
      // Calculer le total payé
      const totalPaid = (paymentsData.items || []).reduce((sum, payment) => sum + payment.amount, 0);
      setStats(prev => ({ ...prev, totalPaid }));

      // Charger les retours
      const returnsData = await getClientReturns({ page: 1, page_size: 1 });
      setStats(prev => ({ ...prev, totalReturns: returnsData.total || 0 }));

      setLoading(false);
    } catch (err) {
      console.error('Error loading dashboard:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Chargement du tableau de bord...</p>
      </div>
    );
  }

  return (
    <div className="client-dashboard">
      <div className="dashboard-header">
        <h1>Tableau de bord</h1>
        <p>Bienvenue, <strong>{clientInfo?.first_name} {clientInfo?.last_name}</strong></p>
      </div>

      {/* Statistiques */}
      <div className="stats-grid">
        <div className="stat-card stat-invoices">
          <div className="stat-icon">📄</div>
          <div className="stat-content">
            <h3>Factures</h3>
            <p className="stat-value">{stats.totalInvoices}</p>
          </div>
        </div>

        <div className="stat-card stat-paid">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total payé</h3>
            <p className="stat-value">{stats.totalPaid.toLocaleString()} GNF</p>
          </div>
        </div>

        <div className="stat-card stat-pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>En attente</h3>
            <p className="stat-value">{stats.totalPending.toLocaleString()} GNF</p>
          </div>
        </div>

        <div className="stat-card stat-returns">
          <div className="stat-icon">↩️</div>
          <div className="stat-content">
            <h3>Retours</h3>
            <p className="stat-value">{stats.totalReturns}</p>
          </div>
        </div>
      </div>

      {/* Factures récentes */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2>📄 Factures récentes</h2>
          <button onClick={() => navigate('/invoices')} className="view-all-btn">
            Voir tout →
          </button>
        </div>
        
        {recentInvoices.length > 0 ? (
          <div className="invoices-list">
            {recentInvoices.map(invoice => (
              <div key={invoice.id} className="invoice-item">
                <div className="invoice-info">
                  <p className="invoice-number">Facture #{invoice.id}</p>
                  <p className="invoice-date">{new Date(invoice.created_at).toLocaleDateString('fr-FR')}</p>
                </div>
                <div className="invoice-amount">
                  <p className="amount">{invoice.total_amount.toLocaleString()} GNF</p>
                  <span className={`status status-${invoice.status}`}>{invoice.status}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">Aucune facture pour le moment</p>
        )}
      </div>

      {/* Paiements récents */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2>💳 Paiements récents</h2>
          <button onClick={() => navigate('/payments')} className="view-all-btn">
            Voir tout →
          </button>
        </div>
        
        {recentPayments.length > 0 ? (
          <div className="payments-list">
            {recentPayments.map(payment => (
              <div key={payment.id} className="payment-item">
                <div className="payment-info">
                  <p className="payment-method">{payment.payment_method}</p>
                  <p className="payment-date">{new Date(payment.created_at).toLocaleDateString('fr-FR')}</p>
                </div>
                <div className="payment-amount">
                  <p className="amount">{payment.amount.toLocaleString()} GNF</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">Aucun paiement pour le moment</p>
        )}
      </div>

      {/* Actions rapides */}
      <div className="dashboard-section">
        <h2>⚡ Actions rapides</h2>
        <div className="quick-actions">
          <button onClick={() => navigate('/my-pos')} className="action-btn">
            🏪 Mes points de vente
          </button>
          <button onClick={() => navigate('/returns/new')} className="action-btn">
            ↩️ Créer un retour
          </button>
          <button onClick={() => navigate('/profile')} className="action-btn">
            👤 Modifier mon profil
          </button>
          <button onClick={() => navigate('/invoices')} className="action-btn">
            📄 Voir mes factures
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
