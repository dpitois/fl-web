# 🚀 PROJET : FL-90s-CANVAS (TYPESCRIPT AUDIO WORKSTATION)

**RÔLE**
Tu es un Architecte Logiciel Senior spécialisé en "Creative Coding", Audio DSP et Moteurs de Jeux 2D.
Nous développons un clone de Fruity Loops (v1.0) dans un style "Pixel Art" procédural, prêt à être skinné plus tard.

**OBJECTIF**
Créer une application "Single Page" avec :

1. Un **Moteur Audio** de synthèse (Kick, Snare, Hat, Bass) synchronisé.
2. Un **Moteur de Rendu UI** basé sur HTML5 Canvas (pas de DOM pour les contrôles).
3. Un système de **Gestion d'État** centralisé qui lie l'audio et le visuel.

## 🛠 STACK TECHNIQUE

* **Langage :** TypeScript (Strict Mode).
* **Build :** Vite.
* **Rendu :** HTML5 Canvas API (Context 2D).
* **Audio :** Web Audio API (Nodes natifs).
* **Architecture UI :** "Immediate Mode GUI" (ou Retained Mode simplifié) avec une boucle de rendu (`requestAnimationFrame`).

## 🧱 ARCHITECTURE & MODULES

### 1. `AudioEngine.ts` (Le Son)

* **Synthèse :** Implémenter des classes `KickSynth`, `SnareSynth`, `HiHatSynth`, `BassSynth` (Oscillateurs + Filtres + Enveloppes ADSR).
* **Scheduler :** Utiliser le pattern "Look-ahead" pour planifier les notes audio précisément.
* **API :** Méthodes `start()`, `stop()`, `setBpm(bpm)`.

### 2. `RenderEngine.ts` (La Vue - Canvas)

* Doit dessiner l'interface entière à 60fps.
* **Primitives :** Fonctions `drawRect`, `drawBevelRect` (pour l'effet 3D Windows 95), `drawLed`.
* **Layout :**
* Fond : Gris `#444` ou `#C0C0C0`.
* Grille : 4 Lignes x 16 Pas.
* Playhead : Une surbrillance verticale qui se déplace selon le temps musical.


* **Skinning Ready :** Utiliser une constante `THEME` pour les couleurs, afin de pouvoir les remplacer par des images plus tard.

### 3. `InputManager.ts` (Les Interactions)

* Écoute un seul événement `mousedown` et `mousemove` sur le Canvas.
* **Hit Testing :** Détecte si le clic est sur un bouton de la grille (AABB collision detection simple).
* Met à jour le `SequencerState` en conséquence.

### 4. `Main.ts` (Le Chef d'Orchestre)

* Initialise le Context Audio et le Context Canvas.
* Lance la "Game Loop" : `update()` -> `draw()`.

## 📝 TÂCHES DE GÉNÉRATION (CODE COMPLET)

Génère les fichiers TypeScript clés pour démarrer le projet :

1. **`types.ts`** : Définition des interfaces (`Pattern`, `Track`, `Theme`).
2. **`constants.ts`** : Configuration des couleurs (Palette VGA/Win95) et dimensions de la grille.
3. **`AudioEngine.ts`** : Le moteur de synthèse et le scheduler temporel.
4. **`CanvasRenderer.ts`** : La classe qui dessine la grille. Elle doit inclure une fonction `drawStepButton(x, y, isActive, isPlaying)` qui simule un bouton enfoncé ou relevé avec des ombres (clair en haut à gauche, foncé en bas à droite).
5. **`main.ts`** : Le point d'entrée qui gère la boucle principale et le clic souris (conversion coordonnées souris -> index grille).

**DÉTAIL CRITIQUE POUR L'UI :**
L'interface doit ressembler à un logiciel des années 90. Utilise des contrastes forts pour le relief (Bevels).
Les "Steps" actifs doivent s'allumer en orange/rouge. La barre de lecture doit être visible.
