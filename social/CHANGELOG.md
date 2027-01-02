# CrashPad Social

## [0.4.2] - 2027-01-01

- Use bundled CrashPad Social product branding as the default organization identity. Existing branding remains intact; shipped logos and favicons are supported when verifying backups.

## [0.4.1] - 2027-01-01

- Adopt Licensing’s compact header standard: 72px desktop and 62px mobile, with a proportional 208px desktop lockup and responsive full product lockup on mobile. Preserve organization branding and keep sign-out accessible at narrow widths.

## [0.4.0] - 2027-01-01

- Align the administration interface, compact mobile navigation, product footer and installation-status screens with the CrashPad master design.
- Persist onboarding on first entry, separate completed and skipped steps, validate health-review acknowledgment and finish setup explicitly.
- Expand System health with publishing counts, disk usage, license status, scheduler health, global warning banners and automatic refresh.
- Namespace new backups with CrashPad Social filenames, authenticated manifest product markers and S3 metadata; preserve recovery from older archives but never automatically delete shared-name legacy backups.
- Keep proxy-only public deployment as the default and document optional configurable host-port mapping. Preserve existing volumes, backup keys and licensing state.

## [0.3.2] - 2027-01-01

- Organize backups into five Events-style cards with a separate confirmation dialog for live restore.
- Test the S3 connection before enabling a new or changed schedule. Existing enabled schedules remain intact.
- Add a two-line product footer, navigation icons and account identity.

## [0.3.1] - 2027-01-01

- Use a 300px Social lockup for desktop headers and the compact CP monogram on small screens.

## [0.3.0] - 2027-01-01

- Configure publishing accounts from Channels with instructions for six platforms.
- Verify an S3 snapshot without replacing the live workspace.
- Apply the CrashPad Social lockup, Inter font, jade palette and standard footer.

## [0.2.1] - 2027-01-01

- Separate license activation and verified trials. Show perpetual entitlement and offline lease dates independently.
- Add a persistent Getting started checklist and an Administration section with organization settings, staff, backups, system health, license and activity log.
- Verify the latest local encrypted backup by restoring into disposable storage without changing the active database. Allow enough free space for a copy plus unpacked data.
- Upgrade in place with the existing volume and existing backup key. Do not rotate the key during upgrade.

## [0.2.0] - 2027-01-01

First licensed self-hosted release. Includes a publishing calendar, per-channel captions, configurable direct publishing for Facebook Pages, Instagram JPEG posts, YouTube videos and optional paid X text posts, and assisted WhatsApp and TikTok sharing. Includes signed licensing, role-based accounts, branding, backup and recovery, and optional update checks.

Use a new volume. Earlier local prototypes are incompatible. Configure and verify each provider with a test account before scheduling production posts.
