# Application : Photo de croquis ➜ dessin type brevet

## 1) Objectif produit
Créer une application où l'utilisateur :
1. charge une photo d'un dessin à main levée,
2. visualise son croquis dans une fenêtre dédiée,
3. obtient en parallèle un rendu « style brevet » de bonne qualité dans une deuxième fenêtre,
4. peut modifier/compléter le croquis original et voir la retranscription brevet se mettre à jour.

---

## 2) Interface utilisateur (exigence principale)

## Vue en 2 fenêtres côte à côte
- **Fenêtre gauche : Croquis source**
  - Affiche la photo uploadée, même si elle est de mauvaise qualité.
  - Outils d'édition : stylo, gomme, ajout de traits/formes, annotations libres.
  - Mode **dessin libre à main levée** (canvas libre) pour créer/modifier le croquis directement dans l'interface.
  - Outils de correction image : contraste, luminosité, suppression bruit, recadrage.
- **Fenêtre droite : Rendu brevet**
  - Affiche la version propre, noir & blanc, lignes techniques.
  - Mise à jour quasi temps réel après chaque modification faite à gauche.
  - Affiche les numéros de repères et la légende si activés.

## Boucle d'interaction
1. L'utilisateur charge une photo.
2. L'app améliore automatiquement l'image (débruitage, correction perspective, etc.).
3. L'utilisateur dessine/ajoute des éléments dans la fenêtre gauche.
4. Le moteur interprète les nouveaux traits (formes + dessin libre).
5. La fenêtre droite régénère le dessin brevet correspondant en quasi temps réel.

---


## 2.1) Fonctionnalité à inclure : édition directe de formes + numéros

Inclure un **mode d'édition directe** parmi les fonctionnalités du MVP :
- l'utilisateur ajoute des formes simples dans le panneau gauche (carré, cercle, ligne, flèche),
- l'utilisateur peut aussi dessiner librement à main levée,
- l'utilisateur ajoute un numéro de repère (ex: `12`, `24`, `34`),
- le panneau droit convertit immédiatement ces éléments au style brevet.

### Cas d'usage à supporter
1. Ajouter un carré dans le croquis source.
2. Ajouter un numéro attaché au carré.
3. Voir ce carré + numéro retranscrits proprement dans la vue brevet.


## 3) MVP recommandé (version 1)

### Fonctionnalités utilisateur
- Upload d'image (`.jpg`, `.png`, `.heic`).
- Affichage double panneau (source à gauche / brevet à droite).
- Recadrage + rotation automatique.
- Nettoyage du fond (suppression ombres/bruit).
- Vectorisation des contours.
- Génération d'une planche « brevet » noir & blanc.
- Ajout manuel de labels (1, 2, 3…) et légende.
- Export :
  - PNG haute résolution,
  - PDF A4 avec marge propre,
  - SVG éditable.

### Contraintes qualité
- Temps de traitement initial cible < 10 secondes/image.
- Temps de mise à jour après édition utilisateur < 1,5 seconde.
- Résolution de sortie minimum : 300 DPI (impression).
- Conservation de la géométrie du croquis.

---

## 4) Pipeline IA / vision par ordinateur

### Étape A — Prétraitement image (photo potentiellement mauvaise)
- Détection de perspective (corriger prise de vue inclinée).
- Égalisation luminosité/contraste.
- Réduction de bruit (grain, ombres, fond papier).
- Détection des zones utiles (isoler le dessin du fond).

### Étape B — Extraction des traits
- Détection de contours (ex: Canny).
- Seuillage adaptatif.
- Squelettisation des lignes pour régulariser l'épaisseur.
- Fusion des segments cassés.

### Étape C — Interprétation des ajouts utilisateur
- Capture des nouveaux traits/objets dessinés dans le panneau gauche.
- Alignement de ces ajouts avec le repère du croquis source.
- Intégration dans le graphe vectoriel de la version brevet.
- Application des règles de style technique (épaisseur, propreté, contraste).

### Étape D — Post-traitement « style brevet »
- Nettoyage des segments parasites.
- Épaississement léger et uniforme.
- Ajout optionnel de hachures techniques.
- Vérification lisibilité des contours finaux.


### Règles visuelles "style brevet" (inspirées des exemples fournis)
- Fond blanc uniforme, sans texture papier.
- Traits noirs nets, majoritairement monochromes, avec 2 à 3 épaisseurs max (contour principal, détail, axes).
- Numéros lisibles, placés hors zones denses si possible.
- Lignes de rappel (leader lines) fines entre numéro et composant.
- Possibilité de figures multiples (`Fig. 1`, `Fig. 2`) dans un export final.

### Grammaire graphique à reproduire (d'après les exemples)
- **Vues techniques mixtes** : isométrique, coupe, vue partielle, détails localisés.
- **Hachures de coupe** : motifs réguliers inclinés (~45°), densité homogène par zone de matière.
- **Typologie de lignes** :
  - continu épais = contour visible,
  - continu fin = détails internes / repères,
  - pointillé/axe = axes, limites cachées ou zones de référence.
- **Repérage** : chiffres arabes simples, non décoratifs, avec leaders propres.
- **Structure de planche** : titre de figure (`FIG. 1`), éventuellement pagination (`Sheet 1 of 2`) dans l'export long.

