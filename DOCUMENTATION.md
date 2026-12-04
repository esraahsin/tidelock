# TideLock — Documentation du projet et solutions

> **Document destiné au jury — contient les solutions des énigmes.**

## 1. Présentation

**TideLock** est un jeu d'enquête et de sensibilisation à la cybersécurité, jouable dans un navigateur. À partir d'un signal de détresse reçu en mer, le joueur examine des fragments de transmission, restaure les données d'un téléphone et reconstitue une modification suspecte à partir de journaux indépendants. BEACON, un compagnon de jeu, fournit des indices facultatifs.

L'histoire, les personnages, les données et les incidents sont fictifs. Aucune opération de secours réelle n'est déclenchée.

**Application :** https://tidelock-nuitdinfo.netlify.app/

**Code source :** https://github.com/esraahsin/tidelock (si le dépôt est privé, il n'est pas nécessaire pour jouer ni pour consulter le présent document).

## 2. Fonctionnement

Le jeu s'ouvre sur une scène océanique, puis progresse à travers trois enquêtes liées. Pour chaque étape, le joueur consulte les pièces à l'écran, effectue les vérifications proposées et soumet ses résultats. Les indices BEACON sont facultatifs. Les mauvaises réponses peuvent être corrigées.

Le jeu est une application statique côté navigateur : HTML, CSS, JavaScript et Three.js pour la scène 3D. Il ne nécessite ni compte, ni serveur applicatif, ni base de données. Les données de jeu sont traitées localement ; la progression n'est pas sauvegardée après rechargement. Une connexion Internet est nécessaire notamment au chargement de Three.js depuis un CDN. Utiliser un navigateur récent avec WebGL ; l'outil SHA-256 du cas 2 nécessite HTTPS ou localhost.

Le site est déployé sur Netlify ; lorsqu'il est relié au dépôt GitHub, les changements poussés sur la branche `main` peuvent être publiés automatiquement.

### Objectifs pédagogiques et limites

- Lire des octets hexadécimaux et leur représentation ASCII.
- Vérifier l'intégrité de fragments et repérer des données provenant d'une autre session ou d'une transmission antérieure.
- Comparer des empreintes SHA-256 à une référence archivée séparément.
- Corréler une requête, une session et un terminal dans des journaux distincts.
- Distinguer une identité de compte de l'identité de la personne qui l'utilise.

Le contrôle XOR du premier cas est simplifié : il détecte certaines erreurs, mais **n'authentifie pas** un message et ne constitue pas une protection cryptographique contre une modification intentionnelle. De même, une empreinte SHA-256 permet une comparaison d'intégrité, mais n'établit pas à elle seule l'identité de l'auteur : il faut pouvoir faire confiance à la référence.

## 3. Solutions détaillées

### Cas 01 — The Broken Wave

#### A. Reconstituer la transmission

1. Depuis l'accueil, lancer l'enquête et sélectionner **Open the capture**.
2. La fiche de dispatch indique la session **A7**, ouverte à **19:20**. Inspecter chaque fragment : session, époque, numéro de séquence, octets et contrôle XOR.
3. Pour contrôler un fragment, entrer successivement ses octets hexadécimaux dans **XOR accumulator** et comparer le résultat au contrôle enregistré. Utiliser **Reset** entre deux calculs. Les cartes **Protocol card** et **ASCII card** expliquent le protocole et la conversion.
4. Sélectionner les fragments suivants dans les quatre emplacements :

| Emplacement | Fragment | Texte décodé | Contrôle XOR |
|---|---|---|---|
| 1 | `#02` | `HELP|` | `6D` |
| 2 | `#06` | `OBS-47|` | `0C` |
| 3 | `#01` ou `#07` | `P03|` | `2F` |
| 4 | `#05` | `19:12` | `31` |

Les fragments `#01` et `#07` sont des copies identiques : l'un ou l'autre convient pour l'emplacement 3.

**Pourquoi écarter les autres ?** `#03` appartient à la session `B2`, et non `A7`. `#04` prétend appartenir à la bonne session mais contient `OBS-48|` : son XOR calculé vaut `03`, alors que le contrôle enregistré vaut `0C`. `#08` a un contrôle valide mais correspond à l'époque `18:50`, et non à la transmission ouverte à `19:20` : un contrôle valide ne suffit pas à établir la fraîcheur du fragment.

5. Cliquer sur **Reconstruct message**. Le message récupéré est :

```text
HELP|OBS-47|P03|19:12
```

#### B. Déterminer la zone de recherche

Dans le registre des récepteurs, croiser la balise **P03** et l'heure **19:12**. La seule entrée qui correspond aux deux critères indique **East jetty**. Saisir `P03`, saisir `19:12`, sélectionner **East jetty** sur la carte, puis cliquer sur **Send to rescue team**. Continuer jusqu'à **Investigate the phone**.

