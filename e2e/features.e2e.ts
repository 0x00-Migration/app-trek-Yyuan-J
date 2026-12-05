// The four new features of the trip tool box (button "旅行工具箱" / "Trip tools" on every trip page), each used the way a
// person uses it, and each also through its action.
import { test, expect, type Acde, type AppWindow } from 'acdev/test'
import { call, makeTrip, openTrip, register } from './helpers'

const TOOLS = /^(旅行工具箱|Trip tools)$/
const tool = (app: AppWindow) => app.getByRole('dialog', { name: TOOLS })
const tab = (app: AppWindow, name: RegExp) => tool(app).getByRole('tab', { name })

const openTools = async (app: AppWindow, tripId: number) => {
  await openTrip(app, tripId)
  await app.getByRole('button', { name: TOOLS }).click()
  await expect(tool(app)).toBeVisible({ timeout: 20000 })
}

const run = async (acde: Acde, name: string, args: Record<string, unknown>) => {
  const answer: any = await acde.action('trek', name, args)
  if (!answer.ok) throw new Error(`${name} failed: ${JSON.stringify(answer.error ?? answer)}`)
  return answer.output
}

test('feature 1: budget guard (a red line, a warning, an alarm)', async ({ app, acde }) => {
  await register(app!)
  const trip = await makeTrip(app!, 'Guarded', { currency: 'CNY' })
  await call(app!, 'POST', `/trips/${trip.id}/budget`, { name: 'Ramen', category: 'food', total_price: 300 })
  await call(app!, 'POST', `/trips/${trip.id}/budget`, { name: 'Taxi', category: 'transport', total_price: 500 })
  await openTools(app!, trip.id)

  // no red line yet: the panel says what is spent
  await expect(tool(app!).getByText(/800/).first()).toBeVisible({ timeout: 20000 })
  await expect(tool(app!).getByText(/还没有设置红线|No red line yet/)).toBeVisible()

  // 800 of 1000: 80 %, a warning
  await tool(app!).getByRole('spinbutton', { name: /红线|Red line/ }).fill('1000')
  await tool(app!).getByRole('button', { name: /^(保存红线|Save red line)$/ }).click()
  await expect(tool(app!).getByText(/800 \/ 1000 CNY \(80%\)/)).toBeVisible({ timeout: 20000 })
  await expect(tool(app!).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '80')
  await expect(tool(app!).getByText(/80%.*以上|More than 80/)).toBeVisible()
  await expect(tool(app!).getByText(/(food|餐饮): 300 CNY \(38%\)/)).toBeVisible()

  // the other window spends 400 more: over the line, shown without touching the panel
  await call(app!, 'POST', `/trips/${trip.id}/budget`, { name: 'Hotel', category: 'accommodation', total_price: 400 })
  await expect(tool(app!).getByText(/已经超过红线|Over the red line|超过红线/)).toBeVisible({ timeout: 20000 })
  await expect(tool(app!).getByText(/(超出|Over by) 200 CNY/)).toBeVisible()

  // the same through the action: set a higher line, read the state
  await run(acde, 'set_budget_cap', { tripId: trip.id, cap: 2000 })
  const state = await run(acde, 'budget_guard', { tripId: trip.id })
  expect(state).toMatchObject({ cap: 2000, spent: 1200, remaining: 800, percent: 60, status: 'ok', currency: 'CNY' })
  expect(state.categories[0]).toMatchObject({ name: 'transport', amount: 500 })
  expect((await run(acde, 'set_budget_cap', { tripId: trip.id, cap: 0 })).status).toBe('no_cap')
}, { timeout: 300000 })

test('feature 2: import places from pasted lines', async ({ app, acde }) => {
  await register(app!)
  const trip = await makeTrip(app!, 'Import')
  await openTools(app!, trip.id)
  await tab(app!, /^(批量导入地点|Import places)$/).click()

  const lines = ['浅草寺 | 35.7148, 139.7967 | 第1天', '东京塔 | 35.6586, 139.7454 | day 2 | 傍晚去', '上野公园', '浅草寺 | 35.7148, 139.7967', 'Bad place | 95, 200']
  await tool(app!).getByRole('textbox', { name: /每行一个地点|One place per line/ }).fill(lines.join('\n'))
  await expect(tool(app!).getByText(/识别到 4 行.*1 无法识别|Recognised 4 lines.*1 not understood/)).toBeVisible()
  await tool(app!).getByRole('button', { name: /^(导入地点|Import places)$/ }).click()
  await expect(tool(app!).getByText(/已导入 3|Imported 3/)).toBeVisible({ timeout: 30000 })
  await expect(tool(app!).getByText(/跳过 2|Skipped 2/)).toBeVisible()

  const { places } = await call(app!, 'GET', `/trips/${trip.id}/places`)
  expect(places.map((p: any) => p.name).sort()).toEqual(['上野公园', '东京塔', '浅草寺'])
  expect(places.find((p: any) => p.name === '东京塔').notes).toBe('傍晚去')
  const { days } = await call(app!, 'GET', `/trips/${trip.id}/days`)
  expect(days.map((d: any) => d.assignments.map((a: any) => a.place.name))).toEqual([['浅草寺'], ['东京塔'], []])
  // the planner behind the panel shows the new places at once
  await expect(app!.getByRole('option', { name: '上野公园' })).toBeVisible({ timeout: 20000 })

  // and through the action: the same lines add nothing twice
  const again = await run(acde, 'import_places', { tripId: trip.id, text: '上野公园\n清水寺 | 34.9949, 135.785 | 第3天' })
  expect(again.added.map((p: any) => p.name)).toEqual(['清水寺'])
  expect(again.skipped).toHaveLength(1)
}, { timeout: 300000 })

