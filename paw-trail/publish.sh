#!/usr/bin/env bash
# Only the managed, single-snapshot branch may be replaced. Never touch main.
set -euo pipefail
cd "$(dirname "$0")"
ref=refs/heads/paw-trail
bot='41898282+github-actions[bot]@users.noreply.github.com'
remote=$(git ls-remote --refs origin "$ref")
old=${remote%%[[:space:]]*}
if [[ -n "$old" ]]; then
  git fetch --no-tags --depth=1 origin "$ref"
  test "$(git rev-parse FETCH_HEAD)" = "$old"
  test "$(git log -1 --format=%ae "$old")" = "$bot"
  test "$(git ls-tree --full-tree --name-only "$old")" = $'days.json\npaw-trail.gif'
fi
tree=$(
  for file in days.json paw-trail.gif; do
    test -s "output/$file" || exit 1
    printf '100644 blob %s\t%s\n' "$(git hash-object -w "output/$file")" "$file"
  done | git mktree
)
if [[ -n "$old" && "$(git rev-parse "$old^{tree}")" = "$tree" ]]; then
  echo "No changes to publish."
  exit 0
fi
new=$(git -c user.name='github-actions[bot]' -c user.email="$bot" commit-tree "$tree" -m "Refresh Paw Trail from $GITHUB_SHA")
git -c credential.helper='!gh auth git-credential' push --force-with-lease="$ref:$old" origin "$new:$ref"
