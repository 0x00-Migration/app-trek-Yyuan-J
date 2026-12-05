// How the app looks: the trip page with its map and the four tabs of the Trip tools, at 1280x800 and 800x600.
// The test takes the pictures and checks what a picture cannot say: that map tiles loaded, that the button covers nothing,
// and that nothing of the panel is cut off or wider than its box.
//
// The pictures go to the temp folder, not into the project: cdev test runs every file at once, and a file that appears in
// the project while the tests run makes acdev rebuild the app and reload the pages of the other tests. To renew the
// pictures of docs/screenshots/, run this file alone with LOOK_SHOTS=docs/screenshots (see the README).
import { test, expect, type AppWindow } from 'acdev/test'
import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { call, makeTrip, openTrip, register, wait } from './helpers'

const SHOTS = process.env.LOOK_SHOTS ? resolve(process.env.LOOK_SHOTS) : resolve(tmpdir(), 'trek-look')
const TOOLS = /^(旅行工具箱|Trip tools)$/

const tiles = (app: AppWindow) => app.evaluate<number>('[...document.querySelectorAll(".leaflet-tile")].filter((i) => i.complete && i.naturalWidth > 0).length')

const rect = (app: AppWindow, selector: string) =>
  app.evaluate<{ x: number; y: number; right: number; bottom: number; width: number; height: number } | null>(
    `(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width, height: r.height } })()`,
  )

const overlap = (a: any, b: any) => a && b && a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom

// nothing of the panel is outside the window, no tab or text is wider than the panel
const checkPanel = async (app: AppWindow) => {
  const problems = await app.evaluate<string[]>(`(() => {
    const out = []; const panel = document.getElementById('dopame-tools'); const box = panel.getBoundingClientRect();
    if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) out.push('panel outside the window ' + JSON.stringify(box));
    const body = panel.querySelector('[role=tabpanel]');
    if (body.scrollWidth > body.clientWidth + 1) out.push('tab panel is wider than its box: ' + body.scrollWidth + ' > ' + body.clientWidth);
    for (const el of panel.querySelectorAll('button, [role=tab], label, h2, p, div, li, span, legend')) {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > box.right + 1 || r.left < box.left - 1)) out.push('cut at the side: ' + el.tagName + ' ' + (el.textContent || '').slice(0, 30));
    }
    for (const el of panel.querySelectorAll('button, [role=tab], label, legend')) if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible') out.push('truncated: ' + (el.textContent || '').slice(0, 30));
    return out
  })()`)
  expect(problems).toEqual([])
}

