import { useEffect } from 'react';
import { getAccessToken, refreshAccessToken } from '../services/api';

/**
 * Hook pour gérer la persistance de session et le refresh automatique des tokens
 */
export function useSessionPersistence() {
  useEffect(() => {
    // Vérifier si le token est expiré et le rafraîchir si nécessaire
    const checkAndRefreshToken = async () => {
      const accessToken = getAccessToken();
      
      if (accessToken) {
        try {
          // Décoder le token pour vérifier son expiration
          const parts = accessToken.split('.');
          if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            const expirationTime = payload.exp * 1000; // exp est en secondes, convertir en ms
            const currentTime = Date.now();
            const timeUntilExpiration = expirationTime - currentTime;
            
            console.log('Token expiration in:', Math.round(timeUntilExpiration / 1000), 'seconds');
            
            // Si le token expire dans moins de 5 minutes, le rafraîchir
            if (timeUntilExpiration < 5 * 60 * 1000) {
              console.log('Refreshing token proactively...');
              await refreshAccessToken();
            }
          }
        } catch (error) {
          console.error('Error checking token expiration:', error);
        }
      }
    };
    
    checkAndRefreshToken();
    
    // Vérifier et rafraîchir le token toutes les 15 minutes
    const interval = setInterval(checkAndRefreshToken, 15 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);
}

export default useSessionPersistence;