test('feature 3: smart packing list', async ({ app, acde }) => {
  await register(app!)
  const trip = await makeTrip(app!, 'Packing', { day_count: 5 })
  await openTools(app!, trip.id)
  await tab(app!, /^(智能行李|Smart packing)$/).click()

  await tool(app!).getByRole('checkbox', { name: /^(出境游|Abroad)$/ }).check()
  await tool(app!).getByRole('checkbox', { name: /^(户外徒步|Hiking)$/ }).check()
  await expect(tool(app!).getByText(/护照（有效期 6 个月以上） × 1|Passport \(valid 6\+ months\) × 1/)).toBeVisible({ timeout: 20000 })
  await expect(tool(app!).getByText(/内衣裤 × 5|Underwear × 5/)).toBeVisible()
  await tool(app!).getByRole('button', { name: /^(加入行李清单|Add to packing list)$/ }).click()
  await expect(tool(app!).getByText(/已加入行李清单: 2\d|Added to the packing list: 2\d/)).toBeVisible({ timeout: 30000 })

  const { items } = await call(app!, 'GET', `/trips/${trip.id}/packing`)
  const names = items.map((i: any) => i.name)
  expect(names).toContain('登山鞋')
  expect(names).toContain('转换插头')
  expect(items.find((i: any) => i.name === '袜子').quantity).toBe(5)
  // the second time nothing is added
  await expect(tool(app!).getByText(/^将添加 0|Will add 0/)).toBeVisible({ timeout: 20000 })

  const plan = await run(acde, 'suggest_packing', { tripId: trip.id, scenarios: ['beach', 'winter'], apply: true })
  expect(plan.added.some((n: string) => /泳衣|Swimsuit/.test(n))).toBe(true)
  expect((await call(app!, 'GET', `/trips/${trip.id}/packing`)).items.length).toBeGreaterThan(items.length)
}, { timeout: 300000 })

test('feature 4: day pace check', async ({ app, acde }) => {
  await register(app!)
  const trip = await makeTrip(app!, 'Pace', { day_count: 3 })
  const { days } = await call(app!, 'GET', `/trips/${trip.id}/days`)
  const place = async (name: string, lat: number, lng: number, day: any) => {
    const { place } = await call(app!, 'POST', `/trips/${trip.id}/places`, { name, lat, lng })
    await call(app!, 'POST', `/trips/${trip.id}/days/${day.id}/assignments`, { place_id: place.id })
  }
  // day 1 zigzags between two far corners of the city; day 3 has seven stops; day 2 nothing
  await place('A north', 35.8, 139.7, days[0])
  await place('B south', 35.6, 139.8, days[0])
  await place('C north', 35.801, 139.701, days[0])
  await place('D south', 35.601, 139.801, days[0])
  for (let i = 0; i < 7; i++) await place(`Stop ${i + 1}`, 35.68 + i * 0.001, 139.76, days[2])
  await call(app!, 'POST', `/trips/${trip.id}/reservations`, { title: 'Lunch', type: 'restaurant', day_id: days[0].id, reservation_time: '2027-03-01T11:00', reservation_end_time: '2027-03-01T13:00' })
  await call(app!, 'POST', `/trips/${trip.id}/reservations`, { title: 'Museum', type: 'event', day_id: days[0].id, reservation_time: '2027-03-01T12:00' })

  await openTools(app!, trip.id)
  await tab(app!, /^(日程节奏体检|Day pace check)$/).click()
  const cards = tool(app!).locator('.d-card')
  await expect(cards).toHaveCount(3, { timeout: 30000 })
  await expect(cards.nth(0)).toContainText(/预订冲突|Booking clash/)
  await expect(cards.nth(0)).toContainText(/4 个地点|4 stops/)
  await expect(cards.nth(1)).toContainText(/空闲|Empty/)
  await expect(cards.nth(2)).toContainText(/过满|Crowded/)
  await expect(tool(app!).getByText(/有问题的天数: 3 \/ 3|Days with a problem: 3 \/ 3/)).toBeVisible()

  // the shorter order for day 1, applied with one click
  const before = (await run(acde, 'check_day_pace', { tripId: trip.id })).days[0]
  expect(before.names).toEqual(['A north', 'B south', 'C north', 'D south'])
  expect(before.savesKm).toBeGreaterThan(10)
  await cards.nth(0).getByRole('button', { name: /按最短路线排序|Sort by shortest route/ }).click()
  await expect(tool(app!).getByText(/已按最短路线重排第 1 天|Day 1 reordered/)).toBeVisible({ timeout: 30000 })
  const after = (await run(acde, 'check_day_pace', { tripId: trip.id })).days[0]
  expect(after.names).toEqual(['A north', 'C north', 'D south', 'B south'])
  expect(after.km).toBeLessThan(before.km)
  expect(after.savesKm).toBeLessThan(0.2)
  // optimize_day is the same reorder as the button: on a day that is already in the shorter order it changes nothing
  const again = await run(acde, 'optimize_day', { tripId: trip.id, day: 1 })
  expect(again.applied.day).toBe(1)
  expect(again.days[0].names).toEqual(after.names)
}, { timeout: 300000 })
