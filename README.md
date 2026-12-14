# La Grotte

Appli perso de suivi de **prise de muscle à la maison** (et à la salle) : programme Push / Pull / Jambes, séance guidée
série par série, progression des charges, compteur de bouffe, suivi du corps.
Projet de Killian Moreau, développé avec l'IA Claude (Anthropic).

<img src="docs/captures/accueil.png" width="300" alt="Écran d'accueil de La Grotte">

Version actuelle : **2.14** (versionCode 24). Historique : [CHANGELOG.md](CHANGELOG.md).

## Ce que fait l'appli
- **Séance** : planning de la semaine, choix Maison / Salle, séries, reps en réserve, minuteur de repos, montée de charge conseillée.
- **Exos** : animations 3D (ExerciseDB) et « Le muscle, de près » en images 3D (Z-Anatomy).
- **Bouffe** : limite du jour selon l'objectif (masse, sèche, maintien), scan de code-barres et recherche Open Food Facts,
  photo du plat analysée par Gemini, « Quoi manger ? ».
- **Progrès** : pesées, mensurations, photos avant / après, records, pas de la montre (Santé Connect).
- Android : widget, rappel de séance, fin du repos en notification (relayée par la montre).

Les données restent sur le téléphone (stockage local de l'appli). La clé Gemini est gardée sur le téléphone ;
la position (« Autour de moi ») n'est jamais enregistrée et est envoyée arrondie à environ 100 m.

## Les 3 versions
| Version | Fichier | Différences |
|---|---|---|
| APK Android | `apk/` → `build/LaGrotte.apk` | toutes les fonctions (code-barres, photo, carte, widget, rappels, montre) |
| Page Claude « Grotte Muscu » | `dist/index.html` | sans les fonctions qui demandent le téléphone |
| Version web (iPhone, ordinateur) | `web/` | fichiers séparés, marche hors ligne |

## Organisation
```
src/            la page : template.html, style.css, app.js (+ muscles.js, food.js, scenes.js, m3d.js), polices, vendor/
build.py        assemble src/ en 3 versions (apk/assets, dist, web)
apk/            appli Android : AndroidManifest.xml, res/, src/ (Java, sans bibliothèque externe)
scripts/        build-apk.sh : construit l'APK
tools/          compare-apk.py : compare un APK construit avec un APK de référence
test/           smoke.py : les 3 pages s'ouvrent sans erreur
```

## Construire
```bash
python3 build.py                 # les 3 versions de la page
python3 test/smoke.py            # pip install playwright && playwright install chromium

# APK (Ubuntu 24.04)
sudo apt-get install -y aapt zipalign apksigner dalvik-exchange android-sdk-platform-23 openjdk-17-jdk-headless
export ANDROID_JAR_34=/chemin/vers/android-34/android.jar   # API 34 pour javac (Santé Connect)
export GROTTE_KS=/chemin/vers/grotte.jks GROTTE_KS_PASS=...  # la clé n'est PAS dans le dépôt
./scripts/build-apk.sh           # → build/LaGrotte.apk
```
Pour installer par-dessus l'appli existante, il faut **la même clé** de signature et un `versionCode` plus grand
(prochaine version : 25). Sinon Android refuse, et désinstaller efface les données.

## Comment ce dépôt a été fait (honnêtement)
Les sources de travail des versions 1.0 à 2.14 n'ont pas été gardées. Le 14/12/2026, le projet a été **reconstruit à
partir de l'APK 2.14** :
- **La page** a été redécoupée en fichiers sources. `build.py` redonne exactement la page de l'APK et celle de
  l'artifact Claude (octet pour octet, vérifié par empreinte SHA-256).
- **Le code Java** a été réécrit à partir du code compilé et de notes de la v1.8, puis ajusté jusqu'à ce que sa
  compilation donne **le même code** que l'APK 2.14, méthode par méthode. Les commentaires sont nouveaux.
- **Manifeste et ressources** : identiques à ceux de l'APK, aux numéros de ligne près (info de débogage).
- Vérification : `./scripts/build-apk.sh` puis `python3 tools/compare-apk.py LaGrotte-2.14.apk build/aligned.apk`
  → « IDENTIQUES (hors signature) ».

Ce qui manque par rapport au travail d'origine :
- l'historique fin du code (ce dépôt commence à la 2.14) ;
- les suites de tests détaillées (plusieurs centaines de contrôles en Playwright et Java) : seul un test rapide est ici ;
- les outils qui ont rendu les images 3D (`m3d/`) : les images sont là (`src/m3d.js`), pas le moyen de les refaire ;
- le code source du lecteur de codes-barres : seul le fichier compilé `src/vendor/grotte-scan.min.js` est là.

Limites connues : le code Android (position, alarmes, widget, ponts) est compilé et relu, mais n'a jamais été exécuté
par Claude sur un vrai téléphone ; la notification de fin de repos n'arrive toujours pas sur la montre (au 09/12/2026).
Pour Open Food Facts, la constante `CONTACT` de `MainActivity.java` est à remplir avec une adresse de contact.

## Crédits et licences
- Images 3D des muscles : **Z-Anatomy** (CC BY-SA 4.0), d'après **BodyParts3D** (© DBCLS). Couleurs et cadrage : La Grotte, même licence.
- Animations des exos : **ExerciseDB** (offre gratuite, usage perso) · images © **Gym visual**. Chargées depuis leur serveur, pas dans ce dépôt.
- Données produits : **Open Food Facts** (ODbL).
- Carte : **OpenStreetMap** via Overpass (ODbL).
- Police **Barlow** (SIL Open Font License, `src/fonts/`).
- Lecteur de codes-barres : **ZXing** (Apache 2.0, `src/vendor/`).

Aucune licence n'est donnée au code de l'appli lui-même : tous droits réservés à son auteur.
