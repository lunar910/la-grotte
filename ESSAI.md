# La Grotte 2.15 · Guide de prise en main

La version 2.15 conserve le Push / Pull de la [2.14](https://github.com/lunar910/la-grotte/commit/863c1ed011a813c4fd2100f17609cd854a46e303) et les plannings Push / Pull personnalisés. À l’import d’un ancien essai Haut / Bas, les séances restent consultables et le planning revient au Push / Pull.

## Les quatre ajouts

| Où aller | Ce que tu peux essayer |
|---|---|
| **Progrès → Mois** | Change de mois, touche un jour coloré, puis ouvre la séance dans l’historique. Touche un point fort ou un plateau pour ouvrir la courbe de l’exercice au bon endroit. |
| **Séance → Commencer → Un exo** | Utilise la flèche ou touche le numéro d’exercice pour te déplacer. Reviens à **Liste** à tout moment. La vue choisie et la position dans la séance sont mémorisées. |
| **Séance → Reste ≈** | L’aperçu indique le temps prévu. En séance, touche l’heure de fin pour distinguer l’exécution, les repos à venir et le décompte en cours. |
| **Règles → Galaxy Watch** | Dans la démo, essaie **+30 s** sur une alerte simulée. Dans l’APK, vérifie les réglages et lance le test de 15 secondes sans modifier le repos en cours. |

### Ce que calcule le bilan

Il regroupe les séances terminées du mois civil, jusqu’à aujourd’hui. Les jours actifs sont comptés une seule fois. La couleur distingue Push, Pull et les autres séances. Les totaux reprennent les règles du carnet. Les échauffements sont exclus et les dégressives validées sont incluses dans les totaux.

Les tendances Push / Pull ne portent que sur les séries normales terminées d’un même exercice. Le lieu, le type et le format doivent correspondre. Une charge variable pendant une séance, une série incomplète ou un changement du nombre de séries interrompt la comparaison. Le dernier passage d’un jour fait foi. Les points forts signalent plus de répétitions à charge égale ou une charge accrue avec autant de répétitions ou plus. L’indication **Plateau possible** apparaît après trois dates de ce mois à même charge, sans hausse des répétitions et sans amélioration connue de la marge entre la première et la dernière de ces dates. Ce repère ne modifie ni les séries ni les charges.

### Ce que calcule la durée

Le calcul utilise les repos prévus du programme, sans repos après la dernière série. Au départ, il compte 40 s par série, 70 s pour les deux côtés d’un exercice unilatéral et 30 s pour un échauffement ou une dégressive ajoutée. Ces valeurs servent uniquement à l’affichage. La durée et l’heure de fin sont arrondies à la minute supérieure. Le détail reste en minutes et secondes.

Après deux séances terminées comparables, l’appli utilise le rythme médian de deux à cinq séances récentes du même type, lieu et format. Elle soustrait les pauses prévues au temps total avant de le rapporter au temps d’exécution prévu. Les séances incomplètes, celles de moins de quatre séries et les rapports hors de la plage de 0,5 à 2,5 sont exclus pour limiter l’effet des interruptions. Une pause imprévue ou du matériel occupé peut décaler la fin.

### Essayer la Galaxy Watch

1. L’APK **La Grotte Essai** possède l’identifiant `app.lagrotte.muscu.essai` et ouvre un carnet vide. L’application habituelle garde son propre stockage. Évite de saisir des données sensibles pour ce test. Conserve une sauvegarde de tout carnet à garder.
2. Autorise les notifications de cette version sur le téléphone. Dans Galaxy Wearable, ouvre les paramètres de la montre, puis **Notifications → Notifications des applications**. Active **La Grotte Essai** et, si l’option existe, les alertes quand le téléphone est utilisé. Les intitulés varient selon le modèle. Voir le [guide Samsung](https://www.samsung.com/fr/support/mobile-devices/manage-notifications-on-galaxy-watch/).
3. Dans **Règles → Galaxy Watch**, touche **Tester dans 15 s**, puis verrouille le téléphone. Si l’action est disponible, touche **Bien reçu** depuis la montre. L’accusé confirme un appui sur la notification. L’application ignore quel appareil a servi. Les réglages de vibration et de silence peuvent modifier le résultat.
4. Lance une séance d’essai et valide une série. À la fin du repos, vérifie la prochaine série et touche **+30 s** si l’action est proposée. Rouvre l’app pendant les 30 secondes pour retrouver le décompte. L’action ne valide aucune série. **Passer**, décocher la série, changer de repos ou terminer la séance rend l’ancienne action inopérante.

L’intégration utilise les [notifications relayées par le téléphone](https://developer.android.com/training/wearables/notifications/bridger) et les [actions de notification Android](https://developer.android.com/develop/ui/views/notifications/build-notification). Aucune application autonome n’est installée sur la montre. La réception et les actions dépendent du modèle et de ses réglages. Le système peut différer une [alarme Android](https://developer.android.com/develop/background-work/services/alarms/schedule). Une alerte en retard de plus de 90 s est ignorée. Une action reste valable 30 s après l’envoi de l’alerte.

## Utiliser le carnet d’essai

Après avoir [généré la démo](#construire-la-démo), ouvre `dist/La-Grotte-Essai.html` dans un navigateur. **Voir l’exemple** affiche un journal fictif avec plusieurs semaines de séances. **Quitter** ramène à ton essai. Les séances de l’exemple sont dans un stockage de session distinct. Garde tes données personnelles dans ton carnet habituel.

1. Dans **Progrès → Exos**, le développé incliné passe de 30 à 32 répétitions sur trois séries à 12,5 kg. Change de lieu avec **Salle**. Les courbes et les records changent, le lieu choisi pour l’entraînement reste le même.
2. Dans **Progrès → Historique**, ouvre une séance, puis touche le nom d’un exercice. Modifie la charge, les répétitions ou la marge d’une série validée. Les totaux, courbes et records se recalculent. Tu peux annuler la dernière correction tant que la page reste ouverte et qu’une nouvelle correction n’a pas remplacé la précédente. Les valeurs déjà saisies dans une séance en cours ne sont pas modifiées.
3. En séance, après une série normale, l’app propose trois nombres de répétitions proches du dernier résultat si la série suivante est vide et à la même charge. Le choix reste modifiable et la coche reste nécessaire. La saisie accepte les kilos à deux décimales et les répétitions entières.
4. Si la page se recharge pendant le repos, le décompte reprend à l’heure prévue sur ce navigateur. Le bouton **Passer** et la fin de la séance l’arrêtent. Un repos terminé ne redémarre pas. L’échéance est propre à l’appareil et reste hors des sauvegardes.
5. Le planning compte les séances de chaque type. Trois Push et un Pull donnent 3/4, un Push en plus et un Pull en attente. Un Pull décalé dans la même semaine peut couvrir un mardi manqué. Touche le type en attente pour voir son contenu. Le calendrier fixe reste le même. Les séances en plus restent incluses dans les statistiques réelles.

Le comparatif utilise le précédent Push ou Pull au même lieu et dans le même format. Pour un exercice, il faut le même nombre de séries normales, toutes validées, à la même charge. Les échauffements et dégressives sont exclus de ce calcul. Le comparatif décrit l’écart de répétitions. La difficulté ressentie et le matériel exact peuvent varier. Les courbes d’un lieu incluent les séances courtes de ce lieu. La régularité des anciennes semaines est évaluée sur le planning actuel, car le programme d’origine ne conservait pas les anciens plannings.

Le code du widget transmet aussi le type de séance terminé le jour même. Un Pull fait un jeudi apparaît donc comme un Pull dans le test du widget, même si le jeudi était un Push.

## Construire la démo

Le stockage de la démo et sa base photos sont séparés de la version web habituelle. Les animations externes sont désactivées. Les dessins intégrés et les images anatomiques restent disponibles quand le dépôt en comporte. Les deux nouvelles machines ont des consignes écrites. Pour générer la démo depuis le dossier des sources, utilise Python 3.

```sh
python build.py
python tools/preview.py
```

La première commande reconstruit les trois variantes historiques et remplace le dossier généré `web/`. La seconde écrit `dist/La-Grotte-Essai.html`. Le dossier `web/` s’utilise sur une origine de test distincte, par exemple un autre port local. Cela évite de partager les données et le cache de la version hébergée.

## Ton planning Push / Pull

Quand tu ouvres l’essai sur un profil vierge, tu retrouves les quatre séances de la version 2.14. Les exercices, leur ordre et les séries du format complet sont conservés. Le mercredi et le week-end restent libres. La séance Jambes reste disponible sur demande.

| Jour | Séance | Maison | Salle | Format court |
|---|---|---:|---:|---:|
| Lundi | Push | 19 | 17 | 11 |
| Mardi | Pull | 19 | 18 | 12 |
| Jeudi | Push | 19 | 17 | 11 |
| Vendredi | Pull | 19 | 18 | 12 |
| Total sur quatre séances | | 76 | 70 | 46 |

La barre EZ modifie deux exercices du Pull à la maison, le rowing et le curl. Le total de séries reste identique. Les échauffements ne comptent pas dans ce tableau.

Ouvre **Séance → Modifier** pour déplacer un entraînement ou rétablir les quatre jours d’origine. L’aperçu d’un jour permet de lancer la séance aujourd’hui. **Règles → Nouveau cycle** redémarre le lundi de la semaine en cours, après confirmation. Les dates 2.14 sont conservées tant que tu ne relances pas de cycle. Le choix alimentaire reste indépendant.

- Les exercices et séries du programme d’origine sont dans `src/app.js`. Le calcul des séances se trouve dans `src/programme.js`. Les charges sont suivies séparément à la maison et à la salle. Une série retirée ou ajoutée modifie le prochain volume du même modèle et du même lieu. La version courte est ponctuelle.
- La progression exclut échauffements, dégressives et séances courtes de la décision de hausse. Une séance incomplète ou une marge nulle bloque la hausse. Quand la saisie des reps en réserve est activée, la marge de la dernière série normale doit être renseignée. Les propositions respectent les disques configurés à la maison et le plafond des haltères. Un saut de plus de 10 % ne se préremplit pas. Ce seuil est un choix de conception.
- Dans **Progrès**, deux compteurs indiquent les Push et les Pull terminés cette semaine par rapport au planning. Les séries directes sont comparées au planning complet actuel. Le second graphique reprend la pondération historique des muscles secondaires. Les volumes des fentes bulgares et élévations unilatérales à la poulie tiennent compte des deux côtés. L’affichage des totaux passés peut donc changer. Les saisies d’origine restent identiques.
- Les objectifs alimentaires restent des estimations. Les règles de la 2.14 proposent une révision après au moins trois jours de pesée dans chacun des deux derniers intervalles de sept jours, avec décision explicite et un délai de sept jours entre deux décisions. Il s’agit d’un choix de produit. Les comptes mineurs n’ont pas de cible calculée.

## Sauvegarde et compatibilité

- **Règles → Sauvegarder** crée une copie v3 en clair. Les repas, le profil et les aliments sont facultatifs. Les photos, la clé Gemini et le minuteur restent hors de la copie. Le téléchargement de fichier est proposé en mode web autonome. La copie de texte reste possible.
- Le stockage de la démo dépend du navigateur et du chemin local du fichier. Fais une copie avant de changer de navigateur, de renommer le fichier ou de vider le stockage. Ne dépose jamais une sauvegarde personnelle dans le dépôt.
- **Règles → Importer** accepte la copie v2 de la 2.14. L’import ajoute les données qui manquent. Il conserve les séances de même identifiant et les journées de repas locales existantes. Une seule séance en cours peut être reprise. Pour rétablir les réglages, le profil et le planning de la copie, coche l’option dédiée. Les rappels programmés sur le téléphone restent en place.
- Les bornes du format local s’appliquent, notamment 120 jours de repas, 60 lignes par jour, 300 aliments, 400 jours de pas et 600 mensurations. Conserve le fichier source. Un export 2.14 ne peut pas restituer les données absentes de ce fichier.
- La 2.14 ignore une partie des données de la copie v3. Évite toute réimportation v3 dans l’ancienne version et l’utilisation simultanée d’anciens et de nouveaux clients sur le même espace de données.

## Refaire les vérifications

Après la construction, `node test/programme.cjs` vérifie le Push / Pull de la 2.14 avec Node.js seul. La suite complète `test/regression.cjs` utilise Node.js, Playwright Core et Chromium. Elle emploie des données fictives, simule le pont Android et coupe les requêtes externes des pages testées. Un serveur de boucle locale temporaire sert la version web pour le contrôle hors ligne.

```sh
npm install --no-save --package-lock=false playwright-core@1.66.0
npx playwright-core install chromium
python build.py
python tools/preview.py
node test/regression.cjs
```

Si tu disposes déjà de Chrome, la variable `CHROME_PATH` peut pointer vers son exécutable à la place du téléchargement Chromium. Pour le texte du widget, utilise un JDK 11 ou supérieur.

```sh
mkdir -p build/classes
javac -encoding UTF-8 --release 8 -d build/classes apk/src/app/lagrotte/muscu/WidgetText.java test/WidgetTextTest.java
java -cp build/classes app.lagrotte.muscu.WidgetTextTest
```

Le test historique `test/smoke.py` est toujours disponible. La suite Node couvre l’ouverture de ces trois pages, ainsi que l’essai autonome. La page Claude est testée en mode local, sans compte distant.

## Construire et vérifier l’APK d’essai

Le manifeste est en 2.15, code 25. Le script de test génère un APK 2.15-essai avec sa propre identité Android et une clé temporaire. Chaque reconstruction génère une nouvelle clé. Pour conserver un carnet de test avant de remplacer cet essai, exporte-le. Pour une mise à jour de la version habituelle, conserve sa clé de signature d’origine.

Depuis la racine des sources, utilise un JDK 11 ou supérieur, le SDK 34 et les Android Build Tools 34. Renseigne `ANDROID_JAR_34` avec le chemin du fichier android.jar, `ANDROID_BUILD_TOOLS` avec le dossier des outils et `JAVA_HOME` avec le dossier du JDK.

```sh
python scripts/build-essai.py
mkdir -p build/classes
javac -encoding UTF-8 --release 8 -d build/classes apk/src/app/lagrotte/muscu/RestEvent.java test/RestEventTest.java
java -cp build/classes app.lagrotte.muscu.RestEventTest
```

Le script écrit `build/La-Grotte-Essai-Android.apk`, vérifie sa signature, son alignement, les identifiants, les classes Android et la page embarquée. Les tests du pont Android utilisent un simulateur en JavaScript. Les règles Java des actions sont testées séparément. La réception sur la montre, les vibrations, le fonctionnement en veille, la caméra, Santé Connect et les services distants restent à valider sur du matériel réel.

Avant distribution, vérifier les règles Android de sauvegarde et la confidentialité du presse-papiers, le contact Open Food Facts et les licences des ressources. Les crédits et conditions sont conservés dans le README d’origine et dans les fichiers de polices.
