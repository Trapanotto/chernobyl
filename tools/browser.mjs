// Findet einen vorhandenen Chromium: CHROMIUM, Playwright-Cache oder installierter Browser.
import { chromium } from 'playwright-core'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
export async function launch(args = []) {
  const c = homedir() + '/Library/Caches/ms-playwright/', found = existsSync(c) ? readdirSync(c).filter(d => d.startsWith('chromium_headless_shell')).sort().reverse().map(d => c + d + '/chrome-headless-shell-mac-arm64/chrome-headless-shell') : []
  const executablePath = [process.env.CHROMIUM, chromium.executablePath(), ...found, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'].find(p => p && existsSync(p))
  return chromium.launch({ executablePath, args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), '--enable-gpu', '--ignore-gpu-blocklist', ...args] })
}
