import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerClientApproval } from '../services/api';
import ImageCropper from '../components/ImageCropper/ImageCropper';
import './Register.css';

function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showOptionalFields, setShowOptionalFields] = useState(false);
  const [formData, setFormData] = useState({
    type: 'partner_client',
    first_name: '',
    last_name: '',
    username: '',
    phone: '',
    email: '',
    id_type_id: 1,
    id_number: '',
    face_photo: null,
    id_photo_recto: null,
    id_photo_verso: null,
    // Champs optionnels
    employee_company: '',
    employee_id_number: '',
    company_address: '',
    badge_photo: null,
    magnetic_card_photo: null
  });

  const [previews, setPreviews] = useState({
    face_photo: null,
    id_photo_recto: null,
    id_photo_verso: null,
    badge_photo: null,
    magnetic_card_photo: null
  });

  const [cameraActive, setCameraActive] = useState({
    face_photo: false,
    id_photo_recto: false,
    id_photo_verso: false,
    badge_photo: false,
    magnetic_card_photo: false
  });

  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);
  const [cropPhotoType, setCropPhotoType] = useState('');

  const cameraRefs = {
    face_photo: useRef(null),
    id_photo_recto: useRef(null),
    id_photo_verso: useRef(null),
    badge_photo: useRef(null),
    magnetic_card_photo: useRef(null)
  };

  const videoRefs = {
    face_photo: useRef(null),
    id_photo_recto: useRef(null),
    id_photo_verso: useRef(null),
    badge_photo: useRef(null),
    magnetic_card_photo: useRef(null)
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const startCamera = async (photoType) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: photoType === 'face_photo' ? 'user' : 'environment' }
      });
      
      if (videoRefs[photoType].current) {
        videoRefs[photoType].current.srcObject = stream;
        setCameraActive(prev => ({ ...prev, [photoType]: true }));
      }
    } catch (err) {
      setError('Impossible d\'accéder à la caméra. Vérifiez les permissions.');
    }
  };

  const stopCamera = (photoType) => {
    if (videoRefs[photoType].current && videoRefs[photoType].current.srcObject) {
      videoRefs[photoType].current.srcObject.getTracks().forEach(track => track.stop());
      setCameraActive(prev => ({ ...prev, [photoType]: false }));
    }
  };

  const capturePhoto = (photoType) => {
    const video = videoRefs[photoType].current;
    const canvas = cameraRefs[photoType].current;

    if (canvas && video) {
      const ctx = canvas.getContext('2d');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);

      canvas.toBlob((blob) => {
        const file = new File([blob], `${photoType}.jpg`, { type: 'image/jpeg' });
        setFormData(prev => ({ ...prev, [photoType]: file }));
        setPreviews(prev => ({ ...prev, [photoType]: canvas.toDataURL('image/jpeg') }));
        stopCamera(photoType);
      }, 'image/jpeg', 0.9);
    }
  };

  const handleFileChange = (e) => {
    const { name } = e.target;
    const file = e.target.files[0];
    
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError(`La photo ${name === 'face_photo' ? 'de visage' : 'de pièce d\'identité'} ne doit pas dépasser 5 MB`);
        return;
      }

      // Renommer le fichier avec extension .jpg standardisée
      const newFileName = `${name}.jpg`;
      const renamedFile = new File([file], newFileName, { type: 'image/jpeg' });
      
      setFormData(prev => ({ ...prev, [name]: renamedFile }));
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => ({ ...prev, [name]: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Fonction pour ouvrir le modal de crop
  const openCropModal = (photoType) => {
    const imageUrl = previews[photoType];
    if (imageUrl) {
      setImageToCrop(imageUrl);
      setCropPhotoType(photoType);
      setShowCropModal(true);
    }
  };

  // Fonction pour fermer le modal de crop
  const closeCropModal = () => {
    setShowCropModal(false);
    setImageToCrop(null);
    setCropPhotoType('');
  };

  // Fonction appelée après le crop
  const handleCropComplete = (croppedFile) => {
    // Mettre à jour le document avec l'image rognée
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviews(prev => ({ ...prev, [cropPhotoType]: reader.result }));
    };
    reader.readAsDataURL(croppedFile);
    
    setFormData(prev => ({ ...prev, [cropPhotoType]: croppedFile }));
    closeCropModal();
  };

  const validateStep1 = () => {
    if (!formData.first_name || !formData.last_name) {
      setError('Le nom et le prénom sont obligatoires');
      return false;
    }
    if (!formData.username || formData.username.length < 3) {
      setError('Le nom d\'utilisateur doit contenir au moins 3 caractères');
      return false;
    }
    if (!formData.phone || formData.phone.length < 8) {
      setError('Veuillez entrer un numéro de téléphone valide');
      return false;
    }
    if (formData.email && !formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError('Veuillez entrer une adresse email valide');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.id_number) {
      setError('Le numéro de la pièce d\'identité est obligatoire');
      return false;
    }
    if (!formData.face_photo || !formData.id_photo_recto || !formData.id_photo_verso) {
      setError('Toutes les photos sont obligatoires');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep2()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Convertir les fichiers en base64
      const convertFileToBase64 = (file) => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      };

      console.log('Converting photos to base64...');
      console.log('formData.face_photo:', formData.face_photo);
      console.log('formData.id_photo_recto:', formData.id_photo_recto);
      console.log('formData.id_photo_verso:', formData.id_photo_verso);
      
      // Attendre que toutes les photos soient converties
      const face_photo_base64 = await convertFileToBase64(formData.face_photo);
      console.log('face_photo_base64 length:', face_photo_base64?.length);
      
      const id_photo_recto_base64 = await convertFileToBase64(formData.id_photo_recto);
      console.log('id_photo_recto_base64 length:', id_photo_recto_base64?.length);
      
      const id_photo_verso_base64 = await convertFileToBase64(formData.id_photo_verso);
      console.log('id_photo_verso_base64 length:', id_photo_verso_base64?.length);

      // Préparer le payload JSON
      const payload = {
        type: formData.type,
        first_name: formData.first_name,
        last_name: formData.last_name,
        username: formData.username,
        phone: formData.phone,
        email: formData.email || null,
        id_type_id: parseInt(formData.id_type_id),
        id_number: formData.id_number,
        face_photo: face_photo_base64,
        id_photo_recto: id_photo_recto_base64,
        id_photo_verso: id_photo_verso_base64
      };

      console.log('Before optional fields:', JSON.stringify(payload, null, 2));

      // Ajouter les champs optionnels s'ils sont remplis
      if (formData.employee_company) payload.employee_company = formData.employee_company;
      if (formData.employee_id_number) payload.employee_id_number = formData.employee_id_number;
      if (formData.company_address) payload.company_address = formData.company_address;
      
      if (formData.badge_photo) {
        const badge_photo_base64 = await convertFileToBase64(formData.badge_photo);
        payload.badge_photo = badge_photo_base64;
      }
      if (formData.magnetic_card_photo) {
        const magnetic_card_photo_base64 = await convertFileToBase64(formData.magnetic_card_photo);
        payload.magnetic_card_photo = magnetic_card_photo_base64;
      }

      console.log('Final payload to send:', JSON.stringify(payload, null, 2));
      console.log('Final payload keys:', Object.keys(payload));
      console.log('Final payload keys:', Object.keys(payload));

      // Verify all required fields are present
      const requiredFields = ['type', 'first_name', 'last_name', 'username', 'phone', 'id_type_id', 'id_number', 'face_photo', 'id_photo_recto', 'id_photo_verso'];
      const missingFields = requiredFields.filter(field => !payload[field]);
      
      if (missingFields.length > 0) {
        setError(`Champs manquants: ${missingFields.join(', ')}`);
        setLoading(false);
        return;
      }
      console.log('All required fields present. Calling registerClientApproval...');
      
      // Envoyer en JSON au lieu de FormData
      const response = await registerClientApproval(payload);
      console.log('Registration successful:', response);
      
      // Redirect to success page or login
      navigate('/register-success');
      
    } catch (err) {
      console.error('Erreur soumission:', err);
      setError(err.message || 'Une erreur est survenue lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-header">
          <img src="/logo.jpg" alt="FRÈRE-UNIS Logo" className="register-logo" />
          <p>Créer un compte client</p>
        </div>

        <div className="progress-bar">
          <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
            <span className="step-number">1</span>
            <span className="step-label">Informations personnelles</span>
          </div>
          <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
            <span className="step-number">2</span>
            <span className="step-label">Pièce d'identité</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {error && <div className="error-message">{error}</div>}

          {/* Step 1: Personal Information */}
          {step === 1 && (
            <div className="form-step">
              <h2>Informations personnelles</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Prénom *</label>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    placeholder="Votre prénom"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Nom *</label>
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    placeholder="Votre nom"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Nom d'utilisateur *</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Nom d'utilisateur unique"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Téléphone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder=""
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="exemple@email.com"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: ID Documents */}
          {step === 2 && (
            <div className="form-step">
              <h2>Pièce d'identité et photos</h2>

              <div className="form-group">
                <label>Type de pièce d'identité</label>
                <select name="id_type_id" value={formData.id_type_id} onChange={handleChange}>
                  <option value="1">Carte d'identité nationale</option>
                  <option value="2">Passeport</option>
                  <option value="3">Permis de conduire</option>
                </select>
              </div>

              <div className="form-group">
                <label>Numéro de la pièce d'identité *</label>
                <input
                  type="text"
                  name="id_number"
                  value={formData.id_number}
                  onChange={handleChange}
                  placeholder="Numéro de votre pièce d'identité"
                  required
                />
              </div>

              {/* Champs optionnels pour employés */}
              <div className="optional-section">
                <button 
                  type="button" 
                  className="toggle-optional"
                  onClick={() => setShowOptionalFields(!showOptionalFields)}
                >
                  {showOptionalFields ? '▼' : '▶'} Informations optionnelles (employé)
                </button>

                {showOptionalFields && (
                  <div className="optional-fields">
                    <div className="form-group">
                      <label>Entreprise</label>
                      <input
                        type="text"
                        name="employee_company"
                        value={formData.employee_company}
                        onChange={handleChange}
                        placeholder="Nom de l'entreprise"
                      />
                    </div>

                    <div className="form-group">
                      <label>Numéro d'identité de l'employé</label>
                      <input
                        type="text"
                        name="employee_id_number"
                        value={formData.employee_id_number}
                        onChange={handleChange}
                        placeholder="Numéro d'identité de l'employé"
                      />
                    </div>

                    <div className="form-group">
                      <label>Adresse de l'entreprise</label>
                      <input
                        type="text"
                        name="company_address"
                        value={formData.company_address}
                        onChange={handleChange}
                        placeholder="Adresse de l'entreprise"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="photo-uploads">
                {/* Face Photo */}
                <div className="photo-upload">
                  <div className="photo-header">
                    <h3>📸 Photo de visage</h3>
                    <p>Photo claire, de face</p>
                  </div>

                  {!cameraActive.face_photo && !previews.face_photo && (
                    <div className="photo-controls">
                      <label className="btn-upload">
                        <span>📁</span> Choisir une photo
                        <input
                          type="file"
                          name="face_photo"
                          accept="image/*"
                          onChange={handleFileChange}
                          style={{ display: 'none' }}
                          required
                        />
                      </label>
                    </div>
                  )}

                  {cameraActive.face_photo && (
                    <div className="camera-container">
                      <video 
                        ref={videoRefs.face_photo}
                        autoPlay 
                        playsInline
                        className="camera-preview"
                      />
                      <canvas ref={cameraRefs.face_photo} style={{ display: 'none' }} />
                      <div className="camera-controls">
                        <button 
                          type="button"
                          className="btn-capture"
                          onClick={() => capturePhoto('face_photo')}
                        >
                          Capturer
                        </button>
                        <button 
                          type="button"
                          className="btn-cancel"
                          onClick={() => stopCamera('face_photo')}
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  )}

                  {previews.face_photo && (
                    <div className="photo-preview-container">
                      <img src={previews.face_photo} alt="Aperçu visage" className="photo-preview" />
                      <div className="preview-actions">
                        <button 
                          type="button"
                          className="btn-crop"
                          onClick={() => openCropModal('face_photo')}
                        >
                          ✂️ Rogner
                        </button>
                        <button 
                          type="button"
                          className="btn-retake"
                          onClick={() => {
                            setPreviews(prev => ({ ...prev, face_photo: null }));
                            setFormData(prev => ({ ...prev, face_photo: null }));
                          }}
                        >
                          🔄 Reprendre
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* ID Recto */}
                <div className="photo-upload">
                  <div className="photo-header">
                    <h3>🪪 Pièce d'identité (Recto)</h3>
                    <p>Côté face de votre pièce</p>
                  </div>

                  {!cameraActive.id_photo_recto && !previews.id_photo_recto && (
                    <div className="photo-controls">
                      <label className="btn-upload">
                        <span>📁</span> Choisir une photo
                        <input
                          type="file"
                          name="id_photo_recto"
                          accept="image/*"
                          onChange={handleFileChange}
                          style={{ display: 'none' }}
                          required
                        />
                      </label>
                    </div>
                  )}

                  {cameraActive.id_photo_recto && (
                    <div className="camera-container">
                      <video 
                        ref={videoRefs.id_photo_recto}
                        autoPlay 
                        playsInline
                        className="camera-preview"
                      />
                      <canvas ref={cameraRefs.id_photo_recto} style={{ display: 'none' }} />
                      <div className="camera-controls">
                        <button 
                          type="button"
                          className="btn-capture"
                          onClick={() => capturePhoto('id_photo_recto')}
                        >
                          Capturer
                        </button>
                        <button 
                          type="button"
                          className="btn-cancel"
                          onClick={() => stopCamera('id_photo_recto')}
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  )}

                  {previews.id_photo_recto && (
                    <div className="photo-preview-container">
                      <img src={previews.id_photo_recto} alt="Aperçu recto" className="photo-preview" />
                      <div className="preview-actions">
                        <button 
                          type="button"
                          className="btn-crop"
                          onClick={() => openCropModal('id_photo_recto')}
                        >
                          ✂️ Rogner
                        </button>
                        <button 
                          type="button"
                          className="btn-retake"
                          onClick={() => {
                            setPreviews(prev => ({ ...prev, id_photo_recto: null }));
                            setFormData(prev => ({ ...prev, id_photo_recto: null }));
                          }}
                        >
                          🔄 Reprendre
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* ID Verso */}
                <div className="photo-upload">
                  <div className="photo-header">
                    <h3>🪪 Pièce d'identité (Verso)</h3>
                    <p>Côté dos de votre pièce</p>
                  </div>

                  {!cameraActive.id_photo_verso && !previews.id_photo_verso && (
                    <div className="photo-controls">
                      <label className="btn-upload">
                        <span>📁</span> Choisir une photo
                        <input
                          type="file"
                          name="id_photo_verso"
                          accept="image/*"
                          onChange={handleFileChange}
                          style={{ display: 'none' }}
                          required
                        />
                      </label>
                    </div>
                  )}

                  {cameraActive.id_photo_verso && (
                    <div className="camera-container">
                      <video 
                        ref={videoRefs.id_photo_verso}
                        autoPlay 
                        playsInline
                        className="camera-preview"
                      />
                      <canvas ref={cameraRefs.id_photo_verso} style={{ display: 'none' }} />
                      <div className="camera-controls">
                        <button 
                          type="button"
                          className="btn-capture"
                          onClick={() => capturePhoto('id_photo_verso')}
                        >
                          Capturer
                        </button>
                        <button 
                          type="button"
                          className="btn-cancel"
                          onClick={() => stopCamera('id_photo_verso')}
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  )}

                  {previews.id_photo_verso && (
                    <div className="photo-preview-container">
                      <img src={previews.id_photo_verso} alt="Aperçu verso" className="photo-preview" />
                      <div className="preview-actions">
                        <button 
                          type="button"
                          className="btn-crop"
                          onClick={() => openCropModal('id_photo_verso')}
                        >
                          ✂️ Rogner
                        </button>
                        <button 
                          type="button"
                          className="btn-retake"
                          onClick={() => {
                            setPreviews(prev => ({ ...prev, id_photo_verso: null }));
                            setFormData(prev => ({ ...prev, id_photo_verso: null }));
                          }}
                        >
                          🔄 Reprendre
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Badge Photo */}
                <div className="photo-upload">
                  <div className="photo-header">
                    <h3>🎖️ Badge/Uniforme</h3>
                    <p>Photo de votre badge ou uniforme (optionnel)</p>
                  </div>

                  {!previews.badge_photo && (
                    <div className="photo-controls">
                      <label className="btn-upload">
                        <span>📁</span> Choisir une photo
                        <input
                          type="file"
                          name="badge_photo"
                          accept="image/*"
                          onChange={handleFileChange}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>
                  )}

                  {previews.badge_photo && (
                    <div className="photo-preview-container">
                      <img src={previews.badge_photo} alt="Badge" className="photo-preview" />
                      <div className="preview-actions">
                        <button 
                          type="button"
                          className="btn-crop"
                          onClick={() => openCropModal('badge_photo')}
                        >
                          ✂️ Rogner
                        </button>
                        <button 
                          type="button"
                          className="btn-retake"
                          onClick={() => {
                            setPreviews(prev => ({ ...prev, badge_photo: null }));
                            setFormData(prev => ({ ...prev, badge_photo: null }));
                          }}
                        >
                          🔄 Reprendre
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Magnetic Card Photo */}
                <div className="photo-upload">
                  <div className="photo-header">
                    <h3>💳 Carte magnétique</h3>
                    <p>Photo de votre carte magnétique (optionnel)</p>
                  </div>

                  {!previews.magnetic_card_photo && (
                    <div className="photo-controls">
                      <label className="btn-upload">
                        <span>📁</span> Choisir une photo
                        <input
                          type="file"
                          name="magnetic_card_photo"
                          accept="image/*"
                          onChange={handleFileChange}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>
                  )}

                  {previews.magnetic_card_photo && (
                    <div className="photo-preview-container">
                      <img src={previews.magnetic_card_photo} alt="Carte magnétique" className="photo-preview" />
                      <div className="preview-actions">
                        <button 
                          type="button"
                          className="btn-crop"
                          onClick={() => openCropModal('magnetic_card_photo')}
                        >
                          ✂️ Rogner
                        </button>
                        <button 
                          type="button"
                          className="btn-retake"
                          onClick={() => {
                            setPreviews(prev => ({ ...prev, magnetic_card_photo: null }));
                            setFormData(prev => ({ ...prev, magnetic_card_photo: null }));
                          }}
                        >
                          🔄 Reprendre
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="form-actions">
            {step > 1 && (
              <button type="button" onClick={handleBack} className="btn-back">
                ← Précédent
              </button>
            )}
            
            {step < 2 ? (
              <button type="button" onClick={handleNext} className="btn-next">
                Suivant
              </button>
            ) : (
              <button type="submit" disabled={loading} className="btn-submit">
                {loading ? 'Inscription en cours...' : 'S\'inscrire'}
              </button>
            )}
          </div>
        </form>

        <div className="login-link">
          Vous avez déjà un compte ? <a href="/login">Se connecter</a>
        </div>
      </div>

      {/* Modal de crop d'image */}
      {showCropModal && imageToCrop && (
        <div className="modal-overlay" onClick={closeCropModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>✂️ Rogner l'image</h2>
              <button className="modal-close" onClick={closeCropModal} type="button">×</button>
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
    </div>
  );
}

export default Register;
