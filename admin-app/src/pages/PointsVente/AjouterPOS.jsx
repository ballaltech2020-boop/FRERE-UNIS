import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPOS } from '../../services/api';
import './AjouterPOS.css';

function AjouterPOS() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    type: 'internal',
    pos_business_name: '',
    balance: 0,
    status: 'created'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validation
    if (!formData.pos_business_name.trim()) {
      setError('Le nom du point de vente est requis');
      setLoading(false);
      return;
    }

    try {
      const posData = {
        type: formData.type,
        pos_business_name: formData.pos_business_name.trim()
      };

      // Ajouter balance seulement si une valeur est fournie
      if (formData.balance !== '' && formData.balance !== null) {
        posData.balance = parseFloat(formData.balance) || 0;
      }

      // Ajouter status seulement si fourni
      if (formData.status) {
        posData.status = formData.status;
      }

      console.log('Envoi des données POS:', posData);
      const result = await createPOS(posData);
      console.log('POS créé avec succès:', result);
      setSuccess(`Point de vente "${result.pos_business_name}" créé avec succès !`);
      
      // Rediriger vers la page de détails du POS après 2 secondes
      setTimeout(() => {
        navigate(`/points-vente/${result.id}`);
      }, 2000);
    } catch (err) {
      console.error('Error creating POS:', err);
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        name: err.name
      });
      setError(err.message || 'Erreur lors de la création du point de vente');
      setLoading(false);
    }
  };

  return (
    <div className="ajouter-pos">
      <div className="page-header">
        <div className="header-content">
          <button className="back-button" onClick={() => navigate('/points-vente')}>
            ← Retour
          </button>
          <div>
            <h1>🏪 Nouveau Point de Vente</h1>
            <p>Créer un nouveau point de vente (POS)</p>
          </div>
        </div>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="pos-form">
          {error && (
            <div className="alert alert-error">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              ✅ {success}
            </div>
          )}

          <div className="form-section">
            <h3>Informations du Point de Vente</h3>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="pos_business_name">
                  Nom du Point de Vente <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="pos_business_name"
                  name="pos_business_name"
                  value={formData.pos_business_name}
                  onChange={handleChange}
                  placeholder="Ex: Point de Vente Central"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="type">
                  Type <span className="required">*</span>
                </label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                  disabled={loading}
                >
                  <option value="internal">Interne</option>
                  <option value="external">Externe</option>
                </select>
                <small className="field-hint">
                  Interne: Point de vente de l'entreprise | Externe: Point de vente partenaire
                </small>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="balance">
                  Solde Initial (GNF)
                </label>
                <input
                  type="number"
                  id="balance"
                  name="balance"
                  value={formData.balance}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  step="1"
                  disabled={loading}
                />
                <small className="field-hint">
                  Montant en francs guinéens (GNF)
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="status">
                  Statut
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="created">Créé</option>
                  <option value="active">Actif</option>
                  <option value="suspended">Suspendu</option>
                  <option value="banned">Banni</option>
                  <option value="inactive">Inactif</option>
                  <option value="deleted">Supprimé</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate('/points-vente')}
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={loading || !formData.pos_business_name.trim()}
            >
              {loading ? '⏳ Création...' : '✅ Créer le Point de Vente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AjouterPOS;