### Étape E — Sortie structurée
- Génération SVG (édition future facile).
- Rendu PNG/PDF depuis le SVG.
- Placement des callouts numérotés + légende textuelle.

---

## 5) Stack technique simple et efficace

### Frontend
- **Next.js** + **TypeScript**
- UI en split view (2 panneaux synchronisés)
- Canvas interactif (Fabric.js ou Konva)
- WebSocket pour mise à jour en quasi temps réel du panneau brevet

### Backend
- **Python (FastAPI)**
- OpenCV pour nettoyage/contours
- Potrace ou autotrace pour vectorisation
- Module de fusion des annotations utilisateur
- CairoSVG / WeasyPrint pour export PDF

### Stockage
- S3-compatible (images temporaires + exports)
- PostgreSQL pour métadonnées projet
- Redis (optionnel) pour jobs de rendu rapide

---

## 6) API minimale

### `POST /v1/projects`
Crée un projet et retourne un `project_id`.

### `POST /v1/projects/{project_id}/source`
Upload de la photo source.

### `POST /v1/projects/{project_id}/enhance`
Améliore la photo source de faible qualité (bruit/luminosité/perspective).

### `POST /v1/projects/{project_id}/render`
Lance la conversion en dessin brevet.
Paramètres :
- `line_thickness`
- `cleanup_level`
- `add_hatching` (bool)

### `PATCH /v1/projects/{project_id}/source-edits`
Reçoit les traits/éléments ajoutés par l'utilisateur dans la fenêtre gauche.

### `PATCH /v1/projects/{project_id}/shapes`
Ajoute des formes paramétriques (`square`, `circle`, `arrow`, `line`) et leur numéro associé.

### `PATCH /v1/projects/{project_id}/strokes`
Enregistre des tracés de dessin libre (points/segments) pour transformation brevet en temps réel.

### `POST /v1/projects/{project_id}/sync-render`
Régénère la fenêtre droite après modifications utilisateur.

### `PATCH /v1/projects/{project_id}/annotations`
Ajout/modification des labels et de la légende.

### `GET /v1/projects/{project_id}/export?format=pdf|png|svg`
Télécharge le rendu final.

---

## 7) Roadmap 4 semaines

### Semaine 1
- Setup frontend/backend.
- Upload image + stockage.
- Interface 2 fenêtres avec affichage de base.

### Semaine 2
- Prétraitement image pour photos dégradées.
- Extraction contours + vectorisation.
- Génération PNG propre dans la fenêtre droite.

### Semaine 3
- Outils de dessin/édition dans fenêtre gauche.
- Synchronisation des ajouts vers rendu brevet (temps quasi réel).
- Éditeur d'annotations (numéros + légendes).

### Semaine 4
- Export PDF/SVG.
- Optimisations performance (<1,5 s post-édition).
- Tests utilisateurs + déploiement.

---

## 8) Risques et solutions
- **Photo de mauvaise qualité** ➜ pipeline d'amélioration automatique + sliders manuels.
- **Décalage entre panneau gauche et droit** ➜ normalisation coordonnées + ancrages géométriques.
- **Rendu trop “artistique”** ➜ mode “strict technique” noir/blanc pur.
- **Lenteur de mise à jour** ➜ rendu incrémental + file de jobs + cache.

---

## 9) Évolution après MVP
- Génération automatique de vues multiples (face/profil/isométrique).
- Suggestions automatiques de repères numérotés.
- Génération semi-automatique de texte descriptif (revendications préliminaires).
- Templates par domaine (mécanique, électronique, design produit).

---

## 10) Exemples d'inputs/outputs à fournir (pour calibrer le moteur)

Oui — il est fortement recommandé de fournir des exemples.

### Format conseillé par exemple
- **Input (croquis source)**
  - Type d'objet : (ex: charnière, boîtier électronique, outil mécanique)
  - Qualité photo : faible / moyenne / bonne
  - Problèmes visibles : flou, ombres, angle, bruit, fond quadrillé
  - Modifications utilisateur ajoutées dans le panneau gauche :
    - ex: « ajouter un trou circulaire en haut à droite »
    - ex: « rallonger l'axe central de 20% »
- **Output attendu (rendu brevet panneau droit)**
  - Style : strict technique noir/blanc
  - Niveau de simplification : faible / moyen / élevé
  - Éléments obligatoires à conserver
  - Éléments à nettoyer/supprimer
  - Présence de repères numérotés + légende : oui/non

### Exemple concret
- **Input** : photo d'un croquis de pince mécanique, prise en faible lumière, avec ombre sur la moitié gauche.
- **Ajout utilisateur** : un ressort dessiné à la main entre les deux branches.
- **Output attendu** : dessin brevet propre avec contours homogènes, ressort bien intégré, fond blanc, repères `1,2,3` et légende associée.

### Critères d'acceptation pour chaque exemple
- Le rendu droit respecte la géométrie du croquis de gauche.
- Les ajouts utilisateur sont présents et correctement interprétés.
- Le niveau de bruit résiduel est faible.
- Les traits sont lisibles à l'impression (300 DPI).
- Les hachures, leaders et numéros suivent la grammaire visuelle brevet.
- Les types de ligne (contour/détail/axe) sont cohérents sur toute la figure.
