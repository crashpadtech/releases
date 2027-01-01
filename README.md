# CrashPad Releases

Official public distribution and version directory for CrashPad products. Application development repositories and licensing administration remain private.

## Installation

| Product | Distribution | Version feed |
| --- | --- | --- |
| [CrashPad Events](events/) | [Install / Docker Compose / Portainer](events/#installation) · [Event product website](https://events.crashpad.tech) | [Current metadata](public/v1/events.json) |
| [CrashPad Social](social/) | [Install / Docker Compose / Portainer](social/#installation) | [Current metadata](public/v1/social.json) |
| [CrashPad Licensing](licensing/) | Internal service; not publicly distributed | [Current metadata](public/v1/licensing.json) |

- [All public releases](https://github.com/crashpadtech/releases/releases)
- [Product issues](https://github.com/crashpadtech/releases/issues) — identify the product and version.
- [Private security reports](https://github.com/crashpadtech/releases/security) — never disclose vulnerabilities, customer data, secrets or license keys in public issues.

## Release metadata

The shared, unauthenticated version API retains its existing stable URLs:

- https://updates.crashpad.tech/v1/events.json
- https://updates.crashpad.tech/v1/social.json
- https://updates.crashpad.tech/v1/licensing.json

Only validated static JSON under `public/v1/` is served. The schema is `product`, `version` and `releasedAt`. No activation data, private credentials or application code are exposed by the feed. Product folders provide release documentation; official public release tags use `<product>-v<major>.<minor>.<patch>`. Legacy Events release tags are preserved for compatibility. The GitHub repository's global Latest badge refers to the most recently published public product release; always use the product-specific feed or numbered image tag to determine the current version of an individual product.

## Maintainers

`events/` contains the public Events distribution stack. `licensing/` contains public-safe version information only. Future products receive their own folder, stable image (where public distribution is appropriate), product-specific metadata record and release workflow. The Events workflow verifies anonymous images and fresh installs before creating release notes. Do not publish development or unlicensed builds.

The metadata source lives under `public/v1/`. Validate it with `node deploy.mjs --check`. The Cloudflare Worker `crashpad-updates` must deploy only the approved static assets under `public/`, not the repository root. Build environment credentials must remain in Cloudflare; the feed's product-repository publishing credentials must stay in GitHub Actions secrets. See [feed deployment](FEED.md).

**Release delivery:** Product CI publishes verified versions to this repository. Cloudflare Workers Builds watches `public/**` and `deploy.mjs`, and the live feed workflow checks the public HTTPS endpoints after each metadata change. Product-specific feeds are the source of truth.
