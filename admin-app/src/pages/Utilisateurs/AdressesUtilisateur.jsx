import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getUserById, listUserAddresses, createUserAddress, updateAddress, listCountries } from '../../services/api';
import './AdressesUtilisateur.css';

function AdressesUtilisateur() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const [formData, setFormData] = useState({
    street_1: '',
    street_2: '',
    country_id: '',
    region_id: '',
    city_id: '',
    is_default: false
  });

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [userData, addressesData, countriesData] = await Promise.all([
        getUserById(id),
        listUserAddresses(id),
        listCountries()
      ]);
      
      setUser(userData);
      setAddresses(addressesData || []);
      setCountries(countriesData || []);
      setLoading(false);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Erreur lors du chargement des données');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const addressData = {
        street_1: formData.street_1 || null,
        street_2: formData.street_2 || null,
        country_id: parseInt(formData.country_id),
        region_id: formData.region_id ? parseInt(formData.region_id) : null,
        city_id: formData.city_id ? parseInt(formData.city_id) : null,
        is_default: formData.is_default,
        user_id: parseInt(id)
      };

      if (editingAddress) {
        // Mise à jour
        await updateAddress(editingAddress.id, addressData);
        setSuccess('✅ Adresse mise à jour avec succès');
      } else {
        // Création
        await createUserAddress(id, addressData);
        setSuccess('✅ Adresse ajoutée avec succès');
      }

      // Recharger les adresses
      await loadData();
      
      // Réinitialiser le formulaire
      setFormData({
        street_1: '',
        street_2: '',
        country_id: '',
        region_id: '',
        city_id: '',
        is_default: false
      });
      setShowAddForm(false);
      setEditingAddress(null);

    } catch (err) {
      console.error('Error saving address:', err);
      setError(err.message || 'Erreur lors de l\'enregistrement de l\'adresse');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (address) => {
    setEditingAddress(address);
    setFormData({
      street_1: address.street_1 || '',
      street_2: address.street_2 || '',
      country_id: address.country_id || '',
      region_id: address.region_id || '',
      city_id: address.city_id || '',
      is_default: address.is_default || false
    });
    setShowAddForm(true);
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingAddress(null);
    setFormData({
      street_1: '',
      street_2: '',
      country_id: '',
      region_id: '',
      city_id: '',
      is_default: false
    });
    setError('');
    setSuccess('');
  };

  const getSelectedCountry = () => {
    if (!formData.country_id) return null;
    return countries.find(c => c.id === parseInt(formData.country_id));
  };

  const getSelectedRegion = () => {
    const country = getSelectedCountry();
    if (!country || !formData.region_id) return null;
    return country.regions?.find(r => r.id === parseInt(formData.region_id));
  };

  if (loading) {
    return (
      <div className="adresses-utilisateur-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="adresses-utilisateur-page">
        <div className="error-state">
          <p>⚠️ {error}</p>
          <button onClick={loadData} className="btn-primary">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="adresses-utilisateur-page">
      <div className="page-header">
        <div>
          <button className="btn-back" onClick={() => navigate(`/utilisateurs/${id}`)}>
            ← Retour
          </button>
          <h1>📍 Adresses de {user?.username}</h1>
        </div>
        {!showAddForm && (
          <button 
            className="btn-primary"
            onClick={() => setShowAddForm(true)}
          >
            ➕ Ajouter une adresse
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-error">
          ⚠️ {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      {showAddForm && (
        <div className="address-form-container">
          <h2>{editingAddress ? '✏️ Modifier l\'adresse' : '➕ Nouvelle adresse'}</h2>
          <form onSubmit={handleSubmit} className="address-form">
            <div className="form-group">
              <label htmlFor="street_1">Rue 1</label>
              <input
                type="text"
                id="street_1"
                name="street_1"
                value={formData.street_1}
                onChange={handleChange}
                placeholder="Numéro et nom de rue"
                maxLength="255"
              />
            </div>

            <div className="form-group">
              <label htmlFor="street_2">Rue 2 (optionnel)</label>
              <input
                type="text"
                id="street_2"
                name="street_2"
                value={formData.street_2}
                onChange={handleChange}
                placeholder="Complément d'adresse"
                maxLength="255"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="country_id">Pays *</label>
                <select
                  id="country_id"
                  name="country_id"
                  value={formData.country_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Sélectionner un pays</option>
                  {countries.map(country => (
                    <option key={country.id} value={country.id}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="region_id">Région</label>
                <select
                  id="region_id"
                  name="region_id"
                  value={formData.region_id}
                  onChange={handleChange}
                  disabled={!formData.country_id}
                >
                  <option value="">Sélectionner une région</option>
                  {getSelectedCountry()?.regions?.map(region => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="city_id">Ville</label>
                <select
                  id="city_id"
                  name="city_id"
                  value={formData.city_id}
                  onChange={handleChange}
                  disabled={!formData.region_id}
                >
                  <option value="">Sélectionner une ville</option>
                  {getSelectedRegion()?.cities?.map(city => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="is_default"
                  checked={formData.is_default}
                  onChange={handleChange}
                />
                <span>Définir comme adresse par défaut</span>
              </label>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={handleCancel}
                className="btn-secondary"
                disabled={saving}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={saving}
              >
                {saving ? 'Enregistrement...' : editingAddress ? '✅ Mettre à jour' : '✅ Ajouter'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="addresses-list">
        <h2>📋 Liste des adresses ({addresses.length})</h2>
        
        {addresses.length === 0 ? (
          <div className="empty-state">
            <p>📭 Aucune adresse enregistrée</p>
            {!showAddForm && (
              <button 
                className="btn-primary"
                onClick={() => setShowAddForm(true)}
              >
                ➕ Ajouter la première adresse
              </button>
            )}
          </div>
        ) : (
          <div className="addresses-grid">
            {addresses.map(address => (
              <div key={address.id} className={`address-card ${address.is_default ? 'default' : ''}`}>
                {address.is_default && (
                  <span className="default-badge">✅ Par défaut</span>
                )}
                
                <div className="address-content">
                  {address.street_1 && <p className="street">{address.street_1}</p>}
                  {address.street_2 && <p className="street">{address.street_2}</p>}
                  
                  <div className="address-location">
                    {address.city && <span className="location-item">🏙️ {address.city.name}</span>}
                    {address.region && <span className="location-item">📍 {address.region.name}</span>}
                    {address.country && <span className="location-item">🌍 {address.country.name}</span>}
                  </div>
                </div>

                <div className="address-actions">
                  <button
                    onClick={() => handleEdit(address)}
                    className="btn-edit"
                  >
                    ✏️ Modifier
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

export default AdressesUtilisateur;
