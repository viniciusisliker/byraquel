// Prints e vídeo do POC com Playwright (Chromium headless, WebGL via SwiftShader).
// Uso: node scripts/shoot.mjs <baseUrl> <outDir> name=query [name=query ...]
//   ex.: node scripts/shoot.mjs http://127.0.0.1:5179/ ../docs/poc-3d full="tex=procedural&view=full"
//   video: prefixe o nome com "video:" pra gravar ~8 s girando.
import { createRequire } from 'node:module'
// playwright vem pré-instalado globalmente no ambiente (NODE_PATH=$(npm root -g)).
const { chromium } = createRequire(import.meta.url)('playwright')
import fs from 'node:fs'
import path from 'node:path'

const [base, outDir, ...jobs] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

for (const job of jobs) {
  const eq = job.indexOf('=')
  let name = job.slice(0, eq)
  const query = job.slice(eq + 1)
  const video = name.startsWith('video:')
  if (video) name = name.slice(6)
  const ctx = await browser.newContext({
    viewport: { width: 900, height: 1100 },
    deviceScaleFactor: 1,
    ...(video ? { recordVideo: { dir: outDir, size: { width: 720, height: 880 } }, viewport: { width: 720, height: 880 } } : {}),
  })
  const page = await ctx.newPage()
  page.on('console', (m) => m.type() === 'error' && console.log('[console]', m.text()))
  page.on('pageerror', (e) => console.log('[pageerror]', e.message))
  const t0 = Date.now()
  await page.goto(`${base}?ui=0&${query}`)
  await page.waitForSelector('canvas')
  await page.waitForTimeout(video ? 3000 : 6000)
  if (video) {
    await page.waitForTimeout(8000)
    const v = page.video()
    await ctx.close()
    const p = await v.path()
    fs.renameSync(p, path.join(outDir, `${name}.webm`))
  } else {
    await page.screenshot({ path: path.join(outDir, `${name}.png`) })
    await ctx.close()
  }
  console.log(name, 'ok', ((Date.now() - t0) / 1000).toFixed(1) + 's')
}
await browser.close()
