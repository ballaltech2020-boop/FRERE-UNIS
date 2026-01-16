import { useRef } from 'react';
import jsPDF from 'jspdf';
import './Recu.css';

function Recu({ vente, onClose, onPrint }) {
  const recuRef = useRef();

  const handlePrint = () => {
    window.print();
    if (onPrint) onPrint();
  };

  const handleGeneratePDF = () => {
    const doc = new jsPDF({
      format: [80, 297], // 80mm de largeur, hauteur auto
      unit: 'mm'
    });

    // Configuration
    const pageWidth = 80;
    const margin = 5;
    let yPos = margin;
    const lineHeight = 4;

    // Fonction helper pour ajouter du texte centré
    const addCenteredText = (text, fontSize = 10, isBold = false) => {
      doc.setFontSize(fontSize);
      if (isBold) doc.setFont(undefined, 'bold');
      else doc.setFont(undefined, 'normal');
      const textWidth = doc.getTextWidth(text);
      const xPos = (pageWidth - textWidth) / 2;
      doc.text(text, xPos, yPos);
      yPos += lineHeight;
    };

    // Fonction pour ajouter du texte aligné
    const addText = (label, value, fontSize = 8) => {
      doc.setFontSize(fontSize);
      doc.setFont(undefined, 'normal');
      doc.text(label, margin, yPos);
      const valueWidth = doc.getTextWidth(value);
      doc.text(value, pageWidth - margin - valueWidth, yPos);
      yPos += lineHeight;
    };

    // Fonction pour ligne pointillée
    const addDashedLine = () => {
      doc.setLineDash([1, 1]);
      doc.line(margin, yPos, pageWidth - margin, yPos);
      doc.setLineDash([]);
      yPos += lineHeight;
    };

    // En-tête
    addCenteredText('FRÈRES-UNIS', 16, true);
    addCenteredText('Commerce Général', 9);
    yPos += 2;
    addDashedLine();

    // Informations de vente
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    
    const dateStr = formatDate(vente.date);
    addText('Date:', dateStr, 8);
    addText('Reçu N°:', `#${vente.id || 'TEMP'}`, 8);
    
    const typeStr = vente.typeVente === 'magasin' ? 'Magasin' : 'Restaurant';
    addText('Type:', typeStr, 8);

    if (vente.client && (vente.client.nom || vente.client.prenom)) {
      const clientName = `${vente.client.prenom || ''} ${vente.client.nom || ''}`.trim();
      if (clientName) {
        doc.text('Client:', margin, yPos);
        yPos += lineHeight;
        doc.text(clientName, margin + 5, yPos);
        yPos += lineHeight;
        if (vente.client.telephone) {
          doc.text(vente.client.telephone, margin + 5, yPos);
          yPos += lineHeight;
        }
      }
    }

    yPos += 2;
    addDashedLine();

    // En-tête du tableau
    doc.setFontSize(8);
    doc.setFont(undefined, 'bold');
    doc.text('Qté', margin, yPos);
    doc.text('Article', margin + 10, yPos);
    doc.text('P.U.', pageWidth - margin - 25, yPos);
    doc.text('Total', pageWidth - margin - 12, yPos, { align: 'right' });
    yPos += lineHeight;
    doc.setFont(undefined, 'normal');

    // Produits
    vente.produits.forEach((item) => {
      // Qté
      doc.text(item.quantite.toString(), margin + 2, yPos);
      
      // Nom du produit (tronquer si trop long)
      let nomProduit = item.nom;
      if (nomProduit.length > 20) {
        nomProduit = nomProduit.substring(0, 17) + '...';
      }
      doc.text(nomProduit, margin + 10, yPos);
      
      // Prix unitaire
      const prixUnitaire = item.prix.toLocaleString('fr-FR');
      doc.text(prixUnitaire, pageWidth - margin - 25, yPos);
      
      // Total
      const total = (item.prix * item.quantite).toLocaleString('fr-FR');
      const totalWidth = doc.getTextWidth(total);
      doc.text(total, pageWidth - margin - totalWidth, yPos);
      
      yPos += lineHeight;
    });

    yPos += 2;
    addDashedLine();

    // Totaux
    const nbArticles = vente.produits.reduce((sum, p) => sum + p.quantite, 0);
    addText('Nombre d\'articles:', nbArticles.toString(), 9);
    
    yPos += 2;
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.text('TOTAL À PAYER:', margin, yPos);
    const montantTotal = `${vente.total.toLocaleString('fr-FR')} GNF`;
    const montantWidth = doc.getTextWidth(montantTotal);
    doc.text(montantTotal, pageWidth - margin - montantWidth, yPos);
    yPos += lineHeight + 2;
    doc.setFont(undefined, 'normal');

    addDashedLine();

    // Mode de paiement
    doc.setFontSize(8);
    let modePaiement = '';
    if (vente.modePaiement === 'especes') modePaiement = 'Espèces';
    else if (vente.modePaiement === 'mobile') modePaiement = 'Mobile Money';
    else if (vente.modePaiement === 'carte') modePaiement = 'Carte bancaire';
    
    addText('Paiement:', modePaiement, 9);

    yPos += 2;
    addDashedLine();

    // Footer
    yPos += 2;
    addCenteredText('Merci de votre visite !', 10, true);
    addCenteredText('À bientôt', 9);
    yPos += 2;
    addCenteredText('Conakry, Guinée', 7);
    addCenteredText('Tél: +224 XXX XX XX XX', 7);

    // Sauvegarder le PDF
    const fileName = `Recu_${vente.id || 'TEMP'}.pdf`;
    doc.save(fileName);
    
    if (onPrint) onPrint();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  if (!vente) return null;

  return (
    <div className="recu-overlay">
      <div className="recu-modal">
        <div className="recu-actions no-print">
          <button className="btn-pdf" onClick={handleGeneratePDF}>
            📄 Télécharger PDF
          </button>
          <button className="btn-print" onClick={handlePrint}>
            🖨️ Imprimer
          </button>
          <button className="btn-close-recu" onClick={onClose}>
            ✕ Fermer
          </button>
        </div>

        <div className="recu-content" ref={recuRef}>
          <div className="recu-header">
            <h1 className="recu-company">FRÈRES-UNIS</h1>
            <p className="recu-tagline">Commerce Général</p>
            <div className="recu-separator"></div>
          </div>

          <div className="recu-info">
            <div className="info-row">
              <span className="info-label">Date:</span>
              <span className="info-value">{formatDate(vente.date)}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Reçu N°:</span>
              <span className="info-value">#{vente.id || 'TEMP'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Type:</span>
              <span className="info-value">{vente.typeVente === 'magasin' ? '🏪 Magasin' : '🍽️ Restaurant'}</span>
            </div>
            {vente.client && (vente.client.nom || vente.client.prenom) && (
              <div className="info-row">
                <span className="info-label">Client:</span>
                <span className="info-value">
                  {vente.client.prenom} {vente.client.nom}
                  {vente.client.telephone && ` - ${vente.client.telephone}`}
                </span>
              </div>
            )}
          </div>

          <div className="recu-separator"></div>

          <table className="recu-table">
            <thead>
              <tr>
                <th>Qté</th>
                <th>Article</th>
                <th>P.U.</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {vente.produits.map((item, index) => (
                <tr key={index}>
                  <td className="qty-cell">{item.quantite}</td>
                  <td className="product-cell">{item.nom}</td>
                  <td className="price-cell">{item.prix.toLocaleString()}</td>
                  <td className="total-cell">{(item.prix * item.quantite).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="recu-separator"></div>

          <div className="recu-totals">
            <div className="total-row">
              <span className="total-label">💰 Nombre d'articles:</span>
              <span className="total-value">{vente.produits.reduce((sum, p) => sum + p.quantite, 0)}</span>
            </div>
            <div className="total-row grand-total">
              <span className="total-label">💰 TOTAL À PAYER:</span>
              <span className="total-value">{vente.total.toLocaleString()} GNF</span>
            </div>
          </div>

          <div className="recu-payment">
            <div className="payment-row">
              <span className="payment-label">Mode de paiement:</span>
              <span className="payment-value">
                {vente.modePaiement === 'especes' && '💵 Espèces'}
                {vente.modePaiement === 'mobile' && '📱 Mobile Money'}
                {vente.modePaiement === 'carte' && '💳 Carte bancaire'}
              </span>
            </div>
          </div>

          <div className="recu-separator"></div>

          <div className="recu-footer">
            <p className="footer-text">Merci de votre visite !</p>
            <p className="footer-text">À bientôt</p>
            <p className="footer-contact">Conakry, Guinée</p>
            <p className="footer-contact">Tél: +224 XXX XX XX XX</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Recu;
