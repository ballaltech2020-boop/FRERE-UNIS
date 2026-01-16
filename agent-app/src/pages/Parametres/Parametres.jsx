import { useState, useEffect } from 'react';
import { getUserInfo } from '../../services/api';
import './Parametres.css';

function Parametres() {
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUserInfo = () => {
    const info = getUserInfo();
    if (info) {
      setUserInfo(info);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUserInfo();
  }, []);

  if (loading) {
    return (
      <div className="parametres-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  if (!userInfo) {
    return (
      <div className="parametres-page">
        <div className="error-state">
          <h2>⚠️ Erreur</h2>
          <p>Impossible de charger les informations utilisateur</p>
        </div>
      </div>
    );
  }

  return (
    <div className="parametres-page">
      <div className="page-header">
        <h1>⚙️ Paramètres du compte</h1>
        <p>Gérer les paramètres de votre compte</p>
      </div>

      <div className="parametres-content">
        {/* Informations du compte */}
        <div className="info-section">
          <h2>👤 Informations du compte</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="label">Nom complet</span>
              <span className="value">{userInfo.first_name} {userInfo.last_name}</span>
            </div>
            <div className="info-item">
              <span className="label">Nom d'utilisateur</span>
              <span className="value">@{userInfo.username}</span>
            </div>
            <div className="info-item">
              <span className="label">Téléphone</span>
              <span className="value">{userInfo.phone}</span>
            </div>
            <div className="info-item">
              <span className="label">Email</span>
              <span className="value">{userInfo.email || 'Non défini'}</span>
            </div>
            <div className="info-item">
              <span className="label">Rôle</span>
              <span className="value role-badge">
                {userInfo.role === 'manager' && '👔 Manager'}
                {userInfo.role === 'cashier' && '💰 Cashier'}
                {userInfo.role === 'storekeeper' && '📦 Storekeeper'}
              </span>
            </div>
            <div className="info-item">
              <span className="label">Statut</span>
              <span className={`value status-badge ${userInfo.is_active ? 'active' : 'inactive'}`}>
                {userInfo.is_active ? '✅ Actif' : '❌ Inactif'}
              </span>
            </div>
          </div>
        </div>

        {/* Heures de connexion (Lecture seule) */}
        <div className="hours-section">
          <h2>🕐 Heures de connexion autorisées</h2>
          <p className="section-description">
            Plages horaires pendant lesquelles vous pouvez vous connecter (configurées par l'administrateur)
          </p>

          <div className="info-grid">
            <div className="info-item">
              <span className="label">🕐 Heure de début</span>
              <span className="value">{userInfo.allowed_login_start || '--:--:--'}</span>
            </div>
            <div className="info-item">
              <span className="label">🕐 Heure de fin</span>
              <span className="value">{userInfo.allowed_login_end || '--:--:--'}</span>
            </div>
          </div>

          <div className="info-notice">
            <p>ℹ️ Ces horaires sont configurés par votre administrateur. Contactez-le pour toute modification.</p>
          </div>
        </div>

        {/* Avertissement */}
        <div className="warning-section">
          <h3>⚠️ Important</h3>
          <ul>
            <li>Si votre compte est désactivé (<code>is_active = false</code>), vous ne pourrez plus vous connecter</li>
            <li>Les tentatives de connexion en dehors des heures autorisées seront refusées</li>
            <li>Contactez votre administrateur pour modifier vos horaires de connexion</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Parametres;
