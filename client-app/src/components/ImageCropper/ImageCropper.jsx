import { useState } from 'react';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import './ImageCropper.css';

function ImageCropper({ image, onCropComplete, onCancel }) {
  const [crop, setCrop] = useState({
    unit: '%',
    width: 80,
    height: 60,
    x: 10,
    y: 10
  });
  const [completedCrop, setCompletedCrop] = useState(null);
  const [imgRef, setImgRef] = useState(null);

  const handleCropComplete = (crop) => {
    setCompletedCrop(crop);
  };

  const handleSave = async () => {
    if (!completedCrop || !imgRef) return;

    const canvas = document.createElement('canvas');
    const scaleX = imgRef.naturalWidth / imgRef.width;
    const scaleY = imgRef.naturalHeight / imgRef.height;
    const ctx = canvas.getContext('2d');
    
    const pixelCrop = {
      x: completedCrop.x * scaleX,
      y: completedCrop.y * scaleY,
      width: completedCrop.width * scaleX,
      height: completedCrop.height * scaleY,
    };

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    ctx.drawImage(
      imgRef,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    canvas.toBlob((blob) => {
      const file = new File([blob], 'cropped-image.jpg', { type: 'image/jpeg' });
      onCropComplete(file);
    }, 'image/jpeg', 0.95);
  };

  const setAspectRatio = (ratio) => {
    setCrop({
      ...crop,
      aspect: ratio === 'free' ? undefined : ratio
    });
  };

  return (
    <div className="image-cropper-container">
      <div className="instructions">
        <p>📏 Redimensionnez la zone avec les poignées sur les coins et les côtés</p>
        <p className="hint">Glissez-déplacez pour repositionner, utilisez les poignées pour redimensionner</p>
      </div>

      <div className="aspect-control">
        <label>📐 Format de rognage</label>
        <div className="aspect-buttons">
          <button
            type="button"
            className={`aspect-btn ${crop.aspect === 16 / 9 ? 'active' : ''}`}
            onClick={() => setAspectRatio(16 / 9)}
          >
            16:9
          </button>
          <button
            type="button"
            className={`aspect-btn ${crop.aspect === 4 / 3 ? 'active' : ''}`}
            onClick={() => setAspectRatio(4 / 3)}
          >
            4:3
          </button>
          <button
            type="button"
            className={`aspect-btn ${crop.aspect === 1 ? 'active' : ''}`}
            onClick={() => setAspectRatio(1)}
          >
            1:1
          </button>
          <button
            type="button"
            className={`aspect-btn ${crop.aspect === 3 / 4 ? 'active' : ''}`}
            onClick={() => setAspectRatio(3 / 4)}
          >
            3:4
          </button>
          <button
            type="button"
            className={`aspect-btn ${!crop.aspect ? 'active' : ''}`}
            onClick={() => setAspectRatio('free')}
          >
            Libre
          </button>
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
        <button onClick={onCancel} className="btn-cancel" type="button">
          ❌ Annuler
        </button>
        <button onClick={handleSave} className="btn-save" type="button">
          ✅ Rogner et enregistrer
        </button>
      </div>
    </div>
  );
}

export default ImageCropper;
