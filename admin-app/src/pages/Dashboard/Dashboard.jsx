import { useState, useEffect } from 'react';
import { getPOSList } from '../../services/api';
import './Dashboard.css';

function Dashboard() {
  const [pointsVente, setPointsVente] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Charger les POS depuis l'API au montage du composant
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('📍 Chargement des données du dashboard...');
      
      // Charger les POS
      const posList = await getPOSList(1, 100);
      
      console.log('📍 Points de vente reçus:', posList);
      
      // Mapper les données de l'API au format du dashboard
      const formattedPOS = posList.map(pos => ({
        id: pos.id,
        nom: pos.pos_business_name || pos.name || `POS ${pos.id}`,
        adresse: pos.address || 'Non spécifiée',
        telephone: pos.phone || 'Non spécifié',
        responsable: pos.responsable || 'Non assigné',
        statut: pos.status || 'created',
        ventes: parseInt(pos.balance) || 0,
        ventesVariation: '+0%',
        commandes: 0,
        clients: 0,
        clientsVariation: '+0',
        stock: 0
      }));
      
      setPointsVente(formattedPOS);
      console.log('✅ Données du dashboard chargées:', { formattedPOS });
    } catch (err) {
      console.error('❌ Erreur lors du chargement des données:', err);
      setError(`Erreur lors du chargement des données: ${err.message}`);
      setPointsVente([]);
    } finally {
      setLoading(false);
    }
  };

  // Calcul des totaux globaux basé sur les données chargées
  const totaux = {
    ventes: pointsVente.reduce((sum, pv) => sum + (pv.ventes || 0), 0),
    commandes: pointsVente.reduce((sum, pv) => sum + (pv.commandes || 0), 0),
    clients: pointsVente.reduce((sum, pv) => sum + (pv.clients || 0), 0),
    stock: pointsVente.reduce((sum, pv) => sum + (pv.stock || 0), 0),
    ventesVariation: '+0%',
    clientsVariation: '+0'
  };

  const stats = [
    {
      title: 'Ventes du jour',
      value: `${totaux.ventes.toLocaleString()} GNF`,
      icon: '💰',
      color: 'success',
      change: totaux.ventesVariation
    },
    {
      title: 'Commandes en attente',
      value: totaux.commandes.toString(),
      icon: '⏳',
      color: 'warning',
      change: totaux.commandes.toString()
    },
    {
      title: 'Clients actifs',
      value: totaux.clients.toString(),
      icon: '👥',
      color: 'info',
      change: totaux.clientsVariation
    },
    {
      title: 'Produits en stock',
      value: totaux.stock.toString(),
      icon: '📦',
      color: 'primary',
      change: totaux.stock.toString()
    }
  ];

  // Commandes en attente détaillées par point de vente
  const commandesEnAttente = [
    {
      id: 1,
      numero: 'CMD-2026-001',
      pointVente: 'Point de Vente Central',
      client: 'CAMARA Ibrahim',
      montant: 850000,
      produits: 8,
      date: '2026-01-11T09:30:00',
      statut: 'en_attente'
    },
    {
      id: 2,
      numero: 'CMD-2026-002',
      pointVente: 'Point de Vente Central',
      client: 'DIALLO Mariama',
      montant: 1200000,
      produits: 12,
      date: '2026-01-11T10:15:00',
      statut: 'en_preparation'
    },
    {
      id: 3,
      numero: 'CMD-2026-003',
      pointVente: 'Point de Vente Mafanco',
      client: 'SOW Amadou',
      montant: 650000,
      produits: 5,
      date: '2026-01-11T11:00:00',
      statut: 'en_attente'
    },
    {
      id: 4,
      numero: 'CMD-2026-004',
      pointVente: 'Point de Vente Mafanco',
      client: 'BAH Fatoumata',
      montant: 420000,
      produits: 6,
      date: '2026-01-11T12:20:00',
      statut: 'en_attente'
    },
    {
      id: 5,
      numero: 'CMD-2026-005',
      pointVente: 'Point de Vente Ratoma',
      client: 'SYLLA Mohamed',
      montant: 980000,
      produits: 10,
      date: '2026-01-11T08:45:00',
      statut: 'en_preparation'
    },
    {
      id: 6,
      numero: 'CMD-2026-006',
      pointVente: 'Point de Vente Ratoma',
      client: 'CONTE Aissatou',
      montant: 1500000,
      produits: 15,
      date: '2026-01-11T10:30:00',
      statut: 'en_attente'
    },
    {
      id: 7,
      numero: 'CMD-2026-007',
      pointVente: 'Point de Vente Ratoma',
      client: 'KEITA Ibrahim',
      montant: 750000,
      produits: 7,
      date: '2026-01-11T13:00:00',
      statut: 'en_attente'
    }
  ];

  const getStatutBadge = (statut) => {
    const badges = {
      en_attente: { label: 'En attente', class: 'warning' },
      en_preparation: { label: 'En préparation', class: 'info' },
      prete: { label: 'Prête', class: 'success' },
      livree: { label: 'Livrée', class: 'success' }
    };
    return badges[statut] || badges.en_attente;
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Tableau de bord</h1>
        <p>Vue d'ensemble de vos activités</p>
      </div>

      {/* Afficher les erreurs si présentes */}
      {error && (
        <div className="alert alert-error" style={{ marginBottom: '20px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Afficher le chargement */}
      {loading ? (
        <div className="loading-state" style={{ textAlign: 'center', padding: '40px' }}>
          <p>📍 Chargement des points de vente...</p>
        </div>
      ) : pointsVente.length === 0 ? (
        <div className="empty-state" style={{ textAlign: 'center', padding: '40px' }}>
          <p>Aucun point de vente trouvé</p>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className={`stat-card ${stat.color}`}>
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-content">
                  <p className="stat-title">{stat.title}</p>
                  <h2 className="stat-value">{stat.value}</h2>
                  <span className="stat-change">{stat.change}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Détail par point de vente */}
          <div className="points-vente-section">
            <h2 className="section-title">📍 Détail par point de vente ({pointsVente.length})</h2>
            <div className="points-vente-grid">
              {pointsVente.map((pv) => (
                <div key={pv.id} className="point-vente-card">
                  <div className="point-vente-header">
                    <h3>{pv.nom}</h3>
                    <span style={{ fontSize: '0.85em', color: '#666' }}>{pv.adresse}</span>
                  </div>
                  <div className="point-vente-stats">
                    <div className="pv-stat">
                      <div className="pv-stat-icon success">💰</div>
                      <div className="pv-stat-content">
                        <span className="pv-stat-label">Balance</span>
                        <span className="pv-stat-value">{pv.ventes.toLocaleString()} GNF</span>
                        <span className="pv-stat-change positive">{pv.ventesVariation}</span>
                      </div>
                    </div>
                    <div className="pv-stat">
                      <div className="pv-stat-icon warning">⏳</div>
                      <div className="pv-stat-content">
                        <span className="pv-stat-label">Commandes</span>
                        <span className="pv-stat-value">{pv.commandes}</span>
                      </div>
                    </div>
                    <div className="pv-stat">
                      <div className="pv-stat-icon info">👥</div>
                      <div className="pv-stat-content">
                        <span className="pv-stat-label">Clients</span>
                        <span className="pv-stat-value">{pv.clients}</span>
                        <span className="pv-stat-change positive">{pv.clientsVariation}</span>
                      </div>
                    </div>
                    <div className="pv-stat">
                      <div className="pv-stat-icon primary">📦</div>
                      <div className="pv-stat-content">
                        <span className="pv-stat-label">Stock</span>
                        <span className="pv-stat-value">{pv.stock}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Commandes en attente par point de vente */}
          <div className="commandes-section">
            <h2 className="section-title">⏳ Commandes en attente par point de vente</h2>
            <div className="commandes-grid">
              {pointsVente.map((pv) => {
                const commandesPV = commandesEnAttente.filter(cmd => cmd.pointVente === pv.nom);
                if (commandesPV.length === 0) return null;
                
                return (
                  <div key={pv.id} className="commandes-point-card">
                    <div className="commandes-header">
                      <h3>📍 {pv.nom}</h3>
                      <span className="commandes-count">{commandesPV.length} commande{commandesPV.length > 1 ? 's' : ''}</span>
                    </div>
                    <div className="commandes-list">
                      {commandesPV.map((commande) => (
                        <div key={commande.id} className="commande-item">
                          <div className="commande-header-row">
                            <span className="commande-numero">{commande.numero}</span>
                            <span className={`commande-statut ${getStatutBadge(commande.statut).class}`}>
                              {getStatutBadge(commande.statut).label}
                            </span>
                          </div>
                          <div className="commande-info">
                            <div className="commande-client">
                              <span className="icon">👤</span>
                              <span>{commande.client}</span>
                            </div>
                            <div className="commande-details">
                              <span>📦 {commande.produits} produit{commande.produits > 1 ? 's' : ''}</span>
                              <span className="commande-montant">{commande.montant.toLocaleString()} GNF</span>
                            </div>
                          </div>
                          <div className="commande-date">
                            {new Date(commande.date).toLocaleString('fr-FR', { 
                              day: '2-digit', 
                              month: '2-digit', 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3 className="card-title"> Statistiques mensuelles</h3>
              <div className="empty-state">
                <p>Graphique des ventes mensuelles</p>
                <p className="text-muted">Les statistiques apparaîtront ici</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
