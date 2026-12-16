import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const task = (page: Page, id = 'messenger') => page.locator('[data-task=' + id + ']')
const chat = (page: Page) => page.locator('[data-app=messenger]')
const log = (page: Page) => chat(page).getByRole('log')
const state = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('unknown-caller.save')!))
async function capture(page: Page, name: string) {
  const dir = process.env.SCREENSHOTS || test.info().outputPath('story')
  mkdirSync(dir, { recursive: true })
  await page.mouse.move(1, 1)
  await page.screenshot({ path: dir + '/' + name + '.png', animations: 'disabled' })
}

test.beforeEach(async ({ page }) => {
  test.setTimeout(180000)
  await page.clock.install({ time: new Date('2025-01-01T10:00:00Z') })
  await page.clock.pauseAt(new Date('2025-01-01T11:00:00Z'))
  await page.goto('/')
  await page.getByText('Boot system').press('Enter')
  expect(await page.evaluate(() => 'nexusStory' in window)).toBe(false)
  await page.clock.runFor(12600)
  expect((await state(page)).story.pending.phase).toBe('typing')
  await page.clock.runFor(2000)
  await expect(page.locator('[data-toast=unknown]')).toBeVisible()
})

for (const [index, route] of ['cooperative', 'skeptical', 'defiant'].entries()) {
  test(route + ' through midnight', async ({ page }) => {
    if (index === 0) await capture(page, 'notification')
    await page.locator('[data-toast=unknown] button').first().press('Enter')
    if (index === 1) await page.getByTitle('Switch language').click()
    const replies = chat(page).locator('[data-reply]')
    for (let i = 0; i < 11; i++) {
      await expect(replies.nth(2)).toBeVisible()
      if (i === 0 && index === 0) {
        for (const [width, height] of [
          [1920, 1080],
          [1024, 768],
          [1180, 820],
          [640, 360],
          [1280, 720],
        ]) {
          await page.setViewportSize({ width, height })
          await expect(replies.first()).toBeInViewport()
          await expect(replies.last()).toBeInViewport({ ratio: 0.99 })
          await expect(log(page).locator('[data-mine]').first()).toBeInViewport()
          await capture(page, 'choices-' + width)
        }
      }
      if (i === 7) {
        await capture(page, route)
        if (index === 0) await expect(replies.last()).toHaveAttribute('data-reply', 'liv')
      }
      await replies.nth(index).press('Enter')
      await expect(replies).toHaveCount(0)
      if (i === 0 && index === 0) {
        await page.clock.runFor(2200)
        await expect(log(page).locator('[data-typing]')).toBeVisible()
        await capture(page, 'typing')
      }
      await page.clock.runFor(65000)
    }
    await expect(chat(page).locator('[data-complete]')).toContainText(
      index === 1 ? 'Ende der Vorschau' : 'End of preview',
    )
    await expect(log(page)).toContainText('00:00')
    const saved = await state(page)
    expect(saved.story.choices).toHaveLength(11)
    expect(saved.story.variables[['trust', 'suspicion', 'defiance'][index]]).toBe(10)
    expect(saved.story.day).toBe(1)
    await capture(page, 'complete-' + route)
    await page.reload()
    await task(page).click()
    await expect(chat(page).locator('[data-complete]')).toBeVisible()
    expect((await state(page)).story).toEqual(saved.story)
  })
}

