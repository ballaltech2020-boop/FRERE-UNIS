# CLIENT-APP - DOCUMENTATION COMPLÈTE

## 📋 Vue d'ensemble

Application web pour les clients de FRÈRE-UNIS permettant de gérer leurs factures, paiements et retours de produits.

## 🎨 Caractéristiques

### Design

- **Thème** : Rouge (#dc2626, #b91c1c)
- **Style** : Moderne, professionnel avec gradients et animations
- **Responsive** : Compatible mobile, tablette et desktop

### Fonctionnalités principales

1. **Inscription client**

   - Formulaire en 3 étapes
   - Upload de photos (visage, pièce d'identité recto/verso)
   - Validation des documents
   - Système d'approbation

2. **Dashboard**

   - Statistiques : factures, paiements, retours
   - Activités récentes
   - Actions rapides

3. **Gestion des factures**

   - Liste paginée
   - Détails complets
   - Statuts : paid, pending, cancelled
   - Bouton de paiement direct

4. **Gestion des paiements**

   - Historique complet
   - Méthodes : cash, card, mobile_money, bank_transfer
   - Statuts : completed, pending, failed, cancelled

5. **Gestion des retours**

   - Création de demandes
   - Suivi des statuts
   - Notes et raisons
   - Statuts : pending, approved, rejected, completed

6. **Profil utilisateur**
   - Affichage des informations
   - Modification du profil
   - Détails du compte

## 📁 Structure des fichiers

```
client-app/
├── src/
│   ├── components/
│   │   └── Layout/
│   │       ├── MainLayout.jsx        # Layout principal avec header/nav/footer
│   │       └── MainLayout.css
│   ├── pages/
│   │   ├── Login.jsx                 # Page de connexion
│   │   ├── Login.css
│   │   ├── Register.jsx              # Inscription client (3 étapes)
│   │   ├── Register.css
│   │   ├── RegisterSuccess.jsx       # Page de confirmation
│   │   ├── RegisterSuccess.css
│   │   ├── Dashboard.jsx             # Tableau de bord
│   │   ├── Dashboard.css
│   │   ├── Profile.jsx               # Profil utilisateur
│   │   ├── Profile.css
│   │   ├── Invoices.jsx              # Liste des factures
│   │   ├── Invoices.css
│   │   ├── Payments.jsx              # Historique paiements
│   │   ├── Payments.css
│   │   ├── Returns.jsx               # Liste des retours
│   │   ├── Returns.css
│   │   ├── NewReturn.jsx             # Créer un retour
│   │   └── NewReturn.css
│   ├── services/
│   │   └── api.js                    # Services API
│   └── App.jsx                       # Routes principales
```

## 🔗 Routes

### Routes publiques

- `/login` - Connexion
- `/register` - Inscription client
- `/register-success` - Confirmation d'inscription

### Routes protégées (nécessitent authentification)

- `/` - Redirige vers /dashboard
- `/dashboard` - Tableau de bord
- `/profile` - Profil utilisateur
- `/invoices` - Liste des factures
- `/payments` - Historique des paiements
- `/returns` - Liste des retours
- `/returns/new` - Créer une demande de retour

## 🔌 API Endpoints utilisés

### Client Approvals

- `POST /api/v1/clients/approvals` - Inscription client
- `GET /api/v1/clients/approvals` - Liste des demandes
- `PATCH /api/v1/clients/approvals/{id}` - Révision d'une demande

### Client Management

- `GET /api/v1/clients/{client_id}` - Infos client
- `PATCH /api/v1/clients/{client_id}` - Modifier profil
- `GET /api/v1/clients/{client_id}/invoices` - Factures
- `GET /api/v1/clients/{client_id}/payments` - Paiements
- `POST /api/v1/clients/{client_id}/payments` - Créer paiement

### Client Returns

- `GET /api/v1/clients/client-returns` - Liste des retours
- `POST /api/v1/clients/client-returns` - Créer un retour

## 🚀 Démarrage

```bash
# Installation
cd client-app
npm install

# Développement
npm run dev

# Build
npm run build
```

## ✅ Fonctionnalités implémentées

- [x] Page de connexion avec PIN
- [x] Page d'inscription en 3 étapes
- [x] Dashboard avec statistiques
- [x] Gestion du profil
- [x] Liste et détails des factures
- [x] Historique des paiements
- [x] Gestion des retours
- [x] Navigation responsive
- [x] Protection des routes
- [x] Gestion des erreurs
- [x] États de chargement

## 📝 Notes importantes

1. **Upload de fichiers** : L'API attend un FormData avec les photos
2. **Pagination** : Paramètres `page` et `page_size` pour les listes
3. **Tokens** : Auto-refresh géré dans api.js
4. **Couleurs** : Rouge #dc2626 et #b91c1c (thème FRÈRE-UNIS)
