# Explication de la Logique de Calcul — Planning Décaissement Retraite

Ce document détaille le fonctionnement du moteur de calcul (`engine.ts`) utilisé pour générer les projections financières année par année.

## 1. Initialisation et Ligne du Temps

- **Début de la projection** : L'année suivant l'année civile en cours (ex: si nous sommes en 2026, la projection commence en 2027).
- **Durée** : De l'âge de début de retraite jusqu'à l'âge de fin de retraite inclusivement.
- **Soldes initiaux** : Les montants saisis pour Comptant, CELI et REER/FERR sont utilisés comme soldes de départ au début de la première année.

## 2. Calcul des Besoins et Revenus (Annuel)

Pour chaque année de la projection, les étapes suivantes sont effectuées :

### A. Coût de Vie
Le coût de vie est indexé annuellement selon le taux d'inflation choisi.
- **Période 1** : Montant indexé depuis l'année 0.
- **Période 2** : Prend le relais après la fin de la période 1, indexé également depuis l'année 0.

### B. Revenus Fixes (Rentes)
Les rentes (RRQ, PSV, Pension) sont calculées si le client a atteint l'âge d'éligibilité respectif.
- **Indexation** : Chaque rente est indexée selon son propre taux depuis le début de la retraite.
- **Impôt** : Un taux d'imposition moyen est appliqué pour obtenir le revenu net.
  - `Revenu Net = Rente Brute × (1 - Taux Impôt)`

### C. Manque à Gagner
C'est la différence entre le coût de vie souhaité et les revenus nets fixes.
- `Manque à Gagner = Coût de Vie - Total Revenus Nets`
- Si les revenus dépassent le coût de vie, le manque à gagner est de 0.

## 3. Stratégie de Décaissement

L'application comble le manque à gagner en pigeant dans les comptes selon un ordre de priorité strict, tout en respectant un revenu imposable minimum.

### Étape 1 : Retrait REER Obligatoire (Minimum Imposable)
L'application force un retrait REER si le revenu imposable (rentes brutes) est inférieur au "Revenu imposable minimum" (indexé).
- Ce retrait est taxé immédiatement.
- Cela permet d'utiliser les paliers d'imposition inférieurs chaque année.

### Étape 2 : Compte Comptant (Non-enregistré)
Si un manque à gagner subsiste après le revenu net du retrait REER obligatoire :
- On décaisses le compte **Comptant** en premier.
- Ce retrait n'est pas imposable (capital).

### Étape 3 : Compte CELI
Si le compte Comptant est épuisé :
- On décaisses le **CELI**.
- Ce retrait n'est pas imposable.

### Étape 4 : REER Supplémentaire
Si des fonds sont encore nécessaires :
- On décaisses le **REER/FERR**.
- Le montant retiré est "brutifié" pour couvrir l'impôt à payer.
  - `Retrait Brut = Montant Net Nécessaire / (1 - Taux Impôt)`

## 4. Évolution des Soldes

À la fin de chaque année, les soldes restants fructifient selon le taux de rendement choisi.
- `Solde Fin = (Solde Début - Retraits) × (1 + Taux Rendement)`
- Ce solde de fin devient le solde de début de l'année suivante.

## 5. Résumé des Flux

- **Revenu Imposable Total** = Rentes Brutes + Retraits REER Totaux
- **Retraits Totaux Nets** = Retraits du Portefeuille (Comptant + CELI + REER Net) + Revenus Fixes Nets
- **Année d'épuisement** : L'année où tous les comptes (Comptant, CELI, REER) atteignent 0 $.
