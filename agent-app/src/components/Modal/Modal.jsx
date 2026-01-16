import { useEffect } from 'react';
import './Modal.css';

function Modal({ isOpen, onClose, title, message, type = 'info', onConfirm, showCancel = false }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'confirm': return '❓';
      case 'info': return 'ℹ️';
      default: return '💬';
    }
  };

  const getTypeClass = () => {
    switch (type) {
      case 'success': return 'modal-success';
      case 'error': return 'modal-error';
      case 'warning': return 'modal-warning';
      case 'confirm': return 'modal-confirm';
      default: return 'modal-info';
    }
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-content ${getTypeClass()}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-icon">{getIcon()}</div>
          <h3 className="modal-title">{title}</h3>
        </div>
        <div className="modal-body">
          <p>{message}</p>
        </div>
        <div className="modal-footer">
          {showCancel && (
            <button className="modal-btn modal-btn-cancel" onClick={onClose}>
              Annuler
            </button>
          )}
          <button 
            className={`modal-btn modal-btn-confirm ${getTypeClass()}`} 
            onClick={handleConfirm}
          >
            {showCancel ? 'Confirmer' : 'OK'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Modal;
