#!/bin/bash
set -euo pipefail

REPO=https://github.com/AMoeez1910/huzaifa-computer-website.git
THIS_SERVER=staging.huzaifacomputer.pk

cd "$(dirname "$0")"
case "$(basename "$PWD")" in
  live-app)
    BRANCH=live-build
    SITE_URL=https://www.huzaifacomputer.pk
    WEB_FOLDER=~/public_html
    ;;
  staging-app)
    BRANCH=staging-build
    SITE_URL=https://staging.huzaifacomputer.pk
    WEB_FOLDER=~/public_html/staging.huzaifacomputer.pk
    ;;
esac

mkdir -p releases tmp
exec 9>update.lock
flock -n 9 || exit 0

switch_to() {
  ln -sfn "$1" next
  mv -T next site
  touch tmp/restart.txt
}

open_page() {
  curl -fsS --connect-to "::$THIS_SERVER:" "$SITE_URL$1"
}

site_opens() {
  for _ in $(seq 12); do
    sleep 3
    shown=$(open_page /build.txt || true)
    if [ "$shown" = "$(cat site/public/build.txt)" ]; then
      open_page / > /dev/null
      return
    fi
  done
  return 1
}

build=$(git ls-remote "$REPO" "refs/heads/$BRANCH" | cut -f1)
if [ -z "$build" ] || [ -d "releases/$build" ]; then exit 0; fi

rm -rf releases/new
git clone -q --depth 1 -b "$BRANCH" "$REPO" releases/new
build=$(git -C releases/new rev-parse HEAD)
rm -rf releases/new/.git
test -f releases/new/server.js
mv -T releases/new "releases/$build"

mkdir -p "$WEB_FOLDER/_next"
ln -sfn "$PWD/site/.next/static" "$WEB_FOLDER/_next/static"
ln -sfn "$PWD/site/public/images" "$WEB_FOLDER/images"
ln -sfn "$PWD/site/public/svg" "$WEB_FOLDER/svg"

previous=$(readlink site || true)
switch_to "releases/$build"

if ! site_opens; then
  echo "Build $build does not open. Going back to $previous."
  switch_to "$previous"
  exit 1
fi

echo "Now showing build $build"
ls -1dt releases/*/ | tail -n +4 | xargs -r rm -rf
