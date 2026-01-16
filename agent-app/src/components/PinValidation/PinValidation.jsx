import { useState, useRef, useEffect } from 'react';
import './PinValidation.css';
import { getUserInfo } from '../../services/api';

function PinValidation({ isOpen, onValidate, onCancel, operation = 'opération' }) {
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    if (isOpen && inputRefs[0].current) {
      setTimeout(() => inputRefs[0].current?.focus(), 100);
    }
  }, [isOpen]);

  const handlePinInput = (index, value) => {
    // Seulement des chiffres
    const digit = value.replace(/\D/g, '').slice(-1);
    
    const newPin = [...pin];
    newPin[index] = digit;
    setPin(newPin);
    setError('');

    // Auto-focus sur le prochain input
    if (digit && index < 3) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Backspace: retour à l'input précédent
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
    // Flèche gauche/droite pour navigation
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
    if (e.key === 'ArrowRight' && index < 3) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    const newPin = pastedData.split('');
    while (newPin.length < 4) newPin.push('');
    setPin(newPin);
    if (pastedData.length > 0) {
      const nextIndex = Math.min(pastedData.length, 3);
      inputRefs[nextIndex].current?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const pinCode = pin.join('');
    if (pinCode.length !== 4) {
      setError('Veuillez entrer les 4 chiffres du code PIN');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Récupérer le PIN de l'utilisateur connecté
      const userInfo = getUserInfo();
      const expectedPin = userInfo?.pin_code || '0000'; // PIN par défaut en mode test

      if (pinCode === expectedPin) {
        // PIN correct
        setPin(['', '', '', '']);
        onValidate();
      } else {
        setError('Code PIN incorrect');
        setPin(['', '', '', '']);
        inputRefs[0].current?.focus();
      }
    } catch (err) {
      setError(err.message || 'Erreur de validation');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setPin(['', '', '', '']);
    setError('');
    onCancel();
  };

  if (!isOpen) return null;

  return (
    <div className="pin-validation-overlay" onClick={handleCancel}>
      <div className="pin-validation-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pin-validation-header">
          <div className="pin-icon">🔐</div>
          <h3>Validation de {operation}</h3>
          <p className="pin-subtitle">Entrez votre code PIN pour confirmer</p>
        </div>

        <div className="pin-validation-body">
          {error && (
            <div className="pin-error">
              <span className="error-icon">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="pin-input-container">
              {pin.map((digit, index) => (
                <input
                  key={index}
                  ref={inputRefs[index]}
                  type="text"
                  inputMode="numeric"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handlePinInput(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  className="pin-digit-input"
                  disabled={loading}
                  autoComplete="off"
                />
              ))}
            </div>

            <div className="pin-actions">
              <button 
                type="button" 
                className="btn-cancel"
                onClick={handleCancel}
                disabled={loading}
              >
                Annuler
              </button>
              <button 
                type="submit" 
                className="btn-validate"
                disabled={loading || pin.some(d => !d)}
              >
                {loading ? 'Validation...' : 'Valider'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default PinValidation;
