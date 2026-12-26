#!/usr/bin/env bash
# The app's one signing key. Android only installs a new version over the old one (and keeps the player's game) when both carry the same key,
# so this script finds the key the released app already has and never quietly makes a second one.
#   1. the key kept in this repository's private draft release (only people with write access can see drafts)
#   2. the three Actions secrets ANDROID_KEYSTORE_B64, ANDROID_KEYSTORE_PASSWORD and ANDROID_KEY_ALIAS
#   3. nothing released yet: make a key and put it in that draft release
# usage: tools/ci_key.sh <where to put the keystore>     writes KEYSTORE_FILE, KEYSTORE_PASSWORD and KEY_ALIAS to $GITHUB_ENV
set -euo pipefail
OUT="$1"; REPO="$GITHUB_REPOSITORY"; NAME="Signing key of the app (private: never publish, never delete)"
use(){ echo "::add-mask::$2"; { echo "KEYSTORE_FILE=$1"; echo "KEYSTORE_PASSWORD=$2"; echo "KEY_ALIAS=$3"; } >> "$GITHUB_ENV"; }
draft=$(gh api "repos/$REPO/releases?per_page=100" --paginate --jq '.[] | select(.draft and (.name | startswith("Signing key of the app"))) | .id' | head -1)
if [ -n "$draft" ]; then
  get(){ gh api -H "Accept: application/octet-stream" "$(gh api "repos/$REPO/releases/$draft/assets" --jq ".[] | select(.name==\"$1\") | .url")"; }
  get claymash.jks > "$OUT"; pass=$(get password.txt | tr -d '\r\n')
  use "$OUT" "$pass" claymash; echo "Using the key from the draft release"; exit 0
fi
if [ -n "${KS:-}" ]; then
  echo "$KS" | base64 -d > "$OUT"
  alias=$(keytool -list -keystore "$OUT" -storepass "$KSPASS" 2>/dev/null | grep PrivateKeyEntry | cut -d, -f1 | head -1)
  [ -n "$alias" ] || { echo "::error::The secrets ANDROID_KEYSTORE_B64 and ANDROID_KEYSTORE_PASSWORD don't fit together."; exit 1; }
  if [ -n "${KSALIAS:-}" ] && keytool -list -keystore "$OUT" -storepass "$KSPASS" -alias "$KSALIAS" >/dev/null 2>&1; then alias="$KSALIAS"; fi
  echo "::add-mask::$alias"; use "$OUT" "$KSPASS" "$alias"; echo "Using the key from the secrets"; exit 0
fi
if gh api "repos/$REPO/releases/latest" --jq .tag_name >/dev/null 2>&1; then
  echo "::error::There is a released app, but its key is gone: no draft release '$NAME' and no secrets. A new key would make every player lose their progress on the next update. Put the old key back."; exit 1
fi
pass=$(openssl rand -hex 20); echo "::add-mask::$pass"
keytool -genkeypair -keystore "$OUT" -storetype PKCS12 -alias claymash -keyalg RSA -keysize 4096 -validity 11000 -dname "CN=Claymash,O=${REPO%%/*}" -storepass "$pass" >/dev/null 2>&1
d=$(mktemp -d); cp "$OUT" "$d/claymash.jks"; printf '%s' "$pass" > "$d/password.txt"
cat > "$d/notes.md" <<'TXT'
**Keep this draft. Don't publish it and don't delete it.**

It holds the key that every version of the Claymash app is signed with. Only people who can write to this repository can see a draft.
Android installs an update over the old app, with all progress, only when both carry this key. Without it, everybody would have to remove the app first and lose their game.

It's a good idea to download both files once and keep them somewhere safe.
TXT
gh release create signing-key "$d/claymash.jks" "$d/password.txt" --draft --title "$NAME" --notes-file "$d/notes.md"
rm -rf "$d"; use "$OUT" "$pass" claymash; echo "::notice::Made the app's signing key and put it in a private draft release."
