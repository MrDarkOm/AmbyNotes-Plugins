# Amby Notes plugin registry

The list of plugins the [Amby Notes](https://github.com/MrDarkOm/amby-notes) plugin store
offers. The app reads `plugins.json` from this repository's default branch.

Each entry:

| Field | Meaning |
| --- | --- |
| `id` | Plugin id, the same as in the plugin's `manifest.json` |
| `name` | Display name |
| `author` | Publisher |
| `description` | One-line description |
| `repo` | GitHub `owner/name` of the plugin repository |

A plugin repository keeps `manifest.json` and `versions.json` on its default branch and
publishes each version as a GitHub Release tagged with the version number, carrying
`<id>-<version>.amby-pkg`. Packages must be signed with the official Amby key; the app refuses
anything else. Third-party plugins are not accepted yet.
