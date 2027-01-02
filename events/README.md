# CrashPad Events

**Every moment, in sync.** Plan, coordinate and deliver live events with a lightweight, self-hosted, white-label platform.

[Product website & interactive demo](https://events.crashpad.tech) · [Releases](https://github.com/crashpadtech/releases/releases) · [Report an issue](https://github.com/crashpadtech/releases/issues)

This is the official public distribution repository. It contains installation files and release information, not the application development source. CrashPad Events is licensed commercial software; public downloads do not bypass licensing.

Published by **CrashPad Technology and Services LLC**. Before activation, review the [Terms & Conditions](https://events.crashpad.tech/terms/) and [Privacy Policy](https://events.crashpad.tech/privacy/). An authorized local administrator must accept the applicable terms before new trial enrollment or paid activation. Existing valid installations are not interrupted by the upgrade.

## Installation

### Requirements

- Linux **amd64/x86-64** Docker host with Docker Engine and Compose v2 (or Portainer).
- Persistent storage for application data; a DNS name and HTTPS reverse proxy for production.
- A verified email for the full-featured 15-day trial, or a valid license registered to your email.
- Outbound HTTPS access to the CrashPad licensing service. Update checks are optional.

No GitHub account, registry access token, application source build, separate database, Python or Node.js installation is required.

### 1. Obtain the public deployment files

```bash
git clone https://github.com/crashpadtech/releases.git
cd releases/events
umask 077
cp .env.example .env
chmod 600 .env
```

Alternatively download [compose.yaml](compose.yaml) and [.env.example](.env.example) into a dedicated folder and copy the example to .env.

### 2. Create your deployment secrets

Generate independent secrets once:

```bash
openssl rand -hex 32       # SESSION_SECRET
openssl rand -base64 32    # BACKUP_ENCRYPTION_KEY
```

Edit .env privately. Set a strong ADMIN_PASSWORD (at least nine characters), SESSION_SECRET and the original, separate BACKUP_ENCRYPTION_KEY. Keep a secure off-server copy of the backup key; encrypted archives cannot be recovered without it. The backup key is optional only if you do not use backups. **Never commit or post your .env, license key, backup credentials or session secrets.**

For a local-only HTTP installation, use the following values alongside your secrets:

```dotenv
IMAGE=ghcr.io/crashpadtech/crashpad-events:latest
CONTAINER_NAME=crashpad-events
NPM_NETWORK=proxy
PROXY_ALIAS=crashpad-events
CONTAINER_PORT=8080
HOST_PORT=8093
HOST_BIND_IP=127.0.0.1
COOKIE_SECURE=false
SEED_DEMO=false
```

For production HTTPS use COOKIE_SECURE=true. The stack defaults to binding to all IPv4 interfaces; prefer loopback unless direct access is intended and protect exposed ports with a Docker-aware firewall. When using Nginx Proxy Manager, use its existing shared Docker network, and connect to PROXY_ALIAS:CONTAINER_PORT over that network. Do not expose insecure HTTP to the internet. If a network named proxy doesn't already exist, create it:

```bash
docker network inspect proxy >/dev/null 2>&1 || docker network create proxy
```

### 3. Download and start

```bash
docker compose pull
docker compose up -d --wait
docker compose ps
curl -fsS http://127.0.0.1:8093/api/health
```

The published image is `ghcr.io/crashpadtech/crashpad-events:latest`. Events release tags in this shared repository use `events-vX.Y.Z` (legacy v4.4.1 is retained). Pin a numbered tag from [Releases](https://github.com/crashpadtech/releases/releases) for predictable deployments; latest follows the stable release. Only audited licensed stable builds are provided publicly.

### 4. Reverse proxy and activate

For Nginx Proxy Manager, select HTTP as the forward scheme, the configured PROXY_ALIAS as the forward hostname, and CONTAINER_PORT as the forward port. Both containers must share NPM_NETWORK. Request an HTTPS certificate, force SSL, preserve the original Host and bypass CDN caching, particularly for /api/* and HTML. For local testing only, open http://127.0.0.1:8093/login; in production visit your HTTPS hostname followed by /login.

Sign in as admin using ADMIN_PASSWORD. Start the full-featured trial by verifying your email, or enter the email registered to your paid license and its key. Unactivated or expired installations are locked until an administrator activates, renews or validates the license. **If the homepage says “Event portal unavailable” (v4.5.0 and earlier), this can be the expected activation lock rather than a failed Docker installation.** Open your installation’s `/login` URL and sign in as administrator. If the service does not respond at all, check the container status, logs, port and proxy configuration instead. No event data is deleted when license access is locked. One paid license permits one active installation; deactivate through the app before moving to a different installation. Eligible paid installations have a product-configured signed offline allowance (up to the configured period); it cannot extend an expired trial or paid term.

**Events v4.6.0 and newer:** On a fresh installation, the **Welcome to CrashPad Events** page confirms the service is installed and presents an administrator sign-in button. An inactive or expired entitlement shows **License activation required**. Genuine connection or installation-status problems have separate troubleshooting messages. Administrators can always use `/login` while the server is reachable.

After successful activation, a fresh installation opens the administrator-only **Getting started** checklist. Configure organization branding, create an event and schedule, add staff/sponsors, configure encrypted scheduled backups and create a remote backup, then review System health. Progress is detected from saved data; optional steps can be skipped or reopened. The guide does not restrict licensed features. Dismiss it or finish setup to stop it opening at sign-in; reopen it from the admin menu at any time. Existing configured installations are not forced into setup on upgrade. Public guests do not need accounts after activation.

### Portainer

Create a stack using the provided compose.yaml. Set the variables in Portainer's stack environment (including ADMIN_PASSWORD and SESSION_SECRET, plus BACKUP_ENCRYPTION_KEY if enabling backups). Set NPM_NETWORK to an existing external network and HOST_PORT to an unused port; the image is public, so no private registry credentials are necessary. Deploy and inspect container health. Do not paste secrets into the stack source or issue tracker. Use a separate project/volume, container name, port, and proxy alias for each independent installation.

## Backups, upgrades and migration

Configure backup destinations and scheduled backups in **Admin → Backup & restore**. Save the encryption key separately. Encrypted backups contain the application database and uploaded media; keep the data volume as well (it includes the durable licensing installation identity). For an upgrade, preserve the original project, volume and secrets. Back up first, set IMAGE to the desired stable tag, then:

```bash
docker compose pull
docker compose up -d --wait
```

To migrate an existing privately distributed Events deployment to the public image on the **same instance**, change only IMAGE to the public tag. Preserve the existing project, data volume, session and backup keys. Do not create a new stack or delete the existing volume, and do not deactivate an otherwise valid license simply to change the registry image. Never use `docker compose down -v` on production.

## Support

Use [GitHub Issues](https://github.com/crashpadtech/releases/issues) for non-sensitive bugs and feature requests. Include the app version, symptoms, reproduction steps and redacted logs. For support, licensing, privacy, or security questions, contact [support@crashpad.tech](mailto:support@crashpad.tech). Do not post license keys, personal data, secrets, private hostnames or unredacted backups publicly. See [SECURITY.md](../SECURITY.md) for security reports.

New installations use the approved CrashPad Events product name, logo and favicon as editable organization defaults. The compact 72px desktop / 62px mobile application header applies to login and staff/admin pages only; the guest-facing event header keeps its established layout and organization/event branding. Existing configured organization settings are preserved.
