// What the Dopame OS parts of the pages share: TREK's REST API as the window's own user calls it,
// and the logic of the four new features (budget guard, place import, smart packing, day pace).
//
// scripts/build.mjs copies src/page/*.js into web/ and adds them to index.html as classic scripts.
// dopame-actions.js (the system agent's actions) and dopame-tools.js (the window's tool box)
// both work through window.trekDopame, so an action does what the same button does.
(function () {
  'use strict';

  // ---------------------------------------------------------------- REST API

  // XMLHttpRequest, like TREK's own client: in the Dopame runtime the session cookie a response sets is
  // kept for XHR, while a fetch() answer's Set-Cookie is not stored.
  function request(method, path, body) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(method, '/api' + path);
      xhr.withCredentials = true;
      if (body !== undefined) xhr.setRequestHeader('content-type', 'application/json');
      xhr.onerror = () => reject(new Error('the server did not answer'));
      xhr.onload = () => {
        let data = null;
        try {
          data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
        } catch (error) {
          data = xhr.responseText;
        }
        if (xhr.status >= 200 && xhr.status < 300) return resolve(data);
        const message = (data && (data.error || data.message)) || 'HTTP ' + xhr.status;
        const failure = new Error(typeof message === 'string' ? message : JSON.stringify(message));
        failure.status = xhr.status;
        reject(failure);
      };
      xhr.send(body === undefined ? null : JSON.stringify(body));
    });
  }
  const api = {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body === undefined ? {} : body),
    put: (path, body) => request('PUT', path, body === undefined ? {} : body),
    del: (path) => request('DELETE', path),
  };

  const num = (value) => (value === null || value === undefined || value === '' ? null : Number(value));
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // The trip id of the page the window shows (/trips/12, /trips/12/files), or null.
  const currentTripId = () => {
    const match = /^\/trips\/(\d+)/.exec(location.pathname);
    return match ? Number(match[1]) : null;
  };

  // ------------------------------------------------------------- trip reading

  async function loadTrip(tripId) {
    const [trip, days, places, bookings, budget] = await Promise.all([
      api.get('/trips/' + tripId),
      api.get('/trips/' + tripId + '/days'),
      api.get('/trips/' + tripId + '/places'),
      api.get('/trips/' + tripId + '/reservations'),
      api.get('/trips/' + tripId + '/budget'),
    ]);
    return {
      trip: trip.trip,
      days: days.days || [],
      places: places.places || [],
      bookings: bookings.reservations || [],
      budget: budget.items || [],
    };
  }

  // A day of the trip by its number (1 is the first day).
  const dayByNumber = (days, number) => days.find((day) => day.day_number === Number(number));

  // ---------------------------------------------------------- budget guard (1)
  //
  // The red line of a trip is a number the person sets; it is kept with the person's settings
  // (/api/settings), so a second window of the same account sees it at once.

  const capKey = (tripId) => 'dopame_budget_cap_' + tripId;

  async function readCap(tripId) {
    const all = await api.get('/settings');
    const value = all && all.settings ? all.settings[capKey(tripId)] : undefined;
    const cap = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(cap) && cap > 0 ? cap : null;
  }

  async function writeCap(tripId, cap) {
    if (cap === null) return api.put('/settings', { key: capKey(tripId), value: null });
    return api.put('/settings', { key: capKey(tripId), value: Number(cap) });
  }

  // What an item costs in the trip's currency: an item in another currency carries its own rate.
  const itemAmount = (item, currency) => {
    const price = Number(item.total_price) || 0;
    if (item.currency && currency && item.currency !== currency) return price * (Number(item.exchange_rate) || 1);
    return price;
  };

  function guardReport({ trip, days, budget }, cap) {
    const currency = trip.currency || 'EUR';
    const byCategory = new Map();
    let spent = 0;
    for (const item of budget) {
      const amount = itemAmount(item, currency);
      spent += amount;
      const name = item.category || '—';
      byCategory.set(name, (byCategory.get(name) || 0) + amount);
    }
    const round = (n) => Math.round(n * 100) / 100;
    const categories = [...byCategory.entries()]
      .map(([name, amount]) => ({ name, amount: round(amount), share: spent > 0 ? Math.round((amount / spent) * 100) : 0 }))
      .sort((a, b) => b.amount - a.amount);
    const percent = cap ? Math.round((spent / cap) * 100) : null;
    const status = !cap ? 'no_cap' : spent > cap ? 'over' : percent >= 80 ? 'warning' : 'ok';
    const dayCount = days.length || trip.day_count || 0;
    return {
      currency,
      cap,
      spent: round(spent),
      remaining: cap ? round(cap - spent) : null,
      percent,
      status,
      items: budget.length,
      perDayLimit: cap && dayCount ? round(cap / dayCount) : null,
      perDaySpent: dayCount ? round(spent / dayCount) : null,
      categories,
    };
  }

  async function budgetGuard(tripId, setCap) {
    if (setCap !== undefined) await writeCap(tripId, setCap === null ? null : Number(setCap));
    const [data, cap] = await Promise.all([loadTrip(tripId), readCap(tripId)]);
    return guardReport(data, cap);
  }

  // ------------------------------------------------------ place text import (2)
  //
  // One place per line: "Name | 35.71, 139.79 | day 2 | a note". Everything after the name is optional
  // and in any order; fields are split by "|" or a tab. A coordinate pair, "day N" / "第N天" / "DN" and
  // the rest as the note are recognised.

  const PAIR = /^(-?\d{1,3}(?:\.\d+)?)\s*[,，;；\s]\s*(-?\d{1,3}(?:\.\d+)?)$/;
  const DAY = /^(?:day\s*|d|第\s*)(\d{1,3})\s*(?:天|日)?$/i;

  function parsePlaceLines(text) {
    const rows = [];
    String(text || '')
      .split(/\r?\n/)
      .forEach((raw, index) => {
        const line = raw.trim();
        if (!line || line.startsWith('#')) return;
        const [name, ...rest] = line.split(/\s*[|\t]\s*/);
        const row = { line: index + 1, name: name.trim(), lat: null, lng: null, day: null, notes: '', error: null };
        for (const field of rest.map((f) => f.trim()).filter(Boolean)) {
          const pair = PAIR.exec(field);
          const day = DAY.exec(field);
          if (pair) {
            row.lat = Number(pair[1]);
            row.lng = Number(pair[2]);
          } else if (day) row.day = Number(day[1]);
          else row.notes = row.notes ? row.notes + ' ' + field : field;
        }
        if (!row.name) row.error = 'name';
        else if (row.lat !== null && (Math.abs(row.lat) > 90 || Math.abs(row.lng) > 180)) row.error = 'coordinates';
        rows.push(row);
      });
    return rows;
  }

  async function importPlaces(tripId, text) {
    const rows = parsePlaceLines(text);
    const data = await loadTrip(tripId);
    const known = new Set(data.places.map((p) => String(p.name).trim().toLowerCase()));
    const added = [];
    const skipped = [];
    for (const row of rows) {
      if (row.error) {
        skipped.push({ line: row.line, name: row.name, reason: 'invalid ' + row.error });
        continue;
      }
      const key = row.name.toLowerCase();
      if (known.has(key)) {
        skipped.push({ line: row.line, name: row.name, reason: 'already in the trip' });
        continue;
      }
      let day = null;
      if (row.day !== null) {
        day = dayByNumber(data.days, row.day);
        if (!day) {
          skipped.push({ line: row.line, name: row.name, reason: 'the trip has no day ' + row.day });
          continue;
        }
      }
      const body = { name: row.name };
      if (row.lat !== null) {
        body.lat = row.lat;
        body.lng = row.lng;
      }
      if (row.notes) body.notes = row.notes;
      const created = await api.post('/trips/' + tripId + '/places', body);
      const place = created.place;
      if (day) await api.post('/trips/' + tripId + '/days/' + day.id + '/assignments', { place_id: place.id });
      known.add(key);
      added.push({ id: place.id, name: place.name, day: row.day });
    }
    return { added, skipped };
  }

  // ------------------------------------------------------- smart packing (3)

  // Each entry is [name, category, quantity]; "per day" ones scale with the length of the trip.
  const PACKING = {
    base: [
      ['Phone and charger', 'Electronics', 1],
      ['Power bank', 'Electronics', 1],
      ['ID card / passport', 'Documents', 1],
      ['Wallet, bank cards and some cash', 'Documents', 1],
      ['Toothbrush and toothpaste', 'Toiletries', 1],
      ['Face towel', 'Toiletries', 1],
      ['Sunscreen', 'Toiletries', 1],
      ['Personal medicine', 'Health', 1],
    ],
    perDay: [
      ['Underwear', 'Clothing', 1],
      ['Socks', 'Clothing', 1],
      ['T-shirt / shirt', 'Clothing', 1],
    ],
    scenarios: {
      abroad: [
        ['Passport (valid 6+ months)', 'Documents', 1],
        ['Visa / entry permit', 'Documents', 1],
        ['Travel insurance paper', 'Documents', 1],
        ['Plug adapter', 'Electronics', 1],
        ['Local currency / travel card', 'Documents', 1],
      ],
      beach: [
        ['Swimsuit', 'Clothing', 2],
        ['Flip-flops', 'Clothing', 1],
        ['Beach towel', 'Toiletries', 1],
        ['Sunglasses', 'Clothing', 1],
        ['Waterproof phone pouch', 'Electronics', 1],
      ],
      hiking: [
        ['Hiking shoes', 'Clothing', 1],
        ['Rain jacket', 'Clothing', 1],
        ['Trekking poles', 'Gear', 1],
        ['Headlamp', 'Gear', 1],
        ['First-aid kit', 'Health', 1],
        ['Water bottle', 'Gear', 1],
      ],
      winter: [
        ['Down jacket', 'Clothing', 1],
        ['Gloves', 'Clothing', 1],
        ['Warm hat and scarf', 'Clothing', 1],
        ['Thermal underwear', 'Clothing', 2],
        ['Lip balm and hand cream', 'Toiletries', 1],
      ],
      family: [
        ['Children\u2019s snacks', 'Family', 1],
        ['Wet wipes', 'Family', 2],
        ['Favourite toy', 'Family', 1],
        ['Children\u2019s medicine', 'Health', 1],
      ],
      business: [
        ['Laptop and charger', 'Electronics', 1],
        ['Business cards', 'Documents', 1],
        ['Formal clothes', 'Clothing', 1],
        ['Notebook and pen', 'Gear', 1],
      ],
    },
  };
  const SCENARIOS = Object.keys(PACKING.scenarios);

  // The names are shown in the language of the page, the key list is stable.
  const PACKING_ZH = {
    'Phone and charger': '手机和充电器',
    'Power bank': '充电宝',
    'ID card / passport': '身份证 / 护照',
    'Wallet, bank cards and some cash': '钱包、银行卡和少量现金',
    'Toothbrush and toothpaste': '牙刷牙膏',
    'Face towel': '洗脸巾 / 毛巾',
    Sunscreen: '防晒霜',
    'Personal medicine': '常用药',
    Underwear: '内衣裤',
    Socks: '袜子',
    'T-shirt / shirt': 'T 恤 / 衬衫',
    'Passport (valid 6+ months)': '护照（有效期 6 个月以上）',
    'Visa / entry permit': '签证 / 入境许可',
    'Travel insurance paper': '旅行保险单',
    'Plug adapter': '转换插头',
    'Local currency / travel card': '当地货币 / 旅行卡',
    Swimsuit: '泳衣',
    'Flip-flops': '人字拖',
    'Beach towel': '沙滩巾',
    Sunglasses: '太阳镜',
    'Waterproof phone pouch': '手机防水袋',
    'Hiking shoes': '登山鞋',
    'Rain jacket': '防雨外套',
    'Trekking poles': '登山杖',
    Headlamp: '头灯',
    'First-aid kit': '急救包',
    'Water bottle': '水壶',
    'Down jacket': '羽绒服',
    Gloves: '手套',
    'Warm hat and scarf': '保暖帽和围巾',
    'Thermal underwear': '保暖内衣',
    'Lip balm and hand cream': '润唇膏和护手霜',
    'Children\u2019s snacks': '儿童零食',
    'Wet wipes': '湿巾',
    'Favourite toy': '孩子的心爱玩具',
    'Children\u2019s medicine': '儿童常用药',
    'Laptop and charger': '笔记本电脑和充电器',
    'Business cards': '名片',
    'Formal clothes': '正装',
    'Notebook and pen': '笔记本和笔',
    Electronics: '电子产品',
    Documents: '证件和钱',
    Toiletries: '洗漱',
    Health: '健康',
    Clothing: '衣物',
    Gear: '装备',
    Family: '亲子',
  };
  const isZh = () => /^zh/i.test(document.documentElement.lang || navigator.language || '');
  const local = (name) => (isZh() ? PACKING_ZH[name] || name : name);

  // The items the chosen scenarios ask for, for a trip of `days` days.
  function packingPlan(days, scenarios) {
    const length = Math.max(1, Math.min(Number(days) || 1, 14));
    const plan = [];
    const add = ([name, category, quantity]) => plan.push({ name: local(name), category: local(category), quantity });
    PACKING.base.forEach(add);
    // clothes for the days, but a trip longer than a week washes its clothes
    PACKING.perDay.forEach(([name, category]) => add([name, category, Math.min(length, 7) + (length > 7 ? 0 : 0)]));
    for (const key of scenarios || []) (PACKING.scenarios[key] || []).forEach(add);
    return plan;
  }

  async function suggestPacking(tripId, scenarios, apply) {
    const wanted = (scenarios || []).filter((key) => SCENARIOS.includes(key));
    const [trip, packing] = await Promise.all([api.get('/trips/' + tripId), api.get('/trips/' + tripId + '/packing')]);
    const days = trip.trip.day_count || 1;
    const have = new Set((packing.items || []).map((item) => String(item.name).trim().toLowerCase()));
    const plan = packingPlan(days, wanted).map((item) => ({ ...item, exists: have.has(item.name.toLowerCase()) }));
    const added = [];
    if (apply) {
      for (const item of plan) {
        if (item.exists) continue;
        await api.post('/trips/' + tripId + '/packing', { name: item.name, category: item.category, quantity: item.quantity });
        added.push(item.name);
      }
    }
    return { days, scenarios: wanted, plan, added, skippedExisting: plan.filter((i) => i.exists).length };
  }

  // ------------------------------------------------------------- day pace (4)

  const EARTH_KM = 6371;
  const rad = (deg) => (deg * Math.PI) / 180;
  function haversine(a, b) {
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
  }
  const located = (assignment) => assignment.place && assignment.place.lat !== null && assignment.place.lng !== null && assignment.place.lat !== undefined;

  // The length of the walk (or ride) in km from stop to stop, in the given order.
  function routeKm(places) {
    let km = 0;
    for (let i = 1; i < places.length; i++) km += haversine(places[i - 1], places[i]);
    return km;
  }

  // Nearest neighbour from the first stop: the order that keeps the day short enough to be useful.
  function nearestOrder(items) {
    if (items.length < 3) return items.slice();
    const left = items.slice(1);
    const order = [items[0]];
    while (left.length) {
      const last = order[order.length - 1].place;
      let best = 0;
      for (let i = 1; i < left.length; i++) if (haversine(last, left[i].place) < haversine(last, left[best].place)) best = i;
      order.push(left.splice(best, 1)[0]);
    }
    return order;
  }

  const clock = (value) => {
    const match = /(\d{1,2}):(\d{2})/.exec(value || '');
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
  };

  function paceReport({ days, bookings }) {
    const THRESHOLD = { stops: 6, hours: 11, km: 30 };
    const report = days.map((day) => {
      const stops = (day.assignments || []).slice().sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
      const withCoords = stops.filter(located).map((a) => ({ id: a.id, name: a.place.name, lat: a.place.lat, lng: a.place.lng, place: a.place }));
      const km = routeKm(withCoords.map((s) => s.place));
      const better = nearestOrder(withCoords);
      const betterKm = routeKm(better.map((s) => s.place));
      const visitMinutes = stops.reduce((sum, a) => sum + (Number(a.place && a.place.duration_minutes) || 60), 0);
      const travelMinutes = Math.round((km / 4.5) * 60);
      const totalHours = Math.round(((visitMinutes + travelMinutes) / 60) * 10) / 10;
      const flags = [];
      if (stops.length === 0) flags.push('empty');
      if (stops.length > THRESHOLD.stops) flags.push('crowded');
      if (totalHours > THRESHOLD.hours) flags.push('long');
      if (km > THRESHOLD.km) flags.push('far');
      const dayBookings = bookings.filter((b) => b.day_id === day.id && b.reservation_time);
      const clashes = [];
      const timed = dayBookings
        .map((b) => ({ title: b.title, start: clock(b.reservation_time), end: clock(b.reservation_end_time) }))
        .filter((b) => b.start !== null)
        .sort((a, b) => a.start - b.start);
      for (let i = 1; i < timed.length; i++) {
        const before = timed[i - 1];
        const endBefore = before.end !== null ? before.end : before.start;
        if (timed[i].start < endBefore || timed[i].start === before.start) clashes.push([before.title, timed[i].title]);
      }
      if (clashes.length) flags.push('clash');
      return {
        dayId: day.id,
        day: day.day_number,
        date: day.date || null,
        stops: stops.length,
        km: Math.round(km * 10) / 10,
        visitMinutes,
        travelMinutes,
        totalHours,
        flags,
        clashes,
        betterKm: Math.round(betterKm * 10) / 10,
        savesKm: Math.max(0, Math.round((km - betterKm) * 10) / 10),
        betterOrder: better.map((s) => s.id),
        currentOrder: withCoords.map((s) => s.id),
        names: stops.map((a) => (a.place ? a.place.name : '')),
      };
    });
    return { thresholds: THRESHOLD, days: report, problems: report.filter((d) => d.flags.length).length };
  }

  async function dayPace(tripId) {
    return paceReport(await loadTrip(tripId));
  }

  // Applies the shorter order of one day (the assignments of places with coordinates keep the others after them).
  async function applyBetterOrder(tripId, dayNumber) {
    const data = await loadTrip(tripId);
    const day = dayByNumber(data.days, dayNumber);
    if (!day) throw new Error('the trip has no day ' + dayNumber);
    const entry = paceReport(data).days.find((d) => d.day === day.day_number);
    const rest = (day.assignments || [])
      .slice()
      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
      .filter((a) => !entry.betterOrder.includes(a.id))
      .map((a) => a.id);
    await api.put('/trips/' + tripId + '/days/' + day.id + '/assignments/reorder', { orderedIds: [...entry.betterOrder, ...rest] });
    return { day: day.day_number, savedKm: entry.savesKm, order: [...entry.betterOrder, ...rest] };
  }

  // ------------------------------------------------------ windows and links
  //
  // The same trip in a second window of the app: the window that opens gets the request "open-trip"
  // (dopame-actions.js shows the trip in it). Both windows are on one backend, so what one edits the
  // other shows at once.
  async function openInNewWindow(tripId) {
    await api.get('/trips/' + tripId);
    const { open } = await import('acde:open');
    const { window: opened } = await open('trek', { kind: 'open-trip', tripId });
    return opened ? opened.id : null;
  }

  // The web view has no browser to open an external page in (window.open gives null), so the links
  // of TREK to other sites (a place's website, the maps) go to the system's browser.
  const external = (url) => /^https?:\/\//i.test(String(url || '')) && !String(url).startsWith(location.origin + '/');
  async function openExternal(url) {
    try {
      const { open } = await import('acde:open');
      await open({ kind: 'open-link', url: String(url) });
      return true;
    } catch (error) {
      return false;
    }
  }
  const nativeOpen = window.open.bind(window);
  window.open = function (url, ...rest) {
    if (!external(url)) return nativeOpen(url, ...rest);
    openExternal(url).then((ok) => ok || nativeOpen(url, ...rest));
    return null;
  };
  document.addEventListener(
    'click',
    (event) => {
      const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
      if (link && link.target === '_blank' && external(link.href)) {
        event.preventDefault();
        openExternal(link.href);
      }
    },
    true,
  );
  // ------------------------------------------------------------ a yes/no question
  //
  // confirm() answers false at once in the runtime's web view. TREK asks through askConfirm() (patch 0005)
  // in the places where it used the browser's dialog (empty the file trash, clear the packed items, remove a
  // contributor, delete a user); that function uses this one.
  window.dopameConfirm = (message) =>
    new Promise((resolve) => {
      const zh = isZh();
      const style = (node, css) => Object.assign(node.style, css);
      const overlay = document.createElement('div');
      style(overlay, { position: 'fixed', inset: '0', zIndex: '2147483600', background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
      const box = document.createElement('div');
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', zh ? '请确认' : 'Please confirm');
      // TREK's own variables, so it follows the light and the dark theme and the font of the page
      style(box, { background: 'var(--bg-card, #fff)', color: 'var(--text-primary, #111827)', border: '1px solid var(--border-primary, #e5e7eb)', borderRadius: '14px', padding: '18px 20px', width: 'min(420px, calc(100vw - 32px))', font: '400 13.5px/1.5 var(--font-system, system-ui, sans-serif)', boxShadow: '0 12px 40px rgba(0,0,0,.25)' });
      const text = document.createElement('p');
      text.textContent = String(message);
      style(text, { margin: '0 0 16px', whiteSpace: 'pre-wrap' });
      const row = document.createElement('div');
      style(row, { display: 'flex', gap: '8px', justifyContent: 'flex-end' });
      const done = (answer) => {
        document.removeEventListener('keydown', onKey, true);
        overlay.remove();
        resolve(answer);
      };
      const button = (label, primary, answer) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        style(b, { border: '1px solid ' + (primary ? 'var(--accent, #111827)' : 'var(--border-primary, #e5e7eb)'), borderRadius: '10px', padding: '7px 14px', cursor: 'pointer', font: '600 12.5px/1.2 var(--font-system, system-ui, sans-serif)', background: primary ? 'var(--accent, #111827)' : 'transparent', color: primary ? 'var(--accent-text, #fff)' : 'var(--text-primary, #111827)' });
        b.addEventListener('click', () => done(answer));
        return b;
      };
      const onKey = (event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          done(false);
        }
      };
      document.addEventListener('keydown', onKey, true);
      const ok = button(zh ? '确定' : 'OK', true, true);
      row.append(button(zh ? '取消' : 'Cancel', false, false), ok);
      box.append(text, row);
      overlay.append(box);
      document.body.append(overlay);
      ok.focus();
    });
  window.trekDopame = {
    api,
    openInNewWindow,
    num,
    sleep,
    currentTripId,
    loadTrip,
    dayByNumber,
    budgetGuard,
    readCap,
    writeCap,
    parsePlaceLines,
    importPlaces,
    SCENARIOS,
    packingPlan,
    suggestPacking,
    dayPace,
    applyBetterOrder,
    isZh,
  };
})();
