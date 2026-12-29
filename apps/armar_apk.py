"""Arma y firma la APK sin Android Studio: python apps/armar_apk.py
Necesita Java y el SDK de Android. La firma vive fuera del proyecto, en ~/.severa-flor: sin ella no se puede actualizar la app instalada."""
import os, secrets, shutil, subprocess, sys, tempfile, zipfile
from pathlib import Path

PRUEBA = "--prueba" in sys.argv  # deja revisar la app por dentro con Chrome; no es la que se reparte
VERSION, NOMBRE = 1, "1.0"  # subir VERSION en cada entrega
AQUI = Path(__file__).resolve().parent
RAIZ, AND, SALIDA = AQUI.parent, AQUI / "android", AQUI / "salida"
SDK = Path(os.environ.get("ANDROID_HOME") or Path.home() / "AppData/Local/Android/Sdk")
BT, JAR = SDK / "build-tools/36.0.0", SDK / "platforms/android-36/android.jar"
EXE = ".exe" if os.name == "nt" else ""
BIN = Path(os.environ["JAVA_HOME"]) / "bin" if os.environ.get("JAVA_HOME") else None
java = lambda n: str(BIN / (n + EXE)) if BIN else n


def correr(*a, **k):
    r = subprocess.run([str(x) for x in a], capture_output=True, text=True, **k)
    if r.returncode:
        sys.exit(f"Falló {Path(str(a[0])).name}:\n{r.stdout}{r.stderr}")
    return r.stdout


def llave():
    d = Path.home() / ".severa-flor"
    ks, clave = d / "firma.p12", d / "clave.txt"
    if not ks.exists():
        d.mkdir(exist_ok=True)
        clave.write_text(secrets.token_urlsafe(24))
        correr(java("keytool"), "-genkeypair", "-keystore", ks, "-storetype", "PKCS12", "-alias", "severaflor", "-keyalg", "RSA", "-keysize", "3072",
               "-validity", "12000", "-dname", "CN=Severa Flor", "-storepass:file", clave)
    return ks, clave


with tempfile.TemporaryDirectory() as t:
    t = Path(t)
    web = t / "assets/web"
    web.mkdir(parents=True)
    for f in [*RAIZ.glob("*.js"), *RAIZ.glob("*.css"), RAIZ / "index.html"]:
        if not f.name.startswith("_"):
            shutil.copy(f, web)
    correr(BT / f"aapt2{EXE}", "compile", "--dir", AND / "res", "-o", t / "res.zip")
    correr(BT / f"aapt2{EXE}", "link", "-I", JAR, "--manifest", AND / "AndroidManifest.xml", "-A", t / "assets", "--java", t / "gen", "-o", t / "base.apk",
           "--min-sdk-version", 26, "--target-sdk-version", 36, "--version-code", VERSION, "--version-name", NOMBRE, *(["--debug-mode"] if PRUEBA else []), t / "res.zip")
    correr(java("javac"), "-encoding", "UTF-8", "--release", "11", "-cp", JAR, "-d", t / "clases", *(AND / "java").rglob("*.java"), *(t / "gen").rglob("*.java"))
    correr(java("java"), "-cp", BT / "lib/d8.jar", "com.android.tools.r8.D8", "--release", "--min-api", 26, "--lib", JAR, "--output", t, *(t / "clases").rglob("*.class"))
    with zipfile.ZipFile(t / "base.apk", "a", zipfile.ZIP_DEFLATED) as z:
        z.write(t / "classes.dex", "classes.dex")
    correr(BT / f"zipalign{EXE}", "-f", "4", t / "base.apk", t / "alineada.apk")
    SALIDA.mkdir(exist_ok=True)
    apk = SALIDA / ("SeveraFlor-prueba.apk" if PRUEBA else "SeveraFlor.apk")
    ks, clave = llave()
    firma = [java("java"), "-jar", BT / "lib/apksigner.jar"]
    correr(*firma, "sign", "--ks", ks, "--ks-pass", f"file:{clave}", "--v4-signing-enabled", "false", "--out", apk, t / "alineada.apk")
    correr(*firma, "verify", apk)
    print(apk, f"{apk.stat().st_size // 1024} KB")
