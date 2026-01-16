import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPOSList } from '../../services/api';
import './PointsVente.css';

function PointsVente() {
  const [pointsVente, setPointsVente] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtreStatut, setFiltreStatut] = useState('tous');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' ou 'table'

  useEffect(() => {
    loadPointsVente();
  }, []);

  const loadPointsVente = async () => {
    try {
      setLoading(true);
      const data = await getPOSList(1, 100);
      
      // Mapper les données de l'API au format attendu
      const formattedData = Array.isArray(data) ? data.map(pos => ({
        id: pos.id,
        nom: pos.pos_business_name || pos.name || `POS ${pos.id}`,
        adresse: pos.address || 'Non spécifiée',
        telephone: pos.phone || 'Non spécifié',
        responsable: pos.responsable || 'Non assigné',
        statut: pos.status === 'active' ? 'ouvert' : 'ferme',
        soldeJour: parseInt(pos.balance) || 0,
        nombreVentes: pos.nombre_ventes || 0,
        nombreVendeurs: pos.nombre_vendeurs || 0,
        caisseOuverte: pos.caisse_ouverte || false
      })) : [];
      
      console.log('✅ Points de vente chargés:', formattedData);
      setPointsVente(formattedData);
      setError('');
    } catch (err) {
      console.error('❌ Erreur lors du chargement des POS:', err);
      setError(err.message || 'Erreur lors du chargement des points de vente');
      setPointsVente([]);
    } finally {
      setLoading(false);
    }
  };

  const pointsFiltres = pointsVente.filter(pv => 
    filtreStatut === 'tous' || pv.statut === filtreStatut
  );

  const statsGlobales = {
    total: pointsVente.length,
    ouverts: pointsVente.filter(pv => pv.statut === 'ouvert').length,
    fermes: pointsVente.filter(pv => pv.statut === 'ferme').length,
    totalVentes: pointsVente.reduce((sum, pv) => sum + pv.soldeJour, 0),
    totalTransactions: pointsVente.reduce((sum, pv) => sum + pv.nombreVentes, 0)
  };

  return (
    <div className="points-vente-page">
      <div className="page-header">
        <div>
          <h1>🏪 Points de Vente</h1>
          <p>Gérer les points de vente et leurs caisses</p>
        </div>
        <Link to="/points-vente/ajouter" className="btn-add">
          ➕ Ajouter un point de vente
        </Link>
      </div>

      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon primary">🏪</div>
          <div className="stat-info">
            <p className="stat-label">Total points de vente</p>
            <h3 className="stat-value">{statsGlobales.total}</h3>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon success">✅</div>
          <div className="stat-info">
            <p className="stat-label">Points ouverts</p>
            <h3 className="stat-value">{statsGlobales.ouverts}</h3>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon error">🔒</div>
          <div className="stat-info">
            <p className="stat-label">Points fermés</p>
            <h3 className="stat-value">{statsGlobales.fermes}</h3>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warning">💰</div>
          <div className="stat-info">
            <p className="stat-label">Ventes du jour</p>
            <h3 className="stat-value">{statsGlobales.totalVentes.toLocaleString()} GNF</h3>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon info">📊</div>
          <div className="stat-info">
            <p className="stat-label">Transactions totales</p>
            <h3 className="stat-value">{statsGlobales.totalTransactions}</h3>
          </div>
        </div>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Filtrer par statut :</label>
          <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
            <option value="tous">Tous</option>
            <option value="ouvert">Ouverts</option>
            <option value="ferme">Fermés</option>
          </select>
        </div>
        <div className="view-toggle" style={{ display: 'flex', gap: '10px' }}>
          <button 
            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
            title="Vue grille"
            style={{
              padding: '8px 16px',
              border: `2px solid ${viewMode === 'grid' ? 'var(--primary-red)' : '#ddd'}`,
              background: viewMode === 'grid' ? 'var(--primary-red)' : 'white',
              color: viewMode === 'grid' ? 'white' : '#333',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.3s ease'
            }}
          >
            📊 Grille
          </button>
          <button 
            className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => setViewMode('table')}
            title="Vue tableau"
            style={{
              padding: '8px 16px',
              border: `2px solid ${viewMode === 'table' ? 'var(--primary-red)' : '#ddd'}`,
              background: viewMode === 'table' ? 'var(--primary-red)' : 'white',
              color: viewMode === 'table' ? 'white' : '#333',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.3s ease'
            }}
          >
            📋 Tableau
          </button>
        </div>
      </div>

      {/* Afficher les erreurs */}
      {error && (
        <div className="alert alert-error" style={{ marginBottom: '20px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Afficher le chargement */}
      {loading ? (
        <div className="loading-state" style={{ textAlign: 'center', padding: '40px' }}>
          <p>⏳ Chargement des points de vente...</p>
        </div>
      ) : (
        <>
          {/* Vue Grille */}
          {viewMode === 'grid' && (
            <div className="points-grid">
              {pointsFiltres.length === 0 ? (
                <div className="empty-state">
                  <p>Aucun point de vente</p>
                </div>
              ) : (
                pointsFiltres.map(pv => (
                  <div key={pv.id} className={`point-card ${pv.statut}`}>
                    <div className="point-header">
                      <div className="point-title">
                        <h3>{pv.nom}</h3>
                        <span className={`statut-badge ${pv.statut}`}>
                          {pv.statut === 'ouvert' ? '✅ Ouvert' : '🔒 Fermé'}
                        </span>
                      </div>
                      {pv.caisseOuverte && (
                        <div className="caisse-indicator">
                          <span className="caisse-badge">💵 Caisse ouverte</span>
                        </div>
                      )}
                    </div>

                    <div className="point-info">
                      <div className="info-row">
                        <span className="icon">📍</span>
                        <span>{pv.adresse}</span>
                      </div>
                      <div className="info-row">
                        <span className="icon">📞</span>
                        <span>{pv.telephone}</span>
                      </div>
                      <div className="info-row">
                        <span className="icon">👤</span>
                        <span>Responsable: {pv.responsable}</span>
                      </div>
                      <div className="info-row">
                        <span className="icon">👥</span>
                        <span>{pv.nombreVendeurs} vendeur{pv.nombreVendeurs > 1 ? 's' : ''}</span>
                      </div>
                    </div>

                    {pv.statut === 'ouvert' && (
                      <div className="point-stats">
                        <div className="stat-item">
                          <span className="stat-label">Solde d'ouverture</span>
                          <span className="stat-value">{pv.soldeJour.toLocaleString()} GNF</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">Ventes du jour</span>
                          <span className="stat-value">0 GNF</span>
                        </div>
                      </div>
                    )}

                    <div className="point-actions">
                      <Link to={`/points-vente/${pv.id}/ventes`} className="btn-action view">
                        📊 Ventes
                      </Link>
                      <Link to={`/points-vente/${pv.id}/vendeurs`} className="btn-action">
                        👥 Vendeurs
                      </Link>
                      <Link to={`/points-vente/${pv.id}/caisse`} className="btn-action">
                        💰 Caisse
                      </Link>
                      <Link to={`/points-vente/${pv.id}/modifier`} className="btn-action edit">
                        ✏️ Modifier
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Vue Tableau */}
          {viewMode === 'table' && (
            <div className="points-table-container">
              {pointsFiltres.length === 0 ? (
                <div className="empty-state">
                  <p>Aucun point de vente</p>
                </div>
              ) : (
                <table className="points-table">
                  <thead>
                    <tr>
                      <th>Point de Vente</th>
                      <th>Adresse</th>
                      <th>Téléphone</th>
                      <th>Responsable</th>
                      <th>Vendeurs</th>
                      <th>Statut</th>
                      <th>Solde d'ouverture</th>
                      <th>Ventes du jour</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pointsFiltres.map(pv => (
                      <tr key={pv.id} className={`row-${pv.statut}`}>
                        <td className="bold">{pv.nom}</td>
                        <td>{pv.adresse}</td>
                        <td>{pv.telephone}</td>
                        <td>{pv.responsable}</td>
                        <td className="center">{pv.nombreVendeurs}</td>
                        <td className="center">
                          <span className={`statut-badge ${pv.statut}`}>
                            {pv.statut === 'ouvert' ? '✅ Ouvert' : '🔒 Fermé'}
                          </span>
                        </td>
                        <td className="right">{pv.soldeJour.toLocaleString()} GNF</td>
                        <td className="center">0 GNF</td>
                        <td className="actions-cell">
                          <div className="action-buttons" style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                            <Link to={`/points-vente/${pv.id}/ventes`} className="btn-action-small" title="Ventes">
                              📊
                            </Link>
                            <Link to={`/points-vente/${pv.id}/vendeurs`} className="btn-action-small" title="Vendeurs">
                              👥
                            </Link>
                            <Link to={`/points-vente/${pv.id}/caisse`} className="btn-action-small" title="Caisse">
                              💰
                            </Link>
                            <Link to={`/points-vente/${pv.id}/modifier`} className="btn-action-small" title="Modifier">
                              ✏️
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default PointsVente;
