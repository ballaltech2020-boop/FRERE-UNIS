import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../SharedStyles.css';

function AjouterFournisseur() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nom: '',
    adresse: '',
    ville: '',
    pays: '',
    telephone: '',
    email: '',
    contact: '',
    soldeOuverture: 0
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Fournisseur ajouté:', formData);
    // TODO: API call
    navigate('/fournisseurs');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Ajouter un Fournisseur</h1>
          <p>Enregistrer un nouveau fournisseur dans le système</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="form">
          <div className="form-section">
            <h3 className="section-title">Informations générales</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="nom">Nom du fournisseur *</label>
                <input
                  type="text"
                  id="nom"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact">Personne de contact</label>
                <input
                  type="text"
                  id="contact"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="telephone">Téléphone *</label>
                <input
                  type="tel"
                  id="telephone"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-title">Adresse</h3>
            
            <div className="form-group">
              <label htmlFor="adresse">Adresse complète *</label>
              <textarea
                id="adresse"
                name="adresse"
                value={formData.adresse}
                onChange={handleChange}
                rows="3"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="ville">Ville</label>
                <input
                  type="text"
                  id="ville"
                  name="ville"
                  value={formData.ville}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="pays">Pays</label>
                <input
                  type="text"
                  id="pays"
                  name="pays"
                  value={formData.pays}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-title">Informations comptables</h3>
            
            <div className="form-group">
              <label htmlFor="soldeOuverture">Solde d'ouverture (GNF)</label>
              <input
                type="number"
                id="soldeOuverture"
                name="soldeOuverture"
                value={formData.soldeOuverture}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-outline"
              onClick={() => navigate('/fournisseurs')}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary">
              Enregistrer le fournisseur
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AjouterFournisseur;
