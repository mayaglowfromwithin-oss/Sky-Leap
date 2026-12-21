# Sky Leap Néon

Jeu de plateforme complet en HTML5, CSS et JavaScript, sans dépendance ni ressource externe.

## Fonctionnalités

- 3 niveaux avec décors, chrono et objectifs différents
- Double saut, coyote time et jump buffer
- Caméra avec défilement horizontal
- Ennemis au sol et volants, écrasement et dégâts
- 3 vies, bouclier, soin et power-up temps
- Checkpoints et réapparition après une chute
- Plates-formes mobiles
- Pièces, bonus de fin de niveau et score
- Record et niveaux débloqués sauvegardés localement
- Particules, messages et effets sonores Web Audio
- Pause, redémarrage et commandes tactiles

## Jouer

Ouvrez `index.html` dans un navigateur moderne. Le jeu fonctionne directement en local ou via n'importe quel serveur web statique.

## Commandes

- `A` et `D` ou les flèches gauche et droite : se déplacer
- `Espace`, `W` ou la flèche haut : sauter, puis double sauter
- `P` ou `Échap` : pause
- `R` : recommencer le niveau
- `M` : activer ou couper le son

Sur mobile, utilisez les boutons tactiles affichés sous le jeu.

## Niveaux

1. **Néon bleu** : découverte, pièces et premiers ennemis
2. **Violette** : plates-formes mobiles et ennemis volants
3. **Braise** : niveau plus dense avec de nombreux hazards

Atteignez le portail à la fin de chaque niveau. Les pièces et les vies restantes rapportent des bonus. Terminez un niveau pour débloquer le suivant.

## Mode Run 3D WebGL

Le menu principal contient un lien vers `run3d.html`, un mode run infini rendu en WebGL sans dépendance externe.

- Landscape 3D animé avec collines latérales
- Modèles low-poly du joueur, des obstacles et des pièces
- Reflets des objets sur le sol
- Post-traitement inspiré de ReShade : bloom, color grading, aberration chromatique, vignette, scanlines et grain
- Menu 3D animé, distance, score, vies et records
- 8 succès sauvegardés localement
- Commandes clavier et tactiles

ReShade étant un mod PC, il ne peut pas être utilisé dans un navigateur. Les effets visuels du mode 3D sont des équivalents WebGL.
