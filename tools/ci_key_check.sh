#!/usr/bin/env bash
# Is the key that ci_key.sh found the one the released app is signed with, and does the secret work? Says so in plain words on the run's page. Builds and releases nothing.
set -euo pipefail
say(){ echo "$1"; printf '%s\n\n' "$1" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"; }
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1); D=$(mktemp -d); R="repos/$GITHUB_REPOSITORY/releases"
key=$(keytool -exportcert -keystore "$KEYSTORE_FILE" -storepass "$KEYSTORE_PASSWORD" -alias "$KEY_ALIAS" 2>/dev/null | sha256sum | cut -c1-64)
gh api "$R/latest" > "$D/latest.json"; name=$(jq -r .name "$D/latest.json"); url=$(jq -r '[.assets[] | select(.name | endswith(".apk")) | .url][0] // ""' "$D/latest.json")
[ -n "$url" ] || { say "The key opens. Nothing has been released yet, so there is no app to compare it with."; exit 0; }
gh api -H "Accept: application/octet-stream" "$url" > "$D/app.apk"
app=$("$BT/apksigner" verify --print-certs "$D/app.apk" 2>&1 | grep -oE 'certificate SHA-256 digest: *[0-9a-fA-F]{64}' | head -1 | grep -oE '[0-9a-fA-F]{64}' | tr 'A-F' 'a-f')
[ "$key" = "$app" ] || { say "This is NOT the key of the released app. Don't release anything before the right one is back."; echo "::error::The key doesn't belong to $name."; exit 1; }
case "$KEY_FROM" in
  secret) say "**The secret works.** It opens the key, and that is the key $name is signed with."
    left=$(gh api "$R?per_page=100" --paginate --jq '.[] | select(.draft and (.name | startswith("Signing key of the app"))) | .assets[] | select(.name=="password.txt") | .name' | head -1)
    if [ -n "$left" ]; then say "password.txt is still in the draft release. Once you have a copy somewhere safe, it can be taken out."; else say "password.txt is out of the draft release: nobody can use the key without the secret."; fi;;
  wrong) say "**The secret doesn't open the key.** Open ANDROID_KEYSTORE_PASSWORD, tap Update, and paste the 40 characters of password.txt again. Builds go on working in the meantime."; echo "::error::The secret ANDROID_KEYSTORE_PASSWORD doesn't fit the key."; exit 1;;
  file) say "The key is fine: $name is signed with it. **There is no secret yet**, so the password still comes from password.txt in the draft release.";;
  *) say "**The secrets work.** They hold the key $name is signed with.";;
esac
