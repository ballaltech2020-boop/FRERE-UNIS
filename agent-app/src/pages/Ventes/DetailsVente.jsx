import { useParams, useNavigate } from 'react-router-dom';
import './DetailsVente.css';

function DetailsVente() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Données de démonstration - À remplacer par un appel API avec l'id: ${id}
  const vente = {
    id: id || 'VT-2026-001',
    date: '2026-01-12',
    heure: '09:15',
    client: {
      nom: 'Mamadou Diallo',
      telephone: '+224 621 234 567',
      adresse: 'Matam, Conakry'
    },
    type: 'comptoir',
    statut: 'payee',
    vendeur: 'Fatoumata Bah',
    articles: [
      { id: 1, nom: 'Sac de Riz 50kg', quantite: 2, prixUnitaire: 200000, total: 400000 },
      { id: 2, nom: 'Huile végétale 5L', quantite: 3, prixUnitaire: 45000, total: 135000 },
      { id: 3, nom: 'Sucre 1kg', quantite: 5, prixUnitaire: 12000, total: 60000 }
    ],
    paiement: {
      methode: 'especes',
      montantTotal: 595000,
      montantRecu: 600000,
      monnaieRendue: 5000
    },
    remise: 0,
    notes: 'Client régulier - Livraison demandée'
  };

  const handlePrint = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Facture ${vente.id}</title>
        <style>
          @page { size: A4; margin: 15mm; }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            padding: 20px;
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #667eea;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .header h1 {
            color: #667eea;
            font-size: 32px;
            margin-bottom: 5px;
          }
          .header p {
            color: #666;
            font-size: 14px;
          }
          .facture-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
          }
          .info-block {
            flex: 1;
          }
          .info-block h3 {
            color: #667eea;
            margin-bottom: 10px;
            font-size: 16px;
          }
          .info-block p {
            margin: 5px 0;
            font-size: 14px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0;
          }
          th {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: 600;
          }
          td {
            padding: 12px;
            border-bottom: 1px solid #e5e7eb;
          }
          tr:hover {
            background: #f9fafb;
          }
          .totals {
            margin-top: 30px;
            float: right;
            width: 300px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #e5e7eb;
          }
          .total-row.grand-total {
            font-size: 20px;
            font-weight: bold;
            color: #667eea;
            border-top: 2px solid #667eea;
            border-bottom: 2px solid #667eea;
            padding: 15px 0;
          }
          .footer {
            margin-top: 80px;
            text-align: center;
            color: #666;
            font-size: 12px;
            clear: both;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
          }
          .badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 600;
          }
          .badge-success { background: #d1fae5; color: #065f46; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🏢 FRÈRE-UNIS</h1>
          <p>Commerce Général - Conakry, Guinée</p>
          <p>Tél: +224 XXX XXX XXX | Email: contact@frere-unis.com</p>
        </div>

        <div class="facture-info">
          <div class="info-block">
            <h3>📋 Informations Facture</h3>
            <p><strong>N° Facture:</strong> ${vente.id}</p>
            <p><strong>Date:</strong> ${new Date(vente.date).toLocaleDateString('fr-FR')}</p>
            <p><strong>Heure:</strong> ${vente.heure}</p>
            <p><strong>Vendeur:</strong> ${vente.vendeur}</p>
          </div>
          <div class="info-block">
            <h3>👤 Informations Client</h3>
            <p><strong>Nom:</strong> ${vente.client.nom}</p>
            <p><strong>Téléphone:</strong> ${vente.client.telephone}</p>
            <p><strong>Adresse:</strong> ${vente.client.adresse}</p>
            <p><strong>Statut:</strong> <span class="badge badge-success">Payée</span></p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Article</th>
              <th style="text-align: center;">Quantité</th>
              <th style="text-align: right;">Prix Unitaire</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${vente.articles.map(article => `
              <tr>
                <td>${article.nom}</td>
                <td style="text-align: center;">${article.quantite}</td>
                <td style="text-align: right;">${article.prixUnitaire.toLocaleString()} GNF</td>
                <td style="text-align: right;">${article.total.toLocaleString()} GNF</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="totals">
          <div class="total-row">
            <span>Sous-total:</span>
            <span>${vente.paiement.montantTotal.toLocaleString()} GNF</span>
          </div>
          <div class="total-row">
            <span>Remise:</span>
            <span>${vente.remise.toLocaleString()} GNF</span>
          </div>
          <div class="total-row grand-total">
            <span>TOTAL:</span>
            <span>${vente.paiement.montantTotal.toLocaleString()} GNF</span>
          </div>
          ${vente.paiement.methode === 'especes' ? `
            <div class="total-row">
              <span>Montant reçu:</span>
              <span>${vente.paiement.montantRecu.toLocaleString()} GNF</span>
            </div>
            <div class="total-row">
              <span>Monnaie rendue:</span>
              <span>${vente.paiement.monnaieRendue.toLocaleString()} GNF</span>
            </div>
          ` : ''}
        </div>

        <div class="footer">
          <p><strong>Merci pour votre confiance !</strong></p>
          <p>Document généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</p>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const getStatutBadge = (statut) => {
    const badges = {
      payee: { text: 'Payée', class: 'success' },
      credit: { text: 'Crédit', class: 'warning' },
      annulee: { text: 'Annulée', class: 'danger' }
    };
    return badges[statut] || { text: statut, class: 'default' };
  };

  const getTypeBadge = (type) => {
    const badges = {
      comptoir: { text: 'Comptoir', icon: '🛒' },
      partenaire: { text: 'Partenaire', icon: '🤝' },
      ordinaire: { text: 'Ordinaire', icon: '👤' }
    };
    return badges[type] || { text: type, icon: '💼' };
  };

  const getPaiementIcon = (methode) => {
    const icons = {
      especes: '💵',
      mobile: '📱',
      carte: '💳',
      cheque: '📝',
      credit: '🏦'
    };
    return icons[methode] || '💰';
  };

  return (
    <div className="details-container">
      <div className="details-header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          <span>←</span>
          Retour
        </button>
        <div className="header-actions">
          <button className="btn-print" onClick={handlePrint}>
            <span>🖨️</span>
            Imprimer
          </button>
        </div>
      </div>

      <div className="details-content">
        <div className="details-card">
          <div className="card-header">
            <div>
              <h1>{vente.id}</h1>
              <p className="date-info">
                {new Date(vente.date).toLocaleDateString('fr-FR')} à {vente.heure}
              </p>
            </div>
            <div className="header-badges">
              <span className={`statut-badge ${getStatutBadge(vente.statut).class}`}>
                {getStatutBadge(vente.statut).text}
              </span>
              <span className="type-badge">
                <span>{getTypeBadge(vente.type).icon}</span>
                {getTypeBadge(vente.type).text}
              </span>
            </div>
          </div>

          <div className="info-grid">
            <div className="info-section">
              <h3>👤 Informations Client</h3>
              <div className="info-content">
                <div className="info-row">
                  <span className="label">Nom:</span>
                  <span className="value">{vente.client.nom}</span>
                </div>
                <div className="info-row">
                  <span className="label">Téléphone:</span>
                  <span className="value">{vente.client.telephone}</span>
                </div>
                <div className="info-row">
                  <span className="label">Adresse:</span>
                  <span className="value">{vente.client.adresse}</span>
                </div>
              </div>
            </div>

            <div className="info-section">
              <h3>💼 Informations Vente</h3>
              <div className="info-content">
                <div className="info-row">
                  <span className="label">Vendeur:</span>
                  <span className="value">{vente.vendeur}</span>
                </div>
                <div className="info-row">
                  <span className="label">Type:</span>
                  <span className="value">{getTypeBadge(vente.type).text}</span>
                </div>
                <div className="info-row">
                  <span className="label">Articles:</span>
                  <span className="value">{vente.articles.length} article(s)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="articles-section">
            <h3>📦 Articles vendus</h3>
            <div className="table-container">
              <table className="articles-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Quantité</th>
                    <th>Prix Unitaire</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {vente.articles.map((article) => (
                    <tr key={article.id}>
                      <td className="article-name">{article.nom}</td>
                      <td className="article-qty">{article.quantite}</td>
                      <td className="article-price">{article.prixUnitaire.toLocaleString()} GNF</td>
                      <td className="article-total">{article.total.toLocaleString()} GNF</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="payment-section">
            <h3>💳 Informations Paiement</h3>
            <div className="payment-details">
              <div className="payment-method">
                <span className="payment-icon">{getPaiementIcon(vente.paiement.methode)}</span>
                <span className="payment-label">
                  {vente.paiement.methode === 'especes' ? 'Espèces' :
                   vente.paiement.methode === 'mobile' ? 'Mobile Money' :
                   vente.paiement.methode === 'carte' ? 'Carte bancaire' :
                   vente.paiement.methode === 'cheque' ? 'Chèque' : 'Crédit'}
                </span>
              </div>
              <div className="payment-totals">
                <div className="total-row">
                  <span>Sous-total:</span>
                  <span>{vente.paiement.montantTotal.toLocaleString()} GNF</span>
                </div>
                {vente.remise > 0 && (
                  <div className="total-row">
                    <span>Remise:</span>
                    <span className="remise">-{vente.remise.toLocaleString()} GNF</span>
                  </div>
                )}
                <div className="total-row grand-total">
                  <span>TOTAL:</span>
                  <span>{vente.paiement.montantTotal.toLocaleString()} GNF</span>
                </div>
                {vente.paiement.methode === 'especes' && (
                  <>
                    <div className="total-row">
                      <span>Montant reçu:</span>
                      <span>{vente.paiement.montantRecu.toLocaleString()} GNF</span>
                    </div>
                    <div className="total-row">
                      <span>Monnaie rendue:</span>
                      <span className="monnaie">{vente.paiement.monnaieRendue.toLocaleString()} GNF</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {vente.notes && (
            <div className="notes-section">
              <h3>📝 Notes</h3>
              <p>{vente.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DetailsVente;
