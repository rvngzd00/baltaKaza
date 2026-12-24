import { chromium, webkit } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { copy } from '../src/content.js'

const base = process.env.BASE || 'http://127.0.0.1:4173'
const output = 'test-results'
await mkdir(output, { recursive: true })
const issues = []
async function exercise(engine, width, height, reducedMotion, webgl) {
  const browser = await engine.launch(
    engine === chromium ? { args: ['--enable-unsafe-swiftshader'] } : {},
  )
  const mobile = width <= 700
  const label = engine.name() + '-' + width
  try {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion,
    })
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    if (!webgl)
      await page.addInitScript(() => {
        const old = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : old.call(this, name, ...args)
        }
      })
    page.on('pageerror', (err) => issues.push(label + ' ' + err))
    page.on('console', (msg) => {
      if (msg.type() === 'error') issues.push(label + ' ' + msg.text())
    })
    page.on('response', (res) => {
      if (res.status() >= 400) issues.push(label + ' ' + res.url())
    })
    const el = (s) => page.locator(s)
    const shot = async (key) =>
      page.screenshot({ path: output + '/' + label + '-' + key + '.png', animations: 'disabled' })
    const check = async () =>
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        true,
        label,
      )
    async function axe() {
      if (engine !== chromium) return
      const result = await new AxeBuilder({ page }).analyze()
      for (const rule of result.violations)
        issues.push([label, rule.id, rule.nodes.map((n) => n.target + ' ' + n.failureSummary)])
    }
    await page.goto(base, { waitUntil: 'networkidle' })
    await check()
    await shot('home')
    await axe()
    await el('.pager button').last().click()
    await el('picture:nth-child(2).active').waitFor()
    await page.keyboard.press('ArrowRight')
    await el('picture:nth-child(3).active').waitFor()
    await el('.pager button').last().click()
    await el('picture:first-child.active').waitFor()
    if (mobile && engine === chromium) {
      const session = await context.newCDPSession(page)
      for (const [type, x] of [
        ['touchStart', 280],
        ['touchMove', 135],
        ['touchEnd', null],
      ]) {
        await session.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 200 }] : [] })
      }
      await el('picture:nth-child(2).active').waitFor()
    }
    await el('.language>button').click()
    await el('[lang=lv]').click()
    await page.reload({ waitUntil: 'networkidle' })
    assert.equal(await el('html').getAttribute('lang'), 'lv')
    await check()
    if (mobile) await el('.mobile-toggle').tap()
    await page.getByText(copy.lv.gifts, { exact: true }).filter({ visible: true }).click()
    assert.ok((await el('dialog a').getAttribute('href')).includes('davanusala.lv'))
    await page.keyboard.press('Escape')
    await el('.ctas button').click()
    await el('dialog').waitFor()
    await shot('form')
    assert.ok(await el('dialog').evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
    await axe()
    await el('form button').click()
    assert.equal(await el('form').isVisible(), true)
    await el('[name=date]').fill('2020-01-01')
    await el('[name=name]').fill('Āris & Marta')
    await el('form button').click()
    assert.equal(await el('form').isVisible(), true)
    await el('[name=date]').fill('2031-12-31')
    await el('form button').click()
    await el('.review').waitFor()
    assert.ok(
      new URL(await el('.review .button').getAttribute('href')).searchParams
        .get('body')
        .includes('Āris & Marta'),
    )
    await shot('draft')
    await el('.review button').first().click()
    assert.equal(await el('[name=name]').inputValue(), 'Āris & Marta')
    await el('.close').click()
    await el('.ctas a').click()
    await el('#menu').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }))
    for (const i of [1, 2, 0]) {
      await el('h3 button').nth(i).click()
      assert.equal(await el('#course' + i).isVisible(), true)
    }
    await check()
    await el('.stage').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
    if (webgl) {
      const canvas = el('canvas')
      await canvas.waitFor()
      await shot('model')
      await el('.turn button').last().click()
      const box = await canvas.boundingBox()
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2
      await page.mouse.move(x, y)
      await page.mouse.down()
      const before = await canvas.screenshot()
      await page.mouse.move(x + 110, y, { steps: 10 })
      await page.mouse.up()
      const after = await canvas.screenshot()
      assert.notDeepEqual(before, after)
      if (engine === chromium) {
        await canvas.evaluate((e) =>
          e.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(),
        )
        await el('.stage img').waitFor()
      }
    } else {
      await el('.stage img').waitFor()
      assert.equal(await el('canvas').count(), 0)
      assert.ok(await el('.stage img').evaluate((img) => img.naturalWidth > 0))
    }
    await el('footer').scrollIntoViewIfNeeded()
    await check()
    await el('footer .circle').click()
    await page.waitForFunction(() => scrollY === 0)
    await page.goto(base + '/?lang=en')
    await el('html[lang="en"] .ctas').waitFor()
    await page.goto(base + '/?lang=lv')
    await el('html[lang="lv"] .ctas').waitFor()
    console.log('Checked', label, reducedMotion, webgl ? '3D' : 'poster')
  } finally {
    await browser.close()
  }
}
for (const args of [
  [chromium, 1440, 900, 'no-preference', true],
  [chromium, 390, 844, 'reduce', true],
  [webkit, 320, 740, 'reduce', false],
]) {
  if (process.env.ENGINE && args[0].name() !== process.env.ENGINE) continue
  try {
    await exercise(...args)
  } catch (error) {
    issues.push(String(error.stack).slice(0, 600))
  }
}
if (issues.length) {
  console.error(JSON.stringify(issues, null, 2))
  process.exitCode = 1
} else console.log('UI checks passed')
