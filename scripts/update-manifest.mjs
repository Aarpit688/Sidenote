import { readFileSync, writeFileSync } from 'node:fs'
import { createHash, createPublicKey, verify } from 'node:crypto'

const tag = process.env.GITHUB_REF_NAME
if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw Error('Expected a stable version tag')
const version = tag.slice(1)
const file = 'Sidenote_' + version + '_x64-setup.exe'
const signature = readFileSync(file + '.sig', 'utf8').trim()
const decode = text => Buffer.from(text, 'base64')
const lines = text => decode(text).toString('utf8').trim().split(/\r?\n/)
const pub = decode(lines(process.env.SIDENOTE_UPDATER_PUBLIC_KEY)[1])
const [, signed, comment, globalSignature] = lines(signature)
const packet = decode(signed)
const trusted = comment.replace(/^trusted comment: /, '')
if (pub.length !== 42 || packet.length !== 74 || !pub.subarray(2, 10).equals(packet.subarray(2, 10)) ||
    !trusted.split('\t').includes('version:' + version)) throw Error('Updater key or version mismatch')
const key = createPublicKey({
  key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), pub.subarray(10)]),
  type: 'spki', format: 'der',
})
const bytes = readFileSync(file)
const payload = packet.toString('ascii', 0, 2) === 'ED' ? createHash('blake2b512').update(bytes).digest() : bytes
const sig = packet.subarray(10)
if (!verify(null, payload, key, sig) ||
    !verify(null, Buffer.concat([sig, Buffer.from(trusted)]), key, decode(globalSignature))) {
  throw Error('Installer signature verification failed')
}
const url = 'https://github.com/hemanshulabs/sidenote/releases/download/' + tag + '/' + file
writeFileSync('latest.json', JSON.stringify({ version, platforms: { 'windows-x86_64': { url, signature } } }, null, 2))
