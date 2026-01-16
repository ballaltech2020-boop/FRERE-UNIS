# 🧪 Guide de Test - Restrictions d'Accès Agent App

## ✅ Tests à Effectuer

### Test 1 : Compte Désactivé

**Objectif :** Vérifier qu'un utilisateur avec `is_active = false` ne peut pas se connecter

**Étapes :**

1. Ouvrir l'agent-app (http://localhost:5175)
2. Se connecter avec un compte désactivé
3. **Résultat attendu :** Message d'erreur _"Votre compte a été désactivé. Contactez votre administrateur."_

**Données de test :**

```json
{
  "email": "test@example.com",
  "password": "password123",
  "is_active": false
}
```

---

### Test 2 : Connexion Hors Horaire (Avant)

**Objectif :** Bloquer la connexion avant `allowed_login_start`

**Étapes :**

1. Configurer un utilisateur avec horaires : 08:00 - 18:00
2. Tenter connexion avant 08:00 (ou modifier l'heure système)
3. **Résultat attendu :** _"Connexion autorisée uniquement entre 08:00 et 18:00"_

**Données de test :**

```json
{
  "email": "agent@freres-unis.com",
  "is_active": true,
  "allowed_login_start": "08:00:00",
  "allowed_login_end": "18:00:00"
}
```

---

### Test 3 : Connexion Hors Horaire (Après)

**Objectif :** Bloquer la connexion après `allowed_login_end`

**Étapes :**

1. Utiliser le même compte qu'au Test 2
2. Tenter connexion après 18:00
3. **Résultat attendu :** Message d'erreur avec plage horaire

---

### Test 4 : Connexion Valide

**Objectif :** Permettre la connexion dans la plage autorisée

**Étapes :**

1. Se connecter entre 08:00 et 18:00
2. **Résultat attendu :** ✅ Redirection vers `/dashboard`

---

### Test 5 : Page Paramètres

**Objectif :** Vérifier l'affichage et la modification des heures

**Étapes :**

1. Se connecter avec succès
2. Cliquer sur **⚙️ Paramètres** dans le menu
3. Vérifier l'affichage des informations :
   - ✅ Nom, prénom, username
   - ✅ Téléphone, email
   - ✅ Rôle avec badge
   - ✅ Statut actif/inactif
4. Modifier les heures de connexion :
   - Saisir heure début : 09:00:00
   - Saisir heure fin : 17:00:00
5. Cliquer sur **💾 Enregistrer**
6. **Résultat attendu :** Message de succès ✅

---

### Test 6 : Validation Formulaire Heures

**Objectif :** Vérifier les validations du formulaire

**Cas à tester :**

#### a) Champs vides

- Ne pas remplir les heures
- Cliquer Enregistrer
- **Attendu :** Validation HTML "required"

#### b) Heure début > heure fin

- Début : 18:00
- Fin : 08:00
- **Attendu :** _"L'heure de début doit être avant l'heure de fin"_

#### c) Heures identiques

- Début : 10:00
- Fin : 10:00
- **Attendu :** Erreur de validation

---

### Test 7 : Format ISO 8601

**Objectif :** Gérer les formats de date complets

**Données de test :**

```json
{
  "allowed_login_start": "2026-01-12T08:00:00.000Z",
  "allowed_login_end": "2026-01-12T18:00:00.000Z"
}
```

**Étapes :**

1. API retourne le format ISO complet
2. L'application extrait HH:MM:SS
3. **Résultat attendu :** Validation correcte

---

### Test 8 : Rôle Non-POS

**Objectif :** Bloquer les utilisateurs non-POS

**Données de test :**

```json
{
  "email": "admin@freres-unis.com",
  "role": "admin",
  "is_active": true
}
```

**Étapes :**

1. Tenter connexion avec compte admin
2. **Résultat attendu :** _"Accès réservé aux utilisateurs POS uniquement"_

---

## 🎨 Tests UI/UX

### Page Login

- ✅ Message d'erreur bien visible (rouge, icône ⚠️)
- ✅ Loading state pendant connexion
- ✅ Bouton désactivé si champs invalides

### Page Paramètres

- ✅ Layout responsive (mobile/desktop)
- ✅ Sections bien organisées
- ✅ Badges de rôle colorés
- ✅ Input type="time" natif
- ✅ Prévisualisation plage horaire
- ✅ Boutons avec états disabled
- ✅ Animations et transitions

---

## 🔍 Tests Techniques

### localStorage

```javascript
// Vérifier stockage user_info
const userInfo = localStorage.getItem("user_info");
console.log(JSON.parse(userInfo));

// Doit contenir :
// - is_active
// - allowed_login_start
// - allowed_login_end
// - role
```

### API Calls

Vérifier dans DevTools → Network :

1. **POST /api/v1/auth/login/password**

   - Body: { email, password }
   - Response: tokens

2. **GET /api/v1/auth/me**

   - Headers: Authorization Bearer
   - Response: user info

3. **PATCH /api/v1/pos/users/{id}**
   - Body: { allowed_login_start, allowed_login_end }
   - Response: updated user

---

## 📊 Checklist Complète

- [ ] Test 1 : Compte désactivé bloqué
- [ ] Test 2 : Connexion avant horaire bloquée
- [ ] Test 3 : Connexion après horaire bloquée
- [ ] Test 4 : Connexion valide autorisée
- [ ] Test 5 : Page Paramètres accessible
- [ ] Test 6 : Validations formulaire OK
- [ ] Test 7 : Format ISO 8601 géré
- [ ] Test 8 : Rôle non-POS bloqué
- [ ] UI : Messages d'erreur clairs
- [ ] UI : Page responsive
- [ ] API : Calls corrects
- [ ] LocalStorage : Données persistées

---

## 🐛 Bugs Connus / À Vérifier

1. ⚠️ Si API retourne format time différent
2. ⚠️ Timezone à gérer (UTC vs local)
3. ⚠️ Gestion changement d'heure automatique
4. ⚠️ Refresh page sur modification heures

---

## 💡 Améliorations Futures

- 🔔 Notification avant expiration horaire
- 📅 Gestion par jour de semaine
- 🌍 Support timezone multiple
- 📊 Logs tentatives connexion
- 🔐 Double authentification PIN
- 📧 Email notification compte désactivé

---

**Testeur :** ******\_******  
**Date :** 12 janvier 2026  
**Status :** [ ] Validé [ ] En cours [ ] Échoué
