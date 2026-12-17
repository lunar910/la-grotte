# La Grotte

Carnet d’entraînement personnel de Killian Moreau, développé initialement avec Claude (Anthropic). La version **2.15** conserve le programme Push / Pull de la [2.14](https://github.com/lunar910/la-grotte/commit/863c1ed011a813c4fd2100f17609cd854a46e303) et ajoute le suivi mensuel, la vue **Un exo**, le temps restant et les actions sur les notifications de repos.

[Essayer l’application et lire le guide](ESSAI.md) · [Historique des versions](CHANGELOG.md)

## Le programme d’origine

| Jour | Séance | Maison | Salle | Format court |
|---|---|---:|---:|---:|
| Lundi | Push | 19 séries | 17 séries | 11 séries |
| Mardi | Pull | 19 séries | 18 séries | 12 séries |
| Jeudi | Push | 19 séries | 17 séries | 11 séries |
| Vendredi | Pull | 19 séries | 18 séries | 12 séries |
| **Semaine** | **2 Push et 2 Pull** | **76** | **70** | **46** |

Le mercredi et le week-end restent libres. La barre EZ remplace deux mouvements du Pull à la maison. Les séances Jambes sont facultatives. Le calendrier peut être personnalisé et les séances déplacées restent comptabilisées.

## En pratique

- **Séance** permet de choisir le lieu et le format, de passer d’une liste à un seul exercice et de consulter la durée et l’heure de fin estimées. Les charges, répétitions et marges sont enregistrées par série. Le chrono reprend après une fermeture.
- **Progrès → Mois** affiche les jours actifs, les points forts et les plateaux possibles. Un appui sur une date ouvre le détail des séances. L’historique permet de corriger les séries et d’annuler la dernière correction.
- **Règles → Galaxy Watch** permet de vérifier les autorisations du téléphone et de tester une alerte indépendante du repos en cours. Les notifications Android indiquent la série à venir et proposent **+30 s**. La réception et la disponibilité des actions sur la montre restent à vérifier sur l’appareil.
- **Règles → Sauvegarder** crée une copie du carnet. L’import préserve les séances existantes et accepte les exports de la 2.14. Les photos et la clé Gemini restent hors des exports. Les fichiers contiennent des données personnelles en clair.
- **Exos**, **Bouffe** et **Progrès** regroupent les fiches et illustrations anatomiques, le journal alimentaire, les pesées, les mensurations, les photos et les pas via Santé Connect. L’appli Android inclut aussi un widget et des rappels de séance.

Le carnet Android et la version web autonome utilisent le stockage local. Les services facultatifs tels que la recherche de produits, les animations, la carte et l’analyse d’un plat font appel aux fournisseurs concernés. La position utilisée pour la recherche de salles est arrondie. La page intégrée à Claude peut synchroniser le carnet si le service de stockage du compte est disponible.

## Lancer la démo locale

Depuis la racine du dépôt, avec Python 3, exécuter les deux commandes suivantes.

```sh
python build.py
python tools/preview.py
```

Ouvrir `dist/La-Grotte-Essai.html` dans un navigateur. **Voir l’exemple** charge des séances fictives dans un espace distinct. Cette démo embarque ses polices et ne contacte aucun service externe. Les alertes de montre y sont simulées.

| Cible | Fichiers générés |
|---|---|
| Application Android | `apk/assets/index.html` et les polices locales |
| Page « Grotte Muscu » pour Claude | `dist/index.html` |
| Version web installable | `web/`, à servir sur HTTPS ou en local |
| Démo en un seul fichier | `dist/La-Grotte-Essai.html` avec `tools/preview.py` |

Modifier les fichiers de `src/`. Le script `build.py` reconstruit les pages et remplace le dossier généré `web/`. Les ressources Android sont dans `apk/res/` et le code Java dans `apk/src/`.

## Contrôler le Push / Pull

Après `python build.py`, lancer ce contrôle hors ligne avec Node.js, sans dépendance supplémentaire.

```sh
node test/programme.cjs
```

Le contrôle compare les 72 lignes d’exercice de la semaine dans les trois configurations à [la référence de la 2.14](test/push-pull-2.14.json). Il vérifie le planning par défaut, l’ordre, les séries, les répétitions, les repos, les unités et les muscles. La suite [de tests fonctionnels](test/regression.cjs) vérifie aussi le carnet, la compatibilité des sauvegardes, la progression, les notifications simulées, la mise en page et le mode hors ligne. Les commandes et prérequis sont dans [le guide de test](ESSAI.md#refaire-les-vérifications).

## Construire Android

Le manifeste utilise `versionName 2.15`, `versionCode 25`, un minimum d’API 21 et une cible d’API 34.

**Essai séparé** — Le script [build-essai.py](scripts/build-essai.py) crée `build/La-Grotte-Essai-Android.apk` avec un identifiant distinct et une clé temporaire. Cette application ouvre un carnet indépendant. Le [guide](ESSAI.md#construire-et-vérifier-lapk-dessai) détaille les variables d’environnement.

**Version habituelle** — [build-apk.sh](scripts/build-apk.sh) conserve l’identifiant `app.lagrotte.muscu`. Pour mettre à jour une 2.14 installée, il faut la clé de signature d’origine. Conserver cette clé hors du dépôt. Exporter le carnet avant tout changement d’installation. Désinstaller efface les données locales.

```bash
# Ubuntu 24.04
sudo apt-get install -y aapt zipalign apksigner dalvik-exchange android-sdk-platform-23 openjdk-17-jdk-headless
export ANDROID_JAR_34=/chemin/vers/android-34/android.jar
# GROTTE_KS et GROTTE_KS_PASS viennent de l’environnement de signature
./scripts/build-apk.sh
```

Sans clé, le script laisse le paquet aligné dans `build/aligned.apk`. Avec la clé, il génère `build/LaGrotte.apk`. La mise à jour des sources seule ne publie aucune version installable.

## Origine et limites

Le projet a été reconstruit le 14 décembre 2026 à partir de l’APK 2.14 publié. Au [commit initial](https://github.com/lunar910/la-grotte/commit/863c1ed011a813c4fd2100f17609cd854a46e303), la page et les ressources ont été reproduites, et la compilation du code Java réécrit a été comparée à celle de la 2.14 avec [compare-apk.py](tools/compare-apk.py). Cette comparaison historique concerne uniquement cette révision.

Les sources et tests des versions antérieures n’ont pas été conservés. Les images anatomiques restent intégrées à `src/m3d.js`. Les outils de rendu d’origine ne sont pas inclus. Le lecteur de codes-barres est fourni sous sa forme compilée dans `src/vendor/`.

La réception des notifications sur Galaxy Watch, le comportement en veille, la caméra, Santé Connect et les services distants demandent une validation sur appareil. Renseigner la constante `CONTACT` de `MainActivity.java` pour identifier l’application auprès d’Open Food Facts avant une distribution.

## Crédits et licences
- Images 3D des muscles : **Z-Anatomy** (CC BY-SA 4.0), d'après **BodyParts3D** (© DBCLS). Couleurs et cadrage : La Grotte, même licence.
- Animations des exos : **ExerciseDB** (offre gratuite, usage perso) · images © **Gym visual**. Chargées depuis leur serveur, pas dans ce dépôt.
- Données produits : **Open Food Facts** (ODbL).
- Carte : **OpenStreetMap** via Overpass (ODbL).
- Police **Barlow** (SIL Open Font License, `src/fonts/`).
- Lecteur de codes-barres : **ZXing** (Apache 2.0, `src/vendor/`).

Aucune licence n'est donnée au code de l'appli lui-même : tous droits réservés à son auteur.
