// Validates plugins.json and community-plugins.json. With --remote, also checks each community repo.
import { readFileSync } from "node:fs"

const remote = process.argv.includes("--remote")
const ID = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/
const REPO = /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/
const FIELDS = ["id", "name", "author", "description", "repo"]
const errors = []

function load(file) {
  try {
    const list = JSON.parse(readFileSync(file, "utf8"))
    if (!Array.isArray(list)) throw new Error("must be a JSON array")
    return list
  } catch (e) {
    errors.push(`${file}: ${e.message}`)
    return []
  }
}

function checkShape(file, entry, i) {
  const where = `${file}[${i}]`
  if (!entry || typeof entry !== "object") return errors.push(`${where}: not an object`)
  for (const f of FIELDS) {
    if (typeof entry[f] !== "string" || !entry[f].trim()) errors.push(`${where}: "${f}" must be a non-empty string`)
  }
  const extra = Object.keys(entry).filter((k) => !FIELDS.includes(k))
  if (extra.length) errors.push(`${where}: unknown fields ${extra.join(", ")}`)
  if (typeof entry.id === "string" && !ID.test(entry.id)) errors.push(`${where}: invalid id "${entry.id}"`)
  if (typeof entry.repo === "string" && !REPO.test(entry.repo)) errors.push(`${where}: repo must be "owner/name"`)
  if (typeof entry.description === "string" && entry.description.length > 250)
    errors.push(`${where}: description is longer than 250 characters`)
}

const official = load("plugins.json")
const community = load("community-plugins.json")
official.forEach((e, i) => checkShape("plugins.json", e, i))
community.forEach((e, i) => checkShape("community-plugins.json", e, i))

const officialIds = new Set(official.map((e) => e?.id))
const seen = new Set()
community.forEach((e, i) => {
  const where = `community-plugins.json[${i}]`
  if (!e?.id) return
  if (e.id.startsWith("amby.") || e.id === "amby") errors.push(`${where}: the "amby" id prefix is reserved`)
  if (officialIds.has(e.id)) errors.push(`${where}: id "${e.id}" is an official plugin`)
  if (seen.has(e.id)) errors.push(`${where}: duplicate id "${e.id}"`)
  seen.add(e.id)
})

async function getJson(url) {
  const res = await fetch(url, { headers: { "user-agent": "amby-plugin-registry-check" } })
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`)
  return res.json()
}

if (remote) {
  const headers = process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}
  for (const [i, e] of community.entries()) {
    const where = `community-plugins.json[${i}] (${e?.repo})`
    if (!e?.repo || !REPO.test(e.repo)) continue
    try {
      const raw = `https://raw.githubusercontent.com/${e.repo}/HEAD`
      const manifest = await getJson(`${raw}/manifest.json`)
      if (manifest.id !== e.id) errors.push(`${where}: manifest id "${manifest.id}" differs from "${e.id}"`)
      if (manifest.kind !== "community") errors.push(`${where}: manifest kind must be "community"`)
      if (typeof manifest.version !== "string") errors.push(`${where}: manifest has no version`)
      await getJson(`${raw}/versions.json`)
      const rel = await fetch(`https://api.github.com/repos/${e.repo}/releases/tags/${manifest.version}`, {
        headers: { ...headers, "user-agent": "amby-plugin-registry-check" },
      })
      if (!rel.ok) {
        errors.push(`${where}: no GitHub Release tagged "${manifest.version}"`)
      } else {
        const assets = (await rel.json()).assets?.map((a) => a.name) ?? []
        const want = `${manifest.id}-${manifest.version}.amby-pkg`
        if (!assets.includes(want)) errors.push(`${where}: release "${manifest.version}" has no ${want}`)
      }
    } catch (err) {
      errors.push(`${where}: ${err.message}`)
    }
  }
}

if (errors.length) {
  console.error(errors.map((e) => `- ${e}`).join("\n"))
  process.exit(1)
}
console.log(`OK: ${official.length} official, ${community.length} community plugin(s).`)
