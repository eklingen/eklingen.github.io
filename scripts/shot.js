import { chromium } from 'playwright'

const url = process.argv[2] || 'http://localhost:4321/'
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
const logs = []

page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`))
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`))

await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
await page.mouse.move(420, 230)
await page.waitForTimeout(400)

const info = await page.evaluate(() => {
  const c = document.getElementById('gl-canvas')

  return {
    glActive: document.documentElement.classList.contains('gl-active'),
    canvasDisplay: c ? getComputedStyle(c).display : 'no-canvas',
    canvasZ: c ? getComputedStyle(c).zIndex : null,
    headerZ: getComputedStyle(document.querySelector('.site-header')).zIndex,
    blocks: document.querySelectorAll('[data-gl], .prose p, .prose li').length,
    docHeight: document.documentElement.scrollHeight,
  }
})

await page.screenshot({ path: 'scripts/top.png' })
await page.evaluate(() => window.scrollTo(0, 1200))
await page.waitForTimeout(800)
await page.screenshot({ path: 'scripts/scrolled.png' })

console.log(JSON.stringify(info, null, 2))
console.log('--- logs ---')
console.log(logs.join('\n') || '(none)')

await browser.close()
