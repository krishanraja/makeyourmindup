#!/bin/sh
# Builds the two scripts from src/. Needs apps/cover's packages installed: npm ci in apps/cover, or ESBUILD=<path to esbuild>.
set -e
cd "$(dirname "$0")/.."
ES="${ESBUILD:-../../apps/cover/node_modules/.bin/esbuild}"
NAMES='Header Footer Sheet Bill Button Link Field Mark RuledRow Evidence UnitBars SignUp'
LIST=$(for n in $NAMES; do printf '{"name":"%s"},' "$n"; done | sed 's/,$//')
"$ES" src/index.tsx --bundle --format=iife --global-name=MakeyourmindupDesignSystem_c95a6b --target=es2020 --charset=utf8 --legal-comments=none \
  --jsx=transform --jsx-factory=React.createElement --jsx-fragment=React.Fragment --alias:react=./src/react.js --inject:./src/inject.js --alias:@=../../apps/cover \
  --banner:js="/* @ds-bundle: {\"format\":4,\"namespace\":\"MakeyourmindupDesignSystem_c95a6b\",\"components\":[$LIST]} */" \
  --footer:js='window.MakeyourmindupDesignSystem_c95a6b=MakeyourmindupDesignSystem_c95a6b;' --log-level=warning --outfile=system/components/bundle.js
"$ES" src/page.ts --bundle --minify --format=iife --target=es2020 --charset=utf8 --alias:@=../../apps/cover \
  --banner:js='/* Sets headlines that fill their line. Put data-bill="opening" on a heading; see START FROM THIS PAGE.html. */' --log-level=warning --outfile=web/bill.js
