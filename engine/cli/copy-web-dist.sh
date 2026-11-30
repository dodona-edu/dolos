#!/bin/sh
# Copy the built web frontend from web/dist to engine/cli/web-dist, without the demo report in data/.
# The cargo feature `web` embeds engine/cli/web-dist in the dolos binary.
set -eu

cli_dir=$(cd "$(dirname "$0")" && pwd)
source_dir="$cli_dir/../../web/dist"
target_dir="$cli_dir/web-dist"

if [ ! -f "$source_dir/index.html" ]; then
  echo "error: $source_dir/index.html does not exist. Build the frontend first with 'npm run build' in web/." >&2
  exit 1
fi

rm -rf "$target_dir"
cp -R "$source_dir" "$target_dir"
rm -rf "$target_dir/data"
