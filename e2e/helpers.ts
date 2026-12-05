// Helpers of the end-to-end tests (acdev test): every test starts with an empty app data folder, so
// each one also covers the first start of the app (the migrations run, no account exists yet).
import { expect, type AppWindow } from 'acdev/test'

export const ADA = { username: 'ada', email: 'ada@example.com', password: 'Passw0rd-Trek1' }

export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// The buttons and headings the page has in Chinese or in English (the language follows the system).
export const CREATE = /^(创建账户|Create Account)$/
export const SIGN_IN = /^(登录|Sign In|Login)$/
export const MY_TRIPS = /^(我的旅行|My Trips)$/
export const CLOSE = /^(关闭|Close)$/

// TREK's text fields are React inputs: click, then type with the keyboard.
// With several test sessions on one machine a key press can be lost or come late, so what was typed
// is read back and typed again when it differs.
export const typeInto = async (app: AppWindow, field: ReturnType<AppWindow['getByRole']>, text: string) => {
  for (let attempt = 0; attempt < 4; attempt++) {
    await field.click()
    await app.keyboard.press('Control+a')
    await app.keyboard.press('Backspace')
    await app.keyboard.type(text)
    await wait(150)
    const value = await field.evaluate((el: any) => el.value)
    if (value === text) return
  }
  throw new Error(`could not type ${JSON.stringify(text)} into the field`)
}

// A request of the page itself, with the window's session cookie: what a second window of the same
// account sends. JSON in, JSON out; a failure throws with the answer.
export const call = async <T = any>(app: AppWindow, method: string, path: string, body?: unknown): Promise<T> => {
  const init = { method, credentials: 'include', headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) }
  const code = `fetch(${JSON.stringify('/api' + path)}, ${JSON.stringify(init)}).then(async (r) => ({ status: r.status, text: await r.text() }))`
  const { status, text } = await app.evaluate<{ status: number; text: string }>(code)
  if (status >= 400) throw new Error(`${method} ${path}: ${status} ${text}`)
  return text ? JSON.parse(text) : (null as T)
}

// The first load of a signed-out window ends in a hard navigation to /login (TREK's 401 handling), and a
// check that runs during it fails with "the page went away". So wait until the page is on `path`.
export const settle = async (app: AppWindow, path: RegExp, ms = 120000) => {
  const end = Date.now() + ms
  while (Date.now() < end) {
    try {
      const here = await app.evaluate<string>('location.pathname + (document.querySelector("#root") && document.querySelector("#root").children.length ? "" : " (empty)")')
      if (path.test(here) && !here.endsWith('(empty)')) return
    } catch {}
    await wait(500)
  }
  throw new Error('the page did not reach ' + path)
}

// The first start: the page asks for the first account (it becomes the administrator).
export const register = async (app: AppWindow, who = ADA) => {
  await settle(app, /^\/login/)
  await expect(app.getByRole('button', { name: CREATE })).toBeVisible({ timeout: 120000 })
  await typeInto(app, app.getByRole('textbox', { name: 'admin' }), who.username)
  await typeInto(app, app.getByRole('textbox', { name: 'your@email.com' }), who.email)
  await typeInto(app, app.getByRole('textbox', { name: '••••••••' }), who.password)
  await app.getByRole('button', { name: CREATE }).click()
  // the dashboard; the release notice of a new version opens over it once
  await expect(app.getByRole('heading', { name: MY_TRIPS })).toBeVisible({ timeout: 60000 })
  await closeNotice(app)
}

export const closeNotice = async (app: AppWindow) => {
  await wait(1500)
  const notice = app.getByRole('dialog').getByRole('button', { name: CLOSE })
  if (await notice.count()) await notice.first().click()
}

export const makeTrip = async (app: AppWindow, title = 'Tokyo Spring', extra: Record<string, unknown> = {}) => {
  const { trip } = await call(app, 'POST', '/trips', { title, day_count: 3, currency: 'CNY', ...extra })
  return trip as { id: number; title: string }
}

// Shows a trip in the window the way a click on its card does.
export const openTrip = async (app: AppWindow, id: number) => {
  await app.evaluate(`history.pushState({}, '', '/trips/${id}'); dispatchEvent(new PopStateEvent('popstate'))`)
  await expect(app.getByRole('button', { name: /^(计划|Plan)$/ })).toBeVisible({ timeout: 60000 })
}

// A second client of the same account: its own WebSocket, joined to the trip, keeping what it hears.
export const otherWindow = async (app: AppWindow, tripId: number) => {
  await app.evaluate(`(async () => {
    const { token } = await (await fetch('/api/auth/ws-token', { method: 'POST', credentials: 'include' })).json()
    const heard = (window.__other = { events: [], open: false })
    const socket = new WebSocket('ws://' + location.host + '/ws?token=' + token)
    socket.onmessage = (m) => { const d = JSON.parse(m.data); heard.events.push(d.type); if (d.type === 'welcome') { socket.send(JSON.stringify({ type: 'join', tripId: '${tripId}' })); heard.open = true } }
    return true
  })()`)
  await expect.poll(() => app.evaluate<boolean>('window.__other.open'), { timeout: 20000 }).toBe(true)
  await wait(500)
}
export const heardByOther = (app: AppWindow) => app.evaluate<string[]>('window.__other.events')
