import { useState } from 'react';
import './MisesEnAttente.css';

function MisesEnAttente() {
  const [selectedPointVente, setSelectedPointVente] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Données de démonstration
  const ventesEnAttente = [
    {
      id: 'ATT-001',
      date: '2026-01-12',
      heure: '09:30',
      client: 'Mamadou Diallo',
      vendeur: 'Fatoumata Bah',
      pointVente: 'Central',
      articles: 5,
      montant: 850000,
      motif: 'Client doit revenir avec complément paiement'
    },
    {
      id: 'ATT-002',
      date: '2026-01-12',
      heure: '10:15',
      client: 'SARL ALPHA',
      vendeur: 'Abdoulaye Sow',
      pointVente: 'Mafanco',
      articles: 12,
      montant: 2450000,
      motif: 'Validation du bon de commande en cours'
    },
    {
      id: 'ATT-003',
      date: '2026-01-12',
      heure: '11:00',
      client: 'Aissatou Camara',
      vendeur: 'Ibrahima Diallo',
      pointVente: 'Ratoma',
      articles: 3,
      montant: 425000,
      motif: 'Client parti chercher argent'
    },
    {
      id: 'ATT-004',
      date: '2026-01-11',
      heure: '16:45',
      client: 'Commerce BETA',
      vendeur: 'Fatoumata Bah',
      pointVente: 'Central',
      articles: 8,
      montant: 1750000,
      motif: 'Vérification disponibilité stock'
    },
    {
      id: 'ATT-005',
      date: '2026-01-11',
      heure: '14:20',
      client: 'Oumar Sylla',
      vendeur: 'Mariama Diallo',
      pointVente: 'Mafanco',
      articles: 2,
      montant: 180000,
      motif: 'Client indécis sur le choix'
    },
    {
      id: 'ATT-006',
      date: '2026-01-10',
      heure: '15:30',
      client: 'Entreprise GAMMA',
      vendeur: 'Abdoulaye Sow',
      pointVente: 'Ratoma',
      articles: 15,
      montant: 3200000,
      motif: 'Négociation tarif en cours'
    }
  ];

  const pointsVente = [
    { id: 'all', nom: 'Tous les points de vente' },
    { id: 'Central', nom: 'Central' },
    { id: 'Mafanco', nom: 'Mafanco' },
    { id: 'Ratoma', nom: 'Ratoma' }
  ];

  const getFilteredVentes = () => {
    return ventesEnAttente.filter(vente => {
      const matchPointVente = selectedPointVente === 'all' || vente.pointVente === selectedPointVente;
      const matchSearch = vente.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          vente.id.toLowerCase().includes(searchTerm.toLowerCase());
      return matchPointVente && matchSearch;
    });
  };

  const getTotalMontant = () => {
    return getFilteredVentes().reduce((sum, vente) => sum + vente.montant, 0);
  };

  const getDelaiClass = (date) => {
    const venteDate = new Date(date);
    const today = new Date();
    const diffTime = today - venteDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'recent';
    if (diffDays === 1) return 'warning';
    return 'urgent';
  };

  const getDelaiText = (date) => {
    const venteDate = new Date(date);
    const today = new Date();
    const diffTime = today - venteDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return "Hier";
    return `Il y a ${diffDays} jours`;
  };

  const handleFinaliser = (id) => {
    // TODO: Implémenter la finalisation de la vente
    console.log('Finaliser vente:', id);
  };

  const handleAnnuler = (id) => {
    // TODO: Implémenter l'annulation de la vente
    if (window.confirm('Êtes-vous sûr de vouloir annuler cette mise en attente ?')) {
      console.log('Annuler vente:', id);
    }
  };

  return (
    <div className="attente-container">
      <div className="attente-header">
        <div className="header-top">
          <div>
            <h1>
              <span>⏸️</span>
              Mises en Attente
            </h1>
            <p>Gestion des ventes en cours de traitement</p>
          </div>
          <div className="header-stats">
            <div className="stat-badge">
              <span className="stat-number">{getFilteredVentes().length}</span>
              <span className="stat-label">En attente</span>
            </div>
            <div className="stat-badge total">
              <span className="stat-number">{getTotalMontant().toLocaleString()}</span>
              <span className="stat-label">GNF Total</span>
            </div>
          </div>
        </div>

        <div className="header-filters">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Rechercher par client ou N° vente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select 
            value={selectedPointVente}
            onChange={(e) => setSelectedPointVente(e.target.value)}
            className="filter-select"
          >
            {pointsVente.map(pv => (
              <option key={pv.id} value={pv.id}>{pv.nom}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="attente-grid">
        {getFilteredVentes().length > 0 ? (
          getFilteredVentes().map((vente) => (
            <div key={vente.id} className={`attente-card ${getDelaiClass(vente.date)}`}>
              <div className="card-header">
                <div className="card-id">
                  <span className="id-badge">{vente.id}</span>
                  <span className={`delai-badge ${getDelaiClass(vente.date)}`}>
                    {getDelaiText(vente.date)}
                  </span>
                </div>
                <div className="card-point-vente">
                  <span>🏪</span>
                  {vente.pointVente}
                </div>
              </div>

              <div className="card-body">
                <div className="info-row">
                  <span className="info-icon">👤</span>
                  <div className="info-content">
                    <span className="info-label">Client</span>
                    <span className="info-value">{vente.client}</span>
                  </div>
                </div>

                <div className="info-row">
                  <span className="info-icon">👨‍💼</span>
                  <div className="info-content">
                    <span className="info-label">Vendeur</span>
                    <span className="info-value">{vente.vendeur}</span>
                  </div>
                </div>

                <div className="info-row">
                  <span className="info-icon">🕐</span>
                  <div className="info-content">
                    <span className="info-label">Heure</span>
                    <span className="info-value">{vente.heure}</span>
                  </div>
                </div>

                <div className="info-row">
                  <span className="info-icon">📦</span>
                  <div className="info-content">
                    <span className="info-label">Articles</span>
                    <span className="info-value">{vente.articles} article(s)</span>
                  </div>
                </div>

                <div className="motif-section">
                  <span className="motif-icon">💬</span>
                  <div className="motif-content">
                    <span className="motif-label">Motif</span>
                    <p className="motif-text">{vente.motif}</p>
                  </div>
                </div>

                <div className="montant-section">
                  <span className="montant-label">Montant total</span>
                  <span className="montant-value">{vente.montant.toLocaleString()} GNF</span>
                </div>
              </div>

              <div className="card-footer">
                <button className="btn-finaliser" onClick={() => handleFinaliser(vente.id)}>
                  <span>✓</span>
                  Finaliser
                </button>
                <button className="btn-annuler" onClick={() => handleAnnuler(vente.id)}>
                  <span>✕</span>
                  Annuler
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state-attente">
            <div className="empty-icon">📭</div>
            <h3>Aucune mise en attente</h3>
            <p>Il n'y a aucune vente en attente pour le moment</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MisesEnAttente;
