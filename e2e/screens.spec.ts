import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'

test('desktop, applications and compact layouts', async ({ page }, testInfo) => {
  test.setTimeout(90000)
  page.setDefaultTimeout(5000)
  const out = process.env.SCREENSHOTS || testInfo.outputPath('screens')
  mkdirSync(out, { recursive: true })
  const capture = async (name: string) => {
    await page.mouse.move(1, 1)
    await page.screenshot({ path: out + '/' + name + '.png', animations: 'disabled' })
  }
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await capture('boot')
  await page.getByText('Boot system').click()
  const launcher = page.getByTitle('Applications', { exact: true })
  for (const [width, height] of [
    [1920, 1080],
    [1280, 720],
    [1024, 768],
    [1180, 820],
    [640, 360],
    [375, 667],
  ]) {
    await page.setViewportSize({ width, height })
    const size = width + 'x' + height
    await capture('desktop-' + size)
    const apps =
      width === 1280
        ? [
            'Messenger',
            'File Explorer',
            'Mail',
            'Image Viewer',
            'Text Viewer',
            'Notes',
            'Terminal',
            'Settings',
            'Recycle Bin',
          ]
        : ['Messenger']
    if (width === 1280) {
      await page.getByTitle('Notifications').click()
      await capture('notifications')
      await page.keyboard.press('Escape')
      await launcher.click()
      await capture('launcher')
      await page.keyboard.press('Escape')
    }
    for (const name of apps) {
      await launcher.click()
      await page.locator('[data-kind=launcher]').getByRole('button', { name, exact: true }).click()
      const frame = page.getByRole('dialog', { name, exact: true })
      await expect(frame).toBeVisible()
      if (name === 'Terminal') {
        for (const cmd of ['help', 'ls', 'cd Documents', 'ls', 'status']) {
          await frame.getByRole('textbox').fill(cmd)
          await page.keyboard.press('Enter')
        }
      }
      if (name === 'File Explorer') {
        await frame.getByRole('button', { name: 'Pictures', exact: true }).first().click()
        await frame.getByTitle('Grid').click()
      }
      await capture(name.replaceAll(' ', '-') + '-' + size)
      await expect(frame.getByTitle('Close')).toBeInViewport()
      await frame.getByTitle('Close').click()
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.locator('[data-task=files]').click()
  const files = page.locator('[data-app=files]')
  await files.getByText('Documents', { exact: true }).first().click()
  await files.getByText('Weekend.txt', { exact: true }).click()
  await files.getByTitle('Delete').click()
  await files.getByText('Recycle Bin').click()
  await capture('restore')
  await page.locator('[data-app=bin]').getByTitle('Close').click()
  await files.press('Alt+ArrowLeft')
  await files.press('Alt+ArrowLeft')
  await page.locator('[data-task=terminal]').click()
  const input = page.getByRole('textbox')
  for (const cmd of ['cd Documents', 'ls', 'pwd']) {
    await input.fill(cmd)
    await input.press('Enter')
  }
  for (let i = 0; i < 9; i++) await input.press('Alt+ArrowRight')
  for (let i = 0; i < 5; i++) await input.press('Alt+ArrowDown')
  await capture('workspace')
  expect(errors).toEqual([])
})
