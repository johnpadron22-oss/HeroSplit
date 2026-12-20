#!/usr/bin/env bash
# Builds the signed .aab to upload to Play Console. Run it yourself: it asks for
# your keystore password and never stores it.
# Usage: ./build-release.sh /path/to/herosplit.keystore
set -euo pipefail
cd "$(dirname "$0")"

keystore=${1:?Usage: ./build-release.sh /path/to/herosplit.keystore}
[ -f "$keystore" ] || { echo "No keystore at $keystore"; exit 1; }
export HS_KEYSTORE="$(cd "$(dirname "$keystore")" && pwd)/$(basename "$keystore")"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export JAVA_HOME="${JAVA_HOME:-/Applications/Android Studio.app/Contents/jbr/Contents/Home}"

read -r -p "Key alias: " HS_KEY_ALIAS
read -r -s -p "Keystore password: " HS_STORE_PASSWORD; echo
read -r -s -p "Key password (Enter if the same): " HS_KEY_PASSWORD; echo
export HS_KEY_ALIAS HS_STORE_PASSWORD HS_KEY_PASSWORD="${HS_KEY_PASSWORD:-$HS_STORE_PASSWORD}"

# Gradle cannot run from a path containing ":", so build from a temporary copy.
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -R settings.gradle build.gradle gradle.properties gradlew gradle app "$work/"
(cd "$work" && ./gradlew --no-daemon bundleRelease)
cp "$work/app/build/outputs/bundle/release/app-release.aab" ./herosplit-release.aab
echo "Upload this file to Play Console: $PWD/herosplit-release.aab"
