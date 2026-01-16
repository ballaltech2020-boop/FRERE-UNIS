import { useState, useEffect, useCallback } from 'react';
import { listClientApprovals, reviewClientApproval } from '../../services/api';
import CustomDialog from '../../components/CustomDialog/CustomDialog';
import ImageCropper from '../../components/ImageCropper/ImageCropper';
import './ValidationInscriptions.css';

function ValidationInscriptions() {
  const [dialog, setDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    onConfirm: null,
    showCancel: false
  });

  const showDialog = (title, message, type = 'info', onConfirm = null, showCancel = false) => {
    setDialog({
      isOpen: true,
      title,
      message,
      type,
      onConfirm,
      showCancel
    });
  };

  const closeDialog = () => {
    setDialog({ ...dialog, isOpen: false });
  };

  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filtreStatut, setFiltreStatut] = useState('pending');
  const [selectedInscription, setSelectedInscription] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [documentType, setDocumentType] = useState('');
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const [commentaire, setCommentaire] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);
  const [cropDocumentType, setCropDocumentType] = useState('');
  const [showImageViewModal, setShowImageViewModal] = useState(false);
  const [viewImageUrl, setViewImageUrl] = useState('');

  const documentsLabels = {
    face_photo: 'Photo du visage',
    id_photo_recto: 'Pièce d\'identité (avant)',
    id_photo_verso: 'Pièce d\'identité (arrière)',
    badge_photo: 'Badge d\'entreprise',
    magnetic_card_photo: 'Carte magnétique'
  };

  // Load approvals from API
  const loadApprovals = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await listClientApprovals();
      
      if (response && Array.isArray(response)) {
        const transformed = response.map(approval => {
          console.log('Approval data:', approval);
          return {
            id: approval.id,
            nom: approval.last_name || '',
            prenom: approval.first_name || '',
            email: approval.email || '',
            telephone: approval.phone || '',
            entreprise: approval.company || '',
            matricule: approval.employee_id || '',
            heritier: {
              nom: '',
              telephone: '',
              adresse: ''
            },
            documents: {
              face_photo: approval.face_photo ? `http://78.47.72.137:8030/${approval.face_photo}` : null,
              id_photo_recto: approval.id_photo_recto ? `http://78.47.72.137:8030/${approval.id_photo_recto}` : null,
              id_photo_verso: approval.id_photo_verso ? `http://78.47.72.137:8030/${approval.id_photo_verso}` : null,
              badge_photo: approval.badge_photo ? `http://78.47.72.137:8030/${approval.badge_photo}` : null,
              magnetic_card_photo: approval.magnetic_card_photo ? `http://78.47.72.137:8030/${approval.magnetic_card_photo}` : null
            },
            statut: approval.status === 'pending' ? 'pending' : approval.status,
            dateInscription: approval.submitted_at || new Date().toISOString(),
            approvalId: approval.id
          };
        });
        
        console.log('Transformed approvals:', transformed);
        setApprovals(transformed);
      }
    } catch (err) {
      console.error('Error loading approvals:', err);
      setError(err.message || 'Erreur lors du chargement des inscriptions');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load approvals on component mount
  useEffect(() => {
    loadApprovals();
  }, [loadApprovals]);

  const openModal = (inscription) => {
    setSelectedInscription(inscription);
    setCommentaire('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedInscription(null);
    setCommentaire('');
  };

  const openDocumentModal = (type) => {
    setDocumentType(type);
    setShowDocumentModal(true);
  };

  const closeDocumentModal = () => {
    setShowDocumentModal(false);
    setDocumentType('');
    setSelectedDocument(null);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedDocument(file);
    }
  };

  const handleUploadDocument = () => {
    if (!selectedDocument) {
      showDialog('Attention', 'Veuillez sélectionner un fichier', 'warning');
      return;
    }

    setUploadingDocument(true);
    
    // TODO: Upload to server
    setTimeout(() => {
      const updatedApprovals = approvals.map(app => {
        if (app.id === selectedInscription.id) {
          return {
            ...app,
            documents: {
              ...app.documents,
              [documentType]: URL.createObjectURL(selectedDocument)
            }
          };
        }
        return app;
      });

      setApprovals(updatedApprovals);
      setSelectedInscription({
        ...selectedInscription,
        documents: {
          ...selectedInscription.documents,
          [documentType]: URL.createObjectURL(selectedDocument)
        }
      });

      setUploadingDocument(false);
      showDialog('Succès', 'Document ajouté avec succès', 'success');
      closeDocumentModal();
    }, 1000);
  };

  // Fonction pour ouvrir le modal de crop
  const openCropModal = (documentKey) => {
    const imageUrl = selectedInscription.documents[documentKey];
    if (imageUrl) {
      setImageToCrop(imageUrl);
      setCropDocumentType(documentKey);
      setShowCropModal(true);
    }
  };

  // Fonction pour fermer le modal de crop
  const closeCropModal = () => {
    setShowCropModal(false);
    setImageToCrop(null);
    setCropDocumentType('');
  };

  // Fonction appelée après le crop
  const handleCropComplete = (croppedFile) => {
    // Mettre à jour le document avec l'image rognée
    const croppedUrl = URL.createObjectURL(croppedFile);
    
    const updatedApprovals = approvals.map(app => {
      if (app.id === selectedInscription.id) {
        return {
          ...app,
          documents: {
            ...app.documents,
            [cropDocumentType]: croppedUrl
          }
        };
      }
      return app;
    });

    setApprovals(updatedApprovals);
    setSelectedInscription({
      ...selectedInscription,
      documents: {
        ...selectedInscription.documents,
        [cropDocumentType]: croppedUrl
      }
    });

    showDialog('Succès', 'Image rognée avec succès', 'success');
    closeCropModal();
  };

  // Fonction pour voir l'image en grand
  const openImageViewModal = (imageUrl) => {
    setViewImageUrl(imageUrl);
    setShowImageViewModal(true);
  };

  // Fonction pour fermer le modal de visualisation
  const closeImageViewModal = () => {
    setShowImageViewModal(false);
    setViewImageUrl('');
  };

  const handleDemanderDocument = (type) => {
    showDialog(
      'Demander un document',
      `Demander au client de fournir : ${documentsLabels[type]} ?`,
      'question',
      () => {
        // TODO: Send notification to client
        showDialog('Succès', `Demande envoyée au client pour : ${documentsLabels[type]}`, 'success');
      },
      true
    );
  };

  const handleApprouver = async () => {
    try {
      await reviewClientApproval(selectedInscription.approvalId, {
        status: 'approved',
        notes: commentaire
      });
      
      showDialog('Succès', 'Inscription approuvée avec succès!', 'success');
      closeModal();
      // Reload approvals list
      loadApprovals();
    } catch (err) {
      showDialog('Erreur', err.message || 'Erreur lors de l\'approbation', 'error');
    }
  };

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      showDialog('Attention', 'Veuillez indiquer la raison du rejet', 'warning');
      return;
    }
  };

  const handleRejeter = () => {
    setShowRejectModal(true);
  };

  const cancelReject = () => {
    setShowRejectModal(false);
    setRejectReason('');
  };

  const approvalsFiltrees = approvals.filter(app => 
    filtreStatut === 'tous' || app.statut === filtreStatut
  );

  const getStatutBadge = (statut) => {
    const badges = {
      pending: { label: '⏳ En attente', class: 'warning' },
      approved: { label: '✅ Approuvé', class: 'success' },
      rejected: { label: '❌ Rejeté', class: 'error' }
    };
    return badges[statut] || badges.pending;
  };

  const countDocumentsManquants = (documents) => {
    let count = 0;
    if (!documents.photoVisage) count++;
    if (!documents.badge) count++;
    if (!documents.pieceIdentite) count++;
    return count;
  };

  return (
    <div className="validation-inscriptions">
      <div className="page-header">
        <div>
          <h1>✅ Validation des Inscriptions</h1>
          <p>Vérifier et approuver les demandes d'inscription des clients partenaires</p>
        </div>
      </div>

      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-icon warning">⏳</div>
          <div className="stat-info">
            <p className="stat-label">En attente</p>
            <h3 className="stat-value">
              {approvals.filter(i => i.statut === 'pending').length}
            </h3>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon success">✅</div>
          <div className="stat-info">
            <p className="stat-label">Approuvés</p>
            <h3 className="stat-value">
              {approvals.filter(i => i.statut === 'approved').length}
            </h3>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon error">❌</div>
          <div className="stat-info">
            <p className="stat-label">Rejetés</p>
            <h3 className="stat-value">
              {approvals.filter(i => i.statut === 'rejected').length}
            </h3>
          </div>
        </div>
      </div>

      <div className="filters-bar">
        <div className="filter-group">
          <label>Filtrer par statut :</label>
          <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
            <option value="pending">En attente</option>
            <option value="approved">Approuvés</option>
            <option value="rejected">Rejetés</option>
            <option value="tous">Tous</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Chargement des inscriptions...</p>
        </div>
      )}

      {error && (
        <div className="error-state">
          <p>Erreur : {error}</p>
          <button onClick={loadApprovals} className="btn-retry">Réessayer</button>
        </div>
      )}

      {!loading && !error && (
        <div className="inscriptions-list">
          {approvalsFiltrees.length === 0 ? (
            <div className="empty-state">
              <p>Aucune inscription à valider</p>
            </div>
          ) : (
            approvalsFiltrees.map(inscription => {
              const docsManquants = countDocumentsManquants(inscription.documents);
              const statutBadge = getStatutBadge(inscription.statut);

              return (
                <div key={inscription.id} className="inscription-card">
                  <div className="inscription-header">
                    <div className="client-info">
                      <h3>{inscription.prenom} {inscription.nom}</h3>
                      <p>{inscription.email}</p>
                      <p className="phone">{inscription.telephone}</p>
                    </div>
                    <div className="statut-badge">
                      <span className={`badge ${statutBadge.class}`}>
                        {statutBadge.label}
                      </span>
                    </div>
                  </div>

                  <div className="inscription-details">
                    <div className="detail-row">
                      <span className="label">🏢 Entreprise :</span>
                      <span className="value">{inscription.entreprise || '-'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">🔢 Matricule :</span>
                      <span className="value">{inscription.matricule || '-'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">📅 Date d'inscription :</span>
                      <span className="value">
                      {new Date(inscription.dateInscription).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>

                <div className="documents-status">
                  <h4>📄 Documents :</h4>
                  <div className="docs-grid">
                    {Object.entries(documentsLabels).map(([key, label]) => (
                      <div
                        key={key}
                        className={`doc-item ${inscription.documents[key] ? 'present' : 'missing'}`}
                      >
                        <span className="doc-icon">
                          {inscription.documents[key] ? '✅' : '❌'}
                        </span>
                        <span className="doc-label">{label}</span>
                        {key !== 'carteMagnetique' && !inscription.documents[key] && (
                          <span className="required-badge">Requis</span>
                        )}
                      </div>
                    ))}
                  </div>
                  {docsManquants > 0 && (
                    <div className="warning-banner">
                      ⚠️ {docsManquants} document{docsManquants > 1 ? 's' : ''} manquant{docsManquants > 1 ? 's' : ''}
                    </div>
                  )}
                </div>

                <div className="inscription-actions">
                  <button
                    className="btn-view"
                    onClick={() => openModal(inscription)}
                  >
                    👁️ Examiner
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
      )}

      {/* Modal de validation */}
      {showModal && selectedInscription && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📋 Examen de l'inscription</h2>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="section">
                <h3>👤 Informations personnelles</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Nom complet</label>
                    <p>{selectedInscription.prenom} {selectedInscription.nom}</p>
                  </div>
                  <div className="info-item">
                    <label>Email</label>
                    <p>{selectedInscription.email}</p>
                  </div>
                  <div className="info-item">
                    <label>Téléphone</label>
                    <p>{selectedInscription.telephone}</p>
                  </div>
                  <div className="info-item">
                    <label>Entreprise</label>
                    <p>{selectedInscription.entreprise}</p>
                  </div>
                  <div className="info-item">
                    <label>Matricule</label>
                    <p>{selectedInscription.matricule}</p>
                  </div>
                </div>
              </div>

              <div className="section">
                <h3>👨‍👩‍👧 Héritier (Contact d'urgence)</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Nom de l'héritier</label>
                    <p>{selectedInscription.heritier.nom}</p>
                  </div>
                  <div className="info-item">
                    <label>Téléphone</label>
                    <p>{selectedInscription.heritier.telephone}</p>
                  </div>
                  <div className="info-item full-width">
                    <label>Adresse</label>
                    <p>{selectedInscription.heritier.adresse}</p>
                  </div>
                </div>
              </div>

              <div className="section">
                <h3>📄 Documents fournis</h3>
                <div className="documents-grid">
                  {Object.entries(documentsLabels).map(([key, label]) => (
                    <div key={key} className="document-card">
                      <div className="document-header">
                        <h4>{label}</h4>
                        {key !== 'magnetic_card_photo' && (
                          <span className="required-tag">Requis</span>
                        )}
                      </div>
                      
                      {selectedInscription.documents[key] ? (
                        <div className="document-preview">
                          {console.log(`Document ${key}:`, selectedInscription.documents[key])}
                          <img
                            src={selectedInscription.documents[key]}
                            alt={label}
                            className="preview-image"
                            onClick={() => openImageViewModal(selectedInscription.documents[key])}
                            onError={(e) => console.error(`Image failed to load: ${selectedInscription.documents[key]}`, e)}
                            onLoad={() => console.log(`Image loaded successfully: ${selectedInscription.documents[key]}`)}
                          />
                          <div className="document-actions-small">
                            <button
                              className="btn-view-full"
                              onClick={() => openImageViewModal(selectedInscription.documents[key])}
                              title="Voir en grand"
                            >
                              🔍 Voir
                            </button>
                            <button
                              className="btn-crop"
                              onClick={() => openCropModal(key)}
                              title="Rogner l'image"
                            >
                              ✂️ Rogner
                            </button>
                            <button
                              className="btn-replace"
                              onClick={() => openDocumentModal(key)}
                              title="Remplacer le document"
                            >
                              🔄 Remplacer
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="document-missing">
                          <p className="missing-text">❌ Non fourni</p>
                          <div className="missing-actions">
                            <button
                              className="btn-upload"
                              onClick={() => openDocumentModal(key)}
                            >
                              📤 Ajouter
                            </button>
                            <button
                              className="btn-request"
                              onClick={() => handleDemanderDocument(key)}
                            >
                              📧 Demander
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="section">
                <h3>💬 Commentaire</h3>
                <textarea
                  className="commentaire-input"
                  placeholder="Ajouter un commentaire (obligatoire en cas de rejet)..."
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  rows="4"
                ></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>
                Fermer
              </button>
              <button
                className="btn-reject"
                onClick={handleRejeter}
                disabled={selectedInscription.statut !== 'en_attente'}
              >
                ❌ Rejeter
              </button>
              <button
                className="btn-approve"
                onClick={handleApprouver}
                disabled={selectedInscription.statut !== 'en_attente'}
              >
                ✅ Approuver
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal d'upload de document */}
      {showDocumentModal && (
        <div className="modal-overlay" onClick={closeDocumentModal}>
          <div className="modal-content small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📤 {documentsLabels[documentType]}</h2>
              <button className="modal-close" onClick={closeDocumentModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="upload-section">
                <p className="upload-instruction">
                  Sélectionnez le fichier à ajouter pour le client
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="file-input"
                />
                {selectedDocument && (
                  <div className="file-selected">
                    ✅ Fichier sélectionné : {selectedDocument.name}
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeDocumentModal}>
                Annuler
              </button>
              <button
                className="btn-submit"
                onClick={handleUploadDocument}
                disabled={!selectedDocument || uploadingDocument}
              >
                {uploadingDocument ? '⏳ Envoi...' : '📤 Ajouter le document'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de rejet avec raison */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={cancelReject}>
          <div className="modal-content small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>❌ Rejeter l'inscription</h2>
              <button className="modal-close" onClick={cancelReject}>×</button>
            </div>

            <div className="modal-body">
              <div className="reject-warning">
                <div className="warning-icon">⚠️</div>
                <p>Vous êtes sur le point de rejeter cette inscription.</p>
                <p className="warning-text">Veuillez indiquer la raison du rejet :</p>
              </div>

              <div className="form-group">
                <textarea
                  className="reject-textarea"
                  placeholder="Ex: Documents non conformes, informations incomplètes, photo illisible..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows="5"
                  autoFocus
                ></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={cancelReject}>
                Annuler
              </button>
              <button
                className="btn-reject"
                onClick={confirmReject}
                disabled={!rejectReason.trim()}
              >
                ❌ Confirmer le rejet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de crop d'image */}
      {showCropModal && imageToCrop && (
        <div className="modal-overlay" onClick={closeCropModal}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>✂️ Rogner l'image - {documentsLabels[cropDocumentType]}</h2>
              <button className="modal-close" onClick={closeCropModal}>×</button>
            </div>

            <div className="modal-body" style={{ height: '600px', padding: 0 }}>
              <ImageCropper
                image={imageToCrop}
                onCropComplete={handleCropComplete}
                onCancel={closeCropModal}
              />
            </div>
          </div>
        </div>
      )}

      {/* Modal de visualisation d'image en grand */}
      {showImageViewModal && viewImageUrl && (
        <div className="modal-overlay" onClick={closeImageViewModal}>
          <div className="modal-content extra-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🔍 Visualisation du document</h2>
              <button className="modal-close" onClick={closeImageViewModal}>×</button>
            </div>

            <div className="modal-body" style={{ maxHeight: '80vh', overflow: 'auto', textAlign: 'center' }}>
              <img
                src={viewImageUrl}
                alt="Document en grand"
                style={{
                  maxWidth: '100%',
                  height: 'auto',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)'
                }}
              />
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeImageViewModal}>
                Fermer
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

export default ValidationInscriptions;
