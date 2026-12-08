# Amby Notes plugin registry

The lists of plugins the [Amby Notes](https://github.com/MrDarkOm/amby-notes) Plugin Store
offers. The app reads both files from this repository's default branch:

- `plugins.json` — official plugins, signed with the Amby key.
- `community-plugins.json` — community plugins, shown in the store's **Community** section.

Each entry:

| Field | Meaning |
| --- | --- |
| `id` | Plugin id, the same as in the plugin's `manifest.json` |
| `name` | Display name |
| `author` | Author or publisher |
| `description` | One-line description (up to 250 characters) |
| `repo` | GitHub `owner/name` of the plugin repository |

## Plugin repository layout

A plugin repository keeps `manifest.json` and `versions.json` on its default branch and publishes
each version as a GitHub Release tagged with the version number (for example `1.2.0`), carrying
`<id>-<version>.amby-pkg`. `versions.json` maps each plugin version to the minimum Amby version it
needs, so older Amby versions can still install a compatible release.

Official packages must be signed with the official Amby key; the app refuses anything else.

## Submit a community plugin

1. Build your plugin with [`@amby/plugin-api`](https://github.com/MrDarkOm/amby-notes/tree/main/packages/plugin-api).
   Its `manifest.json` needs `"kind": "community"` and an id that does not start with `amby.`.
2. Publish a release as described above and test it in Amby: Settings → Plugins → Add your own plugin →
   GitHub.
3. Open a pull request that adds one entry at the end of `community-plugins.json`. A check verifies the
   entry, your `manifest.json`, `versions.json` and the release asset.
4. After review and merge the plugin appears in the store. Later versions need no new pull request:
   publish a release and update `manifest.json` / `versions.json` in your repository.

Community plugins are not reviewed for safety the way official plugins are. Amby shows them as
“Third-party”, asks for confirmation before installing, and stops them all when the “Third-party
plugins” switch is off. A plugin that breaks these rules or harms users is removed from the list.
