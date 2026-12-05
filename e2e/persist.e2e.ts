// What is written stays: the app is started, used, quit and started again on the same data folder
// (the database, the keys and the uploads live under ACDE_APP_DATA, not in the install folder).
import { test, expect, Acde, type AppWindow } from 'acdev/test'
import { mkdirSync, mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { ADA, MY_TRIPS, SIGN_IN, call, register, settle, typeInto } from './helpers'

const SPOT = { name: 'Sensoji', lat: 35.7148, lng: 139.7967 }

test('data survives quitting and opening the app again', async () => {
  const root = mkdtempSync(join(tmpdir(), 'trek-persist-'))
  const home = join(root, 'home')
  mkdirSync(home, { recursive: true })
  // the same home, and so the same data folder, for both starts
  const env = {
    ...(process.env as Record<string, string>),
    HOME: home,
    USERPROFILE: home,
    XDG_DATA_HOME: join(root, 'data'),
    XDG_CONFIG_HOME: join(root, 'config'),
    XDG_STATE_HOME: join(root, 'state'),
    XDG_CACHE_HOME: join(root, 'cache'),
  }
  // The build goes to the same place each time: a freshly written 21 MB server file can be slow to start the
  // first time on a machine that scans new files, and a window that asked the backend too early shows an error.
  const launch = (out: string) => Acde.launch({ dirs: [resolve('.')], out: resolve('.acde', out), env, headless: true, startTimeout: 240000 })
  const load = async (app: AppWindow) => {
    for (let attempt = 0; attempt < 6; attempt++) {
      try {
        return await settle(app, /^\/(login|dashboard)/, 30000)
      } catch {
        await app.reload({ timeout: 60000 }).catch(() => undefined)
      }
    }
    await settle(app, /^\/(login|dashboard)/)
  }

  // first start: the first account, a trip, a place, a booking, a budget item, a red line
  const first = await launch('persist-1')
  let tripId = 0
  try {
    const app = first.window({ app: 'trek' })
    await load(app)
    await register(app)
    const { trip } = await call(app, 'POST', '/trips', { title: 'Kept trip', day_count: 3, currency: 'CNY' })
    tripId = trip.id
    await call(app, 'POST', `/trips/${tripId}/places`, SPOT)
    await call(app, 'POST', `/trips/${tripId}/reservations`, { title: 'Kept hotel', type: 'hotel', confirmation_number: 'KEEP-1' })
    await call(app, 'POST', `/trips/${tripId}/budget`, { name: 'Kept ramen', category: 'food', total_price: 42 })
    await call(app, 'PUT', '/settings', { key: `dopame_budget_cap_${tripId}`, value: 500 })
  } finally {
    await first.close()
  }
  // the data folder of the app has a database now
  const data = join(env.XDG_DATA_HOME, 'acde', 'apps', 'trek')
  expect(readdirSync(join(data, 'data'))).toContain('travel.db')

  // second start: everything is there
  const second = await launch('persist-2')
  try {
    const app = second.window({ app: 'trek' })
    await load(app)
    // the cookie of the first start may or may not be kept; sign in when the page asks
    if (/^\/login/.test(await app.evaluate<string>('location.pathname'))) {
      await expect(app.getByRole('button', { name: SIGN_IN })).toBeVisible({ timeout: 60000 })
      await typeInto(app, app.getByRole('textbox', { name: 'your@email.com' }), ADA.email)
      await typeInto(app, app.getByRole('textbox', { name: '••••••••' }), ADA.password)
      await app.getByRole('button', { name: SIGN_IN }).click()
    }
    await expect(app.getByRole('heading', { name: MY_TRIPS })).toBeVisible({ timeout: 60000 })
    await expect(app.getByText('Kept trip').first()).toBeVisible({ timeout: 30000 })
    const { trips } = await call(app, 'GET', '/trips')
    expect(trips.map((t: any) => t.title)).toEqual(['Kept trip'])
    expect((await call(app, 'GET', `/trips/${tripId}/places`)).places.map((p: any) => [p.name, p.lat, p.lng])).toEqual([[SPOT.name, SPOT.lat, SPOT.lng]])
    expect((await call(app, 'GET', `/trips/${tripId}/reservations`)).reservations.map((r: any) => [r.title, r.confirmation_number])).toEqual([['Kept hotel', 'KEEP-1']])
    expect((await call(app, 'GET', `/trips/${tripId}/budget`)).items.map((i: any) => [i.name, i.total_price])).toEqual([['Kept ramen', 42]])
    expect((await call(app, 'GET', '/settings')).settings[`dopame_budget_cap_${tripId}`]).toBe(500)
    // the account is the same one: it is the administrator and its password works
    expect((await call(app, 'GET', '/auth/me')).user).toMatchObject({ email: ADA.email, role: 'admin' })
  } finally {
    await second.close()
  }
}, { timeout: 900000 })
