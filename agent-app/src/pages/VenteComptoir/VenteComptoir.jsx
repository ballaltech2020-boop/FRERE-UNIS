import { useState } from 'react';
import './VenteComptoir.css';
import Modal from '../../components/Modal/Modal';
import Recu from '../../components/Recu/Recu';
import PinValidation from '../../components/PinValidation/PinValidation';
import { usePinValidation } from '../../hooks/usePinValidation';

function VenteComptoir() {
  const [typeVente, setTypeVente] = useState('magasin'); // 'magasin' ou 'resto'
  
  // Hook de validation PIN
  const {
    showPinValidation,
    operationType,
    requirePin,
    handlePinValidated,
    handlePinCancelled
  } = usePinValidation();
  
  // États pour le modal
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    onConfirm: null,
    showCancel: false
  });

  const showModal = (title, message, type = 'info', onConfirm = null, showCancel = false) => {
    setModalConfig({
      isOpen: true,
      title,
      message,
      type,
      onConfirm,
      showCancel
    });
  };

  const closeModal = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
  };

  // État pour le reçu
  const [recuData, setRecuData] = useState(null);
  const [afficherRecu, setAfficherRecu] = useState(false);
  
  // Produits du magasin
  const [produitsMagasin] = useState([
    { id: 1, nom: 'Riz 50kg', code: 'RIZ-50', prix: 450000, stock: 50, categorie: 'Alimentation' },
    { id: 2, nom: 'Huile 5L', code: 'HUI-05', prix: 85000, stock: 30, categorie: 'Alimentation' },
    { id: 3, nom: 'Sucre 1kg', code: 'SUC-01', prix: 12000, stock: 100, categorie: 'Alimentation' },
    { id: 4, nom: 'Lait en poudre', code: 'LAI-500', prix: 35000, stock: 25, categorie: 'Alimentation' },
    { id: 5, nom: 'Savon de Marseille', code: 'SAV-MAR', prix: 5000, stock: 120, categorie: 'Hygiène' },
    { id: 6, nom: 'Détergent 2kg', code: 'DET-02', prix: 18000, stock: 35, categorie: 'Hygiène' },
    { id: 7, nom: 'Pâtes alimentaires', code: 'PAT-500', prix: 8000, stock: 80, categorie: 'Alimentation' },
    { id: 8, nom: 'Eau minérale pack 6x1.5L', code: 'EAU-15', prix: 12000, stock: 200, categorie: 'Boisson' },
  ]);

  // Plats et produits du restaurant
  const [produitsResto] = useState([
    { id: 101, nom: 'Riz sauce arachide', code: 'P101', prix: 25000, stock: 999, categorie: 'Plat principal' },
    { id: 102, nom: 'Poulet braisé', code: 'P102', prix: 30000, stock: 999, categorie: 'Plat principal' },
    { id: 103, nom: 'Poisson frit + attieké', code: 'P103', prix: 35000, stock: 999, categorie: 'Plat principal' },
    { id: 104, nom: 'Riz gras', code: 'P104', prix: 20000, stock: 999, categorie: 'Plat principal' },
    { id: 105, nom: 'Foutou sauce feuille', code: 'P105', prix: 28000, stock: 999, categorie: 'Plat principal' },
    { id: 106, nom: 'Salade composée', code: 'P106', prix: 15000, stock: 999, categorie: 'Entrée' },
    { id: 107, nom: 'Jus naturel (Orange/Bissap)', code: 'B107', prix: 8000, stock: 999, categorie: 'Boisson' },
    { id: 108, nom: 'Café/Thé', code: 'B108', prix: 5000, stock: 999, categorie: 'Boisson' },
    { id: 109, nom: 'Soda (Coca, Fanta...)', code: 'B109', prix: 3000, stock: 999, categorie: 'Boisson' },
    { id: 110, nom: 'Dessert du jour', code: 'D110', prix: 10000, stock: 999, categorie: 'Dessert' },
  ]);

  const [panier, setPanier] = useState([]);
  const [codeRapide, setCodeRapide] = useState('');
  const [modePaiement, setModePaiement] = useState('especes');
  const [suggestions, setSuggestions] = useState([]);
  const [categorieFilter, setCategorieFilter] = useState('all');
  const [nomClient, setNomClient] = useState('');
  const [prenomClient, setPrenomClient] = useState('');
  const [telephoneClient, setTelephoneClient] = useState('');
  const [ventesEnAttente, setVentesEnAttente] = useState([]);
  const [modeAffichage, setModeAffichage] = useState('cartes'); // 'cartes' ou 'tableau'

  // Sélectionner les produits selon le type de vente
  const produitsActuels = typeVente === 'magasin' ? produitsMagasin : produitsResto;

  // Obtenir les catégories uniques
  const categoriesUniques = ['all', ...new Set(produitsActuels.map(p => p.categorie))];

  const ajouterAuPanier = (produit) => {
    const existant = panier.find(item => item.id === produit.id);
    if (existant) {
      setPanier(panier.map(item =>
        item.id === produit.id
          ? { ...item, quantite: item.quantite + 1 }
          : item
      ));
    } else {
      setPanier([...panier, { ...produit, quantite: 1 }]);
    }
    // Réinitialiser les champs de recherche
    setCodeRapide('');
    setSuggestions([]);
  };

  const rechercheRapideParCode = (e) => {
    e.preventDefault();
    if (!codeRapide.trim()) return;

    const produit = produitsActuels.find(p => 
      p.code.toLowerCase() === codeRapide.toLowerCase()
    );

    if (produit) {
      if (typeVente === 'magasin' && produit.stock === 0) {
        showModal('Stock épuisé', 'Produit en rupture de stock', 'warning');
        return;
      }
      ajouterAuPanier(produit);
      setCodeRapide('');
    } else {
      showModal('Produit introuvable', 'Code produit non trouvé', 'error');
    }
  };

  const handleCodeRapideChange = (value) => {
    setCodeRapide(value);
    
    if (value.length >= 2) {
      const resultats = produitsActuels.filter(p =>
        p.code.toLowerCase().includes(value.toLowerCase()) ||
        p.nom.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);
      setSuggestions(resultats);
    } else {
      setSuggestions([]);
    }
  };

  const selectionnerSuggestion = (produit) => {
    if (typeVente === 'magasin' && produit.stock === 0) {
      showModal('Stock épuisé', 'Produit en rupture de stock', 'warning');
      return;
    }
    ajouterAuPanier(produit);
  };

  const retirerDuPanier = (produitId) => {
    setPanier(panier.filter(item => item.id !== produitId));
  };

  const modifierQuantite = (produitId, nouvelleQuantite) => {
    if (nouvelleQuantite <= 0) {
      retirerDuPanier(produitId);
    } else {
      setPanier(panier.map(item =>
        item.id === produitId
          ? { ...item, quantite: nouvelleQuantite }
          : item
      ));
    }
  };

  const calculerTotal = () => {
    return panier.reduce((total, item) => total + (item.prix * item.quantite), 0);
  };

  const mettreEnAttente = () => {
    if (panier.length === 0) {
      showModal('Panier vide', 'Le panier est vide', 'warning');
      return;
    }

    const nouvelleVente = {
      id: Date.now(),
      produits: [...panier],
      total: calculerTotal(),
      modePaiement,
      client: {
        nom: nomClient,
        prenom: prenomClient,
        telephone: telephoneClient
      },
      typeVente,
      date: new Date().toISOString()
    };

    setVentesEnAttente([...ventesEnAttente, nouvelleVente]);
    setPanier([]);
    setNomClient('');
    setPrenomClient('');
    setTelephoneClient('');
    setModePaiement('especes');
    showModal('Vente en attente', 'Vente mise en attente avec succès', 'success');
  };

  const reprendreVente = (vente) => {
    setPanier(vente.produits);
    setModePaiement(vente.modePaiement);
    setNomClient(vente.client.nom);
    setPrenomClient(vente.client.prenom);
    setTelephoneClient(vente.client.telephone);
    setTypeVente(vente.typeVente);
    setVentesEnAttente(ventesEnAttente.filter(v => v.id !== vente.id));
  };

  const supprimerVenteAttente = (venteId) => {
    requirePin(() => {
      setVentesEnAttente(ventesEnAttente.filter(v => v.id !== venteId));
      showModal('Succès', 'Vente supprimée avec succès', 'success');
    }, 'suppression de vente');
  };

  const validerVente = () => {
    if (panier.length === 0) {
      showModal('Panier vide', 'Le panier est vide', 'warning');
      return;
    }

    // Demander validation PIN
    requirePin(() => {
      // PIN validé, procéder à la vente
      const vente = {
        id: Date.now(),
        produits: panier,
        total: calculerTotal(),
        modePaiement,
        typeVente,
        client: {
          nom: nomClient,
          prenom: prenomClient,
          telephone: telephoneClient
        },
        date: new Date().toISOString()
      };

      console.log('Vente validée:', vente);
      // TODO: API call
      
      // Afficher le reçu
      setRecuData(vente);
      setAfficherRecu(true);
      
      // Réinitialiser le panier
      setPanier([]);
      setNomClient('');
      setPrenomClient('');
      setTelephoneClient('');
    }, 'vente');
  };

  const fermerRecu = () => {
    setAfficherRecu(false);
    setRecuData(null);
  };

  const produitsAffiches = produitsActuels.filter(p => {
    const matchCategorie = categorieFilter === 'all' || p.categorie === categorieFilter;
    return matchCategorie;
  });

  const changerTypeVente = (nouveauType) => {
    setTypeVente(nouveauType);
    setPanier([]);
    setCodeRapide('');
    setSuggestions([]);
    setCategorieFilter('all');
  };

  return (
    <div className="vente-comptoir">
      <div className="vente-header">
        <h1>🛒 Vente au Comptoir</h1>
        <p>Point de vente - Transaction rapide</p>
      </div>

      {/* Onglets Type de vente */}
      <div className="type-vente-tabs">
        <button
          className={`tab-button ${typeVente === 'magasin' ? 'active' : ''}`}
          onClick={() => changerTypeVente('magasin')}
        >
          <span className="tab-icon">🏪</span>
          <div className="tab-content">
            <span className="tab-title">Magasin</span>
            <span className="tab-subtitle">Articles & Produits</span>
          </div>
        </button>
        <button
          className={`tab-button ${typeVente === 'resto' ? 'active' : ''}`}
          onClick={() => changerTypeVente('resto')}
        >
          <span className="tab-icon">🍽️</span>
          <div className="tab-content">
            <span className="tab-title">Restaurant</span>
            <span className="tab-subtitle">Plats & Boissons</span>
          </div>
        </button>
      </div>

      {/* Ventes en attente */}
      {ventesEnAttente.length > 0 && (
        <div className="ventes-attente-container">
          <h3 className="ventes-attente-titre">⏸️ Ventes en attente ({ventesEnAttente.length})</h3>
          <div className="ventes-attente-list">
            {ventesEnAttente.map(vente => (
              <div key={vente.id} className="vente-attente-card">
                <div className="vente-attente-info">
                  <div className="vente-attente-header">
                    <span className="vente-type-badge">
                      {vente.typeVente === 'magasin' ? '🏪 Magasin' : '🍽️ Restaurant'}
                    </span>
                    <span className="vente-attente-heure">
                      {new Date(vente.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="vente-attente-details">
                    <p className="vente-articles">{vente.produits.length} article(s)</p>
                    {vente.client.nom && (
                      <p className="vente-client">👤 {vente.client.prenom} {vente.client.nom}</p>
                    )}
                    <p className="vente-total">{vente.total.toLocaleString()} GNF</p>
                  </div>
                </div>
                <div className="vente-attente-actions">
                  <button
                    className="btn-reprendre"
                    onClick={() => reprendreVente(vente)}
                    title="Reprendre cette vente"
                  >
                    ▶️ Reprendre
                  </button>
                  <button
                    className="btn-supprimer-attente"
                    onClick={() => supprimerVenteAttente(vente.id)}
                    title="Supprimer"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="vente-container">
        <div className="produits-section">
          {/* Recherche rapide par code */}
          <div className="recherche-rapide-container">
            <form onSubmit={rechercheRapideParCode} className="recherche-rapide-form">
              <div className="input-with-suggestions">
                <input
                  type="text"
                  placeholder="⚡ Code rapide (RIZ-50, P101...) - Entrée pour ajouter"
                  className="code-rapide-input"
                  value={codeRapide}
                  onChange={(e) => handleCodeRapideChange(e.target.value)}
                  autoComplete="off"
                />
                <button type="submit" className="btn-code-rapide">
                  ➕ Ajouter
                </button>

                {/* Suggestions autocomplete */}
                {suggestions.length > 0 && (
                  <div className="suggestions-dropdown">
                    {suggestions.map(produit => (
                      <div
                        key={produit.id}
                        className="suggestion-item"
                        onClick={() => selectionnerSuggestion(produit)}
                      >
                        <span className="suggestion-code">{produit.code}</span>
                        <span className="suggestion-nom">{produit.nom}</span>
                        <span className="suggestion-prix">{produit.prix.toLocaleString()} GNF</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </form>
            <div className="aide-recherche">
              💡 Tapez le code produit puis appuyez sur Entrée pour l'ajouter rapidement
            </div>
          </div>

          {/* Filtre par catégorie */}
          <div className="categorie-filter">
            <div className="filter-header">
              <label>Filtrer par catégorie:</label>
              <div className="view-toggle">
                <button 
                  className={`toggle-btn ${modeAffichage === 'cartes' ? 'active' : ''}`}
                  onClick={() => setModeAffichage('cartes')}
                >
                  📋 Cartes
                </button>
                <button 
                  className={`toggle-btn ${modeAffichage === 'tableau' ? 'active' : ''}`}
                  onClick={() => setModeAffichage('tableau')}
                >
                  📑 Tableau
                </button>
              </div>
            </div>
            <div className="categorie-buttons">
              {categoriesUniques.map(cat => (
                <button
                  key={cat}
                  className={`btn-categorie ${categorieFilter === cat ? 'active' : ''}`}
                  onClick={() => setCategorieFilter(cat)}
                >
                  {cat === 'all' ? '📋 Tout' : cat}
                </button>
              ))}
            </div>
          </div>

          {modeAffichage === 'cartes' ? (
            <div className="produits-grid">
              {produitsAffiches.length === 0 ? (
                <div className="empty-state">
                  <p>Aucun {typeVente === 'magasin' ? 'produit' : 'plat'} trouvé</p>
                </div>
              ) : (
                produitsAffiches.map(produit => (
                  <div key={produit.id} className="produit-card">
                    <div className="produit-code-badge">{produit.code}</div>
                    <div className="produit-info">
                      <h3>{produit.nom}</h3>
                      <p className="produit-categorie">{produit.categorie}</p>
                      <p className="produit-prix">{produit.prix.toLocaleString()} GNF</p>
                      {typeVente === 'magasin' && (
                        <p className="produit-stock">
                          Stock: <span className={produit.stock > 10 ? 'stock-ok' : 'stock-low'}>
                            {produit.stock}
                          </span>
                        </p>
                      )}
                    </div>
                    <button
                      className="btn-ajouter"
                      onClick={() => ajouterAuPanier(produit)}
                      disabled={typeVente === 'magasin' && produit.stock === 0}
                    >
                      {(typeVente === 'magasin' && produit.stock === 0) ? '❌ Rupture' : '➕ Ajouter'}
                    </button>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="table-container-produits">
              <table className="produits-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Produit</th>
                    <th>Catégorie</th>
                    <th>Prix</th>
                    {typeVente === 'magasin' && <th>Stock</th>}
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {produitsAffiches.length === 0 ? (
                    <tr>
                      <td colSpan={typeVente === 'magasin' ? 6 : 5} className="empty-row">
                        Aucun {typeVente === 'magasin' ? 'produit' : 'plat'} trouvé
                      </td>
                    </tr>
                  ) : (
                    produitsAffiches.map(produit => (
                      <tr key={produit.id} className="table-row-produit">
                        <td className="code-cell">{produit.code}</td>
                        <td className="name-cell">{produit.nom}</td>
                        <td className="cat-cell">{produit.categorie}</td>
                        <td className="price-cell">{produit.prix.toLocaleString()} GNF</td>
                        {typeVente === 'magasin' && (
                          <td className="stock-cell-table">
                            <span className={`stock-badge ${produit.stock > 10 ? 'ok' : produit.stock > 0 ? 'low' : 'out'}`}>
                              {produit.stock}
                            </span>
                          </td>
                        )}
                        <td className="action-cell">
                          <button
                            className="btn-ajouter-table"
                            onClick={() => ajouterAuPanier(produit)}
                            disabled={typeVente === 'magasin' && produit.stock === 0}
                          >
                            {(typeVente === 'magasin' && produit.stock === 0) ? '❌' : '➕'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="panier-section">
          <div className="panier-card">
            <h2 className="panier-title">🛍️ Panier</h2>

            {panier.length === 0 ? (
              <div className="panier-vide">
                <p>Le panier est vide</p>
                <p className="text-muted">Ajoutez des produits pour commencer</p>
              </div>
            ) : (
              <>
                <div className="panier-items">
                  {panier.map(item => (
                    <div key={item.id} className="panier-item">
                      <div className="item-info">
                        <h4>{item.nom}</h4>
                        <p>{item.prix.toLocaleString()} GNF</p>
                      </div>
                      <div className="item-actions">
                        <button
                          className="btn-qty"
                          onClick={() => modifierQuantite(item.id, item.quantite - 1)}
                        >
                          −
                        </button>
                        <span className="qty">{item.quantite}</span>
                        <button
                          className="btn-qty"
                          onClick={() => modifierQuantite(item.id, item.quantite + 1)}
                        >
                          +
                        </button>
                        <button
                          className="btn-supprimer"
                          onClick={() => retirerDuPanier(item.id)}
                        >
                          🗑️
                        </button>
                      </div>
                      <div className="item-total">
                        {(item.prix * item.quantite).toLocaleString()} GNF
                      </div>
                    </div>
                  ))}
                </div>

                <div className="panier-total">
                  <div className="total-row">
                    <span>Total</span>
                    <span className="total-amount">{calculerTotal().toLocaleString()} GNF</span>
                  </div>
                </div>

                <div className="client-section">
                  <label>Informations client (optionnel)</label>
                  <input
                    type="text"
                    placeholder="Nom"
                    value={nomClient}
                    onChange={(e) => setNomClient(e.target.value)}
                    className="input-client"
                  />
                  <input
                    type="text"
                    placeholder="Prénom"
                    value={prenomClient}
                    onChange={(e) => setPrenomClient(e.target.value)}
                    className="input-client"
                  />
                  <input
                    type="tel"
                    placeholder="Téléphone"
                    value={telephoneClient}
                    onChange={(e) => setTelephoneClient(e.target.value)}
                    className="input-client"
                  />
                </div>

                <div className="paiement-section">
                  <label>Mode de paiement</label>
                  <select
                    value={modePaiement}
                    onChange={(e) => setModePaiement(e.target.value)}
                    className="select-paiement"
                  >
                    <option value="especes">💵 Espèces</option>
                    <option value="mobile">📱 Mobile Money</option>
                    <option value="carte">💳 Carte bancaire</option>
                  </select>
                </div>

                <div className="panier-actions">
                  <button
                    className="btn-annuler"
                    onClick={() => setPanier([])}
                  >
                    ❌ Annuler
                  </button>
                  <button
                    className="btn-attente"
                    onClick={mettreEnAttente}
                  >
                    ⏸️ En attente
                  </button>
                  <button
                    className="btn-valider"
                    onClick={validerVente}
                  >
                    ✅ Valider
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={modalConfig.isOpen}
        onClose={closeModal}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onConfirm={modalConfig.onConfirm}
        showCancel={modalConfig.showCancel}
      />

      {/* Validation PIN */}
      <PinValidation
        isOpen={showPinValidation}
        onValidate={handlePinValidated}
        onCancel={handlePinCancelled}
        operation={operationType}
      />

      {afficherRecu && (
        <Recu
          vente={recuData}
          onClose={fermerRecu}
          onPrint={fermerRecu}
        />
      )}
    </div>
  );
}

export default VenteComptoir;
