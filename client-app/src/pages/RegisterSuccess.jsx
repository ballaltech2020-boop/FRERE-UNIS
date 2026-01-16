import { useNavigate } from 'react-router-dom';
import './RegisterSuccess.css';

function RegisterSuccess() {
  const navigate = useNavigate();

  return (
    <div className="register-success-page">
      <div className="success-container">
        <div className="success-icon">✓</div>
        <h1>Demande d'inscription envoyée !</h1>
        <p className="success-message">
          Votre demande d'inscription a été envoyée avec succès. 
          Notre équipe va examiner votre dossier et vous contacter dans les plus brefs délais.
        </p>
        <div className="next-steps">
          <h3>Prochaines étapes :</h3>
          <ul>
            <li>Vérification de vos documents d'identité</li>
            <li>Validation de votre compte par notre équipe</li>
            <li>Réception d'un email de confirmation</li>
            <li>Activation de votre compte client</li>
          </ul>
        </div>
        <div className="action-buttons">
          <button onClick={() => navigate('/login')} className="btn-login">
            Aller à la connexion
          </button>
        </div>
      </div>
    </div>
  );
}

export default RegisterSuccess;
