#!/usr/bin/env bash
# The app's one signing key. Android only installs a new version over the old one (and keeps the player's game) when both carry the same key,
# so this script finds the key the released app already has and never quietly makes a second one.
#   1. the key kept in this repository's private draft release (only people with write access can see drafts). It is locked with a password:
#      the Actions secret ANDROID_KEYSTORE_PASSWORD, or password.txt in the same draft as long as that secret isn't there
#   2. the key itself among the secrets as well: ANDROID_KEYSTORE_B64, ANDROID_KEYSTORE_PASSWORD and ANDROID_KEY_ALIAS
#   3. nothing released yet: make a key and put it in that draft release
# usage: tools/ci_key.sh <where to put the keystore>     writes KEYSTORE_FILE, KEYSTORE_PASSWORD, KEY_ALIAS and KEY_FROM to $GITHUB_ENV
# KEY_FROM: secret (the password came from the secret), file (from password.txt), wrong (there is a secret, but it doesn't fit), secrets (all of it)
set -euo pipefail
OUT="$1"; REPO="$GITHUB_REPOSITORY"; NAME="Signing key of the app (private: never publish, never delete)"
use(){ echo "::add-mask::$2"; { echo "KEYSTORE_FILE=$1"; echo "KEYSTORE_PASSWORD=$2"; echo "KEY_ALIAS=$3"; echo "KEY_FROM=$4"; } >> "$GITHUB_ENV"; }
bare(){ tr -d '[:space:]'; } # pasted on a phone, a password easily brings a space or a line end along
opens(){ [ -n "$1" ] && keytool -list -keystore "$OUT" -storepass "$1" -alias claymash >/dev/null 2>&1; }
secret=$(printf '%s' "${KSPASS:-}" | bare)
draft=$(gh api "repos/$REPO/releases?per_page=100" --paginate --jq '.[] | select(.draft and (.name | startswith("Signing key of the app"))) | .id' | head -1)
get(){ local u; u=$(gh api "repos/$REPO/releases/$draft/assets" --jq ".[] | select(.name==\"$1\") | .url"); [ -n "$u" ] && gh api -H "Accept: application/octet-stream" "$u"; }
if [ -n "$draft" ] && get claymash.jks > "$OUT"; then
  file=$(get password.txt | bare || true); [ -z "$file" ] || echo "::add-mask::$file"
  if opens "$secret"; then use "$OUT" "$secret" claymash secret; echo "Using the key from the draft release, opened with the secret ANDROID_KEYSTORE_PASSWORD"; exit 0; fi
  if opens "$file"; then
    if [ -n "$secret" ] && [ -z "${KS:-}" ]; then use "$OUT" "$file" claymash wrong; echo "::warning::The secret ANDROID_KEYSTORE_PASSWORD doesn't open the key, so password.txt in the draft release was used. Paste the password into the secret again."
    else use "$OUT" "$file" claymash file; echo "Using the key from the draft release"; fi
    exit 0
  fi
  [ -n "${KS:-}" ] || { echo "::error::The key in the draft release can't be opened: the secret ANDROID_KEYSTORE_PASSWORD $([ -n "$secret" ] && echo "doesn't fit" || echo "is missing"), and there is no password.txt that does. Put the right password back."; exit 1; }
fi
if [ -n "${KS:-}" ]; then
  echo "$KS" | base64 -d > "$OUT"
  alias=$(keytool -list -keystore "$OUT" -storepass "$KSPASS" 2>/dev/null | grep PrivateKeyEntry | cut -d, -f1 | head -1)
  [ -n "$alias" ] || { echo "::error::The secrets ANDROID_KEYSTORE_B64 and ANDROID_KEYSTORE_PASSWORD don't fit together."; exit 1; }
  if [ -n "${KSALIAS:-}" ] && keytool -list -keystore "$OUT" -storepass "$KSPASS" -alias "$KSALIAS" >/dev/null 2>&1; then alias="$KSALIAS"; fi
  echo "::add-mask::$alias"; use "$OUT" "$KSPASS" "$alias" secrets; echo "Using the key from the secrets"; exit 0
fi
if gh api "repos/$REPO/releases/latest" --jq .tag_name >/dev/null 2>&1; then
  echo "::error::There is a released app, but its key is gone: no draft release '$NAME' and no secrets. A new key would make every player lose their progress on the next update. Put the old key back."; exit 1
fi
pass=$(openssl rand -hex 20); echo "::add-mask::$pass"; rm -f "$OUT"
keytool -genkeypair -keystore "$OUT" -storetype PKCS12 -alias claymash -keyalg RSA -keysize 4096 -validity 11000 -dname "CN=Claymash,O=${REPO%%/*}" -storepass "$pass" >/dev/null 2>&1
d=$(mktemp -d); cp "$OUT" "$d/claymash.jks"; printf '%s' "$pass" > "$d/password.txt"
cat > "$d/notes.md" <<'TXT'
**Keep this draft. Don't publish it and don't delete it.**

It holds the key that every version of the Claymash app is signed with. Only people who can write to this repository can see a draft.
Android installs an update over the old app, with all progress, only when both carry this key. Without it, everybody would have to remove the app first and lose their game.

Download both files once and keep them somewhere safe. Safer still: put what's in password.txt into an Actions secret called ANDROID_KEYSTORE_PASSWORD, run "Check the signing key" under Actions, and then take password.txt out of this draft.
TXT
gh release create signing-key "$d/claymash.jks" "$d/password.txt" --draft --title "$NAME" --notes-file "$d/notes.md"
rm -rf "$d"; use "$OUT" "$pass" claymash file; echo "::notice::Made the app's signing key and put it in a private draft release."
