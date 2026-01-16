import { useState } from 'react';
import { Link } from 'react-router-dom';
import './ToutesVentes.css';

function ToutesVentes() {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statutFilter, setStatutFilter] = useState('all');
  const [posFilter, setPosFilter] = useState('all');

  // Données de démonstration
  const ventes = [
    { id: 'VT-2026-001', date: '2026-01-12', heure: '09:15', client: 'Mamadou Diallo', type: 'comptoir', montant: 450000, paiement: 'especes', statut: 'payee', vendeur: 'Fatoumata Bah', articles: 5, pos_id: 1, pos_name: 'Conakry Centre' },
    { id: 'VT-2026-002', date: '2026-01-12', heure: '10:30', client: 'SARL ALPHA', type: 'partenaire', montant: 2450000, paiement: 'credit', statut: 'credit', vendeur: 'Abdoulaye Sow', articles: 12, pos_id: 2, pos_name: 'Kindia' },
    { id: 'VT-2026-003', date: '2026-01-12', heure: '11:45', client: 'Aissatou Camara', type: 'ordinaire', montant: 125000, paiement: 'mobile', statut: 'payee', vendeur: 'Ibrahima Diallo', articles: 3, pos_id: 1, pos_name: 'Conakry Centre' },
    { id: 'VT-2026-004', date: '2026-01-11', heure: '14:20', client: 'Commerce BETA', type: 'partenaire', montant: 1750000, paiement: 'cheque', statut: 'payee', vendeur: 'Mariama Diallo', articles: 8, pos_id: 3, pos_name: 'Mamou' },
    { id: 'VT-2026-005', date: '2026-01-11', heure: '15:00', client: 'Oumar Sylla', type: 'comptoir', montant: 320000, paiement: 'carte', statut: 'payee', vendeur: 'Fatoumata Bah', articles: 2, pos_id: 2, pos_name: 'Kindia' },
    { id: 'VT-2026-006', date: '2026-01-11', heure: '16:30', client: 'Entreprise GAMMA', type: 'partenaire', montant: 3200000, paiement: 'credit', statut: 'credit', vendeur: 'Abdoulaye Sow', articles: 15, pos_id: 1, pos_name: 'Conakry Centre' },
    { id: 'VT-2026-007', date: '2026-01-10', heure: '09:00', client: 'Fatou Diallo', type: 'ordinaire', montant: 85000, paiement: 'especes', statut: 'payee', vendeur: 'Ibrahima Diallo', articles: 1, pos_id: 3, pos_name: 'Mamou' },
    { id: 'VT-2026-008', date: '2026-01-10', heure: '11:15', client: 'SARL DELTA', type: 'partenaire', montant: 4500000, paiement: 'credit', statut: 'credit', vendeur: 'Mariama Diallo', articles: 20, pos_id: 2, pos_name: 'Kindia' }
  ];

  const getFilteredVentes = () => {
    return ventes.filter(vente => {
      const matchSearch = vente.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          vente.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchType = typeFilter === 'all' || vente.type === typeFilter;
      const matchStatut = statutFilter === 'all' || vente.statut === statutFilter;
      const matchPos = posFilter === 'all' || vente.pos_id === parseInt(posFilter);
      const matchDateDebut = !dateDebut || vente.date >= dateDebut;
      const matchDateFin = !dateFin || vente.date <= dateFin;
      
      return matchSearch && matchType && matchStatut && matchPos && matchDateDebut && matchDateFin;
    });
  };

  const getPOSList = () => {
    const posSet = new Set(ventes.map(v => JSON.stringify({ id: v.pos_id, name: v.pos_name })));
    return Array.from(posSet).map(s => JSON.parse(s)).sort((a, b) => a.id - b.id);
  };

  const getTotalVentes = () => {
    return getFilteredVentes().reduce((sum, v) => sum + v.montant, 0);
  };

  const getVentesAujourdhui = () => {
    const today = new Date().toISOString().split('T')[0];
    return ventes.filter(v => v.date === today).reduce((sum, v) => sum + v.montant, 0);
  };

  const getStatutBadge = (statut) => {
    const badges = {
      payee: { text: 'Payée', class: 'success' },
      credit: { text: 'Crédit', class: 'warning' },
      annulee: { text: 'Annulée', class: 'danger' }
    };
    return badges[statut] || { text: statut, class: 'default' };
  };

  const getTypeBadge = (type) => {
    const badges = {
      comptoir: { text: 'Comptoir', icon: '🛒' },
      partenaire: { text: 'Partenaire', icon: '🤝' },
      ordinaire: { text: 'Ordinaire', icon: '👤' }
    };
    return badges[type] || { text: type, icon: '💼' };
  };

  const getPaiementIcon = (paiement) => {
    const icons = {
      especes: '💵',
      mobile: '📱',
      carte: '💳',
      cheque: '📝',
      credit: '🏦'
    };
    return icons[paiement] || '💰';
  };

  return (
    <div className="ventes-container">
      <div className="ventes-header">
        <div className="header-content">
          <div>
            <h1>
              <span>💰</span>
              Toutes les Ventes
            </h1>
            <p>Historique complet des transactions</p>
          </div>
          <Link to="/ventes/ajouter" className="btn-add-vente">
            <span>➕</span>
            Nouvelle Vente
          </Link>
        </div>

        <div className="stats-summary">
          <div className="summary-card">
            <div className="summary-icon total">💎</div>
            <div className="summary-content">
              <span className="summary-label">Chiffre d'affaires</span>
              <span className="summary-value">{getTotalVentes().toLocaleString()}</span>
              <span className="summary-unit">GNF</span>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon count">📊</div>
            <div className="summary-content">
              <span className="summary-label">Transactions</span>
              <span className="summary-value">{getFilteredVentes().length}</span>
              <span className="summary-unit">ventes</span>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon today">🕒</div>
            <div className="summary-content">
              <span className="summary-label">Aujourd'hui</span>
              <span className="summary-value">{getVentesAujourdhui().toLocaleString()}</span>
              <span className="summary-unit">GNF</span>
            </div>
          </div>
        </div>
      </div>

      <div className="ventes-filters">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Rechercher par client ou N° vente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filters-group">
          <input
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            className="date-input"
            placeholder="Date début"
          />
          <input
            type="date"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
            className="date-input"
            placeholder="Date fin"
          />
          <select value={posFilter} onChange={(e) => setPosFilter(e.target.value)} className="select-filter">
            <option value="all">Tous les POS</option>
            {getPOSList().map(pos => (
              <option key={pos.id} value={pos.id}>{pos.name}</option>
            ))}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="select-filter">
            <option value="all">Tous les types</option>
            <option value="comptoir">Comptoir</option>
            <option value="partenaire">Partenaire</option>
            <option value="ordinaire">Ordinaire</option>
          </select>
          <select value={statutFilter} onChange={(e) => setStatutFilter(e.target.value)} className="select-filter">
            <option value="all">Tous les statuts</option>
            <option value="payee">Payée</option>
            <option value="credit">Crédit</option>
            <option value="annulee">Annulée</option>
          </select>
        </div>
      </div>

      <div className="ventes-table-section">
        {getFilteredVentes().length > 0 ? (
          <div className="table-container">
            <table className="ventes-table">
              <thead>
                <tr>
                  <th>N° Vente</th>
                  <th>Date & Heure</th>
                  <th>Client</th>
                  <th>Point de Vente</th>
                  <th>Type</th>
                  <th>Articles</th>
                  <th>Montant</th>
                  <th>Paiement</th>
                  <th>Statut</th>
                  <th>Vendeur</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {getFilteredVentes().map((vente) => (
                  <tr key={vente.id}>
                    <td>
                      <span className="vente-id">{vente.id}</span>
                    </td>
                    <td>
                      <div className="date-cell">
                        <span className="date">{new Date(vente.date).toLocaleDateString('fr-FR')}</span>
                        <span className="heure">{vente.heure}</span>
                      </div>
                    </td>
                    <td className="client-cell">{vente.client}</td>
                    <td className="pos-cell">
                      <span className="pos-badge">🏪 {vente.pos_name}</span>
                    </td>
                    <td>
                      <span className="type-badge">
                        <span>{getTypeBadge(vente.type).icon}</span>
                        {getTypeBadge(vente.type).text}
                      </span>
                    </td>
                    <td className="articles-cell">{vente.articles}</td>
                    <td className="montant-cell">{vente.montant.toLocaleString()} GNF</td>
                    <td>
                      <span className="paiement-badge">
                        {getPaiementIcon(vente.paiement)}
                      </span>
                    </td>
                    <td>
                      <span className={`statut-badge ${getStatutBadge(vente.statut).class}`}>
                        {getStatutBadge(vente.statut).text}
                      </span>
                    </td>
                    <td className="vendeur-cell">{vente.vendeur}</td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-action view" title="Voir détails">👁️</button>
                        <button className="btn-action print" title="Imprimer">🖨️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state-ventes">
            <div className="empty-icon">💰</div>
            <h3>Aucune vente trouvée</h3>
            <p>Aucune vente ne correspond aux critères de recherche</p>
            <Link to="/ventes/ajouter" className="btn-empty">
              <span>➕</span>
              Enregistrer une vente
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default ToutesVentes;
