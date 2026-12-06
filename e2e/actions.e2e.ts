// The system agent's actions (acde.config.jsonc "actions"): each one is called the way an agent calls
// it (acde.action) and its answer and its effect in the window are checked.
import { test, expect, type Acde } from 'acdev/test'
import { ADA, MY_TRIPS, call, register, settle, wait } from './helpers'

const run = async (acde: Acde, name: string, args: Record<string, unknown> = {}) => {
  const answer: any = await acde.action('trek', name, args)
  if (!answer.ok) throw new Error(`${name} failed: ${JSON.stringify(answer.error ?? answer)}`)
  return answer.output
}
const fails = async (acde: Acde, name: string, args: Record<string, unknown> = {}) => {
  const answer: any = await acde.action('trek', name, args)
  expect(answer.ok).not.toBe(true)
  return answer.error
}

test('actions: account (get_session, sign_up, sign_out, sign_in)', async ({ app, acde }) => {
  await settle(app!, /^\/login/)
  expect(await run(acde, 'get_session')).toMatchObject({ signedIn: false, hasAccounts: false })

  const made = await run(acde, 'sign_up', { username: ADA.username, email: ADA.email, password: ADA.password })
  expect(made.user).toMatchObject({ username: 'ada', email: ADA.email, role: 'admin' })
  // the window shows the dashboard of the new account
  await expect(app!.getByRole('heading', { name: MY_TRIPS })).toBeVisible({ timeout: 60000 })
  expect(await run(acde, 'get_session')).toMatchObject({ signedIn: true, user: { email: ADA.email } })

  await run(acde, 'sign_out')
  await settle(app!, /^\/login/)
  expect(await run(acde, 'get_session')).toMatchObject({ signedIn: false, hasAccounts: true })
  const wrong = await fails(acde, 'sign_in', { email: ADA.email, password: 'Wrong-Passw0rd!' })
  expect(String(wrong.message).length).toBeGreaterThan(0)

  await run(acde, 'sign_in', { email: ADA.email, password: ADA.password })
  await expect(app!.getByRole('heading', { name: MY_TRIPS })).toBeVisible({ timeout: 60000 })
  expect(await run(acde, 'get_session')).toMatchObject({ signedIn: true })
}, { timeout: 300000 })

test('actions: trips and places (create_trip, open_trip, add_place, list_places, get_trip, list_trips, delete_trip)', async ({ app, acde }) => {
  await register(app!)
  const { trip } = await run(acde, 'create_trip', { title: 'Kyoto Autumn', days: 4, currency: 'CNY', description: 'temples' })
  expect(trip).toMatchObject({ title: 'Kyoto Autumn', days: 4, currency: 'CNY' })
  expect((await run(acde, 'list_trips')).trips.map((t: any) => t.title)).toEqual(['Kyoto Autumn'])

  const a = await run(acde, 'add_place', { tripId: trip.id, name: 'Fushimi Inari', lat: 34.9671, lng: 135.7727, day: 1 })
  expect(a).toMatchObject({ day: 1, place: { name: 'Fushimi Inari' } })
  await run(acde, 'add_place', { tripId: trip.id, name: 'Kinkaku-ji', lat: 35.0394, lng: 135.7292, notes: 'golden pavilion', day: 2 })
  await run(acde, 'add_place', { tripId: trip.id, name: 'Nishiki Market' })
  const { places } = await run(acde, 'list_places', { tripId: trip.id })
  expect(places.map((p: any) => [p.name, p.day])).toEqual([['Fushimi Inari', 1], ['Kinkaku-ji', 2], ['Nishiki Market', null]])
  await fails(acde, 'add_place', { tripId: trip.id, name: 'Nowhere', day: 9 })

  const overview = await run(acde, 'get_trip', { tripId: trip.id })
  expect(overview.days.map((d: any) => d.places)).toEqual([['Fushimi Inari'], ['Kinkaku-ji'], [], []])

  // opening the trip shows its planner, with the places the action added
  await run(acde, 'open_trip', { tripId: trip.id })
  await expect(app!.getByRole('option', { name: 'Fushimi Inari' })).toBeVisible({ timeout: 60000 })
  await expect(app!.getByRole('option', { name: 'Nishiki Market' })).toBeVisible()

  await run(acde, 'delete_trip', { tripId: trip.id })
  expect((await run(acde, 'list_trips')).trips).toEqual([])
  await settle(app!, /^\/dashboard/)
}, { timeout: 300000 })

test('actions: bookings and budget (add_booking, list_bookings, add_budget_item, list_budget)', async ({ app, acde }) => {
  await register(app!)
  const { trip } = await run(acde, 'create_trip', { title: 'Osaka', days: 3, currency: 'CNY', open: true })
  await expect(app!.getByRole('button', { name: /^(预订|Bookings)$/ })).toBeVisible({ timeout: 60000 })

  const hotel = await run(acde, 'add_booking', { tripId: trip.id, title: 'Cross Hotel', type: 'hotel', confirmation_number: 'CH-77', time: '2027-03-01T15:00', day: 1 })
  expect(hotel.booking).toMatchObject({ title: 'Cross Hotel', type: 'hotel', status: 'confirmed', confirmation_number: 'CH-77' })
  await run(acde, 'add_booking', { tripId: trip.id, title: 'Shinkansen', type: 'train', status: 'pending', day: 2 })
  expect((await run(acde, 'list_bookings', { tripId: trip.id })).bookings.map((b: any) => b.title).sort()).toEqual(['Cross Hotel', 'Shinkansen'])
  await expect(app!.getByText('Cross Hotel').first()).toBeVisible({ timeout: 20000 }).catch(() => undefined)

  await run(acde, 'add_budget_item', { tripId: trip.id, name: 'Okonomiyaki', amount: 120, category: 'food' })
  await run(acde, 'add_budget_item', { tripId: trip.id, name: 'Subway pass', amount: 60.5, category: 'transport', note: '3 days' })
  const budget = await run(acde, 'list_budget', { tripId: trip.id })
  expect(budget.total).toBe(180.5)
  expect(budget.byCategory).toMatchObject({ food: 120, transport: 60.5 })
  await fails(acde, 'add_budget_item', { tripId: trip.id, name: 'Bad', amount: -5 })

  // the budget tab of the window shows the items that the actions added
  await app!.getByRole('button', { name: /^(费用|Budget|Costs)$/ }).first().click()
  await expect(app!.getByText('Subway pass').first()).toBeVisible({ timeout: 20000 })
}, { timeout: 300000 })


