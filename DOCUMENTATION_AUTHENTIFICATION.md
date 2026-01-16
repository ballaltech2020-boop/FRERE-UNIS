# 🔐 Documentation Authentification - Gestion des Tokens Expirés

## Vue d'ensemble

Ce document explique comment le système gère l'expiration des tokens et la reconnexion automatique dans les applications FRÈRE-UNIS.

---

## ⚠️ Problème Identifié

**Avant la correction:**

- Si le token expirait, l'utilisateur **ne pouvait pas se reconnecter sur le même navigateur**
- Il était obligé de changer de navigateur pour accéder à l'application
- Cela était causé par un nettoyage incomplet du localStorage lors de la redirection

**Cause:**

- La redirection vers `/login` se faisait avec un délai (`setTimeout`)
- Le localStorage n'était pas complètement nettoyé avant le rechargement
- Les anciennes données restaient en cache, causant des conflits

---

## ✅ Solutions Implémentées

### 1. **Redirection Immédiate et Forcée**

```javascript
// ❌ AVANT (problématique)
setTimeout(() => {
  window.location.href = "/login";
}, 0);

// ✅ APRÈS (correct)
window.location.replace("/login");
```

**Avantages:**

- `window.location.replace()` remplace l'historique de navigation
- Pas de délai asynchrone qui pourrait créer des conflits
- Rechargement immédiat de la page

### 2. **Nettoyage Complet du localStorage**

Fonction `clearTokens()` qui supprime:

```javascript
localStorage.removeItem("access_token"); // Token d'accès
localStorage.removeItem("refresh_token"); // Token de rafraîchissement
localStorage.removeItem("user_info"); // Info utilisateur
localStorage.removeItem("pending_login"); // État login en attente (OTP)
```

### 3. **Meilleure Gestion du Refresh Token**

```javascript
export const refreshAccessToken = async () => {
  try {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      console.warn("⚠️ No refresh token available");
      return false;
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    // ✅ Si le refresh token est expiré/invalide, nettoyer complètement
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        clearTokens(); // Supprimer les tokens invalides
      }
      return false;
    }

    const data = await response.json();
    if (data.access_token) {
      setTokens(data.access_token, data.refresh_token);
      console.log("✅ Access token refreshed successfully");
      return true;
    }
    return false;
  } catch (error) {
    console.error("❌ Refresh token error:", error);
    clearTokens(); // Nettoyer en cas d'erreur
    return false;
  }
};
```

### 4. **Gestion des Erreurs 401 dans apiRequest**

```javascript
if (response.status === 401 && !options.skipAuth) {
  const refreshed = await refreshAccessToken();
  if (refreshed) {
    // Réessayer la requête avec le nouveau token
    headers["Authorization"] = `Bearer ${getAccessToken()}`;
    const retryResponse = await fetch(`${API_BASE_URL}${endpoint}`, config);
    // ...
  } else {
    // ✅ Nettoyage immédiat et redirection
    console.warn("⚠️ Token refresh failed - clearing session");
    clearTokens();
    window.location.replace("/login");
    throw new Error("Session expirée - Veuillez vous reconnecter");
  }
}
```

### 5. **Détection de Logout dans MainLayout (admin-app)**

```javascript
useEffect(() => {
  // Listener pour détecter les changements de tokens dans d'autres onglets
  const handleStorageChange = (e) => {
    if (e.key === "access_token" && !e.newValue) {
      console.log("📌 Token supprimé - redirection vers login");
      navigate("/login", { replace: true });
    }
  };

  window.addEventListener("storage", handleStorageChange);
  return () => window.removeEventListener("storage", handleStorageChange);
}, [navigate]);
```

---

## 🔄 Flux d'Authentification

### Flux Normal (Token valide)

```
Utilisateur effectue une action
  ↓
API vérifie le token
  ↓
✅ Token valide → Requête traitée normalement
```

### Flux d'Expiration du Token

```
Utilisateur effectue une action
  ↓
API retourne 401 (Unauthorized)
  ↓
apiRequest() détecte l'erreur 401
  ↓
Tentative de refresh du token via /auth/refresh
  ↓
✅ Refresh réussi:
   - Nouveaux tokens stockés
   - Requête réessayée automatiquement
   - Utilisateur continue sans interruption
  ↓
❌ Refresh échoue (401/403):
   - clearTokens() supprime tous les tokens
   - window.location.replace('/login') redirige
   - Utilisateur doit se reconnecter
```

---

## 🧪 Scénarios de Test

### Scénario 1: Token Expirant Pendant une Requête

```
1. Utilisateur connecté avec un token valide
2. Utilisateur lance une action (ex: charger les POS)
3. Pendant ce temps, le token expire côté serveur
4. L'API retourne 401
5. ✅ RÉSULTAT: Refresh automatique → Requête réessayée
```

