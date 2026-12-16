import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { zipSync } from 'fflate'

const {name, version} = JSON.parse(readFileSync('package.json'))
const files = {}
for (const entry of readdirSync('dist', {recursive:true,withFileTypes:true})) {
  if (!entry.isFile()) continue
  const path = entry.parentPath + '/' + entry.name
  files[path.replaceAll('\\','/').slice(5)] = readFileSync(path)
}
if (!files['index.html']) throw Error('Missing root entry')
writeFileSync(`${name}-${version}.zip`, zipSync(files))