// One test per window size. The size is given to the test (`size`) so that the window opens at it; resizing the window in the middle of a test reloaded pages.
for (const [width, height] of [[1280, 800], [800, 600]] as const) {
test(`look at ${width}x${height}: the map shows tiles, the tool box covers nothing and nothing in it is cut`, async ({ app }) => {
  mkdirSync(SHOTS, { recursive: true })
  await register(app!)
  const trip = await makeTrip(app!, '东京春游', { day_count: 3, currency: 'CNY', description: 'Tokyo' })
  const { days } = await call(app!, 'GET', `/trips/${trip.id}/days`)
  const spots: [string, number, number, number][] = [
    ['浅草寺', 35.7148, 139.7967, 0],
    ['东京晴空塔', 35.7101, 139.8107, 0],
    ['上野公园', 35.7156, 139.7745, 1],
    ['东京塔', 35.6586, 139.7454, 2],
    ['涩谷十字路口', 35.6595, 139.7005, 2],
  ]
  for (const [name, lat, lng, day] of spots) {
    const { place } = await call(app!, 'POST', `/trips/${trip.id}/places`, { name, lat, lng })
    await call(app!, 'POST', `/trips/${trip.id}/days/${days[day].id}/assignments`, { place_id: place.id })
  }
  await call(app!, 'POST', `/trips/${trip.id}/budget`, { name: '拉面', category: 'food', total_price: 300 })
  await call(app!, 'POST', `/trips/${trip.id}/budget`, { name: '地铁通票', category: 'transport', total_price: 520 })
  await call(app!, 'POST', `/trips/${trip.id}/budget`, { name: '酒店', category: 'accommodation', total_price: 1400 })
  await call(app!, 'PUT', '/settings', { key: `dopame_budget_cap_${trip.id}`, value: 2500 })
  await call(app!, 'POST', `/trips/${trip.id}/reservations`, { title: '午餐', type: 'restaurant', day_id: days[0].id, reservation_time: '2027-03-01T11:00', reservation_end_time: '2027-03-01T13:00' })
  await call(app!, 'POST', `/trips/${trip.id}/reservations`, { title: '晴空塔门票', type: 'event', day_id: days[0].id, reservation_time: '2027-03-01T12:00' })
  await openTrip(app!, trip.id)

  // the map has tiles: at least one tile image of the map is loaded and has a size
  await expect.poll(() => tiles(app!), { timeout: 60000, message: 'no map tile loaded' }).toBeGreaterThan(0)
  await wait(2500)

  {
    const tag = `${width}x${height}`
    // the button is a small pill in the row of the tabs; it covers neither the attribution of the map nor a tab
    const button = await rect(app!, '#dopame-tools-button')
    const attribution = await rect(app!, '.leaflet-control-attribution')
    expect(button).not.toBeNull()
    expect(overlap(button, attribution)).toBeFalsy()
    const tabs = await app!.evaluate<any[]>(`[...document.querySelectorAll('button')].filter((b) => /^(计划|游览|交通|预订|列表|费用|文件|协作)$/.test(b.textContent.trim())).map((b) => { const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom } })`)
    for (const t of tabs) expect(overlap(button, t)).toBeFalsy()
    await app!.screenshot({ path: resolve(SHOTS, `trip-${tag}.png`) })

    await app!.getByRole('button', { name: TOOLS }).click()
    await expect(app!.getByRole('dialog', { name: TOOLS })).toBeVisible({ timeout: 20000 })
    const tabNames: [string, RegExp][] = [
      ['budget-guard', /^(预算红线|Budget guard)$/],
      ['import-places', /^(批量导入地点|Import places)$/],
      ['smart-packing', /^(智能行李|Smart packing)$/],
      ['day-pace', /^(日程节奏体检|Day pace check)$/],
    ]
    for (const [file, name] of tabNames) {
      await app!.getByRole('dialog', { name: TOOLS }).getByRole('tab', { name }).click()
      await wait(1800)
      if (file === 'budget-guard') await expect(app!.getByRole('dialog', { name: TOOLS }).getByRole('spinbutton')).toHaveValue('2500')
      if (file === 'import-places') await app!.getByRole('dialog', { name: TOOLS }).getByRole('textbox', { name: /每行一个地点|One place per line/ }).fill('浅草寺 | 35.7148, 139.7967 | 第1天\n东京塔 | 35.6586, 139.7454 | day 2 | 傍晚去\n上野公园')
      if (file === 'smart-packing') {
        await app!.getByRole('dialog', { name: TOOLS }).getByRole('checkbox', { name: /^(出境游|Abroad)$/ }).check()
        await wait(800)
      }
      await wait(600)
      await checkPanel(app!)
      const panel = await rect(app!, '#dopame-tools')
      expect(overlap(panel, attribution)).toBeFalsy()
      await app!.screenshot({ path: resolve(SHOTS, `tools-${file}-${tag}.png`) })
    }
    await app!.getByRole('dialog', { name: TOOLS }).getByRole('button', { name: /^(关闭|Close)$/ }).click()
    await expect(app!.getByRole('dialog', { name: TOOLS })).toHaveCount(0)
  }
}, { timeout: 600000, size: [width, height - 32] })
}
