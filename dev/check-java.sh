#!/usr/bin/env bash
# Checks the backup and reminder code on a computer. Set JSON_JAR to a copy of org.json, which Android already has built in,
# and ANDROID_HOME to an Android SDK with platform 36.
set -euo pipefail
cd "$(dirname "$0")/.."
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
javac -cp "$ANDROID_HOME/platforms/android-36/android.jar" -d "$W" app/java/com/grimore/app/{Vault,FolderBackup,Almanac}.java dev/{BackupCheck,AlmanacCheck}.java
java -cp "$W:$JSON_JAR" com.grimore.app.BackupCheck
java -cp "$W:$JSON_JAR" com.grimore.app.AlmanacCheck
