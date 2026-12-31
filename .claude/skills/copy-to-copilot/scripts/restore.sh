#!/usr/bin/env bash
# Recreates the files of a copy-to-copilot text bundle. Writes nothing unless every file verifies.
# cspell:ignore noeol
# Usage: restore.sh <bundle.txt> <destination-dir>
set -euo pipefail
export LC_ALL=C

[ $# -eq 2 ] && [ -f "$1" ] && [ -d "$2" ] || { echo "Usage: restore.sh <bundle.txt> <destination-dir>" >&2; exit 2; }
dest=${2%/}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# Unpack into numbered files, so no bundle path is used before it is checked.
awk -v tmp="$tmp" '
  { sub(/\r$/, "") }
  left > 0 {
    printf "%s%s", $0, (left > 1 || eol == "eol" ? "\n" : "") > out
    if (--left == 0) close(out)
    next
  }
  !started { started = ($0 == "=== BUNDLE v1"); next }
  /^=== FILE (100644|100755) [0-9a-f]+ [0-9]+ (eol|noeol) ./ {
    out = tmp "/" (++n); printf "" > out
    left = $5 + 0; eol = $6
    path = $0; sub(/^=== FILE [^ ]+ [^ ]+ [^ ]+ [^ ]+ /, "", path)
    print n, $3, $4, path > (tmp "/list")
    if (left == 0) close(out)
    next
  }
  /^=== END [0-9]+$/ { if ($3 == n && !bad) printf "" > (tmp "/complete"); exit }
  { bad = 1; print "Unexpected line " NR " after file " n > "/dev/stderr" }
' "$1"

failed=0
fail() { echo "$1" >&2; failed=1; }
[ -s "$tmp/list" ] || { echo "No files found in the bundle. Nothing written." >&2; exit 1; }
[ -f "$tmp/complete" ] || fail "Bundle is truncated or damaged."

while read -r n mode hash path; do
  case "/$path/" in
    */../* | */./* | *//* | */.[gG][iI][tT]/*) fail "Rejected path: $path"; continue ;;
  esac
  [ "$(git hash-object --no-filters "$tmp/$n")" = "$hash" ] || fail "Damaged: $path"
  part=$dest rest=$path
  while [ -n "$rest" ]; do
    part=$part/${rest%%/*}
    case $rest in */*) rest=${rest#*/} ;; *) rest= ;; esac
    if [ -L "$part" ]; then fail "Rejected, goes through a symlink: $path"; break; fi
    if [ -n "$rest" ] && [ -e "$part" ] && [ ! -d "$part" ]; then fail "A file is where a folder is needed: $path"; break; fi
    if [ -z "$rest" ] && [ -d "$part" ]; then fail "A folder is where a file is needed: $path"; fi
  done
done < "$tmp/list"

[ "$failed" -eq 0 ] || { echo "Nothing written." >&2; exit 1; }

count=0
while read -r n mode hash path; do
  mkdir -p "$(dirname "$dest/$path")"
  cp "$tmp/$n" "$dest/$path"
  if [ "$mode" = 100755 ]; then chmod 755 "$dest/$path"; else chmod 644 "$dest/$path"; fi
  count=$((count + 1))
done < "$tmp/list"
echo "Restored $count files into $dest"
