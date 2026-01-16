import { useState } from 'react';
import '../SharedStyles.css';
import '../Fournisseurs/Fournisseurs.css';

function ValidationComptes() {
  const [comptesEnAttente] = useState([]);

  const handleValidation = (clientId, action) => {
    console.log(`${action} client ${clientId}`);
    // TODO: API call
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Validation des Comptes</h1>
          <p>Validation des comptes clients partenaires - DRH uniquement</p>
        </div>
      </div>

      <div className="card">
        {comptesEnAttente.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">✅</span>
            <h3>Aucune demande en attente</h3>
            <p>Toutes les demandes de validation ont été traitées</p>
          </div>
        ) : (
          <div className="validation-list">
            {comptesEnAttente.map((compte) => (
              <div key={compte.id} className="validation-card">
                <div className="validation-header">
                  <div className="client-info">
                    <img src={compte.photo} alt={compte.nom} className="client-photo" />
                    <div>
                      <h3>{compte.nom}</h3>
                      <p>{compte.entreprise}</p>
                      <p><strong>Matricule:</strong> {compte.matricule}</p>
                    </div>
                  </div>
                  <span className="badge badge-warning">En attente</span>
                </div>

                <div className="validation-documents">
                  <h4>Documents fournis</h4>
                  <div className="document-grid">
                    <div className="document-item">
                      <span>📷</span>
                      <p>Photo visage</p>
                    </div>
                    <div className="document-item">
                      <span>🎫</span>
                      <p>Badge entreprise</p>
                    </div>
                    <div className="document-item">
                      <span>🪪</span>
                      <p>Pièce d'identité</p>
                    </div>
                    {compte.carteMagnetique && (
                      <div className="document-item">
                        <span>💳</span>
                        <p>Carte magnétique</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="validation-actions">
                  <button 
                    className="btn btn-outline"
                    onClick={() => handleValidation(compte.id, 'rejeter')}
                  >
                    ❌ Rejeter
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleValidation(compte.id, 'valider')}
                  >
                    ✅ Valider
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ValidationComptes;
