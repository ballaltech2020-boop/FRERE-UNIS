import { useState } from 'react';
import './Dashboard.css';

function Dashboard() {
  const [typeVente, setTypeVente] = useState('magasin'); // 'magasin' ou 'resto'

  const stats = [
    {
      title: 'Mes ventes du jour',
      value: '0 GNF',
      icon: '💰',
      color: 'success'
    },
    {
      title: 'Transactions',
      value: '0',
      icon: '📝',
      color: 'info'
    },
    {
      title: 'Commandes en attente',
      value: '0',
      icon: '⏳',
      color: 'warning'
    },
    {
      title: 'Clients servis',
      value: '0',
      icon: '👥',
      color: 'primary'
    }
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Tableau de bord</h1>
          <p>Bienvenue dans votre espace de travail</p>
        </div>
        <a href="/vente-comptoir" className="btn-quick-sale">
          🛒 Nouvelle vente
        </a>
      </div>

      {/* Onglets Type de vente */}
      <div className="type-vente-tabs">
        <button
          className={`tab-button ${typeVente === 'magasin' ? 'active' : ''}`}
          onClick={() => setTypeVente('magasin')}
        >
          <span className="tab-icon">🏪</span>
          <div className="tab-content">
            <span className="tab-title">Magasin</span>
            <span className="tab-subtitle">Articles & Produits</span>
          </div>
        </button>
        <button
          className={`tab-button ${typeVente === 'resto' ? 'active' : ''}`}
          onClick={() => setTypeVente('resto')}
        >
          <span className="tab-icon">🍽️</span>
          <div className="tab-content">
            <span className="tab-title">Restaurant</span>
            <span className="tab-subtitle">Plats & Boissons</span>
          </div>
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className={`stat-card ${stat.color}`}>
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-content">
              <p className="stat-title">{stat.title}</p>
              <h2 className="stat-value">{stat.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3 className="card-title">
            📋 Mes dernières ventes - {typeVente === 'magasin' ? '🏪 Magasin' : '🍽️ Restaurant'}
          </h3>
          <div className="empty-state">
            <p>Aucune vente enregistrée</p>
            <p className="text-muted">Vos ventes apparaîtront ici</p>
          </div>
        </div>

        <div className="dashboard-card">
          <h3 className="card-title">
            📦 Produits populaires - {typeVente === 'magasin' ? '🏪 Magasin' : '🍽️ Restaurant'}
          </h3>
          <div className="empty-state">
            <p>Statistiques des produits</p>
            <p className="text-muted">Les produits les plus vendus</p>
          </div>
        </div>
      </div>

      <div className="dashboard-card full-width">
        <h3 className="card-title">
          📈 Performance de la semaine - {typeVente === 'magasin' ? '🏪 Magasin' : '🍽️ Restaurant'}
        </h3>
        <div className="empty-state">
          <p>Graphique de vos ventes hebdomadaires</p>
          <p className="text-muted">Les statistiques apparaîtront ici</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