### Cas 02 — The Ghost in the Backup

#### A. Restaurer la sauvegarde

1. Cliquer sur **Examine the phone**, puis ouvrir **Open archived receipt**. Le reçu indépendant indique la sauvegarde **B-47**, les positions des blocs, leurs longueurs et leurs empreintes SHA-256.
2. Sélectionner chaque fragment candidat et cliquer sur **Calculate SHA-256**. Comparer l'identifiant de sauvegarde, l'offset, la taille et l'empreinte au reçu.
3. Placer les fragments retenus dans leurs blocs :

| Bloc | Offset | Taille | Fragment correct | SHA-256 attendu |
|---|---:|---:|---|---|
| 01 | 0 | 101 octets | `R-02` ou `R-09` | `894c3a69e3a21b6cc7cc818ce97bc53565b581e08e448c8370a6d5cc4428c0fe` |
| 02 | 101 | 101 octets | `R-06` | `73ff7c861c0d628893e9fa253ebe400179e01027fe6a25088f4e40d7d2d0571b` |
| 03 | 202 | 99 octets | `R-07` | `6865cad4a3fe8b243c4c254bfb49e5382e6796b02ee03cbc8ed60f527a9d2cc0` |

`R-09` est une copie identique de `R-02`. `R-04` revendique le bon offset mais ses données sont altérées : son empreinte ne correspond pas au reçu. `R-03` appartient à la sauvegarde `B-46`, et non `B-47`.

4. Après avoir calculé l'empreinte de chaque fragment choisi, cliquer sur **Restore backup**. La sauvegarde complète fait **301 octets** ; son SHA-256 est :

```text
8ef5c37f9153de04f204134071f467f7a812ef7811a165b1987cda64822b1f1c
```

#### B. Comparer les observations

La note restaurée concerne l'observation **OBS-47**, l'échantillon **S-47**, prélevé à **18:36**, pour l'analyse **E. coli**. Son résultat archivé est **840 CFU/100 mL**.

Sélectionner le relevé du tableau de bord **S-47 / 18:36 / E. coli**, puis cliquer sur **Compare records**. Le tableau de bord affiche **18 CFU/100 mL** pour le même échantillon : cette différence justifie l'examen du journal d'audit. Les autres propositions ne correspondent pas à tous les critères (échantillon ou analyte). Cliquer sur **Investigate the audit trail**.

### Cas 03 — The False Witness

Cliquer sur **Enter the investigation**. Les quatre pièces sont le journal du tableau de bord, le reçu de passerelle, l'historique des sessions et le dossier du poste.

#### Étape 1 : relier la modification à une session

Dans **Dashboard journal**, l'écriture à **18:54** fait passer `OBS-47` de `840` à `18` sous la requête **REQ-62**. Dans **Gateway receipt**, cette requête correspond à la session **S-9C**. Saisir :

- Request ID : `REQ-62`
- Session ID : `S-9C`

Cliquer sur **Connect evidence**. La requête `REQ-67` est une lecture ultérieure, pas la modification ; `REQ-58` concerne une autre observation.

#### Étape 2 : suivre la session

Le reçu de passerelle relie la modification au terminal **TRM-09**. L'historique indique que `S-9C` a d'abord été délivrée pour le téléphone `PHONE-04`, puis présentée depuis un autre appareil. Saisir `TRM-09` et cliquer sur **Connect evidence**.

#### Étape 3 : formuler les conclusions

Sélectionner :

1. **Session reused on another device**.
2. **Camera and interview corroborate Vale**.
3. **Revoke, preserve and verify**.

Cliquer sur **Submit findings**. Le nom du compte `INTERN-04` ne suffit pas à identifier la personne ayant effectué l'écriture : il identifie une session présentée. Dans ce scénario fictif, l'examen des caméras et l'entretien corroborent la présence et le rôle de l'opérateur **L. Vale** au terminal. La réponse appropriée est de révoquer la session concernée, préserver les éléments et vérifier les faits, plutôt que de conclure à partir du seul nom du compte.

## 4. Accès et remise au jury

- **Jeu :** https://tidelock-nuitdinfo.netlify.app/
- **Ce document :** une fois `DOCUMENTATION.md` ajouté à la racine du dépôt et le déploiement Netlify terminé, il devrait être accessible à https://tidelock-nuitdinfo.netlify.app/DOCUMENTATION.md . Vérifier ce lien sans connexion avant de le communiquer au jury.

Avant la remise, ouvrir les deux liens dans une fenêtre privée, parcourir les trois cas et vérifier que le site reste disponible. Si les ressources chargées depuis le CDN ou WebGL ne sont pas disponibles, la scène océanique peut ne pas fonctionner.
