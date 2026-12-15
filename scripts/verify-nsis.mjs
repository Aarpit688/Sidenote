import { readFileSync } from 'node:fs'
import { argv } from 'node:process'

// Tauri restores the original executable after NSIS embeds the patched copy.
// Reconstruct exactly that payload in memory without modifying either file.
const expected = readFileSync(argv[2])
const marker = '__TAURI_BUNDLE_TYPE_VAR_UNK'
const offset = expected.indexOf(marker)
if (offset < 0 || offset !== expected.lastIndexOf(marker)) {
  throw Error('Expected exactly one unpatched Tauri bundle marker')
}
expected.write('__TAURI_BUNDLE_TYPE_VAR_NSS', offset, 'ascii')
if (!expected.equals(readFileSync(argv[3]))) {
  throw Error('Installed executable differs from the expected NSIS payload')
}
