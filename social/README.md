# CrashPad Social

Licensed, self-hosted social publishing for a single organization per installation. Linux amd64, one container, SQLite and uploads in a persistent volume. Public Docker pulls require no GitHub login. The application requires activation.

## Installation

Install Docker with Compose v2. For Portainer, create a stack named crashpad-social, paste [compose.yaml](compose.yaml), and load [the environment template](.env.example) into the stack variables. Use the existing external Nginx Proxy Manager network in NPM_NETWORK. Set ADMIN_PASSWORD to a unique passphrase of at least nine characters. Generate SESSION_SECRET with `openssl rand -hex 32` and BACKUP_ENCRYPTION_KEY with `openssl rand -base64 32`. Keep a secure copy of the backup key. Never post these values in support requests.

For command-line setup in an empty folder:

```sh
curl -fsSLO https://raw.githubusercontent.com/crashpadtech/releases/main/social/compose.yaml
curl -fsSL https://raw.githubusercontent.com/crashpadtech/releases/main/social/.env.example -o .env
chmod 600 .env
# Edit .env and supply the three unique values before starting.
docker network inspect proxy >/dev/null 2>&1 || docker network create proxy
docker compose pull
docker compose up -d --wait
docker compose ps  # Social should be healthy with no published port
```

Use HTTPS and direct Nginx Proxy Manager to crashpad-social:8080 on the shared network, preserving Host. Attach the reverse proxy or Cloudflare Tunnel container to the same external network. Use http://crashpad-social:8080/api/health to test from that network, adjusting the alias and internal port if overridden. No host port is published by default. Set COOKIE_SECURE=false only for isolated local HTTP tests. Allow up to 64 MB uploads and 2 GiB for encrypted restores. Use a fresh volume, separate from Events. Keep one replica and a stable stack name. Do not mount Docker control sockets.

### Optional host port

The default is reverse-proxy-only. If you need a direct host port, download [compose.host.yaml](compose.host.yaml) alongside the main stack, set HOST_BIND_IP and HOST_PORT in .env, then use:

```sh
curl -fsSLO https://raw.githubusercontent.com/crashpadtech/releases/main/social/compose.host.yaml
docker compose -f compose.yaml -f compose.host.yaml up -d --wait
```

For Portainer, add a ports mapping to the service in the main stack instead:

```yaml
    ports:
      - "${HOST_BIND_IP:-0.0.0.0}:${HOST_PORT:-8080}:${CONTAINER_PORT:-8080}"
```

Choose a free host port. Bind to loopback for a local reverse proxy or use a host firewall if binding to all interfaces. Keep secure cookies and HTTPS for production.

Sign in as admin. Review the terms and privacy policy, enter your installation origin and email and activate a license or verify an eligible 15-day trial. The standard validation interval is one hour with up to seven days offline, bounded by entitlement expiry. Release the old installation before moving. Optional Cloudflare Access requires both CF variables and a matching staff account.

## Publishing

Start with blank provider settings and a test post. Unconfigured destinations create manual tasks at the scheduled time. Check Action required in the planner. Automatic delivery needs explicit selection per post. Use isolated test accounts first. Posts overdue while the server was off may run at startup.



Open **Channels** as an administrator. Expand each setup guide and enter credentials in **Publishing accounts**. Use test accounts first. The configured badge is not an API access test. Select automatic publishing separately on each post.

- **Facebook and Instagram** share a Page token. In Meta settings enter a supported Graph version, Page token and the Facebook Page ID or linked Instagram professional ID. Use both IDs for both services. Set PUBLIC_URL to a reachable HTTPS origin for images. Facebook supports text, JPEG and PNG. Instagram requires JPEG.
- **YouTube** requires a Google OAuth client ID, client secret and offline refresh token authorized for youtube.upload. MP4 uploads request public visibility and use the first caption line as the title.
- **X** requires a user access token with write permission and explicit opt-in to potential API charges. Text only.
- WhatsApp and TikTok use assisted sharing. Unsupported formats also use assisted sharing. There is no browser automation.




Credentials are encrypted in the data volume and excluded from snapshots. Store a separate secure copy. On upgrade, enter and verify account settings before removing old environment variables. Disconnect clears a saved group and overrides legacy settings. Finish automatic deliveries before changing accounts.

## Administration and updates

In Backup & Restore, configure a dedicated S3 prefix and test the connection. Create a remote backup, list remote snapshots, select the archive and choose **Verify isolated S3 restore**. Refresh status to confirm the database and media passed. This leaves live data unchanged.


After activation, open Getting started. Save Organization settings, review Channels, create a draft, and complete the health review. Optional tasks can be skipped and reopened later. Starting in v0.4.1, the header follows Licensing's compact 72px desktop / 62px mobile sizing, with a full responsive product logo. Starting in v0.4.0, first-run guidance is persisted, license-related lock screens are distinct from connection failures, and health alerts can be seen across the authenticated administrator workspace.

Under Administration, Staff accounts controls access. Editors prepare drafts, publishers manage delivery, viewers read posts and administrators manage the installation. System health shows database, disk, scheduler, license, backup and update status. License shows the entitlement expiration separately from the renewable offline allowance. Activity log lists recent operations. Check [release notes](CHANGELOG.md) before upgrading. For a fixed tag, set `IMAGE=ghcr.io/crashpadtech/crashpad-social:0.4.2` (or another published version).

Before upgrades, download an encrypted snapshot in Backup & Restore. Select Verify isolated restore to decrypt and restore the latest local snapshot in a temporary directory. This checks SQLite integrity and referenced media without swapping live data. Keep enough disk space for the archive, decrypted copy and extracted files.

Use a separate random 32-byte backup key for each installation. If changing it, preserve the previous key and existing archives securely, record which key each archive needs, and reconfigure encrypted S3 settings. Create and verify a new snapshot immediately. Configure and test a dedicated S3 bucket prefix before enabling remote schedules. Snapshot size is limited to 2 GiB. Starting in v0.4.0, new archives use a CrashPad Social-specific filename and authenticated manifest marker, while earlier Social archives remain recoverable with the original key. Older shared-name archives are never removed by managed retention in v0.4.0 or later. Always use a dedicated folder for each installation. Keep a separate protected copy of the stopped volume and environment. Snapshots exclude installation identity, licensing state and deployment secrets. Restore invalidates active sessions and holds queued deliveries for manual review. Check channel history before retrying. For offline recovery stop the application and run `docker compose run --rm crashpad-social python -m backup_service --help`.

Pull and recreate with the same stack and volume. Verify /api/health, sign-in and scheduler. Roll back by setting the previous image digest and restoring the compatible backup if needed. Never remove the production volume during an upgrade.

Fresh installations use the approved CrashPad Social name, logo and favicon as editable organization defaults. Existing custom organization branding is preserved. The compact application header is unchanged.
