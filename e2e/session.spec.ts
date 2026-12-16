import { expect,test } from '@playwright/test'

test('boot, reload desktop and lock in German',async ({page},testInfo)=>{
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(!r.ok() && r.status()!==304) errors.push(r.url())})
  await page.goto('/')
  await page.screenshot({path:testInfo.outputPath('boot.png')})
  await page.getByText('de',{exact:true}).click()
  await page.getByRole('button',{name:'System starten'}).press('Enter')
  await expect(page.getByRole('status')).toHaveText('Sitzung aktiv')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang','de')
  await expect(page.getByRole('heading')).toHaveText('23:47')
  await page.screenshot({path:testInfo.outputPath('desktop.png')})
  await page.getByText('Sitzung sperren').click()
  await expect(page.getByText('System starten')).toBeVisible()
  expect(errors).toEqual([])
})

test('blocked storage keeps session playable',async ({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error()}}))
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Saving unavailable')
  await page.getByText('Boot system').click()
  await expect(page.getByText('Lock session')).toBeVisible()
})
