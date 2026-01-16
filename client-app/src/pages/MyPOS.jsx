import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserPOS } from '../services/api';
import './MyPOS.css';

function MyPOS() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [posList, setPOSList] = useState([]);

  const loadUserPOS = async () => {
    try {
      setLoading(true);
      const data = await getUserPOS();
      setPOSList(Array.isArray(data) ? data : (data?.items || []));
      setError('');
    } catch (err) {
      console.error('Error loading user POS:', err);
      setError(err.message || 'Impossible de charger les points de vente');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserPOS();
  }, []);

  if (loading) {
    return (
      <div className="mypos-loading">
        <div className="spinner"></div>
        <p>Chargement des points de vente...</p>
      </div>
    );
  }

  return (
    <div className="mypos-container">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/dashboard')}>
          ← Retour
        </button>
        <div className="header-content">
          <h1>🏪 Mes Points de Vente</h1>
          <p>Gestion de vos points de vente</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          ⚠️ {error}
        </div>
      )}

      {posList.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏪</div>
          <h2>Aucun point de vente</h2>
          <p>Vous n'êtes assigné à aucun point de vente pour le moment</p>
        </div>
      ) : (
        <div className="pos-grid">
          {posList.map(pos => (
            <div key={pos.id} className="pos-card">
              <div className="pos-header">
                <div className="pos-icon">
                  {pos.type === 'internal' ? '🏢' : '🤝'}
                </div>
                <span className={`status-badge status-${pos.status}`}>
                  {pos.status === 'active' && '✅ Actif'}
                  {pos.status === 'created' && '🆕 Créé'}
                  {pos.status === 'inactive' && '💤 Inactif'}
                  {pos.status === 'suspended' && '⏸️ Suspendu'}
                  {pos.status === 'banned' && '🚫 Banni'}
                </span>
              </div>

              <h3>{pos.pos_business_name}</h3>

              <div className="pos-info">
                <div className="info-item">
                  <span className="label">Type</span>
                  <span className="value">
                    {pos.type === 'internal' ? 'Interne' : 'Externe'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">Solde</span>
                  <span className="value">
                    {parseFloat(pos.balance || 0).toLocaleString()} GNF
                  </span>
                </div>
              </div>

              <button 
                className="btn-view-details"
                onClick={() => navigate(`/pos/${pos.id}`)}
              >
                Voir les détails →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyPOS;
