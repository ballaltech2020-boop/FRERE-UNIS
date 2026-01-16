import { useState, useEffect } from 'react';
import { listCountries, createCity } from '../../services/api';
import Modal from '../../components/Modal/Modal';
import './Villes.css';

const Villes = () => {
  const [countries, setCountries] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState({ type: 'success', title: '', message: '' });
  const [showForm, setShowForm] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    postal_code: '',
    region_id: ''
  });

  useEffect(() => {
    loadCountries();
  }, []);

  useEffect(() => {
    if (countries.length > 0) {
      // Extraire toutes les villes de toutes les régions
      const allCities = countries.flatMap(country =>
        (country.regions || []).flatMap(region =>
          (region.cities || []).map(city => ({
            ...city,
            region_name: region.name,
            region_code: region.code,
            country_name: country.name,
            country_code: country.code,
            country_id: country.id
          }))
        )
      );
      setCities(allCities);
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
        message: 'Le nom de la ville est requis'
      });
      setShowModal(true);
      return;
    }

    if (!formData.region_id) {
      setModalConfig({
        type: 'error',
        title: 'Erreur de validation',
        message: 'Veuillez sélectionner une région'
      });
      setShowModal(true);
      return;
    }

    try {
      await createCity(formData);
      setModalConfig({
        type: 'success',
        title: 'Succès',
        message: 'Ville créée avec succès'
      });
      
      setShowModal(true);
      setShowForm(false);
      resetForm();
      loadCountries();
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      setModalConfig({
        type: 'error',
        title: 'Erreur',
        message: error.message || 'Erreur lors de la création'
      });
      setShowModal(true);
    }
  };

  const handleNewCity = () => {
    resetForm();
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      postal_code: '',
      region_id: ''
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    resetForm();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Obtenir les régions du pays sélectionné dans le formulaire
  const getRegionsForCountry = (countryId) => {
    const country = countries.find(c => c.id === parseInt(countryId));
    return country?.regions || [];
  };

  // Filtrer les villes
  const filteredCities = cities.filter(city => {
    if (selectedCountry && city.country_id !== parseInt(selectedCountry)) return false;
    if (selectedRegion && city.region_id !== parseInt(selectedRegion)) return false;
    return true;
  });

  // Obtenir les régions disponibles pour le filtre
  const availableRegions = selectedCountry
    ? getRegionsForCountry(selectedCountry)
    : countries.flatMap(c => c.regions || []);

  if (loading) {
    return (
      <div className="villes-container">
        <div className="loading">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="villes-container">
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />

      <div className="villes-header">
        <h1>Gestion des Villes</h1>
        {!showForm && (
          <button className="btn-primary" onClick={handleNewCity}>
            + Nouvelle Ville
          </button>
        )}
      </div>

      {showForm && (
        <div className="villes-form-section">
          <div className="form-header">
            <h2>Nouvelle ville</h2>
            <button className="btn-close" onClick={handleCancel}>×</button>
          </div>

          <form onSubmit={handleSubmit} className="villes-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="form_country">
                  Pays <span className="required">*</span>
                </label>
                <select
                  id="form_country"
                  value={formData.country_id || ''}
                  onChange={(e) => {
                    setFormData(prev => ({
                      ...prev,
                      country_id: e.target.value,
                      region_id: '' // Reset region when country changes
                    }));
                  }}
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
                <label htmlFor="region_id">
                  Région <span className="required">*</span>
                </label>
                <select
                  id="region_id"
                  name="region_id"
                  value={formData.region_id}
                  onChange={handleChange}
                  required
                  disabled={!formData.country_id}
                >
                  <option value="">Sélectionner une région</option>
                  {formData.country_id && getRegionsForCountry(formData.country_id).map(region => (
                    <option key={region.id} value={region.id}>
                      {region.name} {region.code ? `(${region.code})` : ''}
                    </option>
                  ))}
                </select>
                {!formData.country_id && (
                  <small className="help-text">Sélectionnez d'abord un pays</small>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">
                  Nom de la ville <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  maxLength={120}
                  placeholder="Ex: Conakry"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="postal_code">Code postal</label>
                <input
                  type="text"
                  id="postal_code"
                  name="postal_code"
                  value={formData.postal_code}
                  onChange={handleChange}
                  placeholder=""
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                Annuler
              </button>
              <button type="submit" className="btn-primary">
                Créer
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="villes-list">
        <div className="list-header">
          <h2>Liste des villes ({filteredCities.length})</h2>
          <div className="filters-group">
            <div className="filter-item">
              <label htmlFor="countryFilter">Pays:</label>
              <select
                id="countryFilter"
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setSelectedRegion(''); // Reset region filter
                }}
                className="filter-select"
              >
                <option value="">Tous les pays</option>
                {countries.map(country => {
                  const cityCount = cities.filter(c => c.country_id === country.id).length;
                  return (
                    <option key={country.id} value={country.id}>
                      {country.code} - {country.name} ({cityCount})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="filter-item">
              <label htmlFor="regionFilter">Région:</label>
              <select
                id="regionFilter"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="filter-select"
                disabled={!selectedCountry}
              >
                <option value="">Toutes les régions</option>
                {availableRegions.map(region => {
                  const cityCount = cities.filter(c => c.region_id === region.id).length;
                  return (
                    <option key={region.id} value={region.id}>
                      {region.name} ({cityCount})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </div>

        {filteredCities.length === 0 ? (
          <p className="empty-message">
            {selectedCountry || selectedRegion
              ? 'Aucune ville pour cette sélection'
              : 'Aucune ville enregistrée'}
          </p>
        ) : (
          <div className="table-container">
            <table className="villes-table">
              <thead>
                <tr>
                  <th>Pays</th>
                  <th>Région</th>
                  <th>Ville</th>
                  <th>Code postal</th>
                </tr>
              </thead>
              <tbody>
                {filteredCities.map((city) => (
                  <tr key={city.id}>
                    <td>
                      <div className="location-info">
                        <span className="location-code">{city.country_code}</span>
                        <span className="location-name">{city.country_name}</span>
                      </div>
                    </td>
                    <td>
                      <div className="location-info">
                        {city.region_code && (
                          <span className="location-code secondary">{city.region_code}</span>
                        )}
                        <span className="location-name">{city.region_name}</span>
                      </div>
                    </td>
                    <td><strong>{city.name}</strong></td>
                    <td>{city.postal_code || '-'}</td>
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

export default Villes;
