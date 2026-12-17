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

async function investigate(page: Page, phase: 'sound' | 'record', thorough = false) {
  const compact = page.viewportSize()?.width === 640
  const press = async (sel: string) => {
    if (compact) await page.locator(sel).tap()
    else await page.locator(sel).press('Enter', { timeout: 4500 })
  }
  const notes = () => press('[data-task=notes]')
  await press('[data-investigate]')
  if (phase === 'sound') {
    if (thorough) {
      await press('[data-hint=reservation]')
      await capture(page, 'hint')
    }
    await press('[data-find=booking]')
    await press('[data-collect=booking]')
    await notes()
    await press('[data-find=train]')
    await press('[data-collect=train]')
    await notes()
    if (thorough) {
      await press('[data-answer=locker]')
      await expect(page.getByRole('alert')).toBeVisible()
      await page.locator('textarea').fill('Who had the key?')
      await page.locator('[data-app=notes] article button').first().press('Enter')
      await page.reload()
      await notes()
      await expect(page.locator('textarea')).toHaveValue('Who had the key?')
      await expect(page.locator('[data-hint=reservation]')).toContainText('2/3')
      const search = page.getByRole('searchbox')
      await search.fill('Mira')
      await expect(page.locator('[data-app=notes] article')).toHaveCount(1)
      await search.fill('')
      const filter = page.locator('[data-app=notes] select')
      await filter.selectOption('star')
      await expect(page.locator('[data-app=notes] article')).toHaveCount(1)
      await filter.selectOption('')
      await press('[data-source=booking]')
      await expect(page.locator('[data-app=mail] article')).toContainText('62/17')
      await notes()
    }
    await press('[data-answer=day]')
    await capture(
      page,
      'reservation-' +
        page.viewportSize()?.width +
        '-' +
        (await page.locator('html').getAttribute('lang')),
    )
  } else {
    await press('[data-wallet]')
    const attachment = page.locator('[data-app=mail]').getByRole('button', { name: /Keycard.txt/ })
    if (compact) await attachment.tap()
    else await attachment.press('Enter')
    const code = page.locator('[data-app=document] input')
    if (thorough) {
      await capture(page, 'locked')
      await code.fill('620815')
      await code.press('Enter')
      await expect(page.getByRole('alert')).toBeVisible()
      await capture(page, 'locked-password')
      await page.reload()
      await notes()
      await press('[data-wallet]')
      await attachment.press('Enter')
      await expect(page.getByRole('alert')).toBeVisible()
    }
    await code.fill('62 08:32')
    await code.press('Enter')
    if (thorough) {
      await press('[data-line=cut]')
      await expect(page.getByRole('alert')).toBeVisible()
    }
    if (compact) {
      await page.locator('[data-line=issued]').scrollIntoViewIfNeeded()
      await capture(page, 'key-compact')
    }
    await press('[data-line=issued]')
    if (thorough) {
      await page.locator('[data-app=document] summary').press('Enter')
      await capture(page, 'inspection')
      await press('[data-task=terminal]')
      const term = page.locator('[data-app=terminal] input')
      await term.fill('inspect /Documents/Keycard.txt')
      await term.press('Enter')
      await expect(page.locator('[data-app=terminal]')).toContainText('Two keys')
      await capture(page, 'terminal-inspect')
      await press('[data-task=mail]')
      const mail = page.locator('[data-app=mail]')
      await mail.getByRole('button', { name: /Last night at the lake/ }).press('Enter')
      await mail.getByRole('button', { name: /Aurora.webp/ }).press('Enter')
      await page.locator('[data-app=image] summary').press('Enter')
      await press('[data-collect=photo]')
      await capture(page, 'photo')
    }
    await notes()
    await press('[data-find=call]')
    await page
      .locator('[data-app=mail]')
      .getByRole('button', { name: /ECHO-17.txt/ })
      .press('Enter')
    await press('[data-collect=call]')
    await notes()
    if (thorough) {
      await press('[data-answer=wake]')
      await expect(page.getByRole('alert')).toBeVisible()
    }
    await press('[data-answer=incoming]')
    await expect(page.locator('[data-result=timeline]')).toBeVisible()
    if (thorough) {
      for (const [width, height] of [
        [1920, 1080],
        [1024, 768],
        [1180, 820],
        [640, 360],
        [1280, 720],
      ]) {
        await page.setViewportSize({ width, height })
        await capture(page, 'deduction-' + width)
      }
    }
  }
  await press('[data-return]')
  if (phase === 'record') {
    await expect(chat(page).locator('[data-reply=window]')).toHaveCount(thorough ? 1 : 0)
    if (thorough) await capture(page, 'confrontation')
  }
}

test.beforeEach(async ({ page }) => {
  test.setTimeout(180000)
  page.setDefaultTimeout(6000)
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
      if (i === 2 || i === 5) await investigate(page, i === 2 ? 'sound' : 'record')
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
  await investigate(page, 'sound')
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
  await page
    .locator('[data-app=mail]')
    .getByText('Weckruf · Gästekopie', { exact: true })
    .first()
    .click()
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
    expect(saved.version).toBe(4)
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

test.describe('investigation routes', () => {
  test.use({ hasTouch: true })
  for (const thorough of [true, false]) {
    test(
      thorough
        ? 'collect optional records and challenge the clerk'
        : 'minimal German investigation at 640 × 360',
      async ({ page }) => {
        if (!thorough) {
          await page.getByTitle('Switch language').click()
          await page.setViewportSize({ width: 640, height: 360 })
        }
        await task(page).click()
        for (let i = 0; i < 11; i++) {
          if (!thorough && i === 5) {
            // Restore a snapshot after a purge and dismissal of all alerts.
            const snapshot = await state(page)
            await page.evaluate(
              (s) =>
                localStorage.setItem(
                  'unknown-caller.save',
                  JSON.stringify({
                    ...s,
                    erased: ['Keycard.txt', 'ECHO-17.txt', 'Aurora.webp'],
                    history: [],
                  }),
                ),
              snapshot,
            )
            await page.reload()
            await task(page).tap()
          }
          if (i === 2 || i === 5) await investigate(page, i === 2 ? 'sound' : 'record', thorough)
          const reply =
            thorough && i === 5
              ? chat(page).locator('[data-reply=window]')
              : chat(page).locator('[data-reply]').first()
          await reply.press('Enter')
          await page.clock.runFor(65000)
        }
        await expect(chat(page).locator('[data-complete]')).toBeVisible()
        const saved = await state(page)
        expect(saved.journal.entries).toHaveLength(thorough ? 7 : 5)
        if (thorough) expect(saved.story.flags).toContain('window')
        await page.reload()
        expect((await state(page)).journal).toEqual(saved.journal)
        expect((await state(page)).story.checkpoint.id).toBe('message.end')
      },
    )
  }
})
