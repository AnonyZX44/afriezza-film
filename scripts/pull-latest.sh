#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
export GH_TOKEN=${GH_TOKEN:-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}
DEST=/storage/emulated/0/AFRZX-PROJECT/AB-REMOTION
RUN=$(gh api "repos/AnonyZX44/afriezza-film/actions/workflows/render.yml/runs?per_page=10" --jq '[.workflow_runs[] | select(.conclusion=="success")][0].id')
ART=$(gh api "repos/AnonyZX44/afriezza-film/actions/runs/$RUN/artifacts" --jq '.artifacts[0].id')
TMP=/data/data/com.termux/files/usr/tmp/opencode/petir-pull
rm -rf "$TMP" && mkdir -p "$TMP" "$DEST"
gh api "repos/AnonyZX44/afriezza-film/actions/artifacts/$ART/zip" > "$TMP/a.zip"
unzip -o "$TMP/a.zip" -d "$TMP" >/dev/null
cp "$TMP"/*.mp4 "$DEST"/
ls -l "$DEST"
sha256sum "$DEST"/*.mp4
