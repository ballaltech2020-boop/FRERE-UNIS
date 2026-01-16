import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../SharedStyles.css';
import '../Fournisseurs/Fournisseurs.css';

function ClientsPartenaires() {
  const [clients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('tous');

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Clients Partenaires</h1>
          <p>Gestion des employés des sociétés partenaires</p>
        </div>
      </div>

      <div className="page-filters">
        <input
          type="text"
          placeholder="Rechercher par nom, matricule, entreprise..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select 
          className="filter-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="tous">Tous les statuts</option>
          <option value="en_attente">En attente de validation</option>
          <option value="valide">Validés</option>
          <option value="rejete">Rejetés</option>
        </select>
      </div>

      <div className="card">
        {clients.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">👥</span>
            <h3>Aucun client partenaire enregistré</h3>
            <p>Les employés des sociétés partenaires apparaîtront ici après leur inscription</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Nom complet</th>
                  <th>Matricule</th>
                  <th>Entreprise</th>
                  <th>Solde</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* Les données seront chargées ici */}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ClientsPartenaires;
