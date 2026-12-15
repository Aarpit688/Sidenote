import { readFileSync, writeFileSync } from 'node:fs'
import { argv } from 'node:process'
const files = [
  ['package.json', /("version": ")([^"]+)/],
  ['package-lock.json', /("version": ")([^"]+)/g, 2],
  ['src-tauri/tauri.conf.json', /("version": ")([^"]+)/],
  ['src-tauri/Cargo.toml', /(^version = ")([^"]+)/m],
  ['src-tauri/Cargo.lock', /(name = "sidenote"\r?\nversion = ")([^"]+)/],
]
const current = JSON.parse(readFileSync('package.json')).version
const next = argv[2] || current
if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-beta\.[1-9]\d*)?$/.test(next)) {
  throw Error('Expected major.minor.patch or major.minor.patch-beta.N')
}
const changes = files.map(([file, pattern, count = 1]) => {
  let found = 0
  const data = readFileSync(file, 'utf8').replace(pattern, (match, prefix, version) => {
    if (found++ >= count) return match
    if (version !== current) throw Error('Version mismatch in ' + file)
    return prefix + next
  })
  if (found < count) throw Error('Missing version in ' + file)
  return [file, data]
})
if (current !== next) for (const [file, data] of changes) writeFileSync(file, data)
console.log(next)