### Scénario 2: Refresh Token Expiré

```
1. Access token expiré
2. Tentative de refresh
3. Serveur rejette le refresh token (401)
4. ✅ RÉSULTAT: Session nettoyée → Redirection login
5. ✅ Utilisateur peut se reconnecter sur le même navigateur
```

### Scénario 3: Déconnexion dans un Autre Onglet

```
1. L'utilisateur a deux onglets ouverts de l'admin-app
2. Dans l'onglet 1, il se déconnecte
3. Dans l'onglet 2, localStorage change
4. ✅ RÉSULTAT: Événement 'storage' détecté
5. ✅ Redirection automatique vers login
```

---

## 🔧 Applications Affectées

### ✅ Corrections Appliquées À:

- **admin-app** - Applications admin des points de vente
- **client-app** - Application client pour les inscriptions
- **agent-app** - Application agent pour les points de vente

### Fichiers Modifiés:

```
admin-app/src/services/api.js
admin-app/src/components/Layout/MainLayout.jsx
client-app/src/services/api.js
agent-app/src/services/api.js
```

---

## 📋 Checklist d'Implémentation

- ✅ Remplacement de `window.location.href` par `window.location.replace()`
- ✅ Amélioration de la fonction `refreshAccessToken()`
- ✅ Ajout du nettoyage complet dans les cas d'erreur
- ✅ Ajout de logs détaillés pour le debugging
- ✅ Détection des changements de tokens dans d'autres onglets (admin-app)
- ✅ Vérification du nettoyage du localStorage en cas d'erreur

---

## 🚀 Comment Tester

### Via DevTools (Console JavaScript)

1. **Ouvrir l'app et se connecter**
2. **Ouvrir la Console (F12 → Console)**
3. **Simuler une expiration de token:**
   ```javascript
   localStorage.removeItem("access_token");
   localStorage.removeItem("refresh_token");
   ```
4. **Effectuer une action (ex: charger les POS)**
5. **Résultat attendu:**
   - ✅ Redirection automatique vers `/login`
   - ✅ Possibilité de se reconnecter
   - ✅ Pas d'erreur de cache localStorage

### Via Postman (API Testing)

1. **Obtenir un token via POST /auth/login/password**
2. **Attendre l'expiration du token (vérifier TTL)**
3. **Faire une requête avec le token expiré**
4. **Vérifier que le serveur retourne 401**
5. **Vérifier que la réponse contient bien les détails d'erreur**

---

## 📝 Notes Importantes

1. **Redirection avec `replace()` vs `href`:**

   - `window.location.href` ajoute à l'historique (peut revenir en arrière)
   - `window.location.replace()` remplace l'entrée actuelle (pas de retour en arrière)

2. **localStorage vs sessionStorage:**

   - Nous utilisons `localStorage` (persiste au fermeture du navigateur)
   - Permet une meilleure expérience UX
   - Requiert un nettoyage complet à la déconnexion

3. **Tokens Multi-Onglets:**

   - Chaque onglet partage le même `localStorage`
   - Un logout dans un onglet affecte les autres
   - L'événement 'storage' permet de synchroniser les états

4. **Refresh Token Security:**
   - Le refresh token doit être au moins 2x plus long que l'access token
   - Une expiration du refresh token = fin de session
   - Recommandé: Access token = 15-30 min, Refresh token = 7 jours

---

## 🐛 Débogage

### Si la reconnexion ne fonctionne toujours pas:

1. **Vérifier le localStorage:**

   ```javascript
   console.log("Access Token:", localStorage.getItem("access_token"));
   console.log("Refresh Token:", localStorage.getItem("refresh_token"));
   console.log("User Info:", localStorage.getItem("user_info"));
   ```

2. **Vérifier les logs de refresh:**

   ```javascript
   // Chercher dans la console:
   // "🔄 Attempting to refresh access token..."
   // "✅ Access token refreshed successfully"
   // "⚠️ Refresh token failed with status: 401"
   ```

3. **Vérifier les requêtes API:**

   - DevTools → Network → POST /auth/refresh
   - Vérifier le status HTTP
   - Vérifier la réponse JSON

4. **Vérifier la redirection:**
   - DevTools → Network → Chercher la redirection vers /login
   - Vérifier que c'est un 302 ou 301
   - Vérifier que localStorage est vide après

---

## 📞 Support

Pour toute question sur l'authentification:

1. Consulter ce document
2. Vérifier les logs en F12 (Console)
3. Vérifier le Network tab pour les requêtes API
4. Contacter le responsable backend pour les erreurs 401

---

## Dernière Mise à Jour

**15 janvier 2026**

**Version:** 1.0

**Statut:** ✅ En production
