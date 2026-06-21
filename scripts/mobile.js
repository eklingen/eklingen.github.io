import { chromium } from 'playwright'

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 480, height: 800 }, deviceScaleFactor: 2 })

await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
await page.screenshot({ path: 'scripts/mobile.png' })

await browser.close()
