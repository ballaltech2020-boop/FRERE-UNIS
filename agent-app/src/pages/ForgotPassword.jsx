import { useState } from 'react';
import './ForgotPassword.css';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    // Validation
    if (!email) {
      setError('Veuillez entrer votre adresse email');
      setLoading(false);
      return;
    }

    // TODO: Implémenter l'appel API pour réinitialiser le mot de passe
    try {
      console.log('Réinitialisation demandée pour:', email);
      // Simuler un appel API
      setTimeout(() => {
        setLoading(false);
        setSuccess(true);
      }, 1000);
    } catch {
      setError('Une erreur est survenue. Veuillez réessayer.');
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-card">
        <div className="forgot-password-header">
          <h1>Mot de passe oublié</h1>
          <p>Entrez votre adresse email pour recevoir un lien de réinitialisation</p>
        </div>

        {success ? (
          <div className="success-message">
            <svg className="success-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            <h3>Email envoyé !</h3>
            <p>
              Un lien de réinitialisation a été envoyé à <strong>{email}</strong>.
              Veuillez vérifier votre boîte de réception.
            </p>
            <a href="/" className="back-to-login">
              Retour à la connexion
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="forgot-password-form">
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label htmlFor="email">Adresse email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="votre.email@exemple.com"
                required
              />
            </div>

            <button
              type="submit"
              className="submit-button"
              disabled={loading}
            >
              {loading ? 'Envoi...' : 'Envoyer le lien'}
            </button>

            <div className="form-footer">
              <a href="/" className="back-link">
                ← Retour à la connexion
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ForgotPassword;
