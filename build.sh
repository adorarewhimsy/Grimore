#!/usr/bin/env bash
# Builds install/Grimore.apk.
# Needs a JDK, and an Android SDK with platform 36 and build-tools 36.0.0 at $ANDROID_HOME.
# Signing: set GRIMORE_KEY to the keystore file and GRIMORE_KEY_PASS to its password. The same key must be
# used for every version, or the phone will refuse to update the app in place.
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Set ANDROID_HOME to your Android SDK}" "${GRIMORE_KEY:?}" "${GRIMORE_KEY_PASS:?}"
export GRIMORE_KEY_PASS
VERSION_CODE=${VERSION_CODE:-5} VERSION_NAME=${VERSION_NAME:-1.4}
BT="$ANDROID_HOME/build-tools/36.0.0" JAR="$ANDROID_HOME/platforms/android-36/android.jar"
OUT=${OUT:-install/Grimore.apk}
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
mkdir -p "$W/classes" "$W/dex"
"$BT/aapt2" compile --dir app/res -o "$W/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest app/AndroidManifest.xml -A app/assets -o "$W/base.apk" --java "$W/gen" \
  --min-sdk-version 30 --target-sdk-version 35 --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" ${DEBUG:+--debug-mode} "$W/res.zip"
javac -Xlint:-options --release 11 -cp "$JAR" -d "$W/classes" $(find app/java "$W/gen" -name '*.java')
"$BT/d8" --release --min-api 30 --lib "$JAR" --output "$W/dex" $(find "$W/classes" -name '*.class')
(cd "$W/dex" && zip -q "$W/base.apk" classes.dex)
"$BT/zipalign" -f -P 16 4 "$W/base.apk" "$W/aligned.apk"
mkdir -p "$(dirname "$OUT")"
"$BT/apksigner" sign --ks "$GRIMORE_KEY" --ks-pass env:GRIMORE_KEY_PASS --v4-signing-enabled false --out "$OUT" "$W/aligned.apk"
"$BT/apksigner" verify --print-certs "$OUT" | grep -i 'SHA-256 digest' | head -1
ls -l "$OUT"
