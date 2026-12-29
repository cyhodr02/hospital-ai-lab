#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p supabase/editor
for function_name in morning-subscribe morning-dispatch; do
  ./node_modules/.bin/esbuild "supabase/functions/$function_name/index.ts" --bundle --platform=neutral --format=esm \
    --outfile="supabase/editor/$function_name.ts" \
    --banner:js='// @ts-nocheck
// Generated from checked source files. Regenerate with scripts/morning/bundle.sh.'
done
