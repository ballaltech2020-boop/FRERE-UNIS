import React, { useState, useCallback } from 'react';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import './ImageCropper.css';

const ImageCropper = ({ image, onCropComplete, onCancel }) => {
  const [crop, setCrop] = useState({
    unit: '%',
    width: 80,
    height: 80,
    x: 10,
    y: 10,
    aspect: undefined
  });
  
  const [imgRef, setImgRef] = useState(null);
  const [selectedAspect, setSelectedAspect] = useState('libre');

  const aspectRatios = {
    '16:9': 16 / 9,
    '4:3': 4 / 3,
    '1:1': 1,
    '3:4': 3 / 4,
    'libre': undefined
  };

  const handleAspectChange = (aspectKey) => {
    setSelectedAspect(aspectKey);
    setCrop(prev => ({
      ...prev,
      aspect: aspectRatios[aspectKey]
    }));
  };

  const handleCropComplete = useCallback((c) => {
    // Just update crop state
  }, []);

  const handleSave = async () => {
    if (!imgRef || !crop.width || !crop.height) {
      console.error('Aucune zone de rognage sélectionnée');
      return;
    }

    const canvas = document.createElement('canvas');
    const scaleX = imgRef.naturalWidth / imgRef.width;
    const scaleY = imgRef.naturalHeight / imgRef.height;
    
    canvas.width = crop.width * scaleX;
    canvas.height = crop.height * scaleY;
    
    const ctx = canvas.getContext('2d');

    ctx.drawImage(
      imgRef,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          console.error('Erreur lors de la création du blob');
          return;
        }
        const file = new File([blob], 'cropped-image.jpg', { type: 'image/jpeg' });
        onCropComplete(file);
      },
      'image/jpeg',
      0.95
    );
  };

  return (
    <div className="image-cropper-container">
      <div className="instructions">
        <p>Redimensionnez la zone de rognage</p>
        <p className="hint">Utilisez les poignées sur les coins et les bords pour redimensionner</p>
      </div>
      
      <div className="aspect-control">
        <label>Ratio d'aspect :</label>
        <div className="aspect-buttons">
          {Object.keys(aspectRatios).map((aspectKey) => (
            <button
              key={aspectKey}
              className={`aspect-btn ${selectedAspect === aspectKey ? 'active' : ''}`}
              onClick={() => handleAspectChange(aspectKey)}
            >
              {aspectKey}
            </button>
          ))}
        </div>
      </div>

      <div className="cropper-wrapper">
        <ReactCrop
          crop={crop}
          onChange={(c) => setCrop(c)}
          onComplete={handleCropComplete}
          aspect={crop.aspect}
        >
          <img
            ref={setImgRef}
            src={image}
            alt="Crop"
            style={{ maxWidth: '100%', maxHeight: '500px' }}
          />
        </ReactCrop>
      </div>

      <div className="cropper-actions">
        <button onClick={onCancel} className="btn-cancel">
          Annuler
        </button>
        <button onClick={handleSave} className="btn-save">
          Enregistrer
        </button>
      </div>
    </div>
  );
};

export default ImageCropper;
