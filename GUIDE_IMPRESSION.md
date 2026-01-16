# 📄 Guide d'Impression des Reçus - FRÈRES-UNIS

## ✅ Modifications Effectuées

L'impression des reçus a été optimisée pour correspondre exactement au format demandé.

### Format d'Impression

Le reçu s'imprime maintenant dans ce format :

```
FRÈRES-UNIS
Commerce Général
Date: 12/01/2026 22:16
Reçu N°: #1768252608045
Type: 🏪 Magasin

Qté Article         P.U.     Total
1    Détergent 2kg  18 000   18 000
1    Lait en poudre 35 000   35 000
1    Riz 50kg       450 000  450 000
1    Huile 5L       85 000   85 000

💰 Nombre d'articles: 4
💰 TOTAL À PAYER: 588 000 GNF

Mode de paiement: 💵 Espèces

Merci de votre visite !
À bientôt
Conakry, Guinée
Tél: +224 XXX XX XX XX
```

## 🖨️ Comment Imprimer

### Dans VenteComptoir

1. Ajoutez des produits au panier
2. Cliquez sur "Valider" (avec votre code PIN)
3. Le reçu s'affiche automatiquement
4. Cliquez sur le bouton **🖨️ Imprimer**
5. Le reçu s'imprime au format 80mm (ticket thermique)

### Options Disponibles

Le composant Reçu propose 3 actions :

- **📄 Télécharger PDF** : Génère un PDF du reçu
- **🖨️ Imprimer** : Lance l'impression directement
- **✕ Fermer** : Ferme la fenêtre du reçu

## 📐 Spécifications Techniques

### Format d'Impression

- **Largeur** : 80mm (format ticket thermique standard)
- **Police** : Arial/Helvetica (plus lisible que Courier)
- **Taille de police** : 9-12pt selon les sections
- **Marges** : 2mm haut/bas, 3mm gauche/droite
- **Couleur** : Noir et blanc uniquement

### Sections du Reçu

1. **En-tête**

   - Nom de l'entreprise (FRÈRES-UNIS)
   - Slogan (Commerce Général)

2. **Informations**

   - Date et heure (format DD/MM/YYYY HH:MM)
   - Numéro de reçu
   - Type de vente (Magasin/Restaurant)
   - Client (si renseigné)

3. **Tableau des produits**

   - Colonnes : Qté | Article | P.U. | Total
   - Alignement : Centre | Gauche | Droite | Droite

4. **Totaux**

   - Nombre d'articles (avec icône 💰)
   - Total à payer (en gras, avec icône 💰)

5. **Paiement**

   - Mode de paiement avec icône (💵 Espèces, 📱 Mobile Money, 💳 Carte)

6. **Footer**
   - Message de remerciement
   - Adresse et téléphone

## 🎨 Fichiers Modifiés

### `/agent-app/src/components/Recu/Recu.jsx`

- ✅ Format de date optimisé (DD/MM/YYYY HH:MM)
- ✅ Icônes 💰 ajoutées aux totaux
- ✅ Structure du reçu simplifiée

### `/agent-app/src/components/Recu/Recu.css`

- ✅ Styles d'impression optimisés pour ticket 80mm
- ✅ Police changée de Courier à Arial pour meilleure lisibilité
- ✅ Marges ajustées pour format thermique
- ✅ Suppression des bordures inutiles
- ✅ Tailles de police optimisées (9-12pt)

## 🔧 Paramètres d'Impression Navigateur

Pour une impression optimale :

### Chrome/Edge

1. **Ctrl+P** pour ouvrir l'impression
2. **Destination** : Sélectionnez votre imprimante thermique
3. **Mise en page** : Portrait
4. **Marges** : Minimales
5. **Options** : Désactiver les en-têtes/pieds de page du navigateur

### Firefox

1. **Ctrl+P** pour ouvrir l'impression
2. **Imprimante** : Sélectionnez votre imprimante thermique
3. **Format** : 80mm
4. **Marges** : Personnalisées (2mm)

## 📝 Notes Importantes

- ✅ L'impression fonctionne avec **window.print()** (standard navigateur)
- ✅ Compatible avec les imprimantes thermiques 80mm
- ✅ Le PDF généré respecte également le format 80mm
- ✅ Les icônes emoji sont conservées dans l'impression
- ✅ Format noir et blanc uniquement (économie d'encre)

## 🚀 Test de l'Impression

1. Connectez-vous à l'agent-app (agent@test.com / agent123)
2. Allez dans "Vente Comptoir"
3. Ajoutez quelques produits au panier :
   - Détergent 2kg
   - Lait en poudre
   - Riz 50kg
   - Huile 5L
4. Validez avec le PIN (0000)
5. Cliquez sur "Imprimer"
6. Vérifiez le rendu d'impression (Ctrl+P)

## ✨ Résultat

Le reçu s'imprime maintenant **exactement** comme le format demandé, optimisé pour :

- 📏 Tickets thermiques 80mm
- 💨 Impression rapide
- 📱 Lisibilité maximale
- 💰 Économie de papier

---

**Date de modification** : 12 janvier 2026
**Version** : 1.0
