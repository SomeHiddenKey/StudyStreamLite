#!/usr/bin/env bash
# Builds the zip to upload to the Chrome Web Store: dist/studystream-lite-<version>.zip, holding
# only what the extension loads (manifest.json, src/, icons/*.png). Run from anywhere:
#   scripts/package.sh
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

version="$(python3 -c 'import json; print(json.load(open("manifest.json"))["version"])')"
out="dist/studystream-lite-$version.zip"

if [[ -e "$out" ]]; then
  echo "$out already exists. Bump \"version\" in manifest.json first: the store rejects a version it has seen." >&2
  exit 1
fi

# Every file the manifest points to must be in the package.
python3 - <<'EOF'
import json, os, sys

manifest = json.load(open('manifest.json'))
files = list(manifest['icons'].values())
for script in manifest['content_scripts']:
    files += script.get('js', []) + script.get('css', [])
for entry in manifest['web_accessible_resources']:
    files += [f for f in entry['resources'] if '*' not in f]
missing = [f for f in files if not os.path.isfile(f)]
if missing:
    sys.exit('Missing files referenced by manifest.json: ' + ', '.join(missing))
EOF

mkdir -p dist
zip -q -r -X "$out" manifest.json src icons/*.png -x '*.DS_Store'
echo "Built $out:"
unzip -l "$out" | tail -n +4 | head -n -2 | awk '{print "  " $4}'
