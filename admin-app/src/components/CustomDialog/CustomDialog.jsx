import './CustomDialog.css';

function CustomDialog({ isOpen, onClose, title, message, type = 'info', onConfirm, showCancel = false }) {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'question': return '❓';
      case 'info': return 'ℹ️';
      default: return 'ℹ️';
    }
  };

  const getIconClass = () => {
    switch (type) {
      case 'success': return 'success';
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'question': return 'question';
      case 'info': return 'info';
      default: return 'info';
    }
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };

  return (
    <div className="custom-dialog-overlay" onClick={onClose}>
      <div className="custom-dialog-box" onClick={(e) => e.stopPropagation()}>
        <div className={`dialog-icon ${getIconClass()}`}>
          {getIcon()}
        </div>
        
        {title && <h3 className="dialog-title">{title}</h3>}
        
        <p className="dialog-message">{message}</p>
        
        <div className="dialog-actions">
          {showCancel && (
            <button className="dialog-btn btn-cancel" onClick={onClose}>
              Annuler
            </button>
          )}
          <button 
            className={`dialog-btn btn-confirm ${getIconClass()}`}
            onClick={handleConfirm}
          >
            {showCancel ? 'Confirmer' : 'OK'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CustomDialog;
