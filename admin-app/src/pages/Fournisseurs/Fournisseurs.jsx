import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Fournisseurs.css';

function Fournisseurs() {
  const [fournisseurs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Gestion des Fournisseurs</h1>
          <p>Liste complète des fournisseurs et leurs informations</p>
        </div>
        <Link to="/fournisseurs/ajouter" className="btn btn-primary">
          ➕ Ajouter un fournisseur
        </Link>
      </div>

      <div className="page-filters">
        <input
          type="text"
          placeholder="Rechercher un fournisseur..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select className="filter-select">
          <option value="">Tous les statuts</option>
          <option value="actif">Actif</option>
          <option value="inactif">Inactif</option>
        </select>
      </div>

      <div className="card">
        {fournisseurs.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🏭</span>
            <h3>Aucun fournisseur enregistré</h3>
            <p>Commencez par ajouter votre premier fournisseur</p>
            <Link to="/fournisseurs/ajouter" className="btn btn-outline">
              Ajouter un fournisseur
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Nom</th>
                  <th>Adresse</th>
                  <th>Téléphone</th>
                  <th>Solde</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* Les données seront ajoutées ici */}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Fournisseurs;
