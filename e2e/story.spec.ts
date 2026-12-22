import { test, expect, type Page } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { readingWords } from './reading'

const schema3 = JSON.parse(readFileSync('e2e/fixtures/schema3.json', 'utf8'))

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
    if (compact && test.info().title.includes('minimal')) await page.locator(sel).tap()
    else await page.locator(sel).press('Enter', { timeout: process.env.NATURAL ? 60000 : 4500 })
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
    if (compact && test.info().title.includes('minimal')) await attachment.tap()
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
  await page.addInitScript(() => {
    document.addEventListener('click', (event) => {
      if (event.isTrusted && event.target instanceof Element && event.target.closest('button'))
        sessionStorage.setItem('test.activations', String(Number(sessionStorage.getItem('test.activations')) + 1))
    }, { capture: true })
  })
  if (process.env.NATURAL && test.info().title.startsWith('Full ')) return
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
      index === 1 ? 'Weiter' : 'Continue',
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
    expect(saved.version).toBe(6)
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

const routes = [
  [
    'A',
    'Entkommen',
    'decline detail nothing quiet hide later mixed past protect defer noWitness go correct attached free dawn',
  ],
  [
    'B',
    'Trapped',
    'exact messageMum words keep show later version cup convince defer yesWitness take relieve back relieve accept box answerCall',
  ],
  [
    'C',
    'The Truth',
    'shield detail number contact soft margins matched unsure blank clean audit prepared yesWitness wash destination submit acknowledge unfold',
  ],
  [
    'D',
    'Systemfehler',
    'decline chairWhy nothing quiet hide later version past protect defer noWitness go inspect reopen back inspect reopen discard recover',
  ],
  [
    'E',
    'Escaped',
    'shield detail nothing quiet hide later mixed past protect defer noWitness go correct attached free dawn',
  ],
  [
    'F',
    'Escaped',
    'shield detail number contact soft margins matched unsure blank clean audit prepared yesWitness wash destination back correct signed free dawn',
  ],
]
for (const [route, title, plan] of routes)
  test('Full ' + route + ' · ' + title, async ({ page }) => {
    const natural = !!process.env.NATURAL
    const start = Date.now()
    const de = route === 'A' || route === 'D'
    test.setTimeout(500000)
    if (natural) {
      await page.goto('/')
      await page.getByText('Boot system').click()
      page.setDefaultTimeout(60000)
      await page.locator('[data-toast=unknown]').waitFor()
    } else if (de) await page.getByTitle('Switch language').click()
    if (route === 'A') await page.setViewportSize({ width: 640, height: 360 })
    if (route === 'E') {
      const fixture = JSON.parse(
        (await import('node:fs')).readFileSync('e2e/fixtures/schema3.json', 'utf8'),
      )
      await page.evaluate(
        (s) => localStorage.setItem('unknown-caller.save', JSON.stringify(s)),
        fixture,
      )
      await page.reload()
    }
    await task(page).press('Enter')
    if (route !== 'E')
      for (let i = 0; i < 11; i++) {
        if (i === 2 || i === 5) await investigate(page, i === 2 ? 'sound' : 'record', route === 'C')
        const choice = route === 'A' || route === 'D' ? 2 : route === 'B' ? 0 : i % 3
        const reply = route === 'C' && i === 5
          ? chat(page).locator('[data-reply=window]')
          : chat(page).locator('[data-reply]').nth(choice)
        await reply.press('Enter')
        if (!natural) await page.clock.runFor(65000)
      }
    await page.locator('[data-turn=continue]').press('Enter')
    if (!natural) await page.clock.runFor(5000)
    const active = page.locator('[data-active=true]')
    const sequence = plan.split(' ')
    for (let i = 0; i < 120; i++) {
      await active.locator('[data-follow], [data-live]').first().waitFor()
      const follow = active.locator('[data-follow]')
      if (await follow.count()) {
        await follow.press('Enter')
        await active.locator('[data-live]').waitFor()
        continue
      }
      const live = active.locator('[data-live]')
      await live.waitFor()
      const id = await live.getAttribute('data-live')
      if (id === 'strip' && route === 'A') {
        await task(page, 'files').click()
        await active.getByText('Dokumente', { exact: true }).first().click()
        await active.getByText('Archiv', { exact: true }).dblclick()
        await active.getByText('Strip.txt', { exact: true }).click()
        await active.getByTitle('Löschen').click()
        await active.getByText('Papierkorb', { exact: true }).click()
        await active.getByText('Papierkorb leeren', { exact: true }).first().click()
        await page
          .getByRole('dialog', { name: 'Papierkorb leeren' })
          .getByRole('button', { name: 'Papierkorb leeren' })
          .click()
        await task(page, 'mail').click()
        await active.getByRole('button', { name: /Strip.txt/ }).click()
        await expect(active).toContainText('17-B')
        await task(page, 'mail').click()
      }
      if (id === 'destination' && route === 'C') {
        await page.reload()
        await task(page, 'mail').press('Enter')
      }
      if (
        [
          'align',
          'classify',
          'corrected',
          'warning',
          'console',
          'result',
          'handoff',
          'destination',
        ].includes(id!)
      ) {
        if (route === 'C' && id === 'align')
          for (const [width, height] of [
            [1920, 1080],
            [1024, 768],
            [1180, 820],
            [1280, 720],
          ]) {
            await page.setViewportSize({ width, height })
            await capture(page, 'spoilers/' + route + id + width)
          }
        await capture(page, 'spoilers/' + route + id)
      }
      if (await live.locator('h2').count()) break
      const options = await live
        .locator('[data-turn]')
        .evaluateAll((buttons) => buttons.map((b) => b.getAttribute('data-turn')!))
      const solutions: Record<string, string> = {
        route: 'desk17',
        align: 'knock',
        release: 'pair',
        classify: 'split',
        match: 'matched',
      }
      if (route === 'C' && id === 'align') {
        await page.getByTitle('Switch language').click()
        await expect(live).toContainText('Zeitachsen')
        await page.getByTitle('Sprache wechseln').click()
      }
      const required: Record<string, string[]> = {
        route: ['correction', 'Cover.txt', 'guest'],
        align: ['Strip.txt', 'Card.txt', 'Transcript.txt'],
        match: ['Index.txt'],
        classify: ['Original.txt', 'Revision.txt', 'Output.txt'],
      }
      const sources = required[id!] ?? []
      for (const source of route === 'A' ? [...sources].reverse() : sources) {
        if (source !== 'correction')
          await live.locator('[data-night-source=' + JSON.stringify(source) + ']').press('Enter')
        const pin = active.locator('[data-night-pin=' + JSON.stringify(source) + ']')
        if (route === 'A' && id === 'align' && source === 'Strip.txt') {
          await expect(active).toContainText('Archiv · Strip.txt')
        }
        await pin.press('Enter')
        const back = active.locator('[data-investigation-return]')
        if (await back.count()) await back.press('Enter')
      }
      if (id === 'align') {
        await live.locator('[data-event="tape:chair"]').press('Enter')
        if (route === 'C') {
          await live.locator('[data-event="strip:pickup"]').press('Enter')
          await live.locator('[data-turn=knock]').press('Enter')
          await expect(live.getByRole('alert')).toBeVisible()
          await live.locator('[data-help]').press('Enter')
          await capture(page, 'spoilers/C-timeline-hint')
        }
        await live.locator('[data-event="strip:knock"]').press('Enter')
        if (route === 'A') await capture(page, 'spoilers/A-timeline-compact-de')
        if (route === 'C') {
          for (const [width, height] of [[1920,1080],[1280,720],[1024,768],[1180,820],[640,360]]) {
            await page.setViewportSize({ width, height })
            await capture(page, 'spoilers/C-timeline-' + width)
          }
          await page.setViewportSize({ width: 1280, height: 720 })
        }
      }
      if (id === 'classify') {
        await live.locator('[data-event="assignment:output"]').press('Enter')
        if (route === 'C') await capture(page, 'spoilers/C-reconstruction-comparison')
      }
      if (id === 'corrected' && route === 'A') {
        await live.locator('[data-turn=free]').scrollIntoViewIfNeeded()
        await capture(page, 'spoilers/A-final-action-compact-de')
      }

      if (route === 'C' && solutions[id!] && id !== 'align') {
        await live.locator('[data-turn]').first().press('Enter')
        await expect(live.getByRole('alert')).toBeVisible()
        for (let n = 0; n < 3; n++) await live.locator('[data-help]').press('Enter')
      }
      const pick = options.includes(sequence[0]) ? sequence.shift() : solutions[id!] || options[0]
      await live.locator('[data-turn="' + pick + '"]').press('Enter')
      if (!natural) await page.clock.runFor(5000)
    }
    expect(sequence).toEqual([])
    await expect(active.locator('[data-live] h2')).toHaveText(title)
    const metrics = {
      route,
      locale: de ? 'de' : 'en',
      startingPoint: route === 'E' ? 'Chapter 1 checkpoint' : 'boot',
      buttonActivations: await page.evaluate(() => Number(sessionStorage.getItem('test.activations'))),
      routeCorpusWords: readingWords(await state(page)),
      automationWallSeconds: Math.round((Date.now() - start) / 1000),
      clock: natural ? 'natural production speed' : 'controlled browser clock',
    }
    await test.info().attach('route-metrics', { body: JSON.stringify(metrics), contentType: 'application/json' })
    if (process.env.SCREENSHOTS)
      writeFileSync(process.env.SCREENSHOTS + '/metrics-' + route + (natural ? '-natural' : '') + '.json', JSON.stringify(metrics, null, 2) + '\n')
    await capture(page, 'spoilers/' + route + '-ending')
    await page.reload()
    await task(page).press('Enter')
    await expect(active.locator('[data-live] h2')).toHaveText(title)
    const saved = await state(page)
    expect(saved.story.log.filter((m: { id: string }) => m.id === 'grown')).toHaveLength(1)
    if (route === 'E')
      expect(saved.journal.entries.map((e: { id: string }) => e.id)).toEqual(['claim'])
    if (route === 'D') await expect(chat(page)).not.toContainText('Liv')
    if (route === 'C') {
      expect(saved.journal.entries.map((entry: { id: string }) => entry.id)).toEqual(
        expect.arrayContaining(['photo', 'imprint']),
      )
      await active.getByText('Review run').click()
      await active.locator('details[open] [data-review-message]').first().press('Enter')
      await expect(active.locator('[data-source-line=handoff]')).toBeInViewport()
      await active.getByText('Latest messages').press('Enter')
    }
    if (route === 'F')
      expect(saved.story.run.steps.map((x: { via: string }) => x.via)).toContain('prepared')
    await active
      .getByText(de ? 'Neues Spiel' : 'New game', { exact: true })
      .first()
      .click()
    await page.locator('dialog[open] button').last().click()
    await page.getByText(de ? 'System starten' : 'Boot system').press('Enter')
    if (!natural) {
      await page.clock.runFor(15000)
      expect((await state(page)).story.log).toHaveLength(1)
    }
  })

