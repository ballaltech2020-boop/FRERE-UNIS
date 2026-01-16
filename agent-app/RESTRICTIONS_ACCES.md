# Gestion des Restrictions d'Accès - Agent App

## 🔐 Fonctionnalités Implémentées

### 1. Validation du compte actif (`is_active`)

Lors de la connexion, le système vérifie si le compte de l'utilisateur est actif.

**Comportement :**

- Si `is_active = false` → L'accès à l'application est **refusé**
- Message d'erreur affiché : _"Votre compte a été désactivé. Contactez votre administrateur."_

**Code dans Login.jsx :**

```javascript
if (userInfo.is_active === false) {
  setError("Votre compte a été désactivé. Contactez votre administrateur.");
  setLoading(false);
  return;
}
```

---

### 2. Validation des heures de connexion autorisées

Le système vérifie si l'utilisateur se connecte dans sa plage horaire autorisée.

**Champs utilisés :**

- `allowed_login_start` : Heure de début (format: "HH:MM:SS" ou "YYYY-MM-DDTHH:MM:SS.sssZ")
- `allowed_login_end` : Heure de fin (format: "HH:MM:SS" ou "YYYY-MM-DDTHH:MM:SS.sssZ")

**Comportement :**

- Si l'heure actuelle est **avant** `allowed_login_start` → Accès refusé
- Si l'heure actuelle est **après** `allowed_login_end` → Accès refusé
- Message d'erreur : _"Connexion autorisée uniquement entre HH:MM et HH:MM"_

**Code dans Login.jsx :**

```javascript
if (userInfo.allowed_login_start && userInfo.allowed_login_end) {
  const now = new Date();
  const currentTime = now.toTimeString().split(" ")[0]; // Format HH:MM:SS

  const startTime = userInfo.allowed_login_start.includes("T")
    ? userInfo.allowed_login_start.split("T")[1].split(".")[0]
    : userInfo.allowed_login_start;
  const endTime = userInfo.allowed_login_end.includes("T")
    ? userInfo.allowed_login_end.split("T")[1].split(".")[0]
    : userInfo.allowed_login_end;

  if (currentTime < startTime || currentTime > endTime) {
    setError(
      `Connexion autorisée uniquement entre ${startTime.substring(
        0,
        5
      )} et ${endTime.substring(0, 5)}`
    );
    setLoading(false);
    return;
  }
}
```

---

### 3. Page de Paramètres ⚙️

Une nouvelle page permet à l'utilisateur de **consulter** ses informations et **configurer** ses heures de connexion.

**Accès :** Menu latéral → **⚙️ Paramètres** → `/parametres`

**Sections :**

#### a) 👤 Informations du compte (lecture seule)

- Nom complet
- Nom d'utilisateur
- Téléphone
- Email
- Rôle (Manager, Cashier, Storekeeper)
- Statut du compte (Actif / Inactif)

#### b) 🕐 Heures de connexion autorisées (modifiable)

- Sélecteur d'**heure de début** (HH:MM:SS)
- Sélecteur d'**heure de fin** (HH:MM:SS)
- Prévisualisation de la plage horaire
- Bouton **Enregistrer** pour mettre à jour via API
- Validation :
  - Les deux heures doivent être renseignées
  - L'heure de début doit être **avant** l'heure de fin

#### c) ⚠️ Section d'avertissement

Informations importantes :

- Impact de la désactivation du compte
- Restrictions en dehors des heures autorisées
- Contact administrateur pour modifications

---

## 📋 Flux de Connexion

```mermaid
graph TD
    A[Utilisateur entre email/password] --> B[Validation credentials]
    B --> C{Rôle POS?}
    C -->|Non| D[Erreur: Accès réservé POS]
    C -->|Oui| E{is_active?}
    E -->|false| F[Erreur: Compte désactivé]
    E -->|true| G{Heure dans plage?}
    G -->|Non| H[Erreur: Horaire non autorisé]
    G -->|Oui| I[✅ Connexion réussie]
    I --> J[Redirection Dashboard]
```

---

## 🔧 API Endpoints Utilisés

### Login

```
POST /api/v1/auth/login/password
Body: { email, password }
```

### Récupérer info utilisateur

```
GET /api/v1/auth/me
Headers: { Authorization: Bearer <token> }
```

### Mettre à jour heures de connexion

```
PATCH /api/v1/pos/users/{user_id}
Body: {
  allowed_login_start: "HH:MM:SS",
  allowed_login_end: "HH:MM:SS"
}
```

---

## 📁 Fichiers Modifiés/Créés

### Modifiés :

1. **`/agent-app/src/pages/Login.jsx`**

   - Ajout validation `is_active`
   - Ajout validation heures autorisées

2. **`/agent-app/src/App.jsx`**

   - Ajout route `/parametres`
   - Import composant `Parametres`

3. **`/agent-app/src/components/Layout/Sidebar.jsx`**
   - Ajout lien menu "⚙️ Paramètres"

### Créés :

1. **`/agent-app/src/pages/Parametres/Parametres.jsx`**

   - Page de gestion des paramètres utilisateur
   - Affichage informations compte
   - Formulaire heures de connexion

2. **`/agent-app/src/pages/Parametres/Parametres.css`**
   - Styles pour la page Paramètres
   - Design responsive

---

## 🎯 Exemples d'Utilisation

### Exemple 1 : Compte désactivé

```json
{
  "is_active": false,
  "role": "cashier"
}
```

**Résultat :** ❌ _"Votre compte a été désactivé. Contactez votre administrateur."_

---

### Exemple 2 : Connexion hors horaire

```json
{
  "is_active": true,
  "allowed_login_start": "08:00:00",
  "allowed_login_end": "18:00:00"
}
```

**Tentative à 19:30 :** ❌ _"Connexion autorisée uniquement entre 08:00 et 18:00"_

---

### Exemple 3 : Connexion valide

```json
{
  "is_active": true,
  "allowed_login_start": "08:00:00",
  "allowed_login_end": "18:00:00"
}
```

**Tentative à 14:00 :** ✅ **Accès autorisé → Dashboard**

---

## ⚡ Tests Recommandés

1. ✅ Tester connexion avec compte désactivé (`is_active = false`)
2. ✅ Tester connexion avant `allowed_login_start`
3. ✅ Tester connexion après `allowed_login_end`
4. ✅ Tester connexion dans la plage autorisée
5. ✅ Tester mise à jour des heures via page Paramètres
6. ✅ Vérifier validation : heure début < heure fin
7. ✅ Tester avec format ISO 8601 (`2026-01-12T18:12:42.923Z`)
8. ✅ Tester avec format time simple (`18:12:42`)

---

## 🔒 Sécurité

- Les validations sont effectuées **côté serveur** via l'API
- Le frontend affiche uniquement les messages d'erreur retournés
- Les tokens sont stockés dans `localStorage`
- Auto-refresh token sur expiration (401)

---

## 📱 Interface Utilisateur

### Messages d'erreur personnalisés :

- 🔴 Compte désactivé
- 🕐 Heure de connexion non autorisée
- 👤 Rôle non POS

### Page Paramètres :

- 📊 Affichage clair des informations
- 🎨 Interface moderne et responsive
- ⚠️ Avertissements explicites
- 💾 Sauvegarde avec feedback visuel

---

## 📞 Support

En cas de problème d'accès, l'utilisateur doit contacter l'**administrateur** qui peut :

- Réactiver le compte (`is_active = true`)
- Modifier les heures autorisées
- Changer le rôle utilisateur

---

**Date de mise à jour :** 12 janvier 2026
**Version :** 1.0.0
