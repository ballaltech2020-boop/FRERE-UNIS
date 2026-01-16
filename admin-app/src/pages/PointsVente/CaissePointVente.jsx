import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './CaissePointVente.css';

function CaissePointVente() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pointVente] = useState({
    id: 1,
    nom: 'Point de Vente Central',
    adresse: 'Kaloum, Conakry',
    responsable: 'SOUMAH Alpha'
  });

  const [caisses, setCaisses] = useState([
    {
      id: 1,
      vendeur: 'DIALLO Mamadou',
      statut: 'ouverte',
      dateOuverture: '2026-01-11T08:00:00',
      soldeOuverture: 500000,
      especes: 1800000,
      mobile: 650000,
      carte: 450000,
      total: 2900000,
      transactions: 23,
      derniereVente: '2026-01-11T14:30:00'
    },
    {
      id: 2,
      vendeur: 'CAMARA Fatoumata',
      statut: 'ouverte',
      dateOuverture: '2026-01-11T08:00:00',
      soldeOuverture: 500000,
      especes: 1200000,
      mobile: 800000,
      carte: 300000,
      total: 2300000,
      transactions: 18,
      derniereVente: '2026-01-11T14:45:00'
    },
    {
      id: 3,
      vendeur: 'BAH Aissatou',
      statut: 'en_attente_validation',
      dateOuverture: '2026-01-10T08:00:00',
      dateFermeture: '2026-01-10T18:00:00',
      soldeOuverture: 500000,
      especes: 2100000,
      mobile: 950000,
      carte: 600000,
      total: 3650000,
      soldeDeclare: 3650000,
      transactions: 31,
      ecart: 0
    }
  ]);

  const [selectedCaisse, setSelectedCaisse] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showOpenModal, setShowOpenModal] = useState(false);
  const [soldeOuverture, setSoldeOuverture] = useState('500000');

  const caissesOuvertes = caisses.filter(c => c.statut === 'ouverte');
  const caissesEnAttente = caisses.filter(c => c.statut === 'en_attente_validation');

  const statsGlobales = {
    totalEspeces: caissesOuvertes.reduce((sum, c) => sum + c.especes, 0),
    totalMobile: caissesOuvertes.reduce((sum, c) => sum + c.mobile, 0),
    totalCarte: caissesOuvertes.reduce((sum, c) => sum + c.carte, 0),
    totalGlobal: caissesOuvertes.reduce((sum, c) => sum + c.total, 0),
    totalTransactions: caissesOuvertes.reduce((sum, c) => sum + c.transactions, 0)
  };

  const openDetailModal = (caisse) => {
    setSelectedCaisse(caisse);
    setShowDetailModal(true);
  };

  const closeDetailModal = () => {
    setShowDetailModal(false);
    setSelectedCaisse(null);
  };

  const openCaisseModal = () => {
    setShowOpenModal(true);
  };

  const closeCaisseModal = () => {
    setShowOpenModal(false);
    setSoldeOuverture('500000');
  };

  const handleOuvrirCaisse = () => {
    // TODO: Intégrer avec l'API
    console.log('Ouvrir caisse avec solde:', soldeOuverture);
    closeCaisseModal();
  };

  const getStatutBadge = (statut) => {
    const badges = {
      ouverte: { icon: '✅', text: 'Ouverte', class: 'success' },
      en_attente_validation: { icon: '⏳', text: 'En attente', class: 'warning' },
      validee: { icon: '✓', text: 'Validée', class: 'info' },
      fermee: { icon: '🔒', text: 'Fermée', class: 'error' }
    };
    const badge = badges[statut] || badges.fermee;
    return (
      <span className={`statut-badge ${badge.class}`}>
        {badge.icon} {badge.text}
      </span>
    );
  };

  return (
    <div className="caisse-point-vente-page">
      <div className="page-header">
        <div>
          <h1>💰 Gestion des caisses - {pointVente.nom}</h1>
          <p>{pointVente.adresse}</p>
        </div>
        <div className="header-actions">
          <button onClick={openCaisseModal} className="btn-primary">
            ➕ Ouvrir une caisse
          </button>
          <button onClick={() => navigate('/points-vente')} className="btn-back">
            ← Retour
          </button>
        </div>
      </div>

      <div className="stats-cards">
        <div className="stat-card primary">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <p className="stat-label">Total en caisse</p>
            <h3 className="stat-value">{statsGlobales.totalGlobal.toLocaleString()} GNF</h3>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon">💵</div>
          <div className="stat-info">
            <p className="stat-label">Espèces</p>
            <h3 className="stat-value">{statsGlobales.totalEspeces.toLocaleString()} GNF</h3>
          </div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon">📱</div>
          <div className="stat-info">
            <p className="stat-label">Mobile Money</p>
            <h3 className="stat-value">{statsGlobales.totalMobile.toLocaleString()} GNF</h3>
          </div>
        </div>
        <div className="stat-card info">
          <div className="stat-icon">💳</div>
          <div className="stat-info">
            <p className="stat-label">Carte bancaire</p>
            <h3 className="stat-value">{statsGlobales.totalCarte.toLocaleString()} GNF</h3>
          </div>
        </div>
        <div className="stat-card error">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <p className="stat-label">Transactions</p>
            <h3 className="stat-value">{statsGlobales.totalTransactions}</h3>
          </div>
        </div>
      </div>

      {caissesEnAttente.length > 0 && (
        <div className="alert-section warning">
          <div className="alert-icon">⚠️</div>
          <div className="alert-content">
            <h3>Caisses en attente de validation</h3>
            <p>{caissesEnAttente.length} caisse{caissesEnAttente.length > 1 ? 's' : ''} en attente de validation par le responsable</p>
          </div>
          <button 
            className="btn-alert" 
            onClick={() => navigate(`/points-vente/${id}/caisse`)}
          >
            Voir les validations
          </button>
        </div>
      )}

      <div className="section">
        <h2>🔓 Caisses ouvertes ({caissesOuvertes.length})</h2>
        {caissesOuvertes.length === 0 ? (
          <div className="empty-state">
            <p>Aucune caisse ouverte pour le moment</p>
          </div>
        ) : (
          <div className="caisses-grid">
            {caissesOuvertes.map(caisse => (
              <div key={caisse.id} className="caisse-card">
                <div className="caisse-header">
                  <div>
                    <h3>👤 {caisse.vendeur}</h3>
                    {getStatutBadge(caisse.statut)}
                  </div>
                  <div className="caisse-time">
                    <span className="time-label">Ouverte depuis</span>
                    <span className="time-value">
                      {new Date(caisse.dateOuverture).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <div className="caisse-body">
                  <div className="caisse-stat">
                    <span className="label">Solde d'ouverture</span>
                    <span className="value">{caisse.soldeOuverture.toLocaleString()} GNF</span>
                  </div>

                  <div className="payment-details">
                    <div className="payment-item">
                      <span className="payment-icon">💵</span>
                      <div className="payment-info">
                        <span className="payment-label">Espèces</span>
                        <span className="payment-value">{caisse.especes.toLocaleString()} GNF</span>
                      </div>
                    </div>
                    <div className="payment-item">
                      <span className="payment-icon">📱</span>
                      <div className="payment-info">
                        <span className="payment-label">Mobile Money</span>
                        <span className="payment-value">{caisse.mobile.toLocaleString()} GNF</span>
                      </div>
                    </div>
                    <div className="payment-item">
                      <span className="payment-icon">💳</span>
                      <div className="payment-info">
                        <span className="payment-label">Carte bancaire</span>
                        <span className="payment-value">{caisse.carte.toLocaleString()} GNF</span>
                      </div>
                    </div>
                  </div>

                  <div className="caisse-total">
                    <span>Total en caisse</span>
                    <span className="total-value">{caisse.total.toLocaleString()} GNF</span>
                  </div>

                  <div className="caisse-meta">
                    <span>📊 {caisse.transactions} transaction{caisse.transactions > 1 ? 's' : ''}</span>
                    <span>🕐 Dernière vente: {new Date(caisse.derniereVente).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <div className="caisse-footer">
                  <button className="btn-detail" onClick={() => openDetailModal(caisse)}>
                    👁️ Détails
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {caissesEnAttente.length > 0 && (
        <div className="section">
          <h2>⏳ Caisses en attente de validation ({caissesEnAttente.length})</h2>
          <div className="caisses-grid">
            {caissesEnAttente.map(caisse => (
              <div key={caisse.id} className="caisse-card pending">
                <div className="caisse-header">
                  <div>
                    <h3>👤 {caisse.vendeur}</h3>
                    {getStatutBadge(caisse.statut)}
                  </div>
                </div>

                <div className="caisse-body">
                  <div className="caisse-stat">
                    <span className="label">Période</span>
                    <span className="value">
                      {new Date(caisse.dateOuverture).toLocaleDateString('fr-FR')}
                      {' '}
                      {new Date(caisse.dateOuverture).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      {' → '}
                      {new Date(caisse.dateFermeture).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="caisse-total">
                    <span>Total déclaré</span>
                    <span className="total-value">{caisse.soldeDeclare.toLocaleString()} GNF</span>
                  </div>

                  {caisse.ecart !== 0 && (
                    <div className={`ecart-badge ${caisse.ecart > 0 ? 'positive' : 'negative'}`}>
                      {caisse.ecart > 0 ? '⬆️' : '⬇️'} Écart: {Math.abs(caisse.ecart).toLocaleString()} GNF
                    </div>
                  )}

                  <div className="caisse-meta">
                    <span>📊 {caisse.transactions} transaction{caisse.transactions > 1 ? 's' : ''}</span>
                  </div>
                </div>

                <div className="caisse-footer">
                  <button 
                    className="btn-validate" 
                    onClick={() => navigate(`/points-vente/${id}/caisse`)}
                  >
                    ✓ Valider
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Détail Caisse */}
      {showDetailModal && selectedCaisse && (
        <div className="modal-overlay" onClick={closeDetailModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>💰 Détails de la caisse - {selectedCaisse.vendeur}</h2>
              <button className="modal-close" onClick={closeDetailModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-item">
                  <label>Statut</label>
                  <p>{getStatutBadge(selectedCaisse.statut)}</p>
                </div>
                <div className="detail-item">
                  <label>Ouverture</label>
                  <p>{new Date(selectedCaisse.dateOuverture).toLocaleString('fr-FR')}</p>
                </div>
                <div className="detail-item">
                  <label>Solde d'ouverture</label>
                  <p>{selectedCaisse.soldeOuverture.toLocaleString()} GNF</p>
                </div>
                <div className="detail-item">
                  <label>Transactions</label>
                  <p>{selectedCaisse.transactions}</p>
                </div>
              </div>

              <div className="payments-detail">
                <h3>Détail des encaissements</h3>
                <table className="detail-table">
                  <thead>
                    <tr>
                      <th>Mode de paiement</th>
                      <th>Montant</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>💵 Espèces</td>
                      <td className="amount">{selectedCaisse.especes.toLocaleString()} GNF</td>
                    </tr>
                    <tr>
                      <td>📱 Mobile Money</td>
                      <td className="amount">{selectedCaisse.mobile.toLocaleString()} GNF</td>
                    </tr>
                    <tr>
                      <td>💳 Carte bancaire</td>
                      <td className="amount">{selectedCaisse.carte.toLocaleString()} GNF</td>
                    </tr>
                    <tr className="total-row">
                      <td>Total</td>
                      <td className="amount total">{selectedCaisse.total.toLocaleString()} GNF</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-close" onClick={closeDetailModal}>
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ouverture Caisse */}
      {showOpenModal && (
        <div className="modal-overlay" onClick={closeCaisseModal}>
          <div className="modal-content small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>➕ Ouvrir une nouvelle caisse</h2>
              <button className="modal-close" onClick={closeCaisseModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Vendeur *</label>
                <select>
                  <option value="">Sélectionner un vendeur</option>
                  <option value="1">DIALLO Mamadou</option>
                  <option value="2">CAMARA Fatoumata</option>
                  <option value="3">BAH Aissatou</option>
                </select>
              </div>

              <div className="form-group">
                <label>Solde d'ouverture (GNF) *</label>
                <input
                  type="number"
                  value={soldeOuverture}
                  onChange={(e) => setSoldeOuverture(e.target.value)}
                  placeholder="500000"
                />
              </div>

              <div className="info-box">
                <span className="info-icon">ℹ️</span>
                <p>Le solde d'ouverture est le montant en espèces remis au vendeur pour démarrer la journée.</p>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-primary" onClick={handleOuvrirCaisse}>
                ✓ Ouvrir la caisse
              </button>
              <button className="btn-secondary" onClick={closeCaisseModal}>
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CaissePointVente;