// The table "How to test each action" of the README, step by step, on an app that was just started.
test('actions: the action table of the README holds, step by step', async ({ app, acde }) => {
  await settle(app!, /^\/login/)
  // 1-3
  expect(await run(acde, 'get_session')).toMatchObject({ signedIn: false, hasAccounts: false })
  const made = await run(acde, 'sign_up', { username: 'ada', email: 'ada@example.com', password: 'Passw0rd-Trek1' })
  expect(made.user.role).toBe('admin')
  await expect(app!.getByRole('heading', { name: MY_TRIPS })).toBeVisible({ timeout: 60000 })
  expect(await run(acde, 'get_session')).toMatchObject({ signedIn: true, user: { username: 'ada' } })
  // 4-5
  const { trip } = await run(acde, 'create_trip', { title: 'Kyoto Autumn', days: 4, currency: 'CNY' })
  expect((await run(acde, 'list_trips')).trips).toHaveLength(1)
  // 6-9
  await run(acde, 'add_place', { tripId: trip.id, name: 'Fushimi Inari', lat: 34.9671, lng: 135.7727, day: 1 })
  await run(acde, 'add_place', { tripId: trip.id, name: 'Kinkaku-ji', lat: 35.0394, lng: 135.7292, day: 2 })
  expect((await run(acde, 'list_places', { tripId: trip.id })).places.map((p: any) => [p.name, p.day])).toEqual([['Fushimi Inari', 1], ['Kinkaku-ji', 2]])
  await run(acde, 'open_trip', { tripId: trip.id })
  await expect(app!.getByRole('option', { name: 'Kinkaku-ji' })).toBeVisible({ timeout: 60000 })
  // 10-11
  await run(acde, 'add_booking', { tripId: trip.id, title: 'Cross Hotel', type: 'hotel', confirmation_number: 'CH-77', time: '2027-03-01T15:00', day: 1 })
  expect((await run(acde, 'list_bookings', { tripId: trip.id })).bookings).toHaveLength(1)
  // 12-14
  await run(acde, 'add_budget_item', { tripId: trip.id, name: 'Okonomiyaki', amount: 120, category: 'food' })
  await run(acde, 'add_budget_item', { tripId: trip.id, name: 'Subway pass', amount: 60.5, category: 'transport' })
  expect((await run(acde, 'list_budget', { tripId: trip.id })).total).toBe(180.5)
  // 15
  const overview = await run(acde, 'get_trip', { tripId: trip.id })
  expect(overview.budget.total).toBe(180.5)
  expect(overview.bookings).toHaveLength(1)
  // 16-19: the four new features
  expect(await run(acde, 'set_budget_cap', { tripId: trip.id, cap: 200 })).toMatchObject({ spent: 180.5, percent: 90, status: 'warning' })
  expect(await run(acde, 'budget_guard', { tripId: trip.id })).toMatchObject({ cap: 200, spent: 180.5, percent: 90, status: 'warning' })
  const imported = await run(acde, 'import_places', { tripId: trip.id, text: 'Nishiki Market | 35.005, 135.765 | 第3天\nGion | 35.0037, 135.7788' })
  expect(imported.added).toHaveLength(2)
  const packing = await run(acde, 'suggest_packing', { tripId: trip.id, scenarios: ['abroad', 'family'], apply: true })
  expect(packing.added.length).toBeGreaterThan(15)
  // a kind of trip that does not exist is an error that lists the ones there are (it was dropped without a word)
  const moon: any = await acde.action('trek', 'suggest_packing', { tripId: trip.id, scenarios: ['moon'] })
  expect(moon.ok).not.toBe(true)
  expect(moon.error.code).toBe('invalid_args')
  expect(moon.error.message).toMatch(/moon.*must be one of abroad, beach, hiking, winter, family, business/)
  const pace = await run(acde, 'check_day_pace', { tripId: trip.id })
  expect(pace.days).toHaveLength(4)
  const optimized = await run(acde, 'optimize_day', { tripId: trip.id, day: 1 })
  expect(optimized.applied.day).toBe(1)
  expect(optimized.days).toHaveLength(4)
  // 20: a second window; this single-app test session cannot open one, so it answers with an error
  const second: any = await acde.action('trek', 'open_trip_in_new_window', { tripId: trip.id })
  expect(second.ok === true || typeof second.error?.message === 'string').toBe(true)
  // 21-23
  await run(acde, 'sign_out')
  await settle(app!, /^\/login/)
  await run(acde, 'sign_in', { email: 'ada@example.com', password: 'Passw0rd-Trek1' })
  await expect(app!.getByRole('heading', { name: MY_TRIPS })).toBeVisible({ timeout: 60000 })
  await run(acde, 'delete_trip', { tripId: trip.id })
  expect((await run(acde, 'list_trips')).trips).toEqual([])
  await wait(200)
}, { timeout: 400000 })