test('recovery, app switching, history, localization and reset', async ({ page }) => {
  await expect(task(page)).toHaveText('3')
  await task(page).click()
  await chat(page).locator('[data-reply=ignore]').press('Enter')
  await chat(page).getByTitle('Close').click()
  await task(page, 'files').click()
  await page.clock.runFor(6800)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const before = (await state(page)).story.pending
  await page.clock.runFor(120000)
  expect((await state(page)).story.pending).toEqual(before)
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.reload()
  expect((await state(page)).story.pending.phase).toBe('typing')
  await page.clock.runFor(100)
  await page.getByTitle('Lock session').click()
  expect((await state(page)).story.pending.ms).toBeLessThan(before.ms)
  await page.clock.runFor(90000)
  expect((await state(page)).story.log).toHaveLength(1)
  await page.getByText('Boot system').click()
  await page.clock.runFor(40000)
  await task(page).click()
  await expect(log(page).locator('[data-mine=false]')).toHaveCount(3)
  await expect(log(page).locator('[data-mine=true]')).toHaveCount(0)
  await page.getByTitle('Switch language').click()
  await expect(log(page)).toContainText('Mitternacht')
  await page.reload()
  await task(page).click()
  await chat(page).locator('[data-reply=alone]').click()
  await task(page).click()
  await page.clock.runFor(40000)
  await expect(task(page)).toHaveText('3')
  await task(page).click()
  await expect(chat(page).locator('[data-reply=test]')).toBeVisible()
  await chat(page).locator('[data-reply=test]').click()
  await log(page).evaluate((el) => {
    el.scrollTop = 0
    el.dispatchEvent(new Event('scroll'))
  })
  await page.clock.runFor(45000)
  expect(await log(page).evaluate((el) => el.scrollTop)).toBe(0)
  await chat(page).getByText('Neueste Nachrichten').click()
  await chat(page).locator('[data-reply=lost]').click()
  await page.clock.runFor(40000)
  await chat(page).locator('[data-reply=mother]').click()
  await page.clock.runFor(60000)
  await task(page, 'mail').click()
  await page.locator('[data-app=mail]').getByText('ECHO-17.txt').click()
  await expect(page.locator('[data-app=document]')).toContainText('GÄSTEKOPIE')
  await page.locator('[data-shortcut=settings]').press('Enter')
  await page
    .locator('[data-app=settings]')
    .getByRole('button', { name: 'Spielstand löschen' })
    .click()
  await page.locator('dialog').getByText('Spielstand löschen', { exact: true }).click()
  await page.reload()
  expect((await state(page)).story.log).toEqual([])
})

test.describe('small touch embed', () => {
  test.use({ hasTouch: true, viewport: { width: 640, height: 360 } })
  test('tap a reply once', async ({ page }) => {
    await task(page).tap()
    const reply = chat(page).locator('[data-reply=identify]')
    await reply.tap()
    await page.clock.runFor(40000)
    await expect(log(page).locator('[data-mine=true]')).toHaveCount(1)
    await expect(chat(page).locator('[data-reply=proof]')).toBeInViewport()
    await expect(chat(page).locator('[data-reply=alone]')).toBeInViewport({ ratio: 0.99 })
    await capture(page, 'touch')
  })
})

test('both prior save formats boot into exactly one localized introduction', async ({ page }) => {
  const current = await state(page)
  const { story, ...desktop } = current
  for (const old of [
    { version: 1, locale: 'de', screen: 'desktop' },
    {
      ...desktop,
      version: 2,
      locale: 'de',
      volume: 27,
      trash: ['Weekend.txt'],
      unread: ['photo'],
      history: [],
    },
  ]) {
    await page.evaluate(
      (snapshot) => localStorage.setItem('unknown-caller.save', JSON.stringify(snapshot)),
      old,
    )
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await page.clock.runFor(19000)
    const saved = await state(page)
    expect(saved.version).toBe(3)
    expect(saved.story.log).toHaveLength(1)
    if (old.version === 1) expect(saved.wallpaper).toBe('lookout')
    else {
      expect(saved.trash).toEqual(['Weekend.txt'])
      expect(saved.volume).toBe(27)
    }
    await page.getByTitle('Benachrichtigungen').click()
    await page.locator('[data-kind=notifications]').getByText('UNKNOWN').click()
    await expect(log(page)).toContainText('Mitternacht')
    await expect(log(page).locator('[data-mine=false]')).toHaveCount(1)
  }
})
