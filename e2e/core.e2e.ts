// The four core functions of the contest list, each in the real runtime. A single-app test session
// cannot open a second window, so "the other window" of test 4 is a second client of the same
// backend: a WebSocket of its own plus the requests the page itself makes (exactly what a second
// TREK window does). The page must show what it does without a reload.
import { test, expect } from 'acdev/test'
import { ADA, MY_TRIPS, SIGN_IN, call, heardByOther, makeTrip, openTrip, otherWindow, register, settle, typeInto } from './helpers'

const NEW_TRIP = /^(新建旅行|New Trip|Create New Trip)$/
const TRIP_TITLE_FIELD = /日本夏日之旅|Summer in Japan|Japan/
const ADD_PLACE = /^(添加地点\/活动|Add Place\/Activity|Add place)/

test('1. register, sign out, sign in', async ({ app }) => {
  await register(app!)
  const me = await call(app!, 'GET', '/auth/me')
  expect(me.user.email).toBe(ADA.email)
  expect(me.user.role).toBe('admin')

  // sign out in the window, then sign in again with the e-mail and password
  await call(app!, 'POST', '/auth/logout', {})
  await app!.reload()
  await settle(app!, /^\/login/)
  await expect(app!.getByRole('button', { name: SIGN_IN })).toBeVisible({ timeout: 60000 })
  await typeInto(app!, app!.getByRole('textbox', { name: 'your@email.com' }), ADA.email)
  await typeInto(app!, app!.getByRole('textbox', { name: '••••••••' }), ADA.password)
  await app!.getByRole('button', { name: SIGN_IN }).click()
  await expect(app!.getByRole('heading', { name: MY_TRIPS })).toBeVisible({ timeout: 60000 })
}, { timeout: 300000 })

test('2. a trip is created and a place is added to it', async ({ app }) => {
  await register(app!)
  // the new trip, from the dashboard
  await app!.getByRole('button', { name: NEW_TRIP }).first().click()
  await typeInto(app!, app!.getByRole('textbox', { name: TRIP_TITLE_FIELD }), 'Tokyo Spring')
  await app!.getByRole('dialog').getByRole('button', { name: /^(创建新旅行|Create New Trip|Create)$/ }).click()
  await expect(app!.getByRole('heading', { name: 'Tokyo Spring' })).toBeVisible({ timeout: 30000 })
  const { trips } = await call(app!, 'GET', '/trips')
  expect(trips.map((t: any) => t.title)).toEqual(['Tokyo Spring'])

  // into the trip, and a place on it
  await app!.getByRole('button', { name: /Tokyo Spring/ }).first().click()
  await expect(app!.getByRole('button', { name: /^(计划|Plan)$/ })).toBeVisible({ timeout: 60000 })
  await app!.getByRole('button', { name: ADD_PLACE }).first().click()
  await typeInto(app!, app!.getByRole('textbox', { name: /^(名称|Name)/ }), 'Sensoji')
  await typeInto(app!, app!.getByRole('textbox', { name: /^(纬度|Latitude)$/ }), '35.7148')
  await typeInto(app!, app!.getByRole('textbox', { name: /^(经度|Longitude)$/ }), '139.7967')
  await app!.getByRole('dialog').getByRole('button', { name: /^(添加|Add)$/ }).click()
  await expect(app!.getByRole('option', { name: 'Sensoji' })).toBeVisible({ timeout: 30000 })
  const { places } = await call(app!, 'GET', `/trips/${trips[0].id}/places`)
  expect(places.map((p: any) => [p.name, p.lat, p.lng])).toEqual([['Sensoji', 35.7148, 139.7967]])
}, { timeout: 300000 })

test('3. a booking and a budget item are recorded', async ({ app }) => {
  await register(app!)
  const trip = await makeTrip(app!)
  await openTrip(app!, trip.id)

  // a booking
  await app!.getByRole('button', { name: /^(预订|Bookings)$/ }).first().click()
  await app!.getByRole('button', { name: /^(手动添加|Add manually)$/ }).first().click()
  await typeInto(app!, app!.getByRole('dialog').getByRole('textbox', { name: /^(标题|Title)$/ }), 'Hotel Gracery')
  await typeInto(app!, app!.getByRole('textbox', { name: /ABC12345/ }), 'GR-2048')
  await app!.getByRole('dialog').getByRole('button', { name: /^(添加|Add)$/ }).click()
  await expect(app!.getByText('Hotel Gracery').first()).toBeVisible({ timeout: 30000 })
  const { reservations } = await call(app!, 'GET', `/trips/${trip.id}/reservations`)
  expect(reservations.map((r: any) => [r.title, r.confirmation_number])).toEqual([['Hotel Gracery', 'GR-2048']])

  // a budget item
  await app!.getByRole('button', { name: /^(费用|Budget|Costs)$/ }).first().click()
  await app!.getByRole('button', { name: /^(添加支出|Add Expense)$/ }).first().click()
  await typeInto(app!, app!.getByRole('dialog').getByRole('textbox', { name: /这笔花在哪了|What was it for/ }), 'Ramen dinner')
  await typeInto(app!, app!.getByRole('dialog').getByRole('textbox', { name: '0.00' }), '86.5')
  await app!.getByRole('dialog').getByRole('button', { name: /^(添加支出|Add Expense)$/ }).click()
  await expect(app!.getByText('Ramen dinner').first()).toBeVisible({ timeout: 30000 })
  const { items } = await call(app!, 'GET', `/trips/${trip.id}/budget`)
  expect(items.map((i: any) => [i.name, i.total_price])).toEqual([['Ramen dinner', 86.5]])
}, { timeout: 300000 })

test('4. two windows edit one trip and see each other live', async ({ app }) => {
  await register(app!)
  const trip = await makeTrip(app!, 'Shared Trip')
  await openTrip(app!, trip.id)
  await otherWindow(app!, trip.id)

  // The other window adds a place and a budget item: this window shows them with no reload.
  await call(app!, 'POST', `/trips/${trip.id}/places`, { name: 'Tokyo Tower', lat: 35.6586, lng: 139.7454 })
  await expect(app!.getByRole('option', { name: 'Tokyo Tower' })).toBeVisible({ timeout: 20000 })
  await app!.getByRole('button', { name: /^(费用|Budget|Costs)$/ }).first().click()
  await call(app!, 'POST', `/trips/${trip.id}/budget`, { name: 'Taxi', category: 'transport', total_price: 40 })
  await expect(app!.getByText('Taxi').first()).toBeVisible({ timeout: 20000 })

  // This window adds a place in its own page; the other window is told by the server at once.
  await app!.getByRole('button', { name: /^(计划|Plan)$/ }).first().click()
  await app!.getByRole('button', { name: ADD_PLACE }).first().click()
  await typeInto(app!, app!.getByRole('textbox', { name: /^(名称|Name)/ }), 'Ueno Park')
  await app!.getByRole('dialog').getByRole('button', { name: /^(添加|Add)$/ }).click()
  await expect(app!.getByRole('option', { name: 'Ueno Park' })).toBeVisible({ timeout: 30000 })
  await expect.poll(async () => (await heardByOther(app!)).filter((e) => /^place:created$/.test(e)).length, { timeout: 20000 }).toBeGreaterThanOrEqual(2)
}, { timeout: 300000 })
