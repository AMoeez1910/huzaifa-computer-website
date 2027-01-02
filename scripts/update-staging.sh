#!/bin/bash
set -euo pipefail

REPO=https://github.com/AMoeez1910/huzaifa-computer-website.git
BRANCH=staging-build
SITE_URL=https://staging.huzaifacomputer.pk

cd "${1:-$HOME/staging-app}"
mkdir -p releases tmp
exec 9>update.lock
flock -n 9 || exit 0

switch_to() {
  ln -sfn "$1" next
  mv -T next site
  touch tmp/restart.txt
}

build=$(git ls-remote "$REPO" "refs/heads/$BRANCH" | cut -f1)
if [ -z "$build" ] || [ -d "releases/$build" ]; then exit 0; fi

rm -rf releases/new
git clone -q --depth 1 -b "$BRANCH" "$REPO" releases/new
build=$(git -C releases/new rev-parse HEAD)
rm -rf releases/new/.git
test -f releases/new/server.js
mv -T releases/new "releases/$build"

previous=$(readlink site || true)
switch_to "releases/$build"

if ! curl -fsS --retry 5 -o /dev/null "$SITE_URL"; then
  echo "Build $build does not open. Going back to $previous."
  switch_to "$previous"
  exit 1
fi

echo "Now showing build $build"
ls -1dt releases/*/ | tail -n +4 | xargs -r rm -rf
