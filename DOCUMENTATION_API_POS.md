# Documentation API POS (Points de Vente)

## Vue d'ensemble

L'API POS permet de gérer les Points de Vente (POS) du système ERP FRÈRE-UNIS. Tous les endpoints POS nécessitent une **authentification par token Bearer**.

---

## 1. Endpoint: GET /pos/list - Récupérer la liste des POS

### URL

```
GET /api/v1/pos/list?skip=0&limit=100
```

### Authentification

**Requise** ✅ - Token Bearer (Authorization: Bearer {access_token})

### Paramètres de requête (Query Parameters)

| Paramètre | Type    | Requis | Description                                        |
| --------- | ------- | ------ | -------------------------------------------------- |
| `skip`    | integer | Non    | Nombre de POS à sauter (pagination). Par défaut: 0 |
| `limit`   | integer | Non    | Nombre maximum de POS à retourner. Par défaut: 100 |

### Exemple de requête

```javascript
// JavaScript / React
import { getPOSList } from "./services/api";

const listPOS = async () => {
  try {
    const data = await getPOSList(0, 100); // skip=0, limit=100
    console.log(data);
  } catch (error) {
    console.error("Erreur:", error.message);
  }
};
```

### Format de la réponse

#### Cas de succès (HTTP 200)

```json
[
  {
    "id": 1,
    "nom": "Point de Vente Central",
    "adresse": "Kaloum, Conakry",
    "telephone": "+224 622 11 22 33",
    "responsable": "DIALLO Mamadou",
    "statut": "ouvert",
    "nombreVendeurs": 3,
    "nombreVentes": 45,
    "soldeJour": 2500000,
    "caisseOuverte": true
  },
  {
    "id": 2,
    "nom": "Point de Vente Mafanco",
    "adresse": "Marché Mafanco, Conakry",
    "telephone": "+224 622 33 44 55",
    "responsable": "CAMARA Fatoumata",
    "statut": "ouvert",
    "nombreVendeurs": 2,
    "nombreVentes": 28,
    "soldeJour": 1500000,
    "caisseOuverte": true
  },
  {
    "id": 3,
    "nom": "Point de Vente Ratoma",
    "adresse": "Quartier Ratoma, Conakry",
    "telephone": "+224 622 66 77 88",
    "responsable": "SYLLA Ibrahim",
    "statut": "ferme",
    "nombreVendeurs": 1,
    "nombreVentes": 0,
    "soldeJour": 0,
    "caisseOuverte": false
  }
]
```

---

## 2. Endpoint: GET /pos/{posId} - Récupérer un POS spécifique

### URL

```
GET /api/v1/pos/{posId}
```

### Authentification

**Requise** ✅ - Token Bearer

### Paramètres de route

| Paramètre | Type    | Requis | Description                 |
| --------- | ------- | ------ | --------------------------- |
| `posId`   | integer | Oui    | ID unique du point de vente |

### Exemple de requête

```javascript
const getPOS = async (posId) => {
  try {
    const data = await getPOS(1);
    console.log(data);
  } catch (error) {
    console.error("Erreur:", error.message);
  }
};
```

### Format de la réponse (HTTP 200)

```json
{
  "id": 1,
  "nom": "Point de Vente Central",
  "adresse": "Kaloum, Conakry",
  "telephone": "+224 622 11 22 33",
  "responsable": "DIALLO Mamadou",
  "statut": "ouvert",
  "nombreVendeurs": 3,
  "nombreVentes": 45,
  "soldeJour": 2500000,
  "caisseOuverte": true,
  "users": [
    {
      "id": 1,
      "first_name": "Mamadou",
      "last_name": "DIALLO",
      "username": "mamadou",
      "phone": "+224 622 11 22 33",
      "email": "mamadou@freresunis.com",
      "role": "responsable",
      "is_active": true
    }
  ]
}
```

---

## 3. Structure complète d'un POS

### Champs disponibles

| Champ            | Type    | Description                                             |
| ---------------- | ------- | ------------------------------------------------------- |
| `id`             | integer | Identifiant unique du POS                               |
| `nom`            | string  | Nom du point de vente (ex: "Point de Vente Central")    |
| `adresse`        | string  | Adresse physique du POS (ex: "Kaloum, Conakry")         |
| `telephone`      | string  | Numéro de téléphone du POS au format international      |
| `responsable`    | string  | Nom du responsable du point de vente                    |
| `statut`         | string  | État du POS: `"ouvert"` ou `"ferme"`                    |
| `nombreVendeurs` | integer | Nombre de vendeurs affectés au POS                      |
| `nombreVentes`   | integer | Nombre de transactions effectuées                       |
| `soldeJour`      | integer | Total des ventes du jour en GNF (Francs Guinéens)       |
| `caisseOuverte`  | boolean | État de la caisse: `true` (ouverte) ou `false` (fermée) |
| `users`          | array   | Liste des utilisateurs POS (voir section 4)             |

---

## 4. Structure d'un utilisateur POS

Chaque POS contient une liste d'utilisateurs avec les champs suivants:

```json
{
  "id": 1,
  "first_name": "Mamadou",
  "last_name": "DIALLO",
  "username": "mamadou",
  "phone": "+224 622 11 22 33",
  "email": "mamadou@freresunis.com",
  "role": "responsable",
  "is_active": true,
  "allowed_login_start": "09:00",
  "allowed_login_end": "18:00",
  "dateAffectation": "2025-12-01"
}
```

