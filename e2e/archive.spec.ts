import { test,expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { unzipSync } from 'fflate'
const {version} = JSON.parse(readFileSync('package.json','utf8'))

test('archive runs from a nested static path',async ({page})=>{
  const files = unzipSync(readFileSync(`unknown-caller-${version}.zip`))
  const base = 'https://example.invalid/games/42/'
  const types:Record<string,string> = {html:'text/html',css:'text/css',js:'text/javascript',webp:'image/webp'}
  const missing:string[]=[]
  await page.route('**/*',route=>{
    const file = route.request().url().replace(base,'')
    if(!Object.hasOwn(files,file)){
      missing.push(file)
      return route.abort()
    }
    return route.fulfill({body:Buffer.from(files[file]),contentType:types[file.split('.').pop()!]})
  })
  await page.goto(base+'index.html')
  await page.getByText('Boot system').click()
  await expect(page.getByText('Lock session')).toBeVisible()
  expect(missing).toEqual([])
})
