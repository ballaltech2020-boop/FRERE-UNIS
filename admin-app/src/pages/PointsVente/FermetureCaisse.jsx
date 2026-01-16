import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CustomDialog from '../../components/CustomDialog/CustomDialog';
import './FermetureCaisse.css';

function FermetureCaisse() {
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

  const showDialog = (title, message, type = 'info', onConfirm = null, showCancel = false) => {
    setDialog({ isOpen: true, title, message, type, onConfirm, showCancel });
  };

  const closeDialog = () => {
    setDialog({ ...dialog, isOpen: false });
  };

  const [pointVente] = useState({
    id: 1,
    nom: 'Point de Vente Central',
    adresse: 'Kaloum, Conakry'
  });

  const [caisses, setCaisses] = useState([
    {
      id: 1,
      vendeur: 'DIALLO Mamadou',
      role: 'responsable',
      dateOuverture: '2026-01-11T08:00:00',
      soldeDeclare: 450000,
      detailPaiements: {
        especes: 250000,
        mobile: 150000,
        carte: 50000
      },
      statut: 'ouverte'
    },
    {
      id: 2,
      vendeur: 'CAMARA Fatoumata',
      role: 'vendeur',
      dateOuverture: '2026-01-11T08:00:00',
      soldeDeclare: 320000,
      detailPaiements: {
        especes: 200000,
        mobile: 100000,
        carte: 20000
      },
      statut: 'en_attente_validation',
      soldeReel: 315000,
      ecart: -5000,
      noteEcart: 'Différence sur espèces'
    },
    {
      id: 3,
      vendeur: 'SYLLA Ibrahim',
      role: 'vendeur',
      dateOuverture: '2026-01-10T08:00:00',
      dateFermeture: '2026-01-10T18:00:00',
      soldeDeclare: 280000,
      soldeReel: 280000,
      ecart: 0,
      statut: 'validee'
    }
  ]);

  const [showValidationModal, setShowValidationModal] = useState(false);
  const [selectedCaisse, setSelectedCaisse] = useState(null);
  const [soldeReel, setSoldeReel] = useState('');
  const [noteResponsable, setNoteResponsable] = useState('');

  const openValidationModal = (caisse) => {
    setSelectedCaisse(caisse);
    setSoldeReel(caisse.soldeReel || '');
    setNoteResponsable(caisse.noteEcart || '');
    setShowValidationModal(true);
  };

  const closeValidationModal = () => {
    setShowValidationModal(false);
    setSelectedCaisse(null);
    setSoldeReel('');
    setNoteResponsable('');
  };

  const calculateEcart = () => {
    if (!soldeReel || !selectedCaisse) return 0;
    return parseInt(soldeReel) - selectedCaisse.soldeDeclare;
  };

  const handleValiderFermeture = () => {
    if (!soldeReel) {
      showDialog('Attention', 'Veuillez saisir le solde réel compté', 'warning');
      return;
    }

    const ecart = calculateEcart();
    
    if (ecart !== 0 && !noteResponsable.trim()) {
      showDialog('Attention', 'Veuillez indiquer une note explicative pour l\'écart constaté', 'warning');
      return;
    }

    showDialog(
      'Confirmer la validation',
      `Valider la fermeture de caisse avec ${ecart === 0 ? 'aucun écart' : `un écart de ${ecart.toLocaleString()} GNF`} ?`,
      ecart === 0 ? 'success' : 'warning',
      () => {
        const updatedCaisses = caisses.map(c => {
          if (c.id === selectedCaisse.id) {
            return {
              ...c,
              statut: 'validee',
              soldeReel: parseInt(soldeReel),
              ecart: ecart,
              noteEcart: noteResponsable,
              dateFermeture: new Date().toISOString(),
              responsableValidation: 'Admin'
            };
          }
          return c;
        });
        setCaisses(updatedCaisses);
        closeValidationModal();
        showDialog('Succès', 'Fermeture de caisse validée', 'success');
      },
      true
    );
  };

  const getStatutBadge = (statut) => {
    const badges = {
      ouverte: { label: '💵 Ouverte', class: 'success' },
      en_attente_validation: { label: '⏳ En attente validation', class: 'warning' },
      validee: { label: '✅ Validée', class: 'info' }
    };
    return badges[statut] || badges.ouverte;
  };

  return (
    <div className="fermeture-caisse-page">
      <div className="page-header">
        <div>
          <h1>💰 Gestion des Caisses</h1>
          <p>{pointVente.nom} - {pointVente.adresse}</p>
        </div>
        <button onClick={() => navigate('/points-vente')} className="btn-cancel">
          ← Retour
        </button>
      </div>

      <div className="caisses-list">
        {caisses.map(caisse => {
          const statutBadge = getStatutBadge(caisse.statut);
          const hasEcart = caisse.ecart !== undefined && caisse.ecart !== 0;

          return (
            <div key={caisse.id} className={`caisse-card ${caisse.statut}`}>
              <div className="caisse-header">
                <div>
                  <h3>👤 {caisse.vendeur}</h3>
                  <span className="role-badge">{caisse.role === 'responsable' ? '⭐ Responsable' : '👤 Vendeur'}</span>
                </div>
                <span className={`statut-badge ${statutBadge.class}`}>
                  {statutBadge.label}
                </span>
              </div>

              <div className="caisse-details">
                <div className="detail-section">
                  <h4>📅 Période</h4>
                  <div className="detail-row">
                    <span className="label">Ouverture:</span>
                    <span className="value">
                      {new Date(caisse.dateOuverture).toLocaleString('fr-FR')}
                    </span>
                  </div>
                  {caisse.dateFermeture && (
                    <div className="detail-row">
                      <span className="label">Fermeture:</span>
                      <span className="value">
                        {new Date(caisse.dateFermeture).toLocaleString('fr-FR')}
                      </span>
                    </div>
                  )}
                </div>

                <div className="detail-section">
                  <h4>💵 Détail des encaissements</h4>
                  <div className="paiements-grid">
                    <div className="paiement-item">
                      <span className="icon">💵</span>
                      <span className="label">Espèces</span>
                      <span className="value">{caisse.detailPaiements.especes.toLocaleString()} GNF</span>
                    </div>
                    <div className="paiement-item">
                      <span className="icon">📱</span>
                      <span className="label">Mobile Money</span>
                      <span className="value">{caisse.detailPaiements.mobile.toLocaleString()} GNF</span>
                    </div>
                    <div className="paiement-item">
                      <span className="icon">💳</span>
                      <span className="label">Carte bancaire</span>
                      <span className="value">{caisse.detailPaiements.carte.toLocaleString()} GNF</span>
                    </div>
                  </div>
                  <div className="total-row">
                    <span className="label">Total déclaré:</span>
                    <span className="value">{caisse.soldeDeclare.toLocaleString()} GNF</span>
                  </div>
                </div>

                {caisse.statut === 'validee' && (
                  <div className="detail-section">
                    <h4>✅ Validation</h4>
                    <div className="detail-row">
                      <span className="label">Solde réel compté:</span>
                      <span className="value">{caisse.soldeReel.toLocaleString()} GNF</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Écart:</span>
                      <span className={`value ${hasEcart ? 'ecart' : 'ok'}`}>
                        {hasEcart ? (
                          <span style={{ color: caisse.ecart > 0 ? 'var(--success)' : 'var(--error)' }}>
                            {caisse.ecart > 0 ? '+' : ''}{caisse.ecart.toLocaleString()} GNF
                          </span>
                        ) : (
                          '✅ Aucun écart'
                        )}
                      </span>
                    </div>
                    {hasEcart && caisse.noteEcart && (
                      <div className="note-ecart">
                        <strong>📝 Note:</strong> {caisse.noteEcart}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {caisse.statut === 'en_attente_validation' && (
                <div className="caisse-actions">
                  <button
                    className="btn-validate"
                    onClick={() => openValidationModal(caisse)}
                  >
                    ✅ Valider la fermeture
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal Validation Fermeture */}
      {showValidationModal && selectedCaisse && (
        <div className="modal-overlay" onClick={closeValidationModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>✅ Validation de fermeture de caisse</h2>
              <button className="modal-close" onClick={closeValidationModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="validation-info">
                <h3>Vendeur: {selectedCaisse.vendeur}</h3>
                <p>Date: {new Date(selectedCaisse.dateOuverture).toLocaleDateString('fr-FR')}</p>
              </div>

              <div className="form-section">
                <div className="recap-solde">
                  <div className="recap-item">
                    <span className="label">💰 Solde déclaré par le vendeur</span>
                    <span className="value">{selectedCaisse.soldeDeclare.toLocaleString()} GNF</span>
                  </div>
                </div>

                <div className="form-group">
                  <label>💵 Solde réel compté (Responsable)</label>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="Saisir le montant réellement compté..."
                    value={soldeReel}
                    onChange={(e) => setSoldeReel(e.target.value)}
                    autoFocus
                  />
                </div>

                {soldeReel && (
                  <div className={`ecart-display ${calculateEcart() === 0 ? 'ok' : 'warning'}`}>
                    <h4>📊 Écart constaté</h4>
                    <div className="ecart-value">
                      {calculateEcart() === 0 ? (
                        <span style={{ color: 'var(--success)' }}>✅ Aucun écart</span>
                      ) : (
                        <span style={{ color: calculateEcart() > 0 ? 'var(--success)' : 'var(--error)' }}>
                          {calculateEcart() > 0 ? '+' : ''}{calculateEcart().toLocaleString()} GNF
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {soldeReel && calculateEcart() !== 0 && (
                  <div className="form-group">
                    <label>📝 Note explicative de l'écart (Obligatoire)</label>
                    <textarea
                      className="textarea-field"
                      placeholder="Expliquer la raison de l'écart constaté..."
                      value={noteResponsable}
                      onChange={(e) => setNoteResponsable(e.target.value)}
                      rows="4"
                    ></textarea>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeValidationModal}>
                Annuler
              </button>
              <button
                className="btn-submit"
                onClick={handleValiderFermeture}
              >
                ✅ Valider la fermeture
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

export default FermetureCaisse;
