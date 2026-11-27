# Budget Watch legal pages

Static Privacy Policy and Terms of Use for Budget Watch, served by GitHub Pages at `/privacy/` and `/terms/`.

The text comes from the app's `data/legal.ts` (only `privacyPolicy` and `termsOfUse` are published).

## Update

1. Edit `data/legal.ts` in the app repo.
2. Run `node build.mjs` here (Node 22.18+; optional path argument, default `../Budget-Watch/data/legal.ts`).
3. Commit and push this repo.

## Updating bank formats

The app downloads `rules/rules.json` (`https://sandaru17513.github.io/budget-watch-legal/rules/rules.json`) at most once a day. The file is published as-is; `build.mjs` does not touch it.

1. Edit `rules/rules.json`. Every format needs a `sample` and its `expected` result.
2. Run `npm run check:rules` (uses `../Budget-Watch`, or set `BW_APP_PATH`). It must say OK.
3. Run `node build.mjs` if the privacy text changed too.
4. Commit and push. Phones pick it up within 24 hours.

Roll back: re-publish the previous `rules/rules.json` (`git revert` the change and push).

File shape and rules: the app's `docs/parsers/notification-formats.md` ("Remote rules").