test('later typing survives reload, faster playback, a hidden tab, lock and closed Messenger', async ({ page }) => {
  await page.evaluate((snapshot) => localStorage.setItem('unknown-caller.save', JSON.stringify(snapshot)), schema3)
  await page.reload()
  await task(page).press('Enter')
  await page.locator('[data-turn=continue]').press('Enter')
  await page.clock.runFor(250)
  expect((await state(page)).story.run.pending.phase).toBe('pause')
  await page.getByTitle('Switch language').click()
  await page.locator('[data-shortcut=settings]').press('Enter')
  await page.getByLabel('Kürzere Schreibpausen').check()
  await task(page).press('Enter')
  await page.clock.runFor(150)
  await expect(chat(page).locator('[data-typing]')).toBeVisible()
  await capture(page, 'spoilers/continuation-typing-de')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const before = (await state(page)).story.run.pending
  await page.clock.runFor(120000)
  expect((await state(page)).story.run.pending).toEqual(before)
  await page.reload()
  expect((await state(page)).story.run.pending).toEqual(before)
  await task(page).press('Enter')
  await expect(chat(page).locator('[data-typing]')).toBeVisible()
  await chat(page).getByTitle('Schließen', { exact: true }).click()
  await page.getByTitle('Sitzung sperren').click()
  await page.clock.runFor(120000)
  expect((await state(page)).story.run.steps).toEqual([])
  await page.getByText('System starten').press('Enter')
  await page.clock.runFor(2500)
  expect((await state(page)).story.run.steps).toEqual([{ id: 'handoff', via: 'continue' }])
  await page.clock.runFor(2500)
  await task(page).press('Enter')
  await expect(log(page).locator('[data-source-line=handoff]')).toHaveCount(1)
  await expect(log(page)).toContainText('Soll ich das durchstellen?')
})
