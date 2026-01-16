import { useState } from 'react';
import './HorairesAcces.css';

function HorairesAcces() {
  const [roles] = useState([
    { id: 1, nom: 'Admin', color: 'primary' },
    { id: 2, nom: 'DRH', color: 'info' },
    { id: 3, nom: 'Agent', color: 'success' },
    { id: 4, nom: 'Vendeur', color: 'warning' }
  ]);

  const [horaires, setHoraires] = useState([
    {
      id: 1,
      role: 'Agent',
      heureDebut: '08:00',
      heureFin: '18:00',
      joursActifs: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
      actif: true
    },
    {
      id: 2,
      role: 'Vendeur',
      heureDebut: '09:00',
      heureFin: '17:00',
      joursActifs: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
      actif: true
    }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    role: '',
    heureDebut: '08:00',
    heureFin: '18:00',
    joursActifs: [],
    actif: true
  });

  const joursOptions = [
    { id: 'lundi', label: 'Lundi' },
    { id: 'mardi', label: 'Mardi' },
    { id: 'mercredi', label: 'Mercredi' },
    { id: 'jeudi', label: 'Jeudi' },
    { id: 'vendredi', label: 'Vendredi' },
    { id: 'samedi', label: 'Samedi' },
    { id: 'dimanche', label: 'Dimanche' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleJourToggle = (jour) => {
    const newJours = formData.joursActifs.includes(jour)
      ? formData.joursActifs.filter(j => j !== jour)
      : [...formData.joursActifs, jour];
    
    setFormData({ ...formData, joursActifs: newJours });
  };

  const openModal = (horaire = null) => {
    if (horaire) {
      setEditingId(horaire.id);
      setFormData({
        role: horaire.role,
        heureDebut: horaire.heureDebut,
        heureFin: horaire.heureFin,
        joursActifs: horaire.joursActifs,
        actif: horaire.actif
      });
    } else {
      setEditingId(null);
      setFormData({
        role: '',
        heureDebut: '08:00',
        heureFin: '18:00',
        joursActifs: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
        actif: true
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.role) {
      alert('⚠️ Veuillez sélectionner un rôle');
      return;
    }

    if (formData.joursActifs.length === 0) {
      alert('⚠️ Veuillez sélectionner au moins un jour');
      return;
    }

    if (formData.heureDebut >= formData.heureFin) {
      alert('⚠️ L\'heure de fin doit être après l\'heure de début');
      return;
    }

    if (editingId) {
      setHoraires(horaires.map(h => 
        h.id === editingId ? { ...formData, id: editingId } : h
      ));
      alert('✅ Horaires mis à jour avec succès');
    } else {
      const newHoraire = {
        ...formData,
        id: Date.now()
      };
      setHoraires([...horaires, newHoraire]);
      alert('✅ Horaires ajoutés avec succès');
    }

    closeModal();
  };

  const toggleActif = (id) => {
    setHoraires(horaires.map(h =>
      h.id === id ? { ...h, actif: !h.actif } : h
    ));
  };

  const deleteHoraire = (id) => {
    if (confirm('❓ Voulez-vous vraiment supprimer ces horaires ?')) {
      setHoraires(horaires.filter(h => h.id !== id));
      alert('✅ Horaires supprimés');
    }
  };

  return (
    <div className="horaires-acces">
      <div className="page-header">
        <div>
          <h1>⏰ Horaires d'Accès</h1>
          <p>Gérer les plages horaires autorisées par rôle</p>
        </div>
        <button className="btn-add" onClick={() => openModal()}>
          ➕ Ajouter des horaires
        </button>
      </div>

      <div className="info-banner">
        <div className="info-icon">ℹ️</div>
        <div>
          <h3>Contrôle d'accès temporel</h3>
          <p>Définissez les horaires autorisés pour chaque rôle. Les utilisateurs ne pourront se connecter que pendant les plages horaires configurées.</p>
        </div>
      </div>

      <div className="horaires-grid">
        {horaires.length === 0 ? (
          <div className="empty-state">
            <p>Aucun horaire configuré</p>
            <p className="text-muted">Ajoutez des plages horaires pour contrôler l'accès</p>
          </div>
        ) : (
          horaires.map(horaire => (
            <div key={horaire.id} className={`horaire-card ${!horaire.actif ? 'inactive' : ''}`}>
              <div className="horaire-header">
                <div className="role-badge">{horaire.role}</div>
                <div className="horaire-status">
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={horaire.actif}
                      onChange={() => toggleActif(horaire.id)}
                    />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>

              <div className="horaire-time">
                <div className="time-range">
                  <span className="time-icon">🕐</span>
                  <span className="time-text">{horaire.heureDebut} - {horaire.heureFin}</span>
                </div>
                <div className="time-duration">
                  {parseInt(horaire.heureFin.split(':')[0]) - parseInt(horaire.heureDebut.split(':')[0])} heures
                </div>
              </div>

              <div className="horaire-jours">
                <div className="jours-label">Jours autorisés :</div>
                <div className="jours-list">
                  {joursOptions.map(jour => (
                    <span
                      key={jour.id}
                      className={`jour-badge ${horaire.joursActifs.includes(jour.id) ? 'active' : 'inactive'}`}
                    >
                      {jour.label.substring(0, 3)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="horaire-actions">
                <button className="btn-edit" onClick={() => openModal(horaire)}>
                  ✏️ Modifier
                </button>
                <button className="btn-delete" onClick={() => deleteHoraire(horaire.id)}>
                  🗑️ Supprimer
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? '✏️ Modifier les horaires' : '➕ Ajouter des horaires'}</h2>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Rôle</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Sélectionner un rôle</option>
                  {roles.map(role => (
                    <option key={role.id} value={role.nom}>{role.nom}</option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Heure de début</label>
                  <input
                    type="time"
                    name="heureDebut"
                    value={formData.heureDebut}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Heure de fin</label>
                  <input
                    type="time"
                    name="heureFin"
                    value={formData.heureFin}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Jours autorisés</label>
                <div className="jours-selector">
                  {joursOptions.map(jour => (
                    <label key={jour.id} className="jour-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.joursActifs.includes(jour.id)}
                        onChange={() => handleJourToggle(jour.id)}
                      />
                      <span className="jour-label">{jour.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="actif"
                    checked={formData.actif}
                    onChange={handleInputChange}
                  />
                  <span>Activer immédiatement</span>
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={closeModal}>
                  Annuler
                </button>
                <button type="submit" className="btn-submit">
                  {editingId ? 'Mettre à jour' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default HorairesAcces;
