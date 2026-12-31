#!/bin/sh
# Fetch the main branch of each project into src/, where hugo.toml mounts its docs.
set -eu
cd "$(dirname "$0")"
for repo in valkey-operator forge-operator pivot crucible gitdb hagane; do
  if [ -d "src/$repo/.git" ]; then
    git -C "src/$repo" fetch --quiet --depth 1 origin main
    git -C "src/$repo" reset --quiet --hard FETCH_HEAD
  else
    git clone --quiet --depth 1 --branch main "https://github.com/hyperspike/$repo.git" "src/$repo"
  fi
done
