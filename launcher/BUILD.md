# Startprogramm neu bauen

```bash
osacompile -o "SkillWerk Nord.app" launcher/SkillWerkNord.applescript
cp launcher/SkillWerkNord.icns "SkillWerk Nord.app/Contents/Resources/applet.icns"
rm "SkillWerk Nord.app/Contents/Resources/Assets.car"
/usr/libexec/PlistBuddy -c "Delete :CFBundleIconName" "SkillWerk Nord.app/Contents/Info.plist"
codesign --force --deep -s - "SkillWerk Nord.app"
```

Wichtig: `Assets.car` und `CFBundleIconName` entfernen – sonst zeigt macOS statt des Logos das Standard-Skript-Symbol.
Das Icon ist vollflächig (ohne eigene Rundung); macOS rundet es selbst ab.
