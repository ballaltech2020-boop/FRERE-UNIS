# Utilisateurs de Test

## Admin-App (Utilisateur Système)

**Email:** `admin@test.com`  
**Mot de passe:** `admin123`  
**Rôle:** admin  
**OTP:** Non requis en mode test

**Accès:**

- Gestion des points de vente
- Gestion des utilisateurs système
- Gestion des adresses (pays, régions, villes)
- Tous les modules d'administration

---

## Agent-App (Utilisateur POS)

**Email:** `agent@test.com`  
**Mot de passe:** `agent123`  
**Code PIN:** `0000`  
**Rôle:** manager  
**POS ID:** 1

**Accès:**

- Vente comptoir
- Gestion clients
- Gestion stock
- Paramètres (horaires de connexion)

---

## Notes

- Ces utilisateurs sont **uniquement pour le mode développement**
- L'authentification bypass l'API quand ces credentials sont utilisés
- En production, seuls les vrais utilisateurs de l'API fonctionneront
- Les données affichées seront fictives en mode test

---

## Pour tester

1. **Admin-App:** http://localhost:5176
   - Connexion avec admin@test.com / admin123
   - Pas d'OTP requis
2. **Agent-App:** http://localhost:5175
   - Connexion avec agent@test.com / agent123
   - PIN 0000 pour valider les opérations
