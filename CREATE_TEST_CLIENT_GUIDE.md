# Guide: Créer un Client Test pour app-client

## Méthode : Via l'interface Admin-App

### Étapes:

1. **Accès à l'admin-app**

   - Ouvre http://localhost:5173 (ou le port approprié)
   - Connecte-toi avec un compte admin

2. **Naviguer vers Clients**

   - Clique sur "Clients" dans la sidebar
   - Cherche la section "Demandes d'approbation" (Client Approvals)

3. **Créer une demande de client**

   - Clique sur "Ajouter un nouveau client" ou un bouton similaire
   - Remplis les informations suivantes:

   **Informations personnelles:**

   - Prénom: `Test`
   - Nom: `Client`
   - Nom d'utilisateur: `testclient`
   - Téléphone: `+224612345678` (ou un numéro valide)
   - Email: `test.client@example.com`

   **Identité:**

   - Type de pièce d'identité: Choisir un type valide
   - Numéro d'identité: `12345678`
   - Photos: Charger des images valides (ou utiliser des placeholders)

   **Identifiants:**

   - Mot de passe: `Password123!`
   - Code PIN: `0000`

4. **Soumettre la demande**

   - Clique sur "Soumettre"
   - La demande sera créée en attente d'approbation

5. **Approuver la demande**

   - Toujours dans la section "Demandes d'approbation"
   - Trouve la demande de `Test Client`
   - Clique sur le bouton "Approuver"

6. **Tester la connexion**
   - Ouvre http://localhost:5175 (client-app)
   - Connecte-toi avec:
     - Téléphone: `+224612345678`
     - Mot de passe: `Password123!`
   - Après connexion, entre le PIN: `0000`

## Alternative: Script Python

Un script Python `create_test_client.py` existe mais nécessite une approche manuelle via admin-app pour approuver le client.

## Credentials de test:

```
Téléphone: +224612345678
Mot de passe: Password123!
Code PIN: 0000
```
