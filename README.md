# Prototype Sketch ➜ Brevet

Prototype front-end statique démontrant :
- upload d'une photo croquis,
- dessin libre dans le panneau gauche,
- ajout de carrés et numéros,
- retranscription en rendu noir/blanc style brevet dans le panneau droit en quasi temps réel.

## 1) Lancer localement

```bash
python -m http.server 8000
```

Puis ouvrir `http://localhost:8000`.

---

## 2) Scénario de test manuel (recommandé)

1. **Upload**
   - Cliquez sur **Charger une photo**.
   - Sélectionnez une image de croquis (même floue ou bruitée).
   - Vérifiez que l'image apparaît dans le panneau **Source (main levée)**.

2. **Dessin libre**
   - Laissez le mode **Dessin libre** actif.
   - Dessinez quelques traits dans le panneau gauche.
   - Vérifiez que le panneau **Rendu brevet** se met à jour pendant le tracé.

3. **Ajout de carré**
   - Cliquez sur **Ajouter carré**.
   - Cliquez-glissez sur le panneau gauche pour créer un rectangle/carré.
   - Vérifiez que la forme apparaît aussi à droite.

4. **Ajout de numéro**
   - Cliquez sur **Ajouter numéro**.
   - Cliquez dans le panneau gauche pour poser un repère.
   - Vérifiez que le numéro (et sa ligne de rappel) apparaît dans le panneau droit.

5. **Réglages de rendu**
   - Bougez le slider **Nettoyage**.
   - Vérifiez l'effet sur le rendu noir/blanc à droite.

6. **Effacement**
   - Cliquez sur **Effacer**.
   - Vérifiez que les overlays (formes + numéros) sont supprimés.

---

## 3) Checklist de validation rapide

- [ ] Le split view gauche/droite s'affiche correctement.
- [ ] L'upload image fonctionne.
- [ ] Le dessin libre fonctionne.
- [ ] L'ajout de carré fonctionne.
- [ ] L'ajout de numéro fonctionne.
- [ ] Le rendu droit se met à jour quasi en temps réel.
- [ ] Le slider de nettoyage modifie le rendu.
- [ ] Le bouton **Effacer** remet l'état attendu.

---

## 4) Limites actuelles (prototype)

- Pas encore d'export PNG/PDF/SVG.
- Pas encore de détection automatique d'objets complexes.
- Conversion « style brevet » actuellement simplifiée (binarisation + overlays).
