#!/usr/bin/env bash
# Direct SDK build for environments without Gradle. Produces unsigned APK only.
set -eu
cd "$(dirname "$0")"
# Test builds set APP_ID=th.lingotown.adventure.trial so they install beside the store app. Only that package gets
# the test panel: the choice follows APP_ID alone, so a build with the store package id can never contain it.
app=${APP_ID:-th.lingotown.adventure}
case "$app" in *.trial) LINGO_TRIAL=1 ;; *) LINGO_TRIAL=0 ;; esac
export LINGO_TRIAL
python3 pack.py
src=android/app/src/main
sdk=${ANDROID_JAR:-${ANDROID_HOME:-}/platforms/android-36/android.jar}
tools=${BUILD_TOOLS:-${ANDROID_HOME:-}/build-tools/36.0.0}
mkdir -p build
tmp=$(mktemp -d build/apk.XXXXXX)
mkdir "$tmp/classes" "$tmp/dex"
java -m jdk.compiler/com.sun.tools.javac.Main -source 17 -target 17 -classpath "$sdk" -d "$tmp/classes" "$src/java/th/lingotown/adventure/TownActivity.java"
java -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --lib "$sdk" --min-api 26 --output "$tmp/dex" "$tmp"/classes/th/lingotown/adventure/*.class
label=${APP_LABEL:-Lingo Town}
sed -e "s|<manifest |<manifest package=\"$app\" |" -e "s|android:label=\"Lingo Town\"|android:label=\"$label\"|" "$src/AndroidManifest.xml" > "$tmp/AndroidManifest.xml"
"$tools/aapt2" compile --dir "$src/res" -o "$tmp/res.zip"
"$tools/aapt2" link -I "$sdk" --manifest "$tmp/AndroidManifest.xml" -A build/trails --min-sdk-version 26 --target-sdk-version 36 --version-code 38 --version-name 0.24.0-a2 -o "$tmp/base.apk" "$tmp/res.zip"
python3 - "$tmp" <<'PY'
from zipfile import ZipFile
from pathlib import Path
import sys
folder = Path(sys.argv[1])
with ZipFile(folder/'base.apk','a') as apk:
    apk.write(folder/'dex/classes.dex','classes.dex')
PY
"$tools/zipalign" -f 4 "$tmp/base.apk" build/unsigned.apk
"$tools/zipalign" -c 4 build/unsigned.apk