| Champ                 | Type    | Description                                             |
| --------------------- | ------- | ------------------------------------------------------- |
| `id`                  | integer | Identifiant unique de l'utilisateur                     |
| `first_name`          | string  | Prénom de l'utilisateur                                 |
| `last_name`           | string  | Nom de famille                                          |
| `username`            | string  | Nom d'utilisateur unique                                |
| `phone`               | string  | Numéro de téléphone                                     |
| `email`               | string  | Adresse email                                           |
| `role`                | string  | Rôle POS: `"responsable"`, `"cashier"`, `"storekeeper"` |
| `is_active`           | boolean | Indique si l'utilisateur est actif                      |
| `allowed_login_start` | string  | Heure de début d'accès (format HH:MM)                   |
| `allowed_login_end`   | string  | Heure de fin d'accès (format HH:MM)                     |
| `dateAffectation`     | string  | Date d'affectation au POS                               |

---

## 5. Type d'endpoint

### Endpoint pour "Tous les POS" ✅

```
GET /api/v1/pos/list?skip=0&limit=100
```

- **Retourne**: Liste de **TOUS les Points de Vente** du système
- **Scope**: Administrateur uniquement
- **Cas d'usage**: Afficher la liste complète des POS dans le tableau de bord admin

### Endpoint pour "Mon POS" ❌

```
Pas de endpoint dédié pour "mon POS"
```

- Vous devez utiliser `GET /pos/list` et filtrer les résultats côté client
- Ou récupérer l'ID du POS de l'utilisateur connecté via `/auth/me` et appeler `GET /pos/{posId}`

---

## 6. Codes d'erreur possibles

| Code HTTP | Description                                         |
| --------- | --------------------------------------------------- |
| `200`     | Succès - Données retournées                         |
| `401`     | Non authentifié - Token manquant ou expiré          |
| `403`     | Non autorisé - Vous n'avez pas accès à cet endpoint |
| `404`     | Non trouvé - Le POS avec cet ID n'existe pas        |
| `500`     | Erreur serveur                                      |

### Exemple de réponse d'erreur (HTTP 401)

```json
{
  "detail": "Not authenticated"
}
```

### Exemple de réponse d'erreur (HTTP 404)

```json
{
  "detail": "POS not found"
}
```

---

## 7. Implémentation dans les applications

### Dans `admin-app` (Admin)

```javascript
// File: admin-app/src/services/api.js

export const getPOSList = async (skip = 0, limit = 100) => {
  return await apiRequest(`/pos/list?skip=${skip}&limit=${limit}`, {
    method: "GET",
  });
};

export const getPOS = async (posId) => {
  return await apiRequest(`/pos/${posId}`, { method: "GET" });
};
```

**Utilisation dans les pages:**

```javascript
// File: admin-app/src/pages/PointsVente/PointsVente.jsx
import { getPOSList } from "../../services/api";

const loadPointsVente = async () => {
  try {
    const data = await getPOSList();
    setPointsVente(Array.isArray(data) ? data : []);
  } catch (err) {
    setError(err.message);
  }
};
```

### Dans `agent-app` (Agent)

```javascript
// File: agent-app/src/services/api.js
// NOTE: getPOSList n'est pas disponible dans agent-app
// Les agents accèdent uniquement à leur POS via /pos/{posId}

export const getPOS = async (posId) => {
  return await apiRequest(`/pos/${posId}`, { method: "GET" });
};
```

---

## 8. Filtres et statuts possibles

### Statuts de POS

- `"ouvert"` : Point de vente ouvert et actif
- `"ferme"` : Point de vente fermé

### Rôles d'utilisateur POS

- `"responsable"` : Responsable du POS
- `"cashier"` : Caissier
- `"storekeeper"` : Magasinier

---

## 9. Exemple complet d'utilisation

```javascript
// Charger tous les POS avec détails
const loadAllPOS = async () => {
  try {
    // Récupérer la liste
    const posList = await getPOSList(0, 100);

    // Charger les détails de chaque POS
    const detailedPOS = await Promise.all(posList.map((pos) => getPOS(pos.id)));

    return detailedPOS;
  } catch (error) {
    console.error("Erreur lors du chargement des POS:", error);
    return [];
  }
};

// Trouver un POS par ID
const findPOS = async (posId) => {
  try {
    const pos = await getPOS(posId);
    return pos;
  } catch (error) {
    console.error("Erreur lors du chargement du POS:", error);
    return null;
  }
};
```

---

## 10. Points importants à retenir

✅ **AUTHENTICATION REQUISE** - Tous les endpoints POS nécessitent un token Bearer valide

✅ **TOUS LES POS** - L'endpoint `/pos/list` retourne tous les POS du système

❌ **PAS DE "MON POS"** - Il n'y a pas d'endpoint dédié pour récupérer le POS de l'utilisateur connecté

✅ **PAGINATION** - Utilisez `skip` et `limit` pour paginer les résultats

✅ **STRUCTURE COHÉRENTE** - Les champs sont cohérents entre `/pos/list` et `/pos/{posId}`

---

## Dernière mise à jour

14 janvier 2026
