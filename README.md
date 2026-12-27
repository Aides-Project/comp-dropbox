# Dropbox for Aides

[简体中文](README.zh-Hans.md)

## Overview

Browse one private Dropbox folder, inspect revisions and save a verified copy of a file. Public sign-in remains unavailable pending approved registration and testing. Distribution requires separate review.

## Features

- **Dropbox files** searches names in the current directory. Open a row for details, revision history or a proposed rename or move. Use Folder options to navigate by a relative folder ID chain. Clear it to return to the selected folder.
- **Transfers** previews supported files and PDF pages. Download a new local copy, upload a new file, or separately approve replacement of an observed revision. The host checks the file ID, Dropbox revision, bytes and [Dropbox content hash](https://docs.dropboxapi.com/dropbox-api/docs/technical-reference/content-hash). The local digest is ordinary SHA-256.
- **Recent changes** lists files in the selected folder, newest first. Small shows up to one file, medium (the default) up to three and large up to six. Edit widgets previews fictional filenames, modification times and sizes offline without reading your Dropbox folder. Check its time and status. If the network is unavailable, a previously permitted snapshot may appear. Open the widget to check Dropbox files. Scheduling a metadata refresh requires separate permission.
- **Save a Dropbox copy** guides you through the native steps in English or Simplified Chinese. Chat cannot query the folder, receive file data or perform writes.

## Getting started

1. On an approved host, add Dropbox to the intended Area. In Settings → Accounts, start Dropbox sign-in and confirm the exact account. Use the least access that meets your needs. Do not enter tokens or paste file links in Chat.
2. Prefer an [App Folder registration](https://docs.dropboxapi.com/dropbox-api/docs/oauth). Create a private project folder directly inside that location in Dropbox. Grant written consent for the intended use and choose the matching top-level folder in the Area. A Full Dropbox registration would require separate review. No account or folder is silently substituted.
3. Enable the desired actions. Open Dropbox files, check the binding and search for a known filename. In Transfers, grant the host a specific source file or directory for upload and a separate destination directory for download. You can add Recent changes to your dashboard.

## Examples

Ask “Save this week’s report in the project folder and keep the previous version.” Confirm the destination and check for a name collision. If necessary, rename a local duplicate or create a new subfolder. In Transfers, check the local report and its digest, select **Upload a new copy**, and review the target before approving. Check the verified receipt and the new revision. For a copy between approved locations use Files.

For an explicit revision replacement, enable **Replace an existing file**, choose the same-name target in the current listing, then check the local file. Compare the displayed ID, version and digest before approving **Replace the selected revision**. A version conflict requires a fresh read and approval. Rename and move have no atomic revision lock. Review both locations if the reply is lost. Resolve any unknown outcome by checking the receipt and Dropbox before considering a new request.

## Requirements

Use Aides 0.8.6 or later with ecosystem services v2, host v1 service, file and sync support, a reviewed signed Dropbox public client, an eligible account and network access. This package contains no credentials. The client uses authorization code with PKCE. Organization policies, plan limits and network costs may apply. No separate component fee is charged.

Keep the folder small. Each listing scans up to ten provider pages or 1,000 entries and shows at most 100 per page. Search filters only that scan. History checks up to 100 revisions of the same file ID and path. Shared or mounted entries, links and out-of-scope revisions may be omitted. Partial results cannot establish that a name is free. Navigation allows five levels under the selected folder. Transfers are limited to 32 MiB, with smaller format-specific preview limits. Files copies between locations are limited to 192 KiB.

## Permissions

- Account verification and directory metadata need **account_info.read** and **files.metadata.read**. Preview and download add **files.content.read**. Folder creation, rename and move add **files.content.write**. Upload and replacement require both content permissions for verification. No deletion or sharing tools are included.
- Inline preview requires display permission. Downloading a copy or copying from Dropbox in Files also requires explicit storage permission for the selected folder. Approve the destination separately. If storage is denied, preview remains available with content read access and display permission.
- Confirm each transfer and destination. A local save is separate from a Dropbox upload. Metadata sync is optional and needs explicit display, storage and automation grants. It maintains a private cursor and selected-folder metadata. Model processing, search indexing, vector storage and automatic writes are disabled.
- On restricted access, stop and check the account, Area and organization. Respect the displayed delay on rate limits. To disconnect, disable refresh, remove the Area binding and revoke access in Accounts and in Dropbox connected apps. Remove the component separately. User files and independent copies remain. Review grants after reconnecting or upgrading. The initial version requires no data migration.

## Development

Use Node.js 24.12 or later. Set AIDES_COMPONENT_CLI to the absolute path of cli/index.mts in the [pinned tools checkout](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020). Use the CLI and SDK from that same revision. Test host changes in an isolated debug workspace.

~~~sh
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" publication check
node "$AIDES_COMPONENT_CLI" publication check --version 1.0.0
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Preview both Views and the Widget in normal, empty, error and denied states in both languages. Use synthetic fixtures. Verify the archive, permissions, revocation and removal in a disposable workspace. Review [Dropbox developer requirements](https://docs.dropboxapi.com/dropbox-api/docs/developer-resources/developer-guide) and [developer terms](https://www.dropbox.com/developers/reference/tos) before registration. The package cannot enable an unapproved client.

## Contributing

Follow the [contribution guide](CONTRIBUTING.md). Include English and Simplified Chinese, a synthetic positive case and a refusal case. Never commit private records or credentials.

## License

[MIT](LICENSE). Dropbox is a trademark of its owner. The existing Aides OneDrive page patterns and host file contracts were adapted under the same license.
