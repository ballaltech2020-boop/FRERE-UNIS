# ERP FRÈRE-UNIS - Applications Web

Système de gestion intégrée (ERP) pour la gestion des activités de restauration, commerciales, administratives et comptables.

## 📁 Structure du Projet

```
FRERE-UNIS/
├── admin-app/          # Application Web Administrateur
└── agent-app/          # Application Web Agent
```

## 🚀 Applications

### 1. Application Admin (`admin-app`)

Interface d'administration pour la gestion complète du système ERP.

**Thème de couleurs** : Violet/Mauve (#667eea → #764ba2)

**Pages disponibles** :

- `/` - Page de connexion administrateur
- `/forgot-password` - Réinitialisation du mot de passe

**Fonctionnalités** :

- Authentification sécurisée
- Récupération de mot de passe
- Interface responsive
- Validation des formulaires

### 2. Application Agent (`agent-app`)

Interface pour les agents terrain et le personnel opérationnel.

**Thème de couleurs** : Rose/Rouge (#f093fb → #f5576c)

**Pages disponibles** :

- `/` - Page de connexion agent
- `/forgot-password` - Réinitialisation du mot de passe

**Fonctionnalités** :

- Authentification sécurisée
- Récupération de mot de passe
- Interface responsive
- Validation des formulaires

## 🛠️ Technologies Utilisées

- **Framework** : React 18
- **Build Tool** : Vite 7
- **Routing** : React Router DOM v6
- **Styling** : CSS3 (CSS Modules)
- **Package Manager** : npm

## 📦 Installation

### Prérequis

- Node.js (v18 ou supérieur)
- npm ou yarn

### Installation de l'application Admin

```bash
cd admin-app
npm install
```

### Installation de l'application Agent

```bash
cd agent-app
npm install
```

## 🚀 Démarrage en Développement

### Lancer l'application Admin

```bash
cd admin-app
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

### Lancer l'application Agent

```bash
cd agent-app
npm run dev
```

L'application sera accessible sur `http://localhost:5174` (ou un autre port si 5173 est occupé)

## 📝 Scripts Disponibles

Pour chaque application :

- `npm run dev` - Démarrer le serveur de développement
- `npm run build` - Construire l'application pour la production
- `npm run preview` - Prévisualiser la version de production
- `npm run lint` - Vérifier le code avec ESLint

## 🎨 Caractéristiques des Interfaces

### Design Commun

- Interface moderne et épurée
- Formulaires avec validation en temps réel
- Messages d'erreur informatifs
- Animations et transitions fluides
- Design 100% responsive (mobile, tablette, desktop)
- Gradient de fond attractif

### Sécurité

- Validation côté client
- Protection contre les injections
- Gestion des états de chargement
- Messages d'erreur non-révélateurs

## 🔄 Prochaines Étapes

- [ ] Intégration avec l'API backend
- [ ] Gestion des tokens JWT
- [ ] Système de permissions et rôles
- [ ] Dashboard administrateur
- [ ] Dashboard agent
- [ ] Module de restauration
- [ ] Module commercial
- [ ] Module comptable
- [ ] Module de gestion des stocks
- [ ] Rapports et statistiques

## 📱 Pages à Développer

### Application Admin

- Dashboard principal
- Gestion des utilisateurs
- Gestion des agents
- Gestion des restaurants
- Comptabilité
- Rapports et analyses
- Paramètres système

### Application Agent

- Dashboard agent
- Gestion des commandes
- Gestion des clients
- Inventaire
- Rapports journaliers
- Profil personnel

## 🤝 Contribution

Ce projet est développé pour FRÈRE-UNIS. Pour toute question ou suggestion, veuillez contacter l'équipe de développement.

## 📄 License

Propriété de FRÈRE-UNIS © 2026

---

**Date de création** : 11 janvier 2026
**Dernière mise à jour** : 11 janvier 2026
