import { chromium } from '@playwright/test'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'

const url = 'https://krisaux-lgtm.github.io/unknown-caller/'
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const expected = process.env.EXPECTED_INDEX_SHA256 || digest(readFileSync('dist/index.html'))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  // A new context on every attempt avoids accepting a cached bundle or save.
  for (let attempt = 1; attempt <= 20; attempt++) {
    const page = await browser.newPage()
    try {
      const response = await page.goto(url, { timeout: 20000 })
      if (!response?.ok()) throw Error('HTTP ' + response?.status())
      if (digest(await response.body()) !== expected) throw Error('HTML differs from tested build')
      if (process.env.GITHUB_SHA) {
        const stamp = await page.request.get(url + 'source-commit.txt?rev=' + process.env.GITHUB_SHA, { timeout: 7000 })
        if (!stamp.ok() || (await stamp.text()).trim() !== process.env.GITHUB_SHA)
          throw Error('Published source revision is not current')
      }
      await page.getByText('v' + version, { exact: true }).waitFor({ timeout: 7000 })
      await page.getByRole('button', { name: 'Boot system' }).click({ timeout: 5000 })
      await page.getByRole('heading', { name: '23:47' }).waitFor({ timeout: 5000 })
      console.log(`Verified ${url} · v${version} · desktop 23:47 · index SHA-256 ${expected}`)
      break
    } catch (error) {
      if (attempt === 20) throw error
      console.warn('Waiting for Pages propagation:', error.message)
      await sleep(12000)
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}
