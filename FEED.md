# Central version feed deployment

This repository's `public/v1/<product>.json` records are the canonical release feed files. The existing endpoint and JSON schema remain unchanged. Each product's CI confirms a stable release before publishing its own record. Only product slug, version and release timestamp are permitted.

Worker: `crashpad-updates`, existing custom domain `updates.crashpad.tech`. Configure Workers Builds to use this repo, main branch, root directory `/`, include watch paths `public/**` and `deploy.mjs`, build command `node deploy.mjs --check`, deploy command `node deploy.mjs`. Disable preview builds. Set the existing Cloudflare account ID in the build variable `CLOUDFLARE_ACCOUNT_ID`; the build-time API token must never be in source. The deployer uploads only the validated static JSON and index assets. Retain the current public bypass/access policy and domain.

Product CI: use a separate fine-grained GitHub publishing token restricted to this repository with Contents read/write and Metadata read; store it as an Actions secret named `RELEASES_TOKEN` in each private product repository, never in a public workflow, environment example or application image. Existing product repositories may use the legacy secret name `RELEASE_FEED_TOKEN` with a token scoped to this repository only. CI accepts either name, preferring `RELEASES_TOKEN`. Missing credentials fail the publishing job. The live HTTPS workflow verifies product metadata after publication.

New products: create a product folder and add a validated public/v1 JSON record only after a real stable release exists. Add a product-specific download/install workflow for customer-facing software. All shared release tags should be product-prefixed to avoid collisions.
