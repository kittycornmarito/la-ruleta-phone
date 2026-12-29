#!/bin/bash
# Arma la IPA en una Mac con Xcode: bash apps/armar_ipa.sh [iphoneos|iphonesimulator]
# Sale sin firma de Apple: quien la instala la firma con su cuenta (Sideloadly, AltStore).
set -euo pipefail
cd "$(dirname "$0")/.."
SDK=${1:-iphoneos}; T=$(mktemp -d); APP="$T/Payload/SeveraFlor.app"
if [ "$SDK" = iphoneos ]; then DESTINO=arm64-apple-ios16.4; else DESTINO="$(uname -m)-apple-ios16.4-simulator"; fi
mkdir -p "$APP/web" apps/salida
cp ./*.js ./*.css index.html "$APP/web/"
xcrun -sdk "$SDK" swiftc -O -parse-as-library -swift-version 5 -target "$DESTINO" apps/ios/App.swift -o "$APP/SeveraFlor"
cp apps/ios/Info.plist "$APP/Info.plist"
xcrun actool apps/ios/Assets.xcassets --compile "$APP" --platform "$SDK" --minimum-deployment-target 16.4 --target-device iphone --target-device ipad --app-icon AppIcon --output-partial-info-plist "$T/icono.plist" >/dev/null
/usr/libexec/PlistBuddy -c "Merge $T/icono.plist" "$APP/Info.plist"
plutil -convert binary1 "$APP/Info.plist"
printf 'APPL????' > "$APP/PkgInfo"
codesign --force --sign - "$APP"
if [ "$SDK" = iphoneos ]; then
  rm -f apps/salida/SeveraFlor.ipa; (cd "$T" && zip -qry SeveraFlor.ipa Payload); mv "$T/SeveraFlor.ipa" apps/salida/; ls -l apps/salida/SeveraFlor.ipa
else
  rm -rf apps/salida/SeveraFlor.app; mv "$APP" apps/salida/; echo apps/salida/SeveraFlor.app
fi
