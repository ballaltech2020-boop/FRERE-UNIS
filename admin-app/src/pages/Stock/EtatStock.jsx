import { useState } from 'react';
import './EtatStock.css';

function EtatStock() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categorieFilter, setCategorieFilter] = useState('all');
  const [statutFilter, setStatutFilter] = useState('all');

  // Données de démonstration
  const produits = [
    { id: 'PRD-001', nom: 'Ciment DIAMOND 50kg', reference: 'CIM-DIA-50', categorie: 'Ciment', stockActuel: 450, stockMin: 100, stockMax: 1000, prixAchat: 85000, prixVente: 95000, unite: 'Sac', emplacement: 'Zone A1' },
    { id: 'PRD-002', nom: 'Fer 10mm (Barre 6m)', reference: 'FER-10-6M', categorie: 'Ferraillage', stockActuel: 25, stockMin: 50, stockMax: 500, prixAchat: 45000, prixVente: 52000, unite: 'Barre', emplacement: 'Zone B2' },
    { id: 'PRD-003', nom: 'Sable Fin (Tonne)', reference: 'SAB-FIN-T', categorie: 'Granulats', stockActuel: 150, stockMin: 50, stockMax: 300, prixAchat: 120000, prixVente: 140000, unite: 'Tonne', emplacement: 'Cour Ext' },
    { id: 'PRD-004', nom: 'Peinture LUXOR 25L Blanc', reference: 'PNT-LUX-25B', categorie: 'Peinture', stockActuel: 85, stockMin: 30, stockMax: 200, prixAchat: 55000, prixVente: 68000, unite: 'Bidon', emplacement: 'Zone C3' },
    { id: 'PRD-005', nom: 'Carrelage 60x60 Premium', reference: 'CAR-60-PRM', categorie: 'Carrelage', stockActuel: 320, stockMin: 100, stockMax: 500, prixAchat: 12000, prixVente: 15000, unite: 'M²', emplacement: 'Zone D1' },
    { id: 'PRD-006', nom: 'Tôle Ondulée 2.5m', reference: 'TOL-OND-25', categorie: 'Toiture', stockActuel: 180, stockMin: 80, stockMax: 400, prixAchat: 28000, prixVente: 35000, unite: 'Pièce', emplacement: 'Zone B1' },
    { id: 'PRD-007', nom: 'Ciment SOCOCIM 50kg', reference: 'CIM-SOC-50', categorie: 'Ciment', stockActuel: 75, stockMin: 100, stockMax: 1000, prixAchat: 82000, prixVente: 92000, unite: 'Sac', emplacement: 'Zone A2' },
    { id: 'PRD-008', nom: 'Fer 12mm (Barre 6m)', reference: 'FER-12-6M', categorie: 'Ferraillage', stockActuel: 520, stockMin: 50, stockMax: 500, prixAchat: 58000, prixVente: 66000, unite: 'Barre', emplacement: 'Zone B2' },
    { id: 'PRD-009', nom: 'Gravier 15/25 (Tonne)', reference: 'GRV-1525-T', categorie: 'Granulats', stockActuel: 95, stockMin: 50, stockMax: 300, prixAchat: 110000, prixVente: 130000, unite: 'Tonne', emplacement: 'Cour Ext' },
    { id: 'PRD-010', nom: 'Porte Isoplane 80x200', reference: 'POR-ISO-80', categorie: 'Menuiserie', stockActuel: 42, stockMin: 20, stockMax: 100, prixAchat: 95000, prixVente: 120000, unite: 'Pièce', emplacement: 'Zone E1' }
  ];

  const categories = ['all', 'Ciment', 'Ferraillage', 'Granulats', 'Peinture', 'Carrelage', 'Toiture', 'Menuiserie'];

  const getStatut = (produit) => {
    if (produit.stockActuel === 0) return 'rupture';
    if (produit.stockActuel < produit.stockMin) return 'critique';
    if (produit.stockActuel > produit.stockMax) return 'surplus';
    return 'normal';
  };

  const getFilteredProduits = () => {
    return produits.filter(produit => {
      const matchSearch = produit.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          produit.reference.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategorie = categorieFilter === 'all' || produit.categorie === categorieFilter;
      const statut = getStatut(produit);
      const matchStatut = statutFilter === 'all' || statut === statutFilter;
      
      return matchSearch && matchCategorie && matchStatut;
    });
  };

  const getStatutStats = () => {
    const stats = { rupture: 0, critique: 0, normal: 0, surplus: 0 };
    produits.forEach(p => {
      const statut = getStatut(p);
      stats[statut]++;
    });
    return stats;
  };

  const getValeurTotale = () => {
    return produits.reduce((sum, p) => sum + (p.stockActuel * p.prixAchat), 0);
  };

  const getStatutBadge = (statut) => {
    const badges = {
      rupture: { text: 'Rupture', class: 'danger', icon: '🔴' },
      critique: { text: 'Critique', class: 'warning', icon: '⚠️' },
      normal: { text: 'Normal', class: 'success', icon: '✅' },
      surplus: { text: 'Surplus', class: 'info', icon: '📈' }
    };
    return badges[statut];
  };

  const getNiveauStock = (produit) => {
    const pourcentage = (produit.stockActuel / produit.stockMax) * 100;
    return Math.min(100, Math.max(0, pourcentage));
  };

  const stats = getStatutStats();

  return (
    <div className="stock-container">
      <div className="stock-header">
        <div className="header-content">
          <div>
            <h1>
              <span>📦</span>
              État des Stocks
            </h1>
            <p>Gestion et suivi des stocks disponibles</p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card-stock total-value">
            <div className="stat-icon-stock">💎</div>
            <div className="stat-content-stock">
              <span className="stat-label-stock">Valeur Totale</span>
              <span className="stat-value-stock">{getValeurTotale().toLocaleString()}</span>
              <span className="stat-unit-stock">GNF</span>
            </div>
          </div>
          <div className="stat-card-stock rupture-stat">
            <div className="stat-icon-stock">🔴</div>
            <div className="stat-content-stock">
              <span className="stat-label-stock">Rupture</span>
              <span className="stat-value-stock">{stats.rupture}</span>
              <span className="stat-unit-stock">produits</span>
            </div>
          </div>
          <div className="stat-card-stock critique-stat">
            <div className="stat-icon-stock">⚠️</div>
            <div className="stat-content-stock">
              <span className="stat-label-stock">Critique</span>
              <span className="stat-value-stock">{stats.critique}</span>
              <span className="stat-unit-stock">produits</span>
            </div>
          </div>
          <div className="stat-card-stock normal-stat">
            <div className="stat-icon-stock">✅</div>
            <div className="stat-content-stock">
              <span className="stat-label-stock">Normal</span>
              <span className="stat-value-stock">{stats.normal}</span>
              <span className="stat-unit-stock">produits</span>
            </div>
          </div>
        </div>
      </div>

      <div className="stock-filters">
        <div className="search-bar-stock">
          <span className="search-icon-stock">🔍</span>
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filters-group-stock">
          <select value={categorieFilter} onChange={(e) => setCategorieFilter(e.target.value)} className="select-filter-stock">
            <option value="all">Toutes les catégories</option>
            {categories.filter(c => c !== 'all').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <select value={statutFilter} onChange={(e) => setStatutFilter(e.target.value)} className="select-filter-stock">
            <option value="all">Tous les statuts</option>
            <option value="rupture">Rupture de stock</option>
            <option value="critique">Stock critique</option>
            <option value="normal">Stock normal</option>
            <option value="surplus">Surplus</option>
          </select>
        </div>
      </div>

      <div className="stock-grid">
        {getFilteredProduits().length > 0 ? (
          getFilteredProduits().map((produit) => {
            const statut = getStatut(produit);
            const badge = getStatutBadge(statut);
            const niveauPourcentage = getNiveauStock(produit);
            
            return (
              <div key={produit.id} className={`produit-card ${statut}`}>
                <div className="produit-header">
                  <div className="produit-info">
                    <h3 className="produit-nom">{produit.nom}</h3>
                    <span className="produit-ref">{produit.reference}</span>
                  </div>
                  <span className={`produit-statut-badge ${badge.class}`}>
                    <span>{badge.icon}</span>
                    {badge.text}
                  </span>
                </div>

                <div className="produit-body">
                  <div className="info-grid">
                    <div className="info-item">
                      <span className="info-label">Catégorie</span>
                      <span className="info-value">{produit.categorie}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Emplacement</span>
                      <span className="info-value">{produit.emplacement}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Unité</span>
                      <span className="info-value">{produit.unite}</span>
                    </div>
                  </div>

                  <div className="stock-niveau">
                    <div className="stock-info-line">
                      <span className="stock-label">Stock actuel</span>
                      <span className="stock-value-current">{produit.stockActuel.toLocaleString()} {produit.unite}s</span>
                    </div>
                    <div className="stock-progress-bar">
                      <div className={`stock-progress-fill ${statut}`} style={{ width: `${niveauPourcentage}%` }}></div>
                    </div>
                    <div className="stock-limits">
                      <span>Min: {produit.stockMin}</span>
                      <span>Max: {produit.stockMax}</span>
                    </div>
                  </div>

                  <div className="prix-section">
                    <div className="prix-item">
                      <span className="prix-label">Prix achat</span>
                      <span className="prix-value achat">{produit.prixAchat.toLocaleString()} GNF</span>
                    </div>
                    <div className="prix-item">
                      <span className="prix-label">Prix vente</span>
                      <span className="prix-value vente">{produit.prixVente.toLocaleString()} GNF</span>
                    </div>
                  </div>

                  <div className="valeur-stock">
                    <span className="valeur-label">Valeur en stock</span>
                    <span className="valeur-montant">{(produit.stockActuel * produit.prixAchat).toLocaleString()} GNF</span>
                  </div>
                </div>

                <div className="produit-actions">
                  <button className="btn-stock-action add">
                    <span>➕</span>
                    Approvisionner
                  </button>
                  <button className="btn-stock-action adjust">
                    <span>⚙️</span>
                    Ajuster
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty-state-stock">
            <div className="empty-icon">📭</div>
            <h3>Aucun produit trouvé</h3>
            <p>Aucun produit ne correspond aux critères de recherche</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default EtatStock;
