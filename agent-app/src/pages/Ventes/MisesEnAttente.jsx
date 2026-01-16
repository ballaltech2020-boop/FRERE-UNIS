import { useState } from 'react';
import PinValidation from '../../components/PinValidation/PinValidation';
import { usePinValidation } from '../../hooks/usePinValidation';
import './MisesEnAttente.css';

function MisesEnAttente() {
  const [searchTerm, setSearchTerm] = useState('');
  const { showPinValidation, operationType, requirePin, handlePinValidated, handlePinCancelled } = usePinValidation();

  // Données de démonstration
  const ventesEnAttente = [
    { id: 'ATT-001', date: '2026-01-12', heure: '09:30', client: 'Mamadou Diallo', montant: 450000, articles: 5, motif: 'Client parti chercher argent', urgence: 'haute' },
    { id: 'ATT-002', date: '2026-01-12', heure: '10:15', client: 'Aissatou Camara', montant: 125000, articles: 3, motif: 'Vérification prix avec responsable', urgence: 'normale' },
    { id: 'ATT-003', date: '2026-01-11', heure: '16:45', client: 'Oumar Sylla', montant: 320000, articles: 2, motif: 'Attente validation partenaire', urgence: 'basse' },
    { id: 'ATT-004', date: '2026-01-11', heure: '14:20', client: 'Fatou Diallo', montant: 85000, articles: 1, motif: 'Produit en cours de préparation', urgence: 'normale' },
    { id: 'ATT-005', date: '2026-01-10', heure: '11:00', client: 'Ibrahim Bah', montant: 750000, articles: 8, motif: 'Confirmation commande', urgence: 'haute' }
  ];

  const getFilteredVentes = () => {
    return ventesEnAttente.filter(vente =>
      vente.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vente.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getTotalEnAttente = () => {
    return getFilteredVentes().reduce((sum, v) => sum + v.montant, 0);
  };

  const getUrgenceClass = (urgence) => {
    const classes = {
      haute: 'urgent',
      normale: 'normal',
      basse: 'low'
    };
    return classes[urgence] || 'normal';
  };

  const getUrgenceIcon = (urgence) => {
    const icons = {
      haute: '🔴',
      normale: '🟡',
      basse: '🟢'
    };
    return icons[urgence] || '🟡';
  };

  const handleFinaliser = (id) => {
    requirePin(() => {
      console.log('Finaliser vente:', id);
      // TODO: API call to finalize sale
    }, 'finalisation de vente');
  };

  const handleAnnuler = (id) => {
    requirePin(() => {
      console.log('Annuler vente:', id);
      // TODO: API call to cancel sale
    }, 'annulation de vente');
  };

  return (
    <div className="attente-container">
      <div className="attente-header">
        <div className="header-content">
          <div>
            <h1>
              <span>⏸️</span>
              Mises en Attente
            </h1>
            <p>Ventes en cours de traitement</p>
          </div>
          <div className="header-stats">
            <div className="stat-item">
              <span className="stat-label">Total en attente</span>
              <span className="stat-value">{getTotalEnAttente().toLocaleString()} GNF</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Nombre</span>
              <span className="stat-value">{getFilteredVentes().length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="attente-filters">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Rechercher par client ou N° vente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="attente-content">
        {getFilteredVentes().length > 0 ? (
          <div className="attente-grid">
            {getFilteredVentes().map((vente) => (
              <div key={vente.id} className={`attente-card ${getUrgenceClass(vente.urgence)}`}>
                <div className="card-header">
                  <div className="card-id">
                    <span className="urgence-icon">{getUrgenceIcon(vente.urgence)}</span>
                    <span className="vente-id">{vente.id}</span>
                  </div>
                  <span className="card-date">
                    {new Date(vente.date).toLocaleDateString('fr-FR')} - {vente.heure}
                  </span>
                </div>

                <div className="card-body">
                  <div className="client-info">
                    <span className="label">👤 Client</span>
                    <span className="value">{vente.client}</span>
                  </div>

                  <div className="montant-info">
                    <span className="label">💰 Montant</span>
                    <span className="value">{vente.montant.toLocaleString()} GNF</span>
                  </div>

                  <div className="articles-info">
                    <span className="label">📦 Articles</span>
                    <span className="value">{vente.articles} article(s)</span>
                  </div>

                  <div className="motif-info">
                    <span className="label">📝 Motif</span>
                    <span className="value">{vente.motif}</span>
                  </div>
                </div>

                <div className="card-actions">
                  <button 
                    className="btn-finaliser"
                    onClick={() => handleFinaliser(vente.id)}
                  >
                    <span>✅</span>
                    Finaliser
                  </button>
                  <button 
                    className="btn-annuler"
                    onClick={() => handleAnnuler(vente.id)}
                  >
                    <span>❌</span>
                    Annuler
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">⏸️</div>
            <h3>Aucune vente en attente</h3>
            <p>Toutes les ventes sont finalisées ou annulées</p>
          </div>
        )}
      </div>

      {/* PIN Validation Modal */}
      <PinValidation
        isOpen={showPinValidation}
        onValidate={handlePinValidated}
        onCancel={handlePinCancelled}
        operation={operationType}
      />
    </div>
  );
}

export default MisesEnAttente;
