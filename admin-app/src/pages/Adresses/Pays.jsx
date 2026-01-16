import { useState, useEffect } from 'react';
import { listCountries, createCountry, updateCountry } from '../../services/api';
import Modal from '../../components/Modal/Modal';
import './Pays.css';

const Pays = () => {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState({ type: 'success', title: '', message: '' });
  const [showForm, setShowForm] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    phone_code: '',
    currency_code: '',
    is_active: true
  });

  useEffect(() => {
    loadCountries();
  }, []);

  const loadCountries = async () => {
    try {
      setLoading(true);
      const data = await listCountries();
      setCountries(data);
    } catch (error) {
      console.error('Erreur chargement pays:', error);
      setModalConfig({
        type: 'error',
        title: 'Erreur',
        message: error.message || 'Erreur lors du chargement des pays'
      });
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.code || formData.code.length !== 2) {
      setModalConfig({
        type: 'error',
        title: 'Erreur de validation',
        message: 'Le code pays doit contenir exactement 2 caractères'
      });
      setShowModal(true);
      return;
    }

    if (!formData.name.trim()) {
      setModalConfig({
        type: 'error',
        title: 'Erreur de validation',
        message: 'Le nom du pays est requis'
      });
      setShowModal(true);
      return;
    }

    try {
      if (editingCountry) {
        await updateCountry(editingCountry.id, formData);
        setModalConfig({
          type: 'success',
          title: 'Succès',
          message: 'Pays mis à jour avec succès'
        });
      } else {
        await createCountry(formData);
        setModalConfig({
          type: 'success',
          title: 'Succès',
          message: 'Pays créé avec succès'
        });
      }
      
      setShowModal(true);
      setShowForm(false);
      setEditingCountry(null);
      resetForm();
      loadCountries();
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      setModalConfig({
        type: 'error',
        title: 'Erreur',
        message: error.message || 'Erreur lors de l\'enregistrement'
      });
      setShowModal(true);
    }
  };

  const handleEdit = (country) => {
    setEditingCountry(country);
    setFormData({
      code: country.code,
      name: country.name,
      phone_code: country.phone_code || '',
      currency_code: country.currency_code || '',
      is_active: country.is_active ?? true
    });
    setShowForm(true);
  };

  const handleNewCountry = () => {
    setEditingCountry(null);
    resetForm();
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      phone_code: '',
      currency_code: '',
      is_active: true
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingCountry(null);
    resetForm();
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  if (loading) {
    return (
      <div className="pays-container">
        <div className="loading">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="pays-container">
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />

      <div className="pays-header">
        <h1>Gestion des Pays</h1>
        {!showForm && (
          <button className="btn-primary" onClick={handleNewCountry}>
            + Nouveau Pays
          </button>
        )}
      </div>

      {showForm && (
        <div className="pays-form-section">
          <div className="form-header">
            <h2>{editingCountry ? 'Modifier le pays' : 'Nouveau pays'}</h2>
            <button className="btn-close" onClick={handleCancel}>×</button>
          </div>

          <form onSubmit={handleSubmit} className="pays-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="code">
                  Code pays <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="code"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  maxLength={2}
                  placeholder="Ex: SN, FR"
                  required
                  disabled={editingCountry !== null}
                />
                <small>2 caractères (ISO 3166-1 alpha-2)</small>
              </div>

              <div className="form-group">
                <label htmlFor="name">
                  Nom du pays <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  maxLength={120}
                  placeholder="Ex: Guinée"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone_code">Indicatif téléphonique</label>
                <input
                  type="text"
                  id="phone_code"
                  name="phone_code"
                  value={formData.phone_code}
                  onChange={handleChange}
                  placeholder="Ex: +224"
                />
              </div>

              <div className="form-group">
                <label htmlFor="currency_code">Code devise</label>
                <input
                  type="text"
                  id="currency_code"
                  name="currency_code"
                  value={formData.currency_code}
                  onChange={handleChange}
                  placeholder="Ex: GNF"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                />
                <span>Pays actif</span>
              </label>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                Annuler
              </button>
              <button type="submit" className="btn-primary">
                {editingCountry ? 'Mettre à jour' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="pays-list">
        <h2>Liste des pays ({countries.length})</h2>
        {countries.length === 0 ? (
          <p className="empty-message">Aucun pays enregistré</p>
        ) : (
          <div className="table-container">
            <table className="pays-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Nom</th>
                  <th>Indicatif</th>
                  <th>Devise</th>
                  <th>Régions</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {countries.map((country) => (
                  <tr key={country.id}>
                    <td>
                      <span className="country-code">{country.code}</span>
                    </td>
                    <td><strong>{country.name}</strong></td>
                    <td>{country.phone_code || '-'}</td>
                    <td>{country.currency_code || '-'}</td>
                    <td>
                      <span className="badge badge-info">
                        {country.regions?.length || 0}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${country.is_active ? 'active' : 'inactive'}`}>
                        {country.is_active ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="btn-icon"
                        onClick={() => handleEdit(country)}
                        title="Modifier"
                      >
                        ✏️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pays;
