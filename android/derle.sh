#!/usr/bin/env bash
# APK derler: derle.sh <çıktı.apk>. ANDROID_HOME gerekir. İmza için ANAHTAR (dosya) ve ANAHTAR_SIFRE verilir, yoksa deneme anahtarı kullanılır. DENEME=1 hata ayıklanabilir derler.
set -euo pipefail
out=$(realpath -m "$1"); cd "$(dirname "$0")"
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
bt=$(ls -d "$ANDROID_HOME"/build-tools/[0-9]* | grep -E '/[0-9.]+$' | sort -V | tail -1)
jar=$(ls -d "$ANDROID_HOME"/platforms/android-[0-9]* | grep -E 'android-[0-9]+$' | sort -V | tail -1)/android.jar
echo "build-tools: $bt, platform: $jar"
"$bt/aapt2" compile --dir res -o "$t/res.zip"
"$bt/aapt2" link -I "$jar" --manifest AndroidManifest.xml --min-sdk-version 26 --target-sdk-version 34 --version-code "${SURUM_KODU:-1}" --version-name "${SURUM:-1.0.0}" -A ../web ${DENEME:+--debug-mode} -o "$t/a.apk" "$t/res.zip"
mkdir "$t/cls" "$t/dex"
javac -encoding UTF-8 -source 11 -target 11 -Xlint:-options -classpath "$jar" -d "$t/cls" $(find src -name '*.java')
"$bt/d8" --release --min-api 26 --lib "$jar" --output "$t/dex" $(find "$t/cls" -name '*.class')
(cd "$t/dex" && zip -q "$t/a.apk" classes.dex)
"$bt/zipalign" -f 4 "$t/a.apk" "$t/b.apk"
mkdir -p "$(dirname "$out")"
if [ -z "${ANAHTAR:-}" ]; then ANAHTAR=$t/deneme.jks; ANAHTAR_SIFRE=deneme123; keytool -genkeypair -keystore "$ANAHTAR" -storepass "$ANAHTAR_SIFRE" -alias disli -keyalg RSA -validity 10000 -dname CN=Deneme >/dev/null 2>&1; fi
export ANAHTAR_SIFRE
"$bt/apksigner" sign --ks "$ANAHTAR" --ks-pass env:ANAHTAR_SIFRE --ks-key-alias disli --out "$out" "$t/b.apk"
"$bt/apksigner" verify --verbose "$out" | head -5
