import { useState, useEffect } from 'react';
import { listCountries, createRegion, updateRegion } from '../../services/api';
import Modal from '../../components/Modal/Modal';
import './Regions.css';

const Regions = () => {
  const [countries, setCountries] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState({ type: 'success', title: '', message: '' });
  const [showForm, setShowForm] = useState(false);
  const [editingRegion, setEditingRegion] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    country_id: ''
  });

  useEffect(() => {
    loadCountries();
  }, []);

  useEffect(() => {
    if (countries.length > 0) {
      // Extraire toutes les régions de tous les pays
      const allRegions = countries.flatMap(country => 
        (country.regions || []).map(region => ({
          ...region,
          country_name: country.name,
          country_code: country.code
        }))
      );
      setRegions(allRegions);
    }
  }, [countries]);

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
    if (!formData.name.trim()) {
      setModalConfig({
        type: 'error',
        title: 'Erreur de validation',
        message: 'Le nom de la région est requis'
      });
      setShowModal(true);
      return;
    }

    if (!formData.country_id) {
      setModalConfig({
        type: 'error',
        title: 'Erreur de validation',
        message: 'Veuillez sélectionner un pays'
      });
      setShowModal(true);
      return;
    }

    try {
      if (editingRegion) {
        await updateRegion(editingRegion.id, formData);
        setModalConfig({
          type: 'success',
          title: 'Succès',
          message: 'Région mise à jour avec succès'
        });
      } else {
        await createRegion(formData);
        setModalConfig({
          type: 'success',
          title: 'Succès',
          message: 'Région créée avec succès'
        });
      }
      
      setShowModal(true);
      setShowForm(false);
      setEditingRegion(null);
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

  const handleEdit = (region) => {
    setEditingRegion(region);
    setFormData({
      name: region.name,
      code: region.code || '',
      country_id: region.country_id
    });
    setShowForm(true);
  };

  const handleNewRegion = () => {
    setEditingRegion(null);
    resetForm();
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      country_id: ''
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingRegion(null);
    resetForm();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Filtrer les régions par pays
  const filteredRegions = selectedCountry
    ? regions.filter(r => r.country_id === parseInt(selectedCountry))
    : regions;

  if (loading) {
    return (
      <div className="regions-container">
        <div className="loading">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="regions-container">
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />

      <div className="regions-header">
        <h1>Gestion des Régions</h1>
        {!showForm && (
          <button className="btn-primary" onClick={handleNewRegion}>
            + Nouvelle Région
          </button>
        )}
      </div>

      {showForm && (
        <div className="regions-form-section">
          <div className="form-header">
            <h2>{editingRegion ? 'Modifier la région' : 'Nouvelle région'}</h2>
            <button className="btn-close" onClick={handleCancel}>×</button>
          </div>

          <form onSubmit={handleSubmit} className="regions-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="country_id">
                  Pays <span className="required">*</span>
                </label>
                <select
                  id="country_id"
                  name="country_id"
                  value={formData.country_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Sélectionner un pays</option>
                  {countries.filter(c => c.is_active).map(country => (
                    <option key={country.id} value={country.id}>
                      {country.code} - {country.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="name">
                  Nom de la région <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  maxLength={120}
                  placeholder="Ex:Conakry,Kankan"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="code">Code région</label>
              <input
                type="text"
                id="code"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="Code optionnel"
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                Annuler
              </button>
              <button type="submit" className="btn-primary">
                {editingRegion ? 'Mettre à jour' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="regions-list">
        <div className="list-header">
          <h2>Liste des régions ({filteredRegions.length})</h2>
          <div className="filter-group">
            <label htmlFor="countryFilter">Filtrer par pays:</label>
            <select
              id="countryFilter"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="filter-select"
            >
              <option value="">Tous les pays</option>
              {countries.map(country => (
                <option key={country.id} value={country.id}>
                  {country.code} - {country.name} ({country.regions?.length || 0})
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredRegions.length === 0 ? (
          <p className="empty-message">
            {selectedCountry ? 'Aucune région pour ce pays' : 'Aucune région enregistrée'}
          </p>
        ) : (
          <div className="table-container">
            <table className="regions-table">
              <thead>
                <tr>
                  <th>Pays</th>
                  <th>Nom de la région</th>
                  <th>Code</th>
                  <th>Villes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegions.map((region) => (
                  <tr key={region.id}>
                    <td>
                      <div className="country-info">
                        <span className="country-code">{region.country_code}</span>
                        <span className="country-name">{region.country_name}</span>
                      </div>
                    </td>
                    <td><strong>{region.name}</strong></td>
                    <td>{region.code || '-'}</td>
                    <td>
                      <span className="badge badge-info">
                        {region.cities?.length || 0}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="btn-icon"
                        onClick={() => handleEdit(region)}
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

export default Regions;
