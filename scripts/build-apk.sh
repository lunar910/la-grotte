#!/usr/bin/env bash
# Construit l'APK de La Grotte (testé sur Ubuntu 24.04).
#
#   sudo apt-get install -y aapt zipalign apksigner dalvik-exchange android-sdk-platform-23 openjdk-17-jdk-headless
#
# Variables :
#   ANDROID_JAR_34  android.jar de l'API 34 (pour javac : classes Santé Connect), obligatoire
#   GROTTE_KS       chemin de la clé de signature (.jks), alias « grotte »  — jamais dans le dépôt
#   GROTTE_KS_PASS  mot de passe de la clé
# Sans GROTTE_KS, l'APK est laissé non signé (build/aligned.apk).
# Attention : pour installer par-dessus l'appli existante, il faut LA MÊME clé et un versionCode plus grand.
set -euo pipefail
cd "$(dirname "$0")/.."
AJ23=${ANDROID_JAR_23:-/usr/lib/android-sdk/platforms/android-23/android.jar}
: "${ANDROID_JAR_34:?Indique le chemin de android.jar API 34 dans ANDROID_JAR_34}"

python3 build.py
rm -rf build && mkdir -p build/obj
javac -encoding UTF-8 -Xlint:-options --release 8 -classpath "$ANDROID_JAR_34" -d build/obj apk/src/app/lagrotte/muscu/*.java
dalvik-exchange --dex --min-sdk-version=21 --output=build/classes.dex build/obj
aapt package -f -M apk/AndroidManifest.xml -S apk/res -A apk/assets -I "$AJ23" -F build/unsigned.apk
(cd build && aapt add unsigned.apk classes.dex >/dev/null && zipalign -f -p 4 unsigned.apk aligned.apk)

if [ -n "${GROTTE_KS:-}" ]; then
  : "${GROTTE_KS_PASS:?Mot de passe de la clé dans GROTTE_KS_PASS}"
  apksigner sign --ks "$GROTTE_KS" --ks-key-alias grotte --ks-pass env:GROTTE_KS_PASS --key-pass env:GROTTE_KS_PASS \
    --out build/LaGrotte.apk build/aligned.apk
  echo "APK signé : build/LaGrotte.apk"
else
  echo "APK non signé : build/aligned.apk (donne GROTTE_KS pour le signer)"
fi
