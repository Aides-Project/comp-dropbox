# Changelog

## Unreleased

### Improved

- Preview Recent changes in three sizes with fictional file metadata. The preview works offline and requires no Dropbox access.

### Upgrade

- Requires Aides 0.8.6 or later on the host and client. Existing permissions and folder bindings stay the same.

## 1.0.0

### Added

- Browse a selected private folder, search names and review file revisions in English and Simplified Chinese.
- Preview files, save verified copies, create folders and review moves or renames. Replacing an observed revision requires a separate approval.
- Add a recent files widget and optional incremental metadata refresh.

### Security

- Require a reviewed Dropbox connection. Keep file access in the native interface and restrict background work to separately approved metadata refresh.
- Require display and storage permission to save a Dropbox copy. Inline preview needs only display permission alongside content read access.
