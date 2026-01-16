import { useState } from 'react';
import './RecapitulatifCaisse.css';

function RecapitulatifCaisse() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState('all');
  const [posFilter, setPosFilter] = useState('all');

  // Données de démonstration
  const recap = {
    especes: 4500000,
    mobile: 3200000,
    carte: 1800000,
    cheque: 750000,
    credit: 1250000,
    total: 11500000,
    nbTransactions: 47
  };

  const transactions = [
    { id: 'VT-2026-001', heure: '08:15', client: 'SARL ALPHA', methode: 'especes', montant: 450000, pos_id: 1, pos_name: 'Conakry Centre' },
    { id: 'VT-2026-002', heure: '09:30', client: 'Mamadou Diallo', methode: 'mobile', montant: 320000, pos_id: 2, pos_name: 'Kindia' },
    { id: 'VT-2026-003', heure: '10:45', client: 'Entreprise BETA', methode: 'carte', montant: 780000, pos_id: 1, pos_name: 'Conakry Centre' },
    { id: 'VT-2026-004', heure: '11:20', client: 'Fatou Camara', methode: 'especes', montant: 125000, pos_id: 3, pos_name: 'Mamou' },
    { id: 'VT-2026-005', heure: '14:00', client: 'Commerce GAMMA', methode: 'cheque', montant: 550000, pos_id: 2, pos_name: 'Kindia' },
    { id: 'VT-2026-006', heure: '15:30', client: 'Abdoulaye Bah', methode: 'mobile', montant: 280000, pos_id: 1, pos_name: 'Conakry Centre' },
    { id: 'VT-2026-007', heure: '16:45', client: 'SARL DELTA', methode: 'credit', montant: 920000, pos_id: 3, pos_name: 'Mamou' }
  ];

  const getFilteredTransactions = () => {
    return transactions.filter(t => {
      const matchTab = activeTab === 'all' || t.methode === activeTab;
      const matchPos = posFilter === 'all' || t.pos_id === parseInt(posFilter);
      return matchTab && matchPos;
    });
  };

  const getPOSList = () => {
    const posSet = new Set(transactions.map(t => JSON.stringify({ id: t.pos_id, name: t.pos_name })));
    return Array.from(posSet).map(s => JSON.parse(s)).sort((a, b) => a.id - b.id);
  };

  const getPaymentIcon = (methode) => {
    const icons = {
      especes: '💵',
      mobile: '📱',
      carte: '💳',
      cheque: '📝',
      credit: '🏦'
    };
    return icons[methode] || '💰';
  };

  const handleExport = () => {
    // Créer le contenu CSV
    const headers = ['N° Transaction', 'Heure', 'Client', 'Point de Vente', 'Mode de paiement', 'Montant (GNF)'];
    const csvContent = [
      headers.join(','),
      ...getFilteredTransactions().map(t => 
        `${t.id},${t.heure},${t.client},${t.pos_name},${t.methode},${t.montant}`
      )
    ].join('\n');

    // Ajouter le récapitulatif au début
    const recap_summary = [
      `Récapitulatif de Caisse - ${selectedDate}`,
      '',
      'Méthode,Montant (GNF)',
      `Espèces,${recap.especes}`,
      `Mobile Money,${recap.mobile}`,
      `Carte bancaire,${recap.carte}`,
      `Chèque,${recap.cheque}`,
      `Crédit,${recap.credit}`,
      `Total,${recap.total}`,
      `Nombre de transactions,${recap.nbTransactions}`,
      '',
      'Détails des transactions',
      csvContent
    ].join('\n');

    // Créer et télécharger le fichier
    const blob = new Blob([recap_summary], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `recapitulatif_caisse_${selectedDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    // Créer une nouvelle fenêtre pour l'impression
    const printWindow = window.open('', '', 'height=842,width=595');
    
    printWindow.document.write('<!DOCTYPE html>');
    printWindow.document.write('<html><head>');
    printWindow.document.write('<meta charset="UTF-8">');
    printWindow.document.write('<title>Récapitulatif de Caisse - FRÈRE-UNIS</title>');
    printWindow.document.write('<style>');
    printWindow.document.write(`
      @page {
        size: A4;
        margin: 15mm;
      }
      
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      
      body {
        font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
        color: #2c3e50;
        line-height: 1.6;
        background: white;
      }
      
      .pdf-container {
        max-width: 210mm;
        margin: 0 auto;
        padding: 10mm;
        background: white;
      }
      
      /* En-tête professionnel */
      .pdf-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        padding-bottom: 20px;
        border-bottom: 4px solid #c0392b;
        margin-bottom: 30px;
      }
      
      .company-info {
        flex: 1;
      }
      
      .company-logo {
        font-size: 48px;
        color: #c0392b;
        margin-bottom: 8px;
        font-weight: bold;
      }
      
      .company-name {
        font-size: 28px;
        font-weight: 700;
        color: #c0392b;
        margin-bottom: 5px;
        letter-spacing: -0.5px;
      }
      
      .company-tagline {
        font-size: 13px;
        color: #7f8c8d;
        font-style: italic;
      }
      
      .document-info {
        text-align: right;
        background: linear-gradient(135deg, #c0392b 0%, #e74c3c 100%);
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
      }
      
      .document-title {
        font-size: 18px;
        font-weight: 700;
        margin-bottom: 8px;
        text-transform: uppercase;
        letter-spacing: 1px;
      }
      
      .document-date {
        font-size: 14px;
        opacity: 0.95;
      }
      
      .document-ref {
        font-size: 11px;
        margin-top: 5px;
        opacity: 0.85;
        font-family: 'Courier New', monospace;
      }
      
      /* Section date et période */
      .period-section {
        background: #ecf0f1;
        padding: 15px 20px;
        border-radius: 8px;
        margin-bottom: 25px;
        border-left: 5px solid #3498db;
      }
      
      .period-title {
        font-size: 12px;
        color: #7f8c8d;
        text-transform: uppercase;
        font-weight: 600;
        letter-spacing: 0.5px;
        margin-bottom: 5px;
      }
      
      .period-date {
        font-size: 18px;
        font-weight: 700;
        color: #2c3e50;
      }
      
      /* Grille de récapitulatif améliorée */
      .recap-section {
        margin-bottom: 30px;
      }
      
      .section-header {
        font-size: 16px;
        font-weight: 700;
        color: #c0392b;
        margin-bottom: 15px;
        padding-bottom: 8px;
        border-bottom: 2px solid #ecf0f1;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      
      .recap-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 15px;
        margin-bottom: 15px;
      }
      
      .recap-card {
        background: linear-gradient(to bottom, #ffffff 0%, #f8f9fa 100%);
        border: 2px solid #e9ecef;
        border-radius: 10px;
        padding: 18px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
      }
      
      .recap-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: linear-gradient(90deg, #c0392b, #e74c3c);
      }
      
      .recap-card.total-card {
        background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
        border-color: #27ae60;
        color: white;
        box-shadow: 0 4px 12px rgba(39, 174, 96, 0.25);
      }
      
      .recap-card.total-card::before {
        background: linear-gradient(90deg, #1e8449, #27ae60);
      }
      
      .recap-icon {
        font-size: 32px;
        margin-bottom: 10px;
        opacity: 0.9;
      }
      
      .recap-label {
        display: block;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        font-weight: 600;
        margin-bottom: 8px;
        opacity: 0.8;
      }
      
      .total-card .recap-label {
        opacity: 0.95;
      }
      
      .recap-value {
        display: block;
        font-size: 26px;
        font-weight: 700;
        line-height: 1.2;
        margin-bottom: 5px;
      }
      
      .recap-info {
        display: block;
        font-size: 10px;
        opacity: 0.7;
        font-weight: 500;
      }
      
      .total-card .recap-info {
        opacity: 0.9;
      }
      
      /* Tableau des transactions */
      .transactions-section {
        margin-top: 30px;
      }
      
      .table-wrapper {
        border: 2px solid #e9ecef;
        border-radius: 10px;
        overflow: hidden;
      }
      
      table {
        width: 100%;
        border-collapse: collapse;
      }
      
      thead {
        background: linear-gradient(135deg, #34495e 0%, #2c3e50 100%);
        color: white;
      }
      
      th {
        padding: 14px 12px;
        text-align: left;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.8px;
      }
      
      tbody tr {
        border-bottom: 1px solid #ecf0f1;
      }
      
      tbody tr:nth-child(even) {
        background: #f8f9fa;
      }
      
      tbody tr:last-child {
        border-bottom: none;
      }
      
      td {
        padding: 12px;
        font-size: 12px;
        color: #2c3e50;
      }
      
      .transaction-id {
        font-family: 'Courier New', monospace;
        font-weight: 700;
        color: #c0392b;
        font-size: 11px;
      }
      
      .payment-badge {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 20px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.3px;
        text-transform: uppercase;
      }
      
      .payment-badge.especes {
        background: #d4edda;
        color: #155724;
        border: 1px solid #c3e6cb;
      }
      
      .payment-badge.mobile {
        background: #d1ecf1;
        color: #0c5460;
        border: 1px solid #bee5eb;
      }
      
      .payment-badge.carte {
        background: #fff3cd;
        color: #856404;
        border: 1px solid #ffeaa7;
      }
      
      .payment-badge.cheque {
        background: #f8d7da;
        color: #721c24;
        border: 1px solid #f5c6cb;
      }
      
      .payment-badge.credit {
        background: #e2e3e5;
        color: #383d41;
        border: 1px solid #d6d8db;
      }
      
      .amount-cell {
        font-weight: 700;
        color: #27ae60;
        font-size: 13px;
      }
      
      /* Pied de page professionnel */
      .pdf-footer {
        margin-top: 40px;
        padding-top: 20px;
        border-top: 2px solid #ecf0f1;
      }
      
      .footer-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        margin-bottom: 15px;
      }
      
      .footer-section h4 {
        font-size: 11px;
        color: #7f8c8d;
        text-transform: uppercase;
        margin-bottom: 8px;
        font-weight: 600;
        letter-spacing: 0.5px;
      }
      
      .footer-section p {
        font-size: 10px;
        color: #95a5a6;
        line-height: 1.6;
      }
      
      .signatures {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 30px;
        margin-top: 40px;
      }
      
      .signature-box {
        text-align: center;
        padding-top: 15px;
      }
      
      .signature-line {
        border-top: 2px solid #2c3e50;
        margin-bottom: 8px;
        padding-top: 40px;
      }
      
      .signature-label {
        font-size: 11px;
        font-weight: 600;
        color: #7f8c8d;
        text-transform: uppercase;
      }
      
      .generation-info {
        text-align: center;
        margin-top: 20px;
        padding-top: 15px;
        border-top: 1px dashed #bdc3c7;
        font-size: 9px;
        color: #95a5a6;
      }
      
      /* Optimisations pour l'impression */
      @media print {
        body {
          margin: 0;
          padding: 0;
        }
        
        .pdf-container {
          margin: 0;
          padding: 0;
        }
        
        .recap-grid,
        .table-wrapper,
        .footer-grid {
          page-break-inside: avoid;
        }
        
        tbody tr {
          page-break-inside: avoid;
          page-break-after: auto;
        }
        
        thead {
          display: table-header-group;
        }
        
        tfoot {
          display: table-footer-group;
        }
      }
    `);
    printWindow.document.write('</style></head><body>');
    printWindow.document.write('<div class="pdf-container">');
    
    // En-tête professionnel
    printWindow.document.write(`
      <div class="pdf-header">
        <div class="company-info">
          <div class="company-logo">🏢</div>
          <div class="company-name">FRÈRE-UNIS</div>
          <div class="company-tagline">Système de Gestion Intégré</div>
        </div>
        <div class="document-info">
          <div class="document-title">Récapitulatif Caisse</div>
          <div class="document-date">${new Date(selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <div class="document-ref">REF: RC-${selectedDate.replace(/-/g, '')}</div>
        </div>
      </div>
    `);
    
    // Section période
    printWindow.document.write(`
      <div class="period-section">
        <div class="period-title">📅 Période de référence</div>
        <div class="period-date">${new Date(selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
      </div>
    `);
    
    // Section récapitulatif
    printWindow.document.write('<div class="recap-section">');
    printWindow.document.write('<h2 class="section-header"><span>💰</span> Synthèse des Encaissements</h2>');
    printWindow.document.write('<div class="recap-grid">');
    
    printWindow.document.write(`
      <div class="recap-card">
        <div class="recap-icon">💵</div>
        <span class="recap-label">Espèces</span>
        <span class="recap-value">${recap.especes.toLocaleString()}</span>
        <span class="recap-info">GNF</span>
      </div>
      <div class="recap-card">
        <div class="recap-icon">📱</div>
        <span class="recap-label">Mobile Money</span>
        <span class="recap-value">${recap.mobile.toLocaleString()}</span>
        <span class="recap-info">GNF</span>
      </div>
      <div class="recap-card">
        <div class="recap-icon">💳</div>
        <span class="recap-label">Carte Bancaire</span>
        <span class="recap-value">${recap.carte.toLocaleString()}</span>
        <span class="recap-info">GNF</span>
      </div>
      <div class="recap-card">
        <div class="recap-icon">📝</div>
        <span class="recap-label">Chèque</span>
        <span class="recap-value">${recap.cheque.toLocaleString()}</span>
        <span class="recap-info">GNF</span>
      </div>
      <div class="recap-card">
        <div class="recap-icon">🏦</div>
        <span class="recap-label">Crédit</span>
        <span class="recap-value">${recap.credit.toLocaleString()}</span>
        <span class="recap-info">GNF</span>
      </div>
      <div class="recap-card total-card">
        <div class="recap-icon">💰</div>
        <span class="recap-label">Encaissement Total</span>
        <span class="recap-value">${recap.total.toLocaleString()}</span>
        <span class="recap-info">${recap.nbTransactions} transactions enregistrées</span>
      </div>
    `);
    
    printWindow.document.write('</div></div>');
    
    // Section transactions
    printWindow.document.write('<div class="transactions-section">');
    printWindow.document.write('<h2 class="section-header"><span>📋</span> Détail des Transactions</h2>');
    printWindow.document.write('<div class="table-wrapper">');
    printWindow.document.write('<table>');
    printWindow.document.write(`
      <thead>
        <tr>
          <th>N° Transaction</th>
          <th>Heure</th>
          <th>Client</th>
          <th>Mode de Paiement</th>
          <th style="text-align: right;">Montant</th>
        </tr>
      </thead>
      <tbody>
    `);
    
    transactions.forEach(t => {
      printWindow.document.write(`
        <tr>
          <td class="transaction-id">${t.id}</td>
          <td>${t.heure}</td>
          <td>${t.client}</td>
          <td><span class="payment-badge ${t.methode}">${t.methode}</span></td>
          <td class="amount-cell" style="text-align: right;">${t.montant.toLocaleString()} GNF</td>
        </tr>
      `);
    });
    
    printWindow.document.write('</tbody></table></div></div>');
    
    // Pied de page professionnel
    printWindow.document.write(`
      <div class="pdf-footer">
        <div class="footer-grid">
          <div class="footer-section">
            <h4>À propos de ce document</h4>
            <p>Ce récapitulatif de caisse présente l'état détaillé des encaissements pour la période sélectionnée. Les montants sont exprimés en Francs Guinéens (GNF).</p>
          </div>
          <div class="footer-section">
            <h4>Informations de contact</h4>
            <p>FRÈRE-UNIS<br>Système de Gestion Intégré<br>Conakry, Guinée</p>
          </div>
        </div>
        
        <div class="signatures">
          <div class="signature-box">
            <div class="signature-line"></div>
            <div class="signature-label">Caissier(ère)</div>
          </div>
          <div class="signature-box">
            <div class="signature-line"></div>
            <div class="signature-label">Responsable</div>
          </div>
        </div>
        
        <div class="generation-info">
          Document généré automatiquement le ${new Date().toLocaleString('fr-FR', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
          })} - ERP FRÈRE-UNIS - Tous droits réservés
        </div>
      </div>
    `);
    
    printWindow.document.write('</div></body></html>');
    printWindow.document.close();
    
    // Attendre le chargement puis ouvrir le dialogue d'impression
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 500);
  };

  return (
    <div className="caisse-container">
      <div className="caisse-header">
        <h1>
          <span>💰</span>
          Récapitulatif de Caisse
        </h1>
        
        <div className="caisse-header-info">
          <div className="caisse-date">
            <span>📅</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          
          <div className="caisse-actions">
            <button className="btn-export" onClick={handleExport}>
              <span>📊</span>
              Exporter
            </button>
            <button className="btn-print" onClick={handlePrint}>
              <span>🖨️</span>
              Imprimer
            </button>
          </div>
        </div>
      </div>

      <div className="recap-stats">
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon">💵</div>
            <div className="stat-badge">Cash</div>
          </div>
          <div className="stat-content">
            <div className="stat-label">Espèces</div>
            <div className="stat-value">{recap.especes.toLocaleString()}</div>
            <div className="stat-info">GNF</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon">📱</div>
            <div className="stat-badge">Digital</div>
          </div>
          <div className="stat-content">
            <div className="stat-label">Mobile Money</div>
            <div className="stat-value">{recap.mobile.toLocaleString()}</div>
            <div className="stat-info">GNF</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon">💳</div>
            <div className="stat-badge">Card</div>
          </div>
          <div className="stat-content">
            <div className="stat-label">Carte bancaire</div>
            <div className="stat-value">{recap.carte.toLocaleString()}</div>
            <div className="stat-info">GNF</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon">📝</div>
            <div className="stat-badge">Check</div>
          </div>
          <div className="stat-content">
            <div className="stat-label">Chèque</div>
            <div className="stat-value">{recap.cheque.toLocaleString()}</div>
            <div className="stat-info">GNF</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon">🏦</div>
            <div className="stat-badge">Credit</div>
          </div>
          <div className="stat-content">
            <div className="stat-label">Crédit</div>
            <div className="stat-value">{recap.credit.toLocaleString()}</div>
            <div className="stat-info">GNF</div>
          </div>
        </div>

        <div className="stat-card total-card">
          <div className="stat-header">
            <div className="stat-icon">💰</div>
            <div className="stat-badge">Total</div>
          </div>
          <div className="stat-content">
            <div className="stat-label">Encaissement Total</div>
            <div className="stat-value">{recap.total.toLocaleString()}</div>
            <div className="stat-info">{recap.nbTransactions} transactions</div>
          </div>
        </div>
      </div>

      <div className="details-section">
        <div className="details-header">
          <h2>
            <span>📋</span>
            Détails des Transactions
          </h2>
          <div className="filter-section">
            <select value={posFilter} onChange={(e) => setPosFilter(e.target.value)} className="pos-filter">
              <option value="all">Tous les POS</option>
              {getPOSList().map(pos => (
                <option key={pos.id} value={pos.id}>{pos.name}</option>
              ))}
            </select>
            <div className="filter-tabs">
              <button 
                className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                Toutes
              </button>
              <button 
                className={`tab-btn ${activeTab === 'especes' ? 'active' : ''}`}
                onClick={() => setActiveTab('especes')}
              >
                Espèces
              </button>
              <button 
                className={`tab-btn ${activeTab === 'mobile' ? 'active' : ''}`}
                onClick={() => setActiveTab('mobile')}
              >
                Mobile
              </button>
              <button 
                className={`tab-btn ${activeTab === 'carte' ? 'active' : ''}`}
                onClick={() => setActiveTab('carte')}
              >
                Carte
              </button>
              <button 
                className={`tab-btn ${activeTab === 'cheque' ? 'active' : ''}`}
                onClick={() => setActiveTab('cheque')}
              >
                Chèque
              </button>
              <button 
                className={`tab-btn ${activeTab === 'credit' ? 'active' : ''}`}
                onClick={() => setActiveTab('credit')}
              >
                Crédit
              </button>
            </div>
          </div>
        </div>

        {getFilteredTransactions().length > 0 ? (
          <table className="transactions-table">
            <thead>
              <tr>
                <th>N° Transaction</th>
                <th>Heure</th>
                <th>Client</th>
                <th>Point de Vente</th>
                <th>Mode de paiement</th>
                <th>Montant</th>
              </tr>
            </thead>
            <tbody>
              {getFilteredTransactions().map((transaction) => (
                <tr key={transaction.id}>
                  <td className="transaction-id">{transaction.id}</td>
                  <td>{transaction.heure}</td>
                  <td>{transaction.client}</td>
                  <td className="pos-cell">
                    <span className="pos-badge">🏪 {transaction.pos_name}</span>
                  </td>
                  <td>
                    <span className={`payment-badge ${transaction.methode}`}>
                      {getPaymentIcon(transaction.methode)}
                      {transaction.methode.charAt(0).toUpperCase() + transaction.methode.slice(1)}
                    </span>
                  </td>
                  <td className="amount-cell">{transaction.montant.toLocaleString()} GNF</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state-caisse">
            <div className="empty-icon">📭</div>
            <h3>Aucune transaction</h3>
            <p>Aucune transaction enregistrée pour cette date et ce filtre</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default RecapitulatifCaisse;
