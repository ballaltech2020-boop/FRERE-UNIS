import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './VentesPointVente.css';

function VentesPointVente() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pointVente] = useState({
    id: 1,
    nom: 'Point de Vente Central',
    adresse: 'Kaloum, Conakry'
  });

  const [ventes, setVentes] = useState([
    {
      id: 1,
      numero: 'VTE-2026-001',
      date: '2026-01-11T10:30:00',
      vendeur: 'DIALLO Mamadou',
      client: 'CAMARA Ibrahim',
      produits: [
        { nom: 'Riz 50kg', quantite: 2, prixUnitaire: 450000, total: 900000 },
        { nom: 'Huile 5L', quantite: 5, prixUnitaire: 85000, total: 425000 }
      ],
      sousTotal: 1325000,
      remise: 25000,
      total: 1300000,
      modePaiement: 'especes',
      statut: 'termine'
    },
    {
      id: 2,
      numero: 'VTE-2026-002',
      date: '2026-01-11T11:15:00',
      vendeur: 'CAMARA Fatoumata',
      client: 'SYLLA Mariama',
      produits: [
        { nom: 'Sucre 1kg', quantite: 10, prixUnitaire: 12000, total: 120000 },
        { nom: 'Farine 1kg', quantite: 5, prixUnitaire: 15000, total: 75000 }
      ],
      sousTotal: 195000,
      remise: 0,
      total: 195000,
      modePaiement: 'mobile',
      statut: 'termine'
    },
    {
      id: 3,
      numero: 'VTE-2026-003',
      date: '2026-01-11T12:00:00',
      vendeur: 'DIALLO Mamadou',
      client: 'Client comptoir',
      produits: [
        { nom: 'Café 250g', quantite: 3, prixUnitaire: 35000, total: 105000 }
      ],
      sousTotal: 105000,
      remise: 5000,
      total: 100000,
      modePaiement: 'carte',
      statut: 'termine'
    }
  ]);

  const [filtreVendeur, setFiltreVendeur] = useState('tous');
  const [filtreModePaiement, setFiltreModePaiement] = useState('tous');
  const [filtreDate, setFiltreDate] = useState('aujourdhui');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedVente, setSelectedVente] = useState(null);

  const vendeurs = [...new Set(ventes.map(v => v.vendeur))];

  const ventesFiltrees = ventes.filter(vente => {
    const matchVendeur = filtreVendeur === 'tous' || vente.vendeur === filtreVendeur;
    const matchPaiement = filtreModePaiement === 'tous' || vente.modePaiement === filtreModePaiement;
    // TODO: Implémenter le filtre par date
    return matchVendeur && matchPaiement;
  });

  const stats = {
    totalVentes: ventesFiltrees.reduce((sum, v) => sum + v.total, 0),
    nombreVentes: ventesFiltrees.length,
    especes: ventesFiltrees.filter(v => v.modePaiement === 'especes').reduce((sum, v) => sum + v.total, 0),
    mobile: ventesFiltrees.filter(v => v.modePaiement === 'mobile').reduce((sum, v) => sum + v.total, 0),
    carte: ventesFiltrees.filter(v => v.modePaiement === 'carte').reduce((sum, v) => sum + v.total, 0),
    remisesTotales: ventesFiltrees.reduce((sum, v) => sum + v.remise, 0)
  };

  const getModePaiementIcon = (mode) => {
    const icons = {
      especes: '💵',
      mobile: '📱',
      carte: '💳',
      cheque: '📄',
      credit: '🏦'
    };
    return icons[mode] || '💰';
  };

  const getModePaiementLabel = (mode) => {
    const labels = {
      especes: 'Espèces',
      mobile: 'Mobile Money',
      carte: 'Carte bancaire',
      cheque: 'Chèque',
      credit: 'Crédit'
    };
    return labels[mode] || mode;
  };

  const openDetailModal = (vente) => {
    setSelectedVente(vente);
    setShowDetailModal(true);
  };

  const closeDetailModal = () => {
    setShowDetailModal(false);
    setSelectedVente(null);
  };

  return (
    <div className="ventes-point-vente-page">
      <div className="page-header">
        <div>
          <h1>📊 Ventes - {pointVente.nom}</h1>
          <p>{pointVente.adresse}</p>
        </div>
        <button onClick={() => navigate('/points-vente')} className="btn-back">
          ← Retour
        </button>
      </div>

      <div className="stats-cards">
        <div className="stat-card primary">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <p className="stat-label">Total des ventes</p>
            <h3 className="stat-value">{stats.totalVentes.toLocaleString()} GNF</h3>
          </div>
        </div>
        <div className="stat-card info">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <p className="stat-label">Nombre de ventes</p>
            <h3 className="stat-value">{stats.nombreVentes}</h3>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon">💵</div>
          <div className="stat-info">
            <p className="stat-label">Espèces</p>
            <h3 className="stat-value">{stats.especes.toLocaleString()} GNF</h3>
          </div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon">📱</div>
          <div className="stat-info">
            <p className="stat-label">Mobile Money</p>
            <h3 className="stat-value">{stats.mobile.toLocaleString()} GNF</h3>
          </div>
        </div>
        <div className="stat-card error">
          <div className="stat-icon">💳</div>
          <div className="stat-info">
            <p className="stat-label">Carte bancaire</p>
            <h3 className="stat-value">{stats.carte.toLocaleString()} GNF</h3>
          </div>
        </div>
      </div>

      <div className="filters-bar">
        <div className="filter-group">
          <label>📅 Période :</label>
          <select value={filtreDate} onChange={(e) => setFiltreDate(e.target.value)}>
            <option value="aujourdhui">Aujourd'hui</option>
            <option value="semaine">Cette semaine</option>
            <option value="mois">Ce mois</option>
            <option value="personnalise">Personnalisé</option>
          </select>
        </div>

        <div className="filter-group">
          <label>👤 Vendeur :</label>
          <select value={filtreVendeur} onChange={(e) => setFiltreVendeur(e.target.value)}>
            <option value="tous">Tous les vendeurs</option>
            {vendeurs.map(vendeur => (
              <option key={vendeur} value={vendeur}>{vendeur}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>💳 Mode de paiement :</label>
          <select value={filtreModePaiement} onChange={(e) => setFiltreModePaiement(e.target.value)}>
            <option value="tous">Tous</option>
            <option value="especes">Espèces</option>
            <option value="mobile">Mobile Money</option>
            <option value="carte">Carte bancaire</option>
          </select>
        </div>
      </div>

      <div className="ventes-table-container">
        <table className="ventes-table">
          <thead>
            <tr>
              <th>N° Vente</th>
              <th>Date/Heure</th>
              <th>Vendeur</th>
              <th>Client</th>
              <th>Articles</th>
              <th>Mode paiement</th>
              <th>Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {ventesFiltrees.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-row">
                  Aucune vente trouvée
                </td>
              </tr>
            ) : (
              ventesFiltrees.map(vente => (
                <tr key={vente.id}>
                  <td className="numero">{vente.numero}</td>
                  <td>
                    {new Date(vente.date).toLocaleDateString('fr-FR')}
                    <br />
                    <span className="time">
                      {new Date(vente.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </td>
                  <td>{vente.vendeur}</td>
                  <td>{vente.client}</td>
                  <td className="articles">
                    {vente.produits.length} article{vente.produits.length > 1 ? 's' : ''}
                  </td>
                  <td>
                    <span className="paiement-badge">
                      {getModePaiementIcon(vente.modePaiement)} {getModePaiementLabel(vente.modePaiement)}
                    </span>
                  </td>
                  <td className="total">{vente.total.toLocaleString()} GNF</td>
                  <td>
                    <button className="btn-detail" onClick={() => openDetailModal(vente)}>
                      👁️ Détails
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Détail Vente */}
      {showDetailModal && selectedVente && (
        <div className="modal-overlay" onClick={closeDetailModal}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📄 Détail de la vente {selectedVente.numero}</h2>
              <button className="modal-close" onClick={closeDetailModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="vente-info-grid">
                <div className="info-item">
                  <label>Date et heure</label>
                  <p>{new Date(selectedVente.date).toLocaleString('fr-FR')}</p>
                </div>
                <div className="info-item">
                  <label>Vendeur</label>
                  <p>{selectedVente.vendeur}</p>
                </div>
                <div className="info-item">
                  <label>Client</label>
                  <p>{selectedVente.client}</p>
                </div>
                <div className="info-item">
                  <label>Mode de paiement</label>
                  <p>
                    {getModePaiementIcon(selectedVente.modePaiement)} {getModePaiementLabel(selectedVente.modePaiement)}
                  </p>
                </div>
              </div>

              <div className="produits-section">
                <h3>📦 Produits vendus</h3>
                <table className="produits-table">
                  <thead>
                    <tr>
                      <th>Produit</th>
                      <th>Quantité</th>
                      <th>Prix unitaire</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedVente.produits.map((produit, index) => (
                      <tr key={index}>
                        <td>{produit.nom}</td>
                        <td>{produit.quantite}</td>
                        <td>{produit.prixUnitaire.toLocaleString()} GNF</td>
                        <td className="total-cell">{produit.total.toLocaleString()} GNF</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="totaux-section">
                <div className="total-row">
                  <span>Sous-total</span>
                  <span>{selectedVente.sousTotal.toLocaleString()} GNF</span>
                </div>
                {selectedVente.remise > 0 && (
                  <div className="total-row remise">
                    <span>Remise</span>
                    <span>- {selectedVente.remise.toLocaleString()} GNF</span>
                  </div>
                )}
                <div className="total-row final">
                  <span>Total</span>
                  <span>{selectedVente.total.toLocaleString()} GNF</span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-print">
                🖨️ Imprimer
              </button>
              <button className="btn-close" onClick={closeDetailModal}>
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default VentesPointVente;
