import { useState } from 'react';

/**
 * Hook personnalisé pour gérer la validation PIN
 * Permet de protéger les opérations sensibles (create, update, delete)
 */
export const usePinValidation = () => {
  const [showPinValidation, setShowPinValidation] = useState(false);
  const [pendingOperation, setPendingOperation] = useState(null);

  /**
   * Demande la validation PIN avant d'exécuter une opération
   * @param {Function} operation - La fonction à exécuter après validation
   * @param {string} operationType - Le type d'opération (création, modification, suppression, etc.)
   */
  const requirePin = (operation, operationType = 'opération') => {
    setPendingOperation({ operation, operationType });
    setShowPinValidation(true);
  };

  /**
   * Appelé quand le PIN est validé
   * Exécute l'opération en attente
   */
  const handlePinValidated = async () => {
    if (pendingOperation && pendingOperation.operation) {
      try {
        await pendingOperation.operation();
      } catch (error) {
        console.error('Erreur lors de l\'exécution de l\'opération:', error);
        throw error;
      } finally {
        setShowPinValidation(false);
        setPendingOperation(null);
      }
    }
  };

  /**
   * Appelé quand la validation PIN est annulée
   */
  const handlePinCancelled = () => {
    setShowPinValidation(false);
    setPendingOperation(null);
  };

  return {
    showPinValidation,
    operationType: pendingOperation?.operationType || 'opération',
    requirePin,
    handlePinValidated,
    handlePinCancelled,
  };
};

export default usePinValidation;
