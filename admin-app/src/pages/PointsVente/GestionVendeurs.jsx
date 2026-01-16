import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { listPOSUsers, getPOSList, listAllUsers } from '../../services/api';
import CustomDialog from '../../components/CustomDialog/CustomDialog';
import '../Clients/ValidationInscriptions.css';

function GestionVendeurs() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [dialog, setDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    onConfirm: null,
    showCancel: false
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pointVente, setPointVente] = useState(null);
  const [vendeurs, setVendeurs] = useState([]);
  const [tousUtilisateurs, setTousUtilisateurs] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      console.log('📍 Chargement des données du point de vente...');
      
      // Charger les informations du point de vente
      const posList = await getPOSList(1, 100);
      const pos = posList.find(p => p.id === parseInt(id));
      
      if (pos) {
        setPointVente({
          id: pos.id,
          nom: pos.pos_business_name || pos.name || `POS ${pos.id}`,
          adresse: pos.address || 'Non spécifiée'
        });
        console.log('✅ Point de vente trouvé:', pos);
      }
      
      // Charger les vendeurs du point de vente
      const vendeursList = await listPOSUsers(id);
      console.log('👥 Vendeurs du POS:', vendeursList);
      
      // Mapper les données des vendeurs
      const formattedVendeurs = Array.isArray(vendeursList) ? vendeursList.map(v => ({
        id: v.id,
        nom: `${v.first_name || ''} ${v.last_name || ''}`.trim() || v.username,
        email: v.email || 'Non spécifié',
        telephone: v.phone || 'Non spécifié',
        role: v.role || 'vendeur',
        statut: v.is_active ? 'actif' : 'inactif',
        caisseOuverte: false,
        soldeActuel: 0,
        dateAffectation: v.created_at || new Date().toISOString()
      })) : [];
      
      setVendeurs(formattedVendeurs);
      
      // Charger la liste de tous les utilisateurs disponibles
      const allUsers = await listAllUsers(1, 100);
      console.log('👥 Tous les utilisateurs:', allUsers);
      
      const formattedUsers = Array.isArray(allUsers) ? allUsers.map(u => ({
        id: u.id,
        nom: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username,
        email: u.email || 'Non spécifié',
        username: u.username
      })) : [];
      
      setTousUtilisateurs(formattedUsers);
      console.log('✅ Données chargées:', { vendeurs: formattedVendeurs, utilisateurs: formattedUsers });
      
    } catch (err) {
      console.error('❌ Erreur lors du chargement:', err);
      setError(err.message || 'Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showDialog = (title, message, type = 'info', onConfirm = null, showCancel = false) => {
    setDialog({ isOpen: true, title, message, type, onConfirm, showCancel });
  };

  const closeDialog = () => {
    setDialog({ ...dialog, isOpen: false });
  };

  const handleAjouterVendeur = (userId) => {
    const user = tousUtilisateurs.find(u => u.id === parseInt(userId));
    if (user) {
      const newVendeur = {
        id: Date.now(),
        nom: user.nom,
        email: user.email,
        telephone: '+224 622 00 00 00',
        role: 'vendeur',
        statut: 'actif',
        caisseOuverte: false,
        soldeActuel: 0,
        dateAffectation: new Date().toISOString()
      };
      setVendeurs([...vendeurs, newVendeur]);
      setShowAddModal(false);
      showDialog('Succès', 'Vendeur affecté au point de vente', 'success');
    }
  };

  const handleRetirerVendeur = (vendeurId) => {
    showDialog(
      'Retirer le vendeur',
      'Êtes-vous sûr de vouloir retirer ce vendeur du point de vente ?',
      'warning',
      () => {
        setVendeurs(vendeurs.filter(v => v.id !== vendeurId));
        showDialog('Succès', 'Vendeur retiré du point de vente', 'success');
      },
      true
    );
  };

  return (
    <div className="validation-inscriptions">
      <div className="page-header">
        <div>
          <h1>👥 Gestion des Vendeurs</h1>
          {pointVente && <p>{pointVente.nom} - {pointVente.adresse}</p>}
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
          <button onClick={() => navigate('/points-vente')} className="btn-cancel">
            ← Retour
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-add">
            ➕ Affecter un vendeur
          </button>
        </div>
      </div>

      {/* Afficher les erreurs */}
      {error && (
        <div className="alert alert-error" style={{ marginBottom: '20px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Afficher le chargement */}
      {loading ? (
        <div className="loading-state" style={{ textAlign: 'center', padding: '40px' }}>
          <p>⏳ Chargement des vendeurs...</p>
        </div>
      ) : (
        <div className="inscriptions-list">
          {vendeurs.length === 0 ? (
            <div className="empty-state" style={{ textAlign: 'center', padding: '40px' }}>
              <p>📭 Aucun vendeur trouvé</p>
              <p style={{ fontSize: '0.9em', color: '#999', marginTop: '10px' }}>
                Cliquez sur "Affecter un vendeur" pour en ajouter
              </p>
            </div>
          ) : (
            vendeurs.map(vendeur => (
              <div key={vendeur.id} className="inscription-card">
                <div className="inscription-header">
                  <div className="client-info">
                    <h3>{vendeur.nom}</h3>
                    <p>{vendeur.email}</p>
                    <p className="phone">{vendeur.telephone}</p>
                  </div>
                  <div className="statut-badge">
                    <span className={`badge ${vendeur.role === 'responsable' ? 'warning' : 'info'}`}>
                      {vendeur.role === 'responsable' ? '⭐ Responsable' : '👤 Vendeur'}
                    </span>
                  </div>
                </div>

                <div className="inscription-details">
                  <div className="detail-row">
                    <span className="label">📅 Affectation :</span>
                    <span className="value">
                      {new Date(vendeur.dateAffectation).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="label">💰 Caisse :</span>
                    <span className="value">
                      {vendeur.caisseOuverte ? (
                        <span style={{ color: 'var(--warning)' }}>
                          ✅ Ouverte - {vendeur.soldeActuel.toLocaleString()} GNF
                        </span>
                      ) : (
                        <span style={{ color: 'var(--gray-500)' }}>
                          🔒 Fermée
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="label">📊 Statut :</span>
                    <span className="value">
                      <span style={{ color: vendeur.statut === 'actif' ? 'var(--success)' : 'var(--error)' }}>
                        {vendeur.statut === 'actif' ? '✅ Actif' : '❌ Inactif'}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="inscription-actions">
                  {vendeur.role !== 'responsable' && (
                    <button
                      className="btn-view"
                      style={{ background: 'var(--error)' }}
                      onClick={() => handleRetirerVendeur(vendeur.id)}
                    >
                      ❌ Retirer du point de vente
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal Ajouter Vendeur */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>➕ Affecter un vendeur</h2>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>×</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Sélectionner un utilisateur</label>
                <select
                  id="user-select"
                  className="commentaire-input"
                  style={{ height: 'auto', padding: 'var(--spacing-md)' }}
                  defaultValue=""
                >
                  <option value="">Choisir un utilisateur...</option>
                  {tousUtilisateurs.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.nom} - {user.email}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowAddModal(false)}>
                Annuler
              </button>
              <button
                className="btn-submit"
                onClick={() => {
                  const select = document.getElementById('user-select');
                  if (select.value) {
                    handleAjouterVendeur(select.value);
                  } else {
                    showDialog('Attention', 'Veuillez sélectionner un utilisateur', 'warning');
                  }
                }}
              >
                ✅ Affecter
              </button>
            </div>
          </div>
        </div>
      )}

      <CustomDialog
        isOpen={dialog.isOpen}
        onClose={closeDialog}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
        onConfirm={dialog.onConfirm}
        showCancel={dialog.showCancel}
      />
    </div>
  );
}

export default GestionVendeurs;
