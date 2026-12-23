#!/usr/bin/env bash
# Açık bir emülatörde APK'yı dener: dene.sh <apk> <sonuç klasörü>
set -euo pipefail
apk=$1; o=$2; mkdir -p "$o"; p=com.dislicark.app
son() { adb logcat -d -s DisliCark:* AndroidRuntime:E > "$o/log.txt"; adb exec-out screencap -p > "$o/son.png" || true; }
trap son EXIT
adb install -r "$apk"; adb logcat -c; adb shell am start -W -n $p/.Ana; sleep 12
adb exec-out screencap -p > "$o/1.png"
pip install -q websocket-client
python3 "$(dirname "$0")/dene.py" "$o"
adb shell pidof $p
adb shell ls -l /sdcard/Download/ | tee "$o/indirilenler.txt"
grep -q 'duz_.*\.step' "$o/indirilenler.txt"; grep -q 'duz_.*\.dxf' "$o/indirilenler.txt"; grep -q 'duz_.*\.pdf' "$o/indirilenler.txt"
adb pull /sdcard/Download "$o/dosyalar"
pdf=$(find "$o/dosyalar" -name "*.pdf" | head -n 1); [ "$(head -c 5 "$pdf")" = "%PDF-" ]
