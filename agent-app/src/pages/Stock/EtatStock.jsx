import { useState } from 'react';
import './EtatStock.css';

function EtatStock() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categorieFilter, setCategorieFilter] = useState('all');
  const [niveauFilter, setNiveauFilter] = useState('all');
  const [modeAffichage, setModeAffichage] = useState('cartes'); // 'cartes' ou 'tableau'

  // Données de démonstration
  const produits = [
    { id: 1, nom: 'Sac de Riz 50kg', reference: 'RIZ-50', categorie: 'Alimentation', stockActuel: 45, stockMin: 20, stockMax: 100, prixUnitaire: 200000, emplacement: 'A1' },
    { id: 2, nom: 'Huile végétale 5L', reference: 'HUI-05', categorie: 'Alimentation', stockActuel: 15, stockMin: 30, stockMax: 80, prixUnitaire: 45000, emplacement: 'A2' },
    { id: 3, nom: 'Sucre 1kg', reference: 'SUC-01', categorie: 'Alimentation', stockActuel: 5, stockMin: 50, stockMax: 150, prixUnitaire: 12000, emplacement: 'A3' },
    { id: 4, nom: 'Lait en poudre', reference: 'LAI-500', categorie: 'Alimentation', stockActuel: 0, stockMin: 25, stockMax: 60, prixUnitaire: 35000, emplacement: 'A4' },
    { id: 5, nom: 'Savon de Marseille', reference: 'SAV-MAR', categorie: 'Hygiène', stockActuel: 120, stockMin: 40, stockMax: 100, prixUnitaire: 5000, emplacement: 'B1' },
    { id: 6, nom: 'Détergent 2kg', reference: 'DET-02', categorie: 'Hygiène', stockActuel: 35, stockMin: 30, stockMax: 80, prixUnitaire: 18000, emplacement: 'B2' },
    { id: 7, nom: 'Pâtes alimentaires', reference: 'PAT-500', categorie: 'Alimentation', stockActuel: 8, stockMin: 40, stockMax: 120, prixUnitaire: 8000, emplacement: 'A5' },
    { id: 8, nom: 'Eau minérale 1.5L', reference: 'EAU-15', categorie: 'Boisson', stockActuel: 200, stockMin: 100, stockMax: 300, prixUnitaire: 2000, emplacement: 'C1' },
    { id: 9, nom: 'Farine de blé 1kg', reference: 'FAR-01', categorie: 'Alimentation', stockActuel: 25, stockMin: 50, stockMax: 120, prixUnitaire: 15000, emplacement: 'A6' },
    { id: 10, nom: 'Café soluble', reference: 'CAF-200', categorie: 'Boisson', stockActuel: 18, stockMin: 20, stockMax: 50, prixUnitaire: 25000, emplacement: 'C2' }
  ];

  const getFilteredProduits = () => {
    return produits.filter(produit => {
      const matchSearch = produit.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          produit.reference.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategorie = categorieFilter === 'all' || produit.categorie === categorieFilter;
      
      let matchNiveau = true;
      if (niveauFilter === 'rupture') {
        matchNiveau = produit.stockActuel === 0;
      } else if (niveauFilter === 'critique') {
        matchNiveau = produit.stockActuel > 0 && produit.stockActuel < produit.stockMin;
      } else if (niveauFilter === 'normal') {
        matchNiveau = produit.stockActuel >= produit.stockMin && produit.stockActuel <= produit.stockMax;
      } else if (niveauFilter === 'surplus') {
        matchNiveau = produit.stockActuel > produit.stockMax;
      }
      
      return matchSearch && matchCategorie && matchNiveau;
    });
  };

  const getNiveauStock = (produit) => {
    if (produit.stockActuel === 0) {
      return { niveau: 'rupture', text: 'Rupture', class: 'danger', icon: '⛔' };
    } else if (produit.stockActuel < produit.stockMin) {
      return { niveau: 'critique', text: 'Critique', class: 'warning', icon: '⚠️' };
    } else if (produit.stockActuel <= produit.stockMax) {
      return { niveau: 'normal', text: 'Normal', class: 'success', icon: '✅' };
    } else {
      return { niveau: 'surplus', text: 'Surplus', class: 'info', icon: '📦' };
    }
  };

  const getStockProgress = (produit) => {
    if (produit.stockActuel === 0) return 0;
    const percentage = (produit.stockActuel / produit.stockMax) * 100;
    return Math.min(percentage, 100);
  };

  const getProgressColor = (produit) => {
    const niveau = getNiveauStock(produit).niveau;
    if (niveau === 'rupture') return '#ef4444';
    if (niveau === 'critique') return '#f59e0b';
    if (niveau === 'normal') return '#10b981';
    return '#3b82f6';
  };

  const stats = {
    total: produits.length,
    rupture: produits.filter(p => p.stockActuel === 0).length,
    critique: produits.filter(p => p.stockActuel > 0 && p.stockActuel < p.stockMin).length,
    valeurStock: produits.reduce((sum, p) => sum + (p.stockActuel * p.prixUnitaire), 0)
  };

  return (
    <div className="stock-container">
      <div className="stock-header">
        <div className="header-content">
          <div>
            <h1>
              <span>📦</span>
              État des Stocks
            </h1>
            <p>Gestion de l'inventaire</p>
          </div>
          <div className="view-toggle">
            <button 
              className={`toggle-btn ${modeAffichage === 'cartes' ? 'active' : ''}`}
              onClick={() => setModeAffichage('cartes')}
            >
              📋 Cartes
            </button>
            <button 
              className={`toggle-btn ${modeAffichage === 'tableau' ? 'active' : ''}`}
              onClick={() => setModeAffichage('tableau')}
            >
              📑 Tableau
            </button>
          </div>
        </div>

        <div className="stats-summary">
          <div className="summary-card total">
            <div className="summary-icon">📊</div>
            <div className="summary-content">
              <span className="summary-label">Total Produits</span>
              <span className="summary-value">{stats.total}</span>
            </div>
          </div>
          <div className="summary-card rupture">
            <div className="summary-icon">⛔</div>
            <div className="summary-content">
              <span className="summary-label">Ruptures</span>
              <span className="summary-value">{stats.rupture}</span>
            </div>
          </div>
          <div className="summary-card critique">
            <div className="summary-icon">⚠️</div>
            <div className="summary-content">
              <span className="summary-label">Stock Critique</span>
              <span className="summary-value">{stats.critique}</span>
            </div>
          </div>
          <div className="summary-card valeur">
            <div className="summary-icon">💰</div>
            <div className="summary-content">
              <span className="summary-label">Valeur Stock</span>
              <span className="summary-value">{(stats.valeurStock / 1000000).toFixed(1)}M</span>
              <span className="summary-unit">GNF</span>
            </div>
          </div>
        </div>
      </div>

      <div className="stock-filters">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Rechercher par nom ou référence..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filters-group">
          <select value={categorieFilter} onChange={(e) => setCategorieFilter(e.target.value)} className="select-filter">
            <option value="all">Toutes catégories</option>
            <option value="Alimentation">Alimentation</option>
            <option value="Hygiène">Hygiène</option>
            <option value="Boisson">Boisson</option>
          </select>
          <select value={niveauFilter} onChange={(e) => setNiveauFilter(e.target.value)} className="select-filter">
            <option value="all">Tous niveaux</option>
            <option value="rupture">Rupture</option>
            <option value="critique">Critique</option>
            <option value="normal">Normal</option>
            <option value="surplus">Surplus</option>
          </select>
        </div>
      </div>

      <div className="stock-content">
        {getFilteredProduits().length > 0 ? (
          modeAffichage === 'cartes' ? (
            <div className="stock-grid">
              {getFilteredProduits().map((produit) => {
                const niveauInfo = getNiveauStock(produit);
              return (
                <div key={produit.id} className={`stock-card ${niveauInfo.class}`}>
                  <div className="card-header">
                    <div className="product-info">
                      <h3>{produit.nom}</h3>
                      <span className="product-ref">{produit.reference}</span>
                    </div>
                    <span className={`niveau-badge ${niveauInfo.class}`}>
                      {niveauInfo.icon} {niveauInfo.text}
                    </span>
                  </div>

                  <div className="card-body">
                    <div className="stock-level">
                      <div className="stock-numbers">
                        <span className="stock-actuel">{produit.stockActuel}</span>
                        <span className="stock-separator">/</span>
                        <span className="stock-max">{produit.stockMax}</span>
                      </div>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ 
                            width: `${getStockProgress(produit)}%`,
                            backgroundColor: getProgressColor(produit)
                          }}
                        ></div>
                      </div>
                      <div className="stock-info-row">
                        <span>Min: {produit.stockMin}</span>
                        <span>Max: {produit.stockMax}</span>
                      </div>
                    </div>

                    <div className="product-details">
                      <div className="detail-row">
                        <span className="label">💰 Prix:</span>
                        <span className="value">{produit.prixUnitaire.toLocaleString()} GNF</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">📍 Emplacement:</span>
                        <span className="value">{produit.emplacement}</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">🏷️ Catégorie:</span>
                        <span className="value">{produit.categorie}</span>
                      </div>
                      <div className="detail-row total">
                        <span className="label">💎 Valeur totale:</span>
                        <span className="value">{(produit.stockActuel * produit.prixUnitaire).toLocaleString()} GNF</span>
                      </div>
                    </div>
                  </div>

                  <div className="card-actions">
                    <button className="btn-action">📝 Ajuster</button>
                    <button className="btn-action">🛒 Commander</button>
                  </div>
                </div>
              );
            })}
          </div>
          ) : (
            <div className="table-container">
              <table className="stock-table">
                <thead>
                  <tr>
                    <th>Référence</th>
                    <th>Produit</th>
                    <th>Catégorie</th>
                    <th>Stock Actuel</th>
                    <th>Min</th>
                    <th>Max</th>
                    <th>Statut</th>
                    <th>Prix Unitaire</th>
                    <th>Valeur Totale</th>
                    <th>Emplacement</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {getFilteredProduits().map((produit) => {
                    const niveauInfo = getNiveauStock(produit);
                    return (
                      <tr key={produit.id} className={`table-row ${niveauInfo.class}`}>
                        <td className="ref-cell">{produit.reference}</td>
                        <td className="product-cell">{produit.nom}</td>
                        <td>{produit.categorie}</td>
                        <td className="stock-cell">
                          <span className="stock-value">{produit.stockActuel}</span>
                        </td>
                        <td>{produit.stockMin}</td>
                        <td>{produit.stockMax}</td>
                        <td>
                          <span className={`status-badge ${niveauInfo.class}`}>
                            {niveauInfo.icon} {niveauInfo.text}
                          </span>
                        </td>
                        <td className="price-cell">{produit.prixUnitaire.toLocaleString()} GNF</td>
                        <td className="total-cell">{(produit.stockActuel * produit.prixUnitaire).toLocaleString()} GNF</td>
                        <td>{produit.emplacement}</td>
                        <td className="actions-cell">
                          <button className="btn-table-action">📝</button>
                          <button className="btn-table-action">🛒</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>Aucun produit trouvé</h3>
            <p>Aucun produit ne correspond aux critères de recherche</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default EtatStock;
