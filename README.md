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

## Publishing check

Every push to `main` runs `.github/workflows/pages.yml`. It checks `rules/rules.json` against the app's parser on the app repo's `main` branch, and publishes the site only if the check passes. A red X in the Actions tab means nothing was published: fix the problem and push again.

Deploy key setup (the app repo is private, so the check reads it with a read-only deploy key):

1. Generate a key pair: `ssh-keygen -t ed25519 -N "" -C "budget-watch-legal pages check" -f bw_legal_deploy`.
2. Public half (`bw_legal_deploy.pub`): app repo Sandaru17513/Budget-Watch, Settings, Deploy keys, add it with "Allow write access" left unchecked.
3. Private half (`bw_legal_deploy`): this repo, Settings, Secrets and variables, Actions, new secret `APP_REPO_DEPLOY_KEY`.
4. In this repo, Settings, Pages, set Source to "GitHub Actions".

Parser changes take effect in the check only after the app's `main` is updated.

If a run's check passes but deploy fails with "No artifacts named github-pages found" (a GitHub timing glitch), start a fresh run: Actions > pages > Run workflow. Do not use "Re-run failed jobs"; it creates a duplicate artifact and fails again.
