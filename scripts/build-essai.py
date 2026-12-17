#!/usr/bin/env python3
"""Fabrique une application Android d'essai isolée. Ne signe jamais une mise à jour de production.

Variables : ANDROID_JAR_34, ANDROID_BUILD_TOOLS (dossier, testé avec la version 34),
JAVA_HOME ou JDK dans le PATH. La clé de test est générée en mémoire et sur disque
dans le dossier temporaire de compilation, puis supprimée à la fin de la construction.
"""
import hashlib
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
APK = ROOT / "apk"
BUILD = ROOT / "build"
DEST = BUILD / "La-Grotte-Essai-Android.apk"
ORIGINAL = "app.lagrotte.muscu"
TRIAL = ORIGINAL + ".essai"
SUFFIX = ".exe" if os.name == "nt" else ""


def java_tool(name):
    if os.environ.get("JAVA_HOME"):
        return Path(os.environ["JAVA_HOME"]) / "bin" / (name + SUFFIX)
    return name + SUFFIX


def run(*args, capture=False, env=None):
    p = subprocess.run([str(x) for x in args], cwd=ROOT, check=True,
                       stdout=subprocess.PIPE if capture else None, env=env)
    if capture:
        return p.stdout.decode("utf-8", errors="replace")


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def main():
    jar = Path(os.environ["ANDROID_JAR_34"]).resolve()
    tools = Path(os.environ["ANDROID_BUILD_TOOLS"]).resolve()
    aapt2 = tools / ("aapt2" + SUFFIX)
    aapt = tools / ("aapt" + SUFFIX)
    align = tools / ("zipalign" + SUFFIX)
    signer = (java_tool("java"), "-jar", tools / "lib" / "apksigner.jar")
    run(sys.executable, ROOT / "build.py")
    BUILD.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="essai-", dir=BUILD) as tmp:
        folder = Path(tmp)
        stage = folder / "java"
        obj = folder / "obj"
        dex = folder / "dex"
        for path in [stage, obj, dex]:
            path.mkdir()
        sources = []
        for source in sorted((APK / "src").rglob("*.java")):
            content = source.read_text(encoding="utf-8")
            require("package " + ORIGINAL + ";" in content, source.name)
            target = stage / source.name
            target.write_text(content.replace(ORIGINAL, TRIAL), encoding="utf-8")
            sources.append(target)
        manifest = folder / "AndroidManifest.xml"
        xml = (APK / "AndroidManifest.xml").read_text(encoding="utf-8")
        xml = xml.replace(ORIGINAL, TRIAL).replace('android:label="La Grotte"', 'android:label="La Grotte Essai"')
        xml = xml.replace('android:allowBackup="true"', 'android:allowBackup="false"')
        xml = xml.replace('android:versionName="2.15"', 'android:versionName="2.15-essai"')
        require('package="' + TRIAL + '"' in xml and TRIAL + ".photo" in xml, "Identifiants d'essai manquants")
        manifest.write_text(xml, encoding="utf-8")
        res = folder / "res.zip"
        base = folder / "base.apk"
        run(aapt2, "compile", "--dir", APK / "res", "-o", res)
        run(aapt2, "link", "-I", jar, "--manifest", manifest, "-A", APK / "assets", "-o", base, res)
        run(java_tool("javac"), "-encoding", "UTF-8", "--release", "8", "-classpath", jar, "-d", obj, *sources)
        classes = folder / "classes.jar"
        with zipfile.ZipFile(classes, "w") as archive:
            for path in sorted(obj.rglob("*.class")):
                archive.write(path, path.relative_to(obj).as_posix())
        run(java_tool("java"), "-cp", tools / "lib" / "d8.jar", "com.android.tools.r8.D8",
            "--lib", jar, "--min-api", "21", "--output", dex, classes)
        # Réécrit les en-têtes locaux d'aapt2 avec les tailles définitives avant zipalign.
        unsigned = folder / "unsigned.apk"
        with zipfile.ZipFile(base) as assets, zipfile.ZipFile(unsigned, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            for entry in assets.infolist():
                archive.writestr(entry.filename, assets.read(entry), compress_type=entry.compress_type)
            for path in sorted(dex.glob("classes*.dex")):
                archive.write(path, path.name)
        aligned = folder / "aligned.apk"
        run(align, "-f", "-p", "4", unsigned, aligned)
        ks = folder / "essai.jks"
        trial_env = dict(os.environ, GROTTE_TRIAL_PASS=secrets.token_urlsafe(27))
        run(java_tool("keytool"), "-genkeypair", "-noprompt", "-alias", "essai", "-keyalg", "RSA",
            "-keysize", "2048", "-validity", "3650", "-dname", "CN=La Grotte Essai",
            "-storetype", "PKCS12", "-keystore", ks, "-storepass:env", "GROTTE_TRIAL_PASS", env=trial_env)
        result = folder / "essai.apk"
        run(*signer, "sign", "--ks", ks, "--ks-key-alias", "essai", "--ks-pass", "env:GROTTE_TRIAL_PASS",
            "--key-pass", "env:GROTTE_TRIAL_PASS", "--v4-signing-enabled", "false",
            "--out", result, aligned, env=trial_env)
        run(*signer, "verify", "--verbose", result)
        run(align, "-c", "-p", "4", result)
        meta = run(aapt, "dump", "badging", result, capture=True)
        for marker in ["package: name='" + TRIAL + "'", "versionName='2.15-essai'", "application-label:'La Grotte Essai'",
                       "sdkVersion:'21'", "targetSdkVersion:'34'", "launchable-activity: name='" + TRIAL + ".MainActivity'"]:
            require(marker in meta, "Manque " + marker)
        tree = run(aapt, "dump", "xmltree", result, "AndroidManifest.xml", capture=True)
        require(TRIAL + ".photo" in tree and ORIGINAL + ".photo" not in tree and ".RestAlerts" in tree,
                "Fournisseur photo ou récepteur invalide")
        with zipfile.ZipFile(result) as archive:
            require(archive.testzip() is None, "APK endommagé")
            require(archive.read("assets/index.html") == (APK / "assets" / "index.html").read_bytes(),
                    "Page embarquée différente")
            code = archive.read("classes.dex")
            require(b"content://app.lagrotte.muscu.essai.photo/" in code, "Adresse photo invalide")
            for name in ["MainActivity", "RestAlerts", "RestEvent", "Remind", "Widget", "PhotoProvider"]:
                require(("L" + TRIAL.replace(".", "/") + "/" + name + ";").encode() in code, name)
        shutil.copyfile(result, DEST)
    print("OK", TRIAL, "2.15-essai, API 21-34, page embarquée, classes, signature et alignement vérifiés")
    print(DEST.name, hashlib.sha256(DEST.read_bytes()).hexdigest())


if __name__ == "__main__":
    main()
