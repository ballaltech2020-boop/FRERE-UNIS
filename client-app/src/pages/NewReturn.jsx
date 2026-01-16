import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createClientReturn } from '../services/api';
import './NewReturn.css';

function NewReturn() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    invoice_id: '',
    product_id: '',
    product_name: '',
    quantity: 1,
    reason: '',
    notes: ''
  });

  const returnReasons = [
    'Produit défectueux',
    'Produit endommagé',
    'Erreur de commande',
    'Ne correspond pas à la description',
    'Changement d\'avis',
    'Autre'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.product_name) {
      setError('Le nom du produit est obligatoire');
      return;
    }

    if (!formData.quantity || formData.quantity < 1) {
      setError('La quantité doit être supérieure à 0');
      return;
    }

    if (!formData.reason) {
      setError('Veuillez sélectionner une raison pour le retour');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const returnData = {
        invoice_id: formData.invoice_id ? parseInt(formData.invoice_id) : null,
        product_id: formData.product_id ? parseInt(formData.product_id) : null,
        product_name: formData.product_name,
        quantity: parseInt(formData.quantity),
        reason: formData.reason,
        notes: formData.notes || null
      };

      await createClientReturn(returnData);
      navigate('/returns', { state: { success: 'Demande de retour créée avec succès' } });
    } catch (err) {
      setError(err.message || 'Erreur lors de la création de la demande de retour');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="new-return-page">
      <div className="new-return-container">
        <div className="page-header">
          <button className="btn-back" onClick={() => navigate('/returns')}>
            ← Retour
          </button>
          <h1>Nouvelle demande de retour</h1>
          <p>Remplissez le formulaire pour créer une demande de retour</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="return-form">
          <div className="form-section">
            <h2>Informations de facturation (optionnel)</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label>Numéro de facture</label>
                <input
                  type="number"
                  name="invoice_id"
                  value={formData.invoice_id}
                  onChange={handleChange}
                  placeholder="ID de la facture (optionnel)"
                />
                <small>Indiquez le numéro de facture si disponible</small>
              </div>

              <div className="form-group">
                <label>ID du produit</label>
                <input
                  type="number"
                  name="product_id"
                  value={formData.product_id}
                  onChange={handleChange}
                  placeholder="ID du produit (optionnel)"
                />
                <small>Numéro d'identification du produit</small>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Détails du retour</h2>

            <div className="form-group">
              <label>Nom du produit *</label>
              <input
                type="text"
                name="product_name"
                value={formData.product_name}
                onChange={handleChange}
                placeholder="Ex: Sac de ciment 50kg"
                required
              />
            </div>

            <div className="form-group">
              <label>Quantité *</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="1"
                required
              />
            </div>

            <div className="form-group">
              <label>Raison du retour *</label>
              <select
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                required
              >
                <option value="">Sélectionnez une raison</option>
                {returnReasons.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Notes complémentaires</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Ajoutez des détails supplémentaires sur votre demande de retour..."
                rows="5"
              />
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => navigate('/returns')} 
              className="btn-cancel"
            >
              Annuler
            </button>
            <button 
              type="submit" 
              disabled={loading} 
              className="btn-submit"
            >
              {loading ? 'Création en cours...' : 'Créer la demande'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewReturn;
